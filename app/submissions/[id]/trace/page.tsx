import { notFound } from "next/navigation";
import { AppShell } from "@/components/ui/shell";
import { Panel } from "@/components/ui/panel";
import { TraceReplay } from "@/components/submission/TraceReplay";
import { ensureSchema } from "@/lib/db/client";
import { repo } from "@/lib/db/repositories";

export const dynamic = "force-dynamic";

export default async function TracePage({ params }: { params: Promise<{ id: string }> }) {
  await ensureSchema();
  const { id } = await params;
  const submission = await repo.getSubmission(id);
  if (!submission) notFound();

  return (
    <AppShell>
      <Panel title="Pipeline replay" eyebrow="Trace and run detail">
        <TraceReplay submissionId={submission.id} traces={submission.traces} />
      </Panel>
    </AppShell>
  );
}
