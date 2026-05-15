import { ensureSchema } from "@/lib/db/client";
import { runReviewerRegressionChecks } from "@/lib/services/reviewer-labels";

function formatEvidenceReference(evidenceReference: unknown) {
  if (!evidenceReference || typeof evidenceReference !== "object") return "none";
  const evidence = evidenceReference as {
    fileName?: string;
    quote?: string;
    charStart?: number;
    charEnd?: number;
  };
  const source = evidence.fileName ?? "unknown source";
  const quote = evidence.quote ? `"${evidence.quote}"` : "no quote captured";
  const offsets =
    typeof evidence.charStart === "number" && typeof evidence.charEnd === "number"
      ? ` (${evidence.charStart}-${evidence.charEnd})`
      : "";
  return `${source}${offsets} ${quote}`.trim();
}

async function main() {
  await ensureSchema();
  const summary = await runReviewerRegressionChecks();

  if (summary.checkCount === 0) {
    console.log("No reviewer labels found. Nothing to replay.");
    return;
  }

  console.log(`Reviewer regression checks: ${summary.checkCount}`);
  console.log(`Passed: ${summary.passedCount}`);
  console.log(`Open regression signals: ${summary.openRegressionSignalCount}`);

  for (const result of summary.results) {
    if (result.passed) {
      console.log(
        `PASS ${result.submissionId} :: ${result.fieldKey} :: expected=${String(result.correctedValue ?? "null")} :: current=${String(result.currentValue ?? "null")} :: status=${result.currentStatus}`
      );
      console.log(`  ${result.reason}`);
      continue;
    }

    console.log(`OPEN REGRESSION SIGNAL ${result.submissionId} :: ${result.fieldKey}`);
    console.log(
      "  Stored reviewer correction exists, but current deterministic pipeline output does not yet match it. This is a regression signal, not a training failure."
    );
    console.log(`  Expected corrected value: ${String(result.correctedValue ?? "null")}`);
    console.log(`  Current extracted value: ${String(result.currentValue ?? "null")}`);
    console.log(`  Current field status: ${result.currentStatus}`);
    if (result.reviewerComment) {
      console.log(`  Reviewer comment: ${result.reviewerComment}`);
    }
    if (result.evidenceReference) {
      console.log(`  Evidence reference: ${formatEvidenceReference(result.evidenceReference)}`);
    }
    console.log(`  ${result.reason}`);
  }
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});

export {};
