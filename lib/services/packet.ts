import { makeId, nowIso, repo } from "@/lib/db/repositories";
import { appendTrace } from "@/lib/services/trace";
import {
  formatFieldLabel,
  formatFieldValue,
  formatIndustryLabel,
  formatMarketName,
  formatMoneyCompact,
  formatStatusLabel,
  withIndefiniteArticle
} from "@/lib/utils/display";

type SubmissionSnapshot = NonNullable<Awaited<ReturnType<typeof repo.getSubmission>>>;

function getField(snapshot: SubmissionSnapshot, fieldKey: string) {
  return snapshot.fields.find((field) => field.fieldKey === fieldKey);
}

function formatPacketFieldValue(fieldKey: string, value: unknown) {
  if (fieldKey === "industry_class") {
    return formatIndustryLabel(String(value ?? "Needs confirmation"));
  }
  if (fieldKey === "contractual_gl_limit") {
    return `${formatMoneyCompact(value)} GL limit`;
  }
  return formatFieldValue(value);
}

function readinessNarrative(status: string) {
  if (status === "market_ready") return "ready for external marketing";
  if (status === "needs_info") return "still missing required submission detail";
  if (status === "not_market_ready") return "not ready for external marketing";
  return formatStatusLabel(status).toLowerCase();
}

function supportedFieldText(snapshot: SubmissionSnapshot, fieldKey: string, fallback = "Needs confirmation") {
  const field = getField(snapshot, fieldKey);
  if (!field) return fallback;
  if (!["supported", "reviewed", "overridden"].includes(field.status)) {
    return fallback;
  }
  return String(field.normalizedValue ?? field.rawValue ?? fallback);
}

function relevantExposureHighlights(snapshot: SubmissionSnapshot, family: string) {
  if (family === "technology") {
    return [
      `Contractual GL requirement: ${formatMoneyCompact(getField(snapshot, "contractual_gl_limit")?.normalizedValue)} GL limit`,
      `Security controls evidence: ${supportedFieldText(snapshot, "cyber_exposure.security_controls")}`
    ];
  }
  if (family === "fleet") {
    return [
      `Fleet vehicle count: ${supportedFieldText(snapshot, "fleet_exposure.vehicle_count")}`,
      `Trailer count: ${supportedFieldText(snapshot, "fleet_exposure.trailer_count")}`,
      `Operating radius: ${supportedFieldText(snapshot, "fleet_exposure.operating_radius")}`,
      `Driver schedule: ${supportedFieldText(snapshot, "fleet_exposure.driver_schedule")}`
    ];
  }
  return [
    `Participant count: ${supportedFieldText(snapshot, "care_exposure.participant_count")}`,
    `Staff screening: ${supportedFieldText(snapshot, "care_exposure.staff_screening")}`,
    `Prior incident detail: ${supportedFieldText(snapshot, "loss_history.incident_detail")}`
  ];
}

export async function generatePacket(submissionId: string) {
  const snapshot = (await repo.getSubmission(submissionId)) as SubmissionSnapshot | null;
  if (!snapshot) throw new Error(`Submission ${submissionId} not found`);

  const intake = snapshot.intake as Record<string, unknown>;
  const family = String(intake.family ?? "");
  const supportedFacts = snapshot.fields.filter((field) => ["supported", "reviewed", "overridden"].includes(field.status));
  const contradictedFacts = snapshot.fields.filter((field) => field.status === "contradicted");

  const recommendedMarkets = snapshot.matches
    .filter((match) => match.eligibilityStatus !== "ineligible")
    .slice(0, 3);

  const blockers = snapshot.blockers.map((item) => `- ${item.reason}`).join("\n");
  const evidenceAppendix = supportedFacts
    .slice(0, 8)
    .map((field) => {
      const evidence = field.evidence[0] as
        | {
            fileName?: string;
            quote?: string;
          }
        | undefined;
      return `- ${formatFieldLabel(field.fieldKey)}: ${formatPacketFieldValue(field.fieldKey, field.normalizedValue ?? field.rawValue)} (${evidence?.fileName ?? "intake"}: "${evidence?.quote ?? ""}")`;
    })
    .join("\n");
  const exposureHighlights = relevantExposureHighlights(snapshot, family);
  const readableIndustry = formatIndustryLabel(String(snapshot.intake.industry_class ?? "Needs confirmation"));
  const readableRequestedLines = Array.isArray(snapshot.intake.requested_lines)
    ? (snapshot.intake.requested_lines as string[]).join(", ")
    : "Needs confirmation";

  const criticalSections = {
    business: String(snapshot.intake.business_name ?? "Needs confirmation"),
    industry: readableIndustry,
    requestedLines: readableRequestedLines,
    operationsNarrative: supportedFieldText(snapshot, "operations_summary"),
    priorCoverage: supportedFieldText(snapshot, "prior_coverage_status"),
    lossHistory: supportedFieldText(snapshot, "loss_history_summary")
  };

  const needsConfirmationSections = Object.entries(criticalSections)
    .filter(([, value]) => value === "Needs confirmation")
    .map(([key]) => key);

  const unsupportedCriticalSectionCount = needsConfirmationSections.length;
  const packetJson = {
    business: criticalSections.business,
    industry: criticalSections.industry,
    requestedLines: criticalSections.requestedLines,
    executiveSummary: `${criticalSections.business} is ${withIndefiniteArticle(criticalSections.industry)} risk operating in ${Array.isArray(intake.states) ? (intake.states as string[]).join(", ") : "Needs confirmation"}. The submission is ${readinessNarrative(snapshot.readinessStatus)} and still requires reviewer attention on blockers before external marketing.${contradictedFacts.length > 0 ? " Conflicting evidence is present and has been routed to review." : ""}`,
    operationsNarrative: criticalSections.operationsNarrative,
    exposureHighlights,
    priorCoverage: criticalSections.priorCoverage,
    lossHistory: criticalSections.lossHistory,
    openBlockers: snapshot.blockers,
    recommendedMarkets: recommendedMarkets.map((market) => ({
      market: formatMarketName((market as { marketName?: string }).marketName ?? market.marketId),
      rationale: market.rationale,
      status: market.eligibilityStatus
    })),
    emailDraft: `Subject: ${criticalSections.business} submission review\n\nSharing a draft submission for ${criticalSections.business}. Current blockers: ${snapshot.blockers.map((item) => item.reason).join("; ") || "none"}. Recommended first looks: ${recommendedMarkets.map((item) => formatMarketName((item as { marketName?: string }).marketName ?? item.marketId)).join(", ") || "Needs confirmation"}.`,
    evidenceAppendix,
    validation: {
      criticalSectionCount: Object.keys(criticalSections).length,
      unsupportedCriticalSectionCount,
      needsConfirmationSections,
      contradictedFields: contradictedFacts.map((field) => field.fieldKey)
    }
  };

  const packetMarkdown = `# Submission Packet\n\n## Business\n${packetJson.business}\n\n## Industry\n${packetJson.industry}\n\n## Requested Lines\n${packetJson.requestedLines}\n\n## Executive Summary\n${packetJson.executiveSummary}\n\n## Operations Narrative\n${packetJson.operationsNarrative}\n\n## Major Exposures\n${(packetJson.exposureHighlights as string[]).join("\n") || "Needs confirmation"}\n\n## Prior Coverage\n${packetJson.priorCoverage}\n\n## Loss History\n${packetJson.lossHistory}\n\n## Open Blockers\n${blockers || "- None"}\n\n## Recommended Markets\n${recommendedMarkets.map((market, index) => `${index + 1}. ${formatMarketName((market as { marketName?: string }).marketName ?? market.marketId)} - ${market.rationale}`).join("\n") || "Needs confirmation"}\n\n## Draft Underwriter Email\n${packetJson.emailDraft}\n\n## Evidence Appendix\n${evidenceAppendix || "- Needs confirmation"}`;

  const packetStatus =
    snapshot.blockers.some((item) => item.severity === "blocker") || contradictedFacts.length > 0 ? "needs_review" : "draft";

  await repo.savePacket(submissionId, {
    id: makeId("packet"),
    version: 1,
    packetJson,
    packetMarkdown,
    status: packetStatus,
    generatedAt: nowIso()
  });

  await appendTrace({
    submissionId,
    stage: "packet_generated",
    status: packetStatus === "needs_review" ? "needs_review" : "completed",
    inputSummary: {
      blockerCount: snapshot.blockers.length,
      matchCount: recommendedMarkets.length
    },
    outputSummary: { packetStatus }
  });

  return { packetJson, packetMarkdown, packetStatus };
}
