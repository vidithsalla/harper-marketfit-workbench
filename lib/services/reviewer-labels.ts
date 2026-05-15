import { repo } from "@/lib/db/repositories";

const REVIEW_REQUIRED_STATUSES = new Set(["missing", "unsupported", "low_confidence", "contradicted", "reviewed"]);

function normalizeValue(value: unknown) {
  if (Array.isArray(value)) return value.join("|");
  if (value === null || value === undefined) return "";
  if (typeof value === "object") return JSON.stringify(value);
  return String(value);
}

export async function reviewerLabelSummary() {
  return repo.reviewerLabelSummary();
}

export async function getReviewerRegressionChecks() {
  const labels = await repo.reviewerLabels();

  return labels.map((label) => ({
    submissionId: label.submissionId,
    fieldKey: label.fieldKey,
    oldValue: label.oldValue,
    correctedValue: label.correctedValue,
    reviewerComment: label.reviewerComment,
    evidenceReference: label.evidenceReference,
    createdAt: label.createdAt,
    expectation: `For submission ${label.submissionId}, field ${label.fieldKey} should resolve to ${normalizeValue(label.correctedValue)} or remain review-required.`
  }));
}

export async function runReviewerRegressionChecks() {
  const checks = await getReviewerRegressionChecks();

  const results = await Promise.all(
    checks.map(async (check) => {
      const snapshot = await repo.getSubmission(check.submissionId);
      if (!snapshot) {
        return {
          ...check,
          passed: false,
          currentStatus: "missing_submission",
          currentValue: null,
          reason: "The submission referenced by this reviewer label is not present in the current dataset."
        };
      }

      const field = snapshot.fields.find((item) => item.fieldKey === check.fieldKey);
      if (!field) {
        return {
          ...check,
          passed: false,
          currentStatus: "missing_field",
          currentValue: null,
          reason: "The labeled field is not present in the current pipeline output."
        };
      }

      const currentValue = field.normalizedValue ?? field.rawValue ?? null;
      const currentStatus = field.status;
      const correctedMatch = normalizeValue(currentValue) === normalizeValue(check.correctedValue);
      const remainsReviewRequired = REVIEW_REQUIRED_STATUSES.has(currentStatus);

      return {
        ...check,
        passed: correctedMatch || remainsReviewRequired,
        currentStatus,
        currentValue,
        reason: correctedMatch
          ? "The current field matches the reviewer-corrected value."
          : remainsReviewRequired
            ? "The field still requires review, so the pipeline is not silently disagreeing with the reviewer correction."
            : "The current field differs from the reviewer correction and is not marked review-required."
      };
    })
  );

  return {
    checkCount: results.length,
    passedCount: results.filter((item) => item.passed).length,
    openRegressionSignalCount: results.filter((item) => !item.passed).length,
    results
  };
}
