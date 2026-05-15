import { notFound } from "next/navigation";
import { AppShell } from "@/components/ui/shell";
import { Panel } from "@/components/ui/panel";
import { ReviewActions } from "@/components/review/ReviewActions";
import { TraceTimeline } from "@/components/submission/TraceTimeline";
import Link from "next/link";
import { ensureSchema } from "@/lib/db/client";
import { repo } from "@/lib/db/repositories";
import { formatFieldLabel, formatFieldValue, formatStatusLabel } from "@/lib/utils/display";

export const dynamic = "force-dynamic";

export default async function ReviewPage({ params }: { params: Promise<{ id: string }> }) {
  await ensureSchema();
  const { id } = await params;
  const submission = await repo.getSubmission(id);
  if (!submission) notFound();

  return (
    <AppShell>
      <div className="grid gap-6 xl:grid-cols-[1.1fr_0.9fr]">
        <Panel title="Field review table" eyebrow="Human review console">
          <div className="space-y-3">
            {submission.fields.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-ink/20 p-5 text-sm text-ink/70">
                No extracted fields are ready for review yet. Run analysis first to populate the review table.
              </div>
            ) : (
              submission.fields.map((field) => (
                <div key={field.id} className="rounded-2xl border border-ink/10 p-4">
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="text-sm uppercase tracking-[0.18em] text-ink/45">{formatFieldLabel(field.fieldKey)}</p>
                    <span className="text-xs text-ink/45">({field.fieldKey})</span>
                  </div>
                  <p className="mt-1 font-medium">{formatFieldValue(field.normalizedValue ?? field.rawValue ?? "Not available")}</p>
                  <p className="mt-2 text-sm text-ink/65">Current field state: {formatStatusLabel(field.status)}</p>
                  {field.evidence.length > 0 ? (
                    <div className="mt-2 space-y-1 text-sm text-ink/70">
                      {field.evidence.map((evidence, index) => (
                        <p key={`${field.id}_${index}`} className="break-words">
                          Source: {(evidence as { fileName?: string }).fileName ?? "Unknown source"} - "
                          {(evidence as { quote?: string }).quote ?? ""}"
                        </p>
                      ))}
                    </div>
                  ) : (
                    <p className="mt-2 text-sm text-ink/65">No evidence excerpt is attached yet.</p>
                  )}
                </div>
              ))
            )}
          </div>
        </Panel>
        <div className="space-y-6">
          <Panel title="Actions" eyebrow="Approve, override, escalate">
            <div className="mb-4">
              <Link href={`/submissions/${submission.id}/trace`} className="text-sm font-medium text-pine">
                Open full trace replay
              </Link>
            </div>
            <ReviewActions
              submissionId={submission.id}
              fields={submission.fields.map((field) => ({
                fieldKey: field.fieldKey,
                rawValue: field.rawValue
              }))}
              packetStatus={submission.packet?.status ?? null}
            />
          </Panel>
          <Panel title="Trace timeline" eyebrow="Review trail">
            <TraceTimeline traces={submission.traces} />
          </Panel>
        </div>
      </div>
    </AppShell>
  );
}
