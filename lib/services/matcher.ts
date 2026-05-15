import { MarketMatch } from "@/lib/schema/appetite";
import { makeId, nowIso, repo } from "@/lib/db/repositories";
import { appendTrace } from "@/lib/services/trace";

type SubmissionSnapshot = NonNullable<Awaited<ReturnType<typeof repo.getSubmission>>>;

function getField(snapshot: SubmissionSnapshot, fieldKey: string) {
  return snapshot.fields.find((field) => field.fieldKey === fieldKey);
}

function isFieldMissing(snapshot: SubmissionSnapshot, fieldKey: string) {
  const field = getField(snapshot, fieldKey);
  return !field || ["missing", "unsupported", "contradicted", "low_confidence"].includes(field.status);
}

function intersects(a: string[], b: string[]) {
  return a.some((value) => b.includes(value));
}

export async function runMatching(submissionId: string) {
  const snapshot = (await repo.getSubmission(submissionId)) as SubmissionSnapshot | null;
  if (!snapshot) throw new Error(`Submission ${submissionId} not found`);

  const allMarkets = await repo.listMarkets();
  const intake = snapshot.intake as Record<string, unknown>;
  const states = snapshot.states;
  const requestedLines = snapshot.requestedCoverages;
  const industryClass = String(intake.industry_class ?? "");

  const results: Array<MarketMatch & { marketId: string }> = allMarkets.map((market) => {
    const hardFailReasons: string[] = [];
    const requiredNextItems: string[] = [];
    const softSignals: MarketMatch["softSignals"] = [];
    let eligibilityStatus: MarketMatch["eligibilityStatus"] = "eligible";

    if (!intersects(requestedLines, market.coverageLines)) {
      eligibilityStatus = "ineligible";
      hardFailReasons.push("No requested lines are supported by this market.");
    }

    if (!states.every((state) => market.allowedStates.includes(state))) {
      eligibilityStatus = "ineligible";
      hardFailReasons.push("One or more operating states are outside the market appetite.");
    }

    if (!market.allowedIndustries.includes(industryClass)) {
      if (market.code === "mainstreet_package_es") {
        softSignals.push({
          signal: "generalist_fallback",
          weight: 6,
          reason: "Generalist fallback can still consider a partially aligned submission."
        });
      } else {
        eligibilityStatus = "ineligible";
        hardFailReasons.push("Industry class is outside the market specialization.");
      }
    }

    for (const rule of market.rules.filter((rule) => rule.ruleKind === "required_field")) {
      const requiredField = String(rule.condition.requiredField ?? "");
      if (requiredField && isFieldMissing(snapshot, requiredField) && eligibilityStatus !== "ineligible") {
        eligibilityStatus = "needs_info";
        requiredNextItems.push(rule.failReason ?? requiredField);
      }
    }

    for (const rule of market.rules.filter((rule) => rule.ruleKind === "hard_exclude")) {
      const field = String(rule.condition.field ?? "");
      const equals = rule.condition.equals;
      const currentField = getField(snapshot, field);
      if (currentField?.normalizedValue === equals) {
        eligibilityStatus = "ineligible";
        hardFailReasons.push(rule.failReason ?? "Outside appetite.");
      }
    }

    for (const rule of market.rules.filter((rule) => rule.ruleKind === "hard_include")) {
      const field = String(rule.condition.field ?? "");
      const allowed = Array.isArray(rule.condition.in) ? (rule.condition.in as string[]) : [];
      const currentField = getField(snapshot, field);
      if (allowed.length > 0 && !allowed.includes(String(currentField?.normalizedValue ?? ""))) {
        eligibilityStatus = "ineligible";
        hardFailReasons.push(rule.failReason ?? "Required specialization condition not met.");
      }
    }

    let softScore = eligibilityStatus === "eligible" ? 55 : eligibilityStatus === "needs_info" ? 42 : 8;
    for (const rule of market.rules.filter((rule) => rule.ruleKind === "soft_preference")) {
      if (rule.ruleKey === "b2b_saas_fit" && industryClass === "ai_software") {
        softScore += rule.weight ?? 0;
        softSignals.push({ signal: rule.ruleKey, weight: rule.weight ?? 0, reason: rule.reason ?? "" });
      }
      if (rule.ruleKey === "clean_loss_history" && String(getField(snapshot, "loss_history.severity")?.normalizedValue ?? "") === "none") {
        softScore += rule.weight ?? 0;
        softSignals.push({ signal: rule.ruleKey, weight: rule.weight ?? 0, reason: rule.reason ?? "" });
      }
      if (rule.ruleKey === "regional_ops" && !isFieldMissing(snapshot, "fleet_exposure.vehicle_count")) {
        softScore += rule.weight ?? 0;
        softSignals.push({ signal: rule.ruleKey, weight: rule.weight ?? 0, reason: rule.reason ?? "" });
      }
      if (rule.ruleKey === "documented_safety_policy" && !isFieldMissing(snapshot, "care_exposure.participant_count")) {
        softScore += rule.weight ?? 0;
        softSignals.push({ signal: rule.ruleKey, weight: rule.weight ?? 0, reason: rule.reason ?? "" });
      }
      if (rule.ruleKey === "complete_packet" && snapshot.fields.length >= 10) {
        softScore += rule.weight ?? 0;
        softSignals.push({ signal: rule.ruleKey, weight: rule.weight ?? 0, reason: rule.reason ?? "" });
      }
    }

    softScore -= requiredNextItems.length * 6;
    const rationale =
      eligibilityStatus === "ineligible"
        ? hardFailReasons.join(" ")
        : requiredNextItems.length > 0
          ? `Needs follow-up: ${requiredNextItems.join(" ")}`
          : softSignals.map((signal) => signal.reason).join(" ") || "Baseline fit for the current submission.";

    return {
      marketId: market.id,
      marketCode: market.code,
      marketName: market.name,
      eligibilityStatus,
      hardFailReasons,
      requiredNextItems,
      softScore,
      softSignals,
      rank: null,
      rationale
    };
  });

  const ranked = [...results].sort((a, b) => {
    const eligibilityOrder = { eligible: 0, needs_info: 1, ineligible: 2 };
    return eligibilityOrder[a.eligibilityStatus] - eligibilityOrder[b.eligibilityStatus] || b.softScore - a.softScore;
  });

  ranked.forEach((result, index) => {
    result.rank = result.eligibilityStatus === "ineligible" ? null : index + 1;
  });

  await repo.replaceMarketMatches(
    submissionId,
    ranked.map((result) => ({
      id: makeId("match"),
      marketId: result.marketId,
      eligibilityStatus: result.eligibilityStatus,
      rank: result.rank,
      hardFailReasons: result.hardFailReasons,
      requiredNextItems: result.requiredNextItems,
      softScore: result.softScore,
      explanation: { softSignals: result.softSignals },
      rationale: result.rationale,
      matchedAt: nowIso()
    }))
  );

  await appendTrace({
    submissionId,
    stage: "hard_filters_applied",
    status: "completed",
    inputSummary: { marketCount: allMarkets.length },
    outputSummary: {
      eligible: ranked.filter((item) => item.eligibilityStatus === "eligible").length,
      needsInfo: ranked.filter((item) => item.eligibilityStatus === "needs_info").length,
      ineligible: ranked.filter((item) => item.eligibilityStatus === "ineligible").length
    }
  });

  await appendTrace({
    submissionId,
    stage: "soft_ranking_completed",
    status: "completed",
    inputSummary: { candidateCount: ranked.length },
    outputSummary: { topMarkets: ranked.slice(0, 3).map((item) => item.marketCode) }
  });

  return ranked;
}
