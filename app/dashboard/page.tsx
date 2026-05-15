import Link from "next/link";
import { AppShell } from "@/components/ui/shell";
import { Panel } from "@/components/ui/panel";
import { StatusBadge } from "@/components/ui/status-badge";
import { repo } from "@/lib/db/repositories";
import { ensureSchema, getDbMode } from "@/lib/db/client";

export const dynamic = "force-dynamic";

export default async function DashboardPage() {
  await ensureSchema();
  const submissions = await repo.listSubmissions();
  const latestEval = await repo.latestEvalRun();
  const stats = {
    total: submissions.length,
    needsInfo: submissions.filter((item) => item.readinessStatus === "needs_info").length,
    marketReady: submissions.filter((item) => item.readinessStatus === "market_ready").length
  };

  return (
    <AppShell currentPath="/dashboard">
      <div className="grid gap-6 lg:grid-cols-[1.4fr_0.8fr]">
        <Panel title="Submission queue" eyebrow="Demo queue">
          <div className="flex items-center justify-between border-b border-ink/10 pb-4">
            <div>
              <p className="text-sm text-ink/70">SQLite-first demo persistence is active.</p>
              <p className="text-xs uppercase tracking-[0.2em] text-pine">DB mode: {getDbMode()}</p>
            </div>
            <Link href="/submissions/new" className="rounded-full bg-ink px-4 py-2 text-sm text-white">
              New submission
            </Link>
          </div>
          <div className="mt-4 space-y-3">
            {submissions.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-ink/20 p-6 text-sm text-ink/70">
                No submissions are available yet. Seed the hero cases or create a manual submission to start the workflow.
              </div>
            ) : (
              submissions.map((submission) => (
                <Link
                  key={submission.id}
                  href={`/submissions/${submission.id}`}
                  className="grid gap-3 rounded-2xl border border-ink/10 p-4 transition hover:border-pine/40 hover:bg-fog/40 md:grid-cols-[1.2fr_0.8fr_0.8fr]"
                >
                  <div>
                    <p className="text-lg font-semibold">{String(submission.intake.business_name ?? "Unnamed risk")}</p>
                    <p className="text-sm text-ink/70">{submission.operationsSummary ?? "Operations summary pending"}</p>
                  </div>
                  <div className="text-sm text-ink/70">
                    <p>{submission.states.join(", ") || "No states"}</p>
                    <p>{submission.requestedCoverages.join(", ") || "No lines"}</p>
                  </div>
                  <div className="flex items-center justify-between">
                    <StatusBadge value={submission.readinessStatus} />
                    <span className="text-xs uppercase tracking-[0.18em] text-ink/45">
                      {submission.status === "seeded" ? "Seeded demo" : submission.status.replaceAll("_", " ")}
                    </span>
                  </div>
                </Link>
              ))
            )}
          </div>
        </Panel>
        <div className="space-y-6">
          <Panel title="Prototype targets" eyebrow="Harper-shaped scope">
            <ul className="space-y-3 text-sm text-ink/78">
              <li>Evidence-linked extraction</li>
              <li>Missing-info and blocker detection</li>
              <li>Hard and soft appetite matching</li>
              <li>Underwriter-ready packet and review trace</li>
            </ul>
          </Panel>
          <Panel title="Queue stats" eyebrow="Current snapshot">
            <div className="grid gap-3 sm:grid-cols-3">
              <div className="rounded-2xl bg-sand p-4">
                <p className="text-xs uppercase tracking-[0.2em] text-ink/50">Total</p>
                <p className="mt-2 text-3xl font-semibold">{stats.total}</p>
              </div>
              <div className="rounded-2xl bg-white p-4">
                <p className="text-xs uppercase tracking-[0.2em] text-ink/50">Needs info</p>
                <p className="mt-2 text-3xl font-semibold">{stats.needsInfo}</p>
              </div>
              <div className="rounded-2xl bg-white p-4">
                <p className="text-xs uppercase tracking-[0.2em] text-ink/50">Market ready</p>
                <p className="mt-2 text-3xl font-semibold">{stats.marketReady}</p>
              </div>
            </div>
          </Panel>
          <Panel title="Latest eval" eyebrow="Demo persistence">
            {latestEval ? (
              <div className="space-y-2 text-sm text-ink/75">
                <p className="break-words">{latestEval.createdAt}</p>
                <p>Extraction: {(Number((latestEval.summary as { metrics?: { extractionAccuracy?: number } }).metrics?.extractionAccuracy ?? 0) * 100).toFixed(0)}%</p>
                <p>Blockers: {(Number((latestEval.summary as { metrics?: { blockerRecall?: number } }).metrics?.blockerRecall ?? 0) * 100).toFixed(0)}%</p>
                <p>Top-3 recall: {(Number((latestEval.summary as { metrics?: { top3MarketRecall?: number } }).metrics?.top3MarketRecall ?? 0) * 100).toFixed(0)}%</p>
                <Link href="/evals" className="font-medium text-pine">
                  Open eval dashboard
                </Link>
              </div>
            ) : (
              <p className="text-sm text-ink/70">No eval snapshot is stored yet. Run `npm run eval` once to populate the dashboard.</p>
            )}
          </Panel>
        </div>
      </div>
    </AppShell>
  );
}
