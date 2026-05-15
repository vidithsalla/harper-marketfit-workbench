import fs from "node:fs/promises";
import path from "node:path";
import { evalCases } from "@/lib/data/eval-cases";
import { seedMarkets } from "@/lib/data/seed-markets";
import { seedDemoData } from "@/lib/data/seed-runtime";
import { EvalCase } from "@/lib/schema/eval";
import { makeId, nowIso, repo } from "@/lib/db/repositories";
import { runFullPipeline } from "@/lib/services/pipeline";

function createEvalSubmission(caseDef: EvalCase) {
  const caseDocuments = caseDef.documents.map((document) => ({
    ...document,
    id: `${caseDef.id}_${document.id}`,
    fileName: `${caseDef.id}_${document.fileName}`
  }));

  return {
    organization: {
      id: `org_${caseDef.id}`,
      legalName: String(caseDef.intake.business_name),
      industrySlug: String(caseDef.intake.industry_class ?? caseDef.family)
    },
    submission: {
      id: `submission_${caseDef.id}`,
      status: "eval_case",
      intake: {
        ...caseDef.intake,
        family: caseDef.family,
        gold: caseDef.gold
      },
      states: caseDef.intake.states as string[],
      requestedCoverages: caseDef.intake.requested_lines as string[],
      annualRevenueBand: caseDef.intake.revenue_band as string,
      employeeCount: caseDef.intake.employee_count as number,
      operationsSummary: String(caseDef.intake.operations_summary),
      readinessStatus: "needs_info",
      readinessScore: 50
    },
    documents: caseDocuments
  };
}

function normalizeValue(value: unknown) {
  if (Array.isArray(value)) return value.join("|");
  if (value === null || value === undefined) return "";
  return String(value);
}

function packetChecklistPass(packetMarkdown: string, checklist: string[]) {
  const checks: Record<string, boolean> = {
    business_snapshot: packetMarkdown.includes("## Business"),
    requested_lines: packetMarkdown.includes("## Requested Lines"),
    operations_narrative: packetMarkdown.includes("## Operations Narrative"),
    open_blockers: packetMarkdown.includes("## Open Blockers"),
    recommended_markets: packetMarkdown.includes("## Recommended Markets"),
    evidence_appendix: packetMarkdown.includes("## Evidence Appendix"),
    loss_history: packetMarkdown.includes("## Loss History"),
    draft_underwriter_email: packetMarkdown.includes("## Draft Underwriter Email")
  };

  const passed = checklist.filter((item) => checks[item]).length;
  return { passed, total: checklist.length };
}

function caseTypeForDifficulty(difficulty: EvalCase["difficulty"]) {
  if (difficulty === "clean") return "clean";
  if (difficulty === "incomplete") return "incomplete";
  return "contradictory/adversarial";
}

type AggregateBucket = {
  extractionHits: number;
  extractionTotal: number;
  blockerHits: number;
  blockerTotal: number;
  marketHits: number;
  marketTotal: number;
  packetHits: number;
  packetTotal: number;
  unsupportedCriticalSections: number;
  criticalSections: number;
  caseCount: number;
};

function createBucket(): AggregateBucket {
  return {
    extractionHits: 0,
    extractionTotal: 0,
    blockerHits: 0,
    blockerTotal: 0,
    marketHits: 0,
    marketTotal: 0,
    packetHits: 0,
    packetTotal: 0,
    unsupportedCriticalSections: 0,
    criticalSections: 0,
    caseCount: 0
  };
}

function metricsFromBucket(bucket: AggregateBucket) {
  return {
    caseCount: bucket.caseCount,
    extractionAccuracy: bucket.extractionTotal === 0 ? 0 : bucket.extractionHits / bucket.extractionTotal,
    blockerRecall: bucket.blockerTotal === 0 ? 1 : bucket.blockerHits / bucket.blockerTotal,
    top3MarketRecall: bucket.marketTotal === 0 ? 1 : bucket.marketHits / bucket.marketTotal,
    packetCompleteness: bucket.packetTotal === 0 ? 0 : bucket.packetHits / bucket.packetTotal,
    unsupportedClaimRate:
      bucket.criticalSections === 0 ? 0 : bucket.unsupportedCriticalSections / bucket.criticalSections
  };
}

export async function runEvalSuite() {
  await repo.clearAll({ preserveReviewEvents: true });
  for (const market of seedMarkets) {
    await repo.seedMarket(market);
  }

  let requiredFieldHits = 0;
  let requiredFieldTotal = 0;
  let blockerHits = 0;
  let blockerTotal = 0;
  let marketHits = 0;
  let marketTotal = 0;
  let packetHits = 0;
  let packetTotal = 0;
  let unsupportedClaims = 0;
  let criticalClaims = 0;
  const buckets = {
    overall: createBucket(),
    clean: createBucket(),
    incomplete: createBucket(),
    "contradictory/adversarial": createBucket()
  } as const;

  const caseResults: Array<Record<string, unknown>> = [];

  for (const caseDef of evalCases) {
    const seeded = createEvalSubmission(caseDef);
    await repo.seedSubmission(seeded);
    await runFullPipeline(seeded.submission.id);
    const snapshot = await repo.getSubmission(seeded.submission.id);
    if (!snapshot) throw new Error(`Eval snapshot missing for ${caseDef.id}`);

    const extractedByKey = new Map(snapshot.fields.map((field) => [field.fieldKey, field]));
    let caseExtractionHits = 0;
    let caseExtractionTotal = 0;
    for (const [fieldKey, expectedValue] of Object.entries(caseDef.gold.requiredFields)) {
      requiredFieldTotal += 1;
      caseExtractionTotal += 1;
      const actual = extractedByKey.get(fieldKey)?.normalizedValue ?? extractedByKey.get(fieldKey)?.rawValue;
      if (normalizeValue(actual) === normalizeValue(expectedValue)) {
        requiredFieldHits += 1;
        caseExtractionHits += 1;
      }
    }

    const foundBlockers = new Set(snapshot.blockers.map((item) => item.itemKey));
    let caseBlockerHits = 0;
    let caseBlockerTotal = 0;
    for (const expected of caseDef.gold.missingItems) {
      blockerTotal += 1;
       caseBlockerTotal += 1;
      if (foundBlockers.has(expected)) {
        blockerHits += 1;
        caseBlockerHits += 1;
      }
    }

    const actualTop = snapshot.matches
      .filter((match) => match.rank && match.rank <= 3)
      .map((match) => {
        const market = seedMarkets.find((item) => item.id === match.marketId);
        return market?.code ?? match.marketId;
      });

    let caseMarketHits = 0;
    let caseMarketTotal = 0;
    for (const expected of caseDef.gold.topMarkets) {
      marketTotal += 1;
      caseMarketTotal += 1;
      if (actualTop.includes(expected)) {
        marketHits += 1;
        caseMarketHits += 1;
      }
    }

    const packetMarkdown = snapshot.packet?.packetMarkdown ?? "";
    const checklist = packetChecklistPass(packetMarkdown, caseDef.gold.packetChecklist);
    packetHits += checklist.passed;
    packetTotal += checklist.total;

    const packetValidation = (snapshot.packet?.packetJsonParsed?.validation ?? {}) as {
      criticalSectionCount?: number;
      unsupportedCriticalSectionCount?: number;
    };
    const criticalSectionCount = packetValidation.criticalSectionCount ?? 0;
    const unsupportedCriticalSectionCount = packetValidation.unsupportedCriticalSectionCount ?? 0;
    criticalClaims += criticalSectionCount;
    unsupportedClaims += unsupportedCriticalSectionCount;

    const caseType = caseTypeForDifficulty(caseDef.difficulty);
    for (const bucket of [buckets.overall, buckets[caseType]]) {
      bucket.caseCount += 1;
      bucket.extractionHits += caseExtractionHits;
      bucket.extractionTotal += caseExtractionTotal;
      bucket.blockerHits += caseBlockerHits;
      bucket.blockerTotal += caseBlockerTotal;
      bucket.marketHits += caseMarketHits;
      bucket.marketTotal += caseMarketTotal;
      bucket.packetHits += checklist.passed;
      bucket.packetTotal += checklist.total;
      bucket.unsupportedCriticalSections += unsupportedCriticalSectionCount;
      bucket.criticalSections += criticalSectionCount;
    }

    const casePassed = !caseDef.gold.expectedFailureReason
      ? checklist.passed === checklist.total &&
        caseDef.gold.missingItems.every((item) => foundBlockers.has(item)) &&
        caseExtractionHits === caseExtractionTotal
      : false;

    caseResults.push({
      caseId: caseDef.id,
      vertical: caseDef.family,
      difficulty: caseDef.difficulty,
      caseType,
      extractionPass: caseExtractionHits === caseExtractionTotal,
      blockerPass: caseDef.gold.missingItems.every((item) => foundBlockers.has(item)),
      marketPass: caseDef.gold.topMarkets.some((market) => actualTop.includes(market)),
      packetPass: checklist.passed === checklist.total,
      passed: casePassed,
      notes: caseDef.gold.expectedFailureReason ?? "Expected hero-style behavior."
    });
  }

  const summary = {
    runTimestamp: nowIso(),
    modelMode: "deterministic",
    caseCount: evalCases.length,
    metrics: metricsFromBucket(buckets.overall),
    metricsByCaseType: {
      clean: metricsFromBucket(buckets.clean),
      incomplete: metricsFromBucket(buckets.incomplete),
      "contradictory/adversarial": metricsFromBucket(buckets["contradictory/adversarial"])
    },
    caseResults,
    failureModes: caseResults.filter((item) => !item.passed).map((item) => item.caseId),
    knownLimitations: [
      "The eval suite is intentionally small so the hero flows stayed first-class.",
      "Contradiction handling is now explicit for the tech eval case, but broader contradiction coverage is still rule-based and narrow."
    ]
  };

  await repo.saveEvalRun({
    id: makeId("eval"),
    status: "completed",
    summary,
    createdAt: summary.runTimestamp
  });

  const formatBreakdown = (label: string, metrics: Record<string, unknown>) =>
    `### ${label}\n\n- Case count: ${metrics.caseCount}\n- Extraction accuracy: ${Number(metrics.extractionAccuracy).toFixed(2)}\n- Blocker recall: ${Number(metrics.blockerRecall).toFixed(2)}\n- Top-3 market recall: ${Number(metrics.top3MarketRecall).toFixed(2)}\n- Packet completeness: ${Number(metrics.packetCompleteness).toFixed(2)}\n- Unsupported-claim rate: ${Number(metrics.unsupportedClaimRate).toFixed(2)}`;

  const markdown = `# Eval Results\n\n- Run timestamp: ${summary.runTimestamp}\n- Model mode: ${summary.modelMode}\n- Case count: ${summary.caseCount}\n\n## Metrics\n\n| Metric | Value |\n|---|---:|\n| Extraction accuracy | ${summary.metrics.extractionAccuracy.toFixed(2)} |\n| Blocker recall | ${summary.metrics.blockerRecall.toFixed(2)} |\n| Top-3 market recall | ${summary.metrics.top3MarketRecall.toFixed(2)} |\n| Packet completeness | ${summary.metrics.packetCompleteness.toFixed(2)} |\n| Unsupported-claim rate | ${summary.metrics.unsupportedClaimRate.toFixed(2)} |\n\n## Metrics By Case Type\n\n${formatBreakdown("Clean", summary.metricsByCaseType.clean)}\n\n${formatBreakdown("Incomplete", summary.metricsByCaseType.incomplete)}\n\n${formatBreakdown("Contradictory / Adversarial", summary.metricsByCaseType["contradictory/adversarial"])}\n\n## Case Results\n\n${caseResults
    .map(
      (result) =>
        `- ${result.caseId}: type=${String(result.caseType)} extraction=${String(result.extractionPass)} blocker=${String(result.blockerPass)} market=${String(result.marketPass)} packet=${String(result.packetPass)} notes=${String(result.notes)}`
    )
    .join("\n")}\n\n## Failure Modes\n\n${summary.failureModes.map((item) => `- ${item}`).join("\n")}\n\n## Known Limitations\n\n${summary.knownLimitations.map((item) => `- ${item}`).join("\n")}\n`;

  await fs.writeFile(path.join(process.cwd(), "docs", "eval-results.md"), markdown, "utf8");
  await seedDemoData({ preserveEvalRuns: true });

  return summary;
}
