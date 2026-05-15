import { notFound } from "next/navigation";
import { AppShell } from "@/components/ui/shell";
import { Panel } from "@/components/ui/panel";
import { PacketDocument } from "@/components/submission/PacketDocument";
import Link from "next/link";
import { ensureSchema } from "@/lib/db/client";
import { repo } from "@/lib/db/repositories";

export const dynamic = "force-dynamic";

export default async function PacketPage({ params }: { params: Promise<{ id: string }> }) {
  await ensureSchema();
  const { id } = await params;
  const submission = await repo.getSubmission(id);
  if (!submission) notFound();

  return (
    <AppShell>
      <Panel title="Submission packet" eyebrow="Underwriter-ready view">
        {submission.packet ? (
          <PacketDocument
            status={submission.packet.status}
            packet={
              (submission.packet.packetJsonParsed ?? {}) as {
                business?: string;
                industry?: string;
                requestedLines?: string;
                executiveSummary?: string;
                operationsNarrative?: string;
                exposureHighlights?: string[];
                priorCoverage?: string;
                lossHistory?: string;
                openBlockers?: Array<{ reason?: string; suggestedQuestion?: string | null }>;
                recommendedMarkets?: Array<{ market?: string; rationale?: string; status?: string }>;
                emailDraft?: string;
                evidenceAppendix?: string;
              }
            }
          />
        ) : (
          <div className="rounded-2xl border border-dashed border-ink/20 p-5 text-sm text-ink/70">
            No packet has been generated yet. Run analysis from the operator console first, then return here to review the underwriter-ready draft.
            <div className="mt-3">
              <Link href={`/submissions/${submission.id}`} className="font-medium text-pine">
                Back to operator console
              </Link>
            </div>
          </div>
        )}
      </Panel>
    </AppShell>
  );
}
