import { AppShell } from "@/components/ui/shell";
import { Panel } from "@/components/ui/panel";
import { NewSubmissionForm } from "@/components/submission/NewSubmissionForm";

export default function NewSubmissionPage() {
  return (
    <AppShell currentPath="/submissions/new">
      <Panel title="Create a submission" eyebrow="Manual intake flow">
        <p className="mb-5 max-w-3xl text-sm text-ink/70">
          Create a manual submission, attach document-like text artifacts, optionally include a transcript, and then use the rerun
          analysis control on the submission page to process it through the same deterministic pipeline as the seeded hero cases.
        </p>
        <NewSubmissionForm />
      </Panel>
    </AppShell>
  );
}
