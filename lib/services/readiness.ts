import { makeId, repo } from "@/lib/db/repositories";
import { appendTrace } from "@/lib/services/trace";

type SubmissionSnapshot = NonNullable<Awaited<ReturnType<typeof repo.getSubmission>>>;

export type MissingItemResult = {
  id: string;
  itemKey: string;
  severity: "blocker" | "important" | "nice_to_have";
  reason: string;
  affectedMarkets: string[];
  suggestedQuestion?: string;
  linkedFieldKeys: string[];
};

export async function runReadiness(submissionId: string) {
  const snapshot = (await repo.getSubmission(submissionId)) as SubmissionSnapshot | null;
  if (!snapshot) throw new Error(`Submission ${submissionId} not found`);

  const fieldMap = new Map(snapshot.fields.map((field) => [field.fieldKey, field]));
  const intake = snapshot.intake as Record<string, unknown>;
  const family = String(intake.family ?? "unknown");
  const blockers: MissingItemResult[] = [];

  const fieldMissing = (fieldKey: string) => {
    const field = fieldMap.get(fieldKey);
    return !field || ["missing", "unsupported", "contradicted", "low_confidence"].includes(field.status);
  };
  const fieldContradicted = (fieldKey: string) => fieldMap.get(fieldKey)?.status === "contradicted";

  const addBlocker = (item: Omit<MissingItemResult, "id">) => {
    blockers.push({
      id: makeId("missing"),
      ...item
    });
  };

  if (fieldMissing("operations_summary")) {
    addBlocker({
      itemKey: "operations_summary",
      severity: "blocker",
      reason: "Operations summary is required before routing the risk.",
      affectedMarkets: [],
      suggestedQuestion: "Can you provide a concise description of the insured's operations?",
      linkedFieldKeys: ["operations_summary"]
    });
  }

  if (family === "technology") {
    if (fieldContradicted("revenue_band")) {
      addBlocker({
        itemKey: "revenue_contradiction",
        severity: "blocker",
        reason: "Revenue evidence conflicts across intake and financial documents, so the submission must be reviewed before marketing.",
        affectedMarkets: ["redwood_tech_specialty", "northstar_digital_risks", "mainstreet_package_es"],
        suggestedQuestion: "Please confirm the current revenue band and reconcile the financial summary with intake.",
        linkedFieldKeys: ["revenue_band"]
      });
    }
    if (fieldMissing("cyber_exposure.security_controls")) {
      addBlocker({
        itemKey: "cyber_exposure.security_controls",
        severity: "blocker",
        reason: "Cyber markets need documented security controls before the risk is market ready.",
        affectedMarkets: ["redwood_tech_specialty", "northstar_digital_risks"],
        suggestedQuestion: "Can you send the current MFA, backup, and vendor risk control summary?",
        linkedFieldKeys: ["cyber_exposure.security_controls"]
      });
    }
    addBlocker({
      itemKey: "contract_limit_mismatch",
      severity: "important",
      reason: "The contract requires $2M GL, but the submission package does not confirm requested limits.",
      affectedMarkets: ["redwood_tech_specialty", "mainstreet_package_es"],
      suggestedQuestion: "What limits should we request to satisfy the enterprise MSA requirements?",
      linkedFieldKeys: ["requested_lines", "contractual_gl_limit"]
    });
  }

  if (family === "fleet") {
    if (fieldMissing("fleet_exposure.operating_radius")) {
      addBlocker({
        itemKey: "fleet_exposure.operating_radius",
        severity: "blocker",
        reason: "Fleet markets require operating radius to determine haul profile.",
        affectedMarkets: ["atlas_fleet_casualty"],
        suggestedQuestion: "What is the current maximum operating radius in miles?",
        linkedFieldKeys: ["fleet_exposure.operating_radius"]
      });
    }
    if (fieldMissing("fleet_exposure.driver_schedule")) {
      addBlocker({
        itemKey: "fleet_exposure.driver_schedule",
        severity: "blocker",
        reason: "Driver schedule is missing, so we cannot validate driver count and experience.",
        affectedMarkets: ["atlas_fleet_casualty"],
        suggestedQuestion: "Can you provide the current driver schedule with count and tenure?",
        linkedFieldKeys: ["fleet_exposure.driver_schedule"]
      });
    }
  }

  if (family === "care_provider") {
    if (fieldMissing("care_exposure.staff_screening")) {
      addBlocker({
        itemKey: "care_exposure.staff_screening",
        severity: "blocker",
        reason: "Care markets need a documented background-check process, not only references and interviews.",
        affectedMarkets: ["carebridge_specialty"],
        suggestedQuestion: "What formal criminal background-check process is active today for staff?",
        linkedFieldKeys: ["care_exposure.staff_screening"]
      });
    }
    addBlocker({
      itemKey: "loss_history.incident_detail_review",
      severity: "important",
      reason: "The prior playground incident needs reviewer context before external submission.",
      affectedMarkets: ["carebridge_specialty", "mainstreet_package_es"],
      suggestedQuestion: "Please confirm the corrective actions and whether any open claims remain from the playground incident.",
      linkedFieldKeys: ["loss_history.incident_detail"]
    });
  }

  const readinessStatus =
    blockers.filter((item) => item.severity === "blocker").length > 0 ? "needs_info" : "market_ready";
  const readinessScore = Math.max(35, 100 - blockers.length * 12);

  await repo.replaceMissingItems(submissionId, blockers);
  await repo.updateSubmissionReadiness(submissionId, readinessStatus, readinessScore);
  await appendTrace({
    submissionId,
    stage: "readiness_scored",
    status: readinessStatus === "market_ready" ? "completed" : "needs_review",
    inputSummary: { fieldCount: snapshot.fields.length },
    outputSummary: { blockerCount: blockers.length, readinessStatus, readinessScore }
  });

  return { blockers, readinessStatus, readinessScore };
}
