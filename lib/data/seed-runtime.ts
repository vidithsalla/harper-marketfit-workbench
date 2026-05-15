import { ensureSchema } from "@/lib/db/client";
import { seedMarkets } from "@/lib/data/seed-markets";
import { seedSubmissions } from "@/lib/data/seed-submissions";
import { repo } from "@/lib/db/repositories";
import { runFullPipeline } from "@/lib/services/pipeline";

export async function seedDemoData(options?: { preserveEvalRuns?: boolean }) {
  await ensureSchema();
  await repo.clearAll({
    preserveEvalRuns: options?.preserveEvalRuns ?? true,
    preserveReviewEvents: true
  });

  for (const market of seedMarkets) {
    await repo.seedMarket(market);
  }

  for (const submission of seedSubmissions) {
    await repo.seedSubmission({
      organization: submission.organization,
      submission: {
        id: submission.id,
        status: "seeded",
        intake: {
          ...submission.intake,
          family: submission.family,
          gold: submission.gold
        },
        states: submission.intake.states,
        requestedCoverages: submission.intake.requested_lines,
        annualRevenueBand: submission.intake.revenue_band,
        employeeCount: submission.intake.employee_count,
        operationsSummary: submission.intake.operations_summary,
        readinessStatus: submission.readinessStatus,
        readinessScore: submission.readinessScore
      },
      documents: submission.transcript ? [...submission.documents, submission.transcript] : submission.documents
    });

    await runFullPipeline(submission.id);
  }

  return { submissionCount: seedSubmissions.length, marketCount: seedMarkets.length };
}
