import Link from "next/link";
import { notFound } from "next/navigation";
import { AppShell } from "@/components/ui/shell";
import { Panel } from "@/components/ui/panel";
import { StatusBadge } from "@/components/ui/status-badge";
import { DocumentPanel } from "@/components/submission/DocumentPanel";
import { MarketFitPanel } from "@/components/submission/MarketFitPanel";
import { PacketPreview } from "@/components/submission/PacketPreview";
import { RiskProfilePanel } from "@/components/submission/RiskProfilePanel";
import { TraceTimeline } from "@/components/submission/TraceTimeline";
import { RunPipelineButton } from "@/components/submission/RunPipelineButton";
import { ensureSchema } from "@/lib/db/client";
import { repo } from "@/lib/db/repositories";
import { runFullPipeline } from "@/lib/services/pipeline";

export const dynamic = "force-dynamic";

export default async function SubmissionPage({ params }: { params: Promise<{ id: string }> }) {
  await ensureSchema();
  const { id } = await params;
  let submission = await repo.getSubmission(id);
  if (submission && submission.fields.length === 0) {
    await runFullPipeline(id);
    submission = await repo.getSubmission(id);
  }
  if (!submission) notFound();

  return (
    <AppShell>
      <div className="mb-6 flex flex-col gap-4 xl:flex-row xl:items-end xl:justify-between">
        <div className="min-w-0">
          <p className="text-xs uppercase tracking-[0.22em] text-pine">Operator console</p>
          <h1 className="mt-1 break-words text-3xl font-semibold">{String(submission.intake.business_name ?? "Unnamed submission")}</h1>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <StatusBadge value={submission.readinessStatus} />
          <RunPipelineButton submissionId={submission.id} />
          <Link href={`/submissions/${submission.id}/trace`} className="rounded-full border border-ink/15 px-4 py-2 text-sm text-ink">
            Trace replay
          </Link>
          <Link href={`/submissions/${submission.id}/review`} className="rounded-full bg-ink px-4 py-2 text-sm text-white">
            Review
          </Link>
        </div>
      </div>
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-[minmax(0,0.9fr)_minmax(0,1.25fr)_minmax(0,1.05fr)]">
        <Panel title="Documents" eyebrow="Source material" className="min-w-0">
          <DocumentPanel documents={submission.documents} />
        </Panel>
        <Panel title="Risk profile" eyebrow="Evidence-linked extraction" className="min-w-0">
          <RiskProfilePanel fields={submission.fields} blockers={submission.blockers} />
        </Panel>
        <Panel title="Market fit and packet" eyebrow="Routing and packet status" className="min-w-0">
          <MarketFitPanel
            readinessStatus={submission.readinessStatus}
            readinessScore={submission.readinessScore}
            matches={submission.matches}
          />
        </Panel>
      </div>
      <div className="mt-6 grid grid-cols-1 gap-6 xl:grid-cols-[minmax(0,1.2fr)_minmax(0,0.8fr)]">
        <Panel title="Packet preview" eyebrow="Underwriter-ready draft" className="min-w-0">
          <PacketPreview submissionId={submission.id} packet={submission.packet} />
        </Panel>
        <Panel title="Trace timeline" eyebrow="Audit trail" className="min-w-0">
          <TraceTimeline traces={submission.traces} />
        </Panel>
      </div>
    </AppShell>
  );
}
