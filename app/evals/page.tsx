import { AppShell } from "@/components/ui/shell";
import { Panel } from "@/components/ui/panel";
import { EvalDashboard, type EvalDashboardData } from "@/components/evals/EvalDashboard";
import { ensureSchema } from "@/lib/db/client";
import { repo } from "@/lib/db/repositories";
import { reviewerLabelSummary, runReviewerRegressionChecks } from "@/lib/services/reviewer-labels";

export const dynamic = "force-dynamic";

export default async function EvalsPage() {
  await ensureSchema();
  const latest = await repo.latestEvalRun();
  const labels = await reviewerLabelSummary();
  const replay = await runReviewerRegressionChecks();

  return (
    <AppShell currentPath="/evals">
      <Panel title="Eval dashboard" eyebrow="Real pipeline checks">
        <EvalDashboard
          latest={latest as EvalDashboardData | null}
          reviewerLabels={{
            ...labels,
            checksPassing: replay.passedCount,
            openRegressionSignals: replay.openRegressionSignalCount
          }}
        />
      </Panel>
    </AppShell>
  );
}
