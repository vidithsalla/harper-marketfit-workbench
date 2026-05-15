import Link from "next/link";
import { StatusBadge } from "@/components/ui/status-badge";

const stageLabels: Record<string, string> = {
  extraction_started: "Extraction started",
  extraction_completed: "Extraction completed",
  evidence_validation_completed: "Evidence validation completed",
  contradiction_detected: "Contradiction detected",
  readiness_scored: "Readiness scored",
  hard_filters_applied: "Hard filters applied",
  soft_ranking_completed: "Soft ranking completed",
  packet_generated: "Packet generated",
  review_field_overridden: "Field overridden",
  review_packet_approved: "Packet approved",
  review_packet_escalated: "Packet escalated"
};

function traceSummary(stage: string, outputSummary: Record<string, unknown>) {
  if (stage === "extraction_completed") {
    return `${String(outputSummary.fieldCount ?? 0)} fields extracted.`;
  }
  if (stage === "evidence_validation_completed") {
    return `${String(outputSummary.validatedFields ?? 0)} fields passed evidence validation.`;
  }
  if (stage === "contradiction_detected") {
    return `Conflicting source evidence was detected and routed to review.`;
  }
  if (stage === "readiness_scored") {
    return `${String(outputSummary.blockerCount ?? 0)} blockers found.`;
  }
  if (stage === "hard_filters_applied") {
    return `${String(outputSummary.eligible ?? 0)} eligible, ${String(outputSummary.needsInfo ?? 0)} need-info, ${String(outputSummary.ineligible ?? 0)} excluded.`;
  }
  if (stage === "soft_ranking_completed") {
    const markets = Array.isArray(outputSummary.topMarkets) ? outputSummary.topMarkets.join(", ") : "";
    return markets ? `Top markets: ${markets}.` : "Soft ranking completed.";
  }
  if (stage === "packet_generated") {
    return `Packet status: ${String(outputSummary.packetStatus ?? "unknown")}.`;
  }
  if (stage === "review_field_overridden") {
    return `Reviewer changed a field value.`;
  }
  if (stage === "review_packet_approved") {
    return `Reviewer approved the packet.`;
  }
  if (stage === "review_packet_escalated") {
    return `Reviewer escalated the packet.`;
  }
  return "Workflow event recorded.";
}

export function TraceReplay({
  submissionId,
  traces
}: {
  submissionId: string;
  traces: Array<{
    id: string;
    stage: string;
    status: string;
    createdAt: string;
    inputSummary: Record<string, unknown>;
    outputSummary: Record<string, unknown>;
  }>;
}) {
  if (traces.length === 0) {
    return (
      <div className="space-y-4">
        <p className="max-w-2xl text-sm text-ink/70">
          No pipeline trace has been recorded yet. Run analysis from the operator console first, then return here to replay the stages in order.
        </p>
        <Link href={`/submissions/${submissionId}`} className="text-sm font-medium text-pine">
          Back to operator console
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="max-w-2xl text-sm text-ink/70">
          This page replays the pipeline in order, showing the human-readable result of each stage first and compact JSON details second.
        </p>
        <Link href={`/submissions/${submissionId}`} className="text-sm font-medium text-pine">
          Back to operator console
        </Link>
      </div>
      <div className="space-y-4">
        {traces
          .slice()
          .reverse()
          .map((trace) => (
            <article key={trace.id} className="rounded-3xl border border-ink/10 bg-white p-5 shadow-panel">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="min-w-0 flex-1">
                  <p className="text-xs uppercase tracking-[0.2em] text-pine">{trace.createdAt}</p>
                  <h3 className="mt-1 text-lg font-semibold">{stageLabels[trace.stage] ?? trace.stage.replaceAll("_", " ")}</h3>
                  <p className="mt-2 whitespace-normal break-words text-sm text-ink/75">
                    {traceSummary(trace.stage, trace.outputSummary)}
                  </p>
                </div>
                <StatusBadge value={trace.status} />
              </div>
              <details className="mt-4 rounded-2xl bg-sand/50 p-4 text-sm text-ink/75">
                <summary className="cursor-pointer font-medium">Show compact JSON details</summary>
                <div className="mt-3 grid gap-4 lg:grid-cols-2">
                  <div>
                    <p className="text-xs uppercase tracking-[0.18em] text-ink/45">Input summary</p>
                    <pre className="mt-2 whitespace-pre-wrap break-words text-xs">{JSON.stringify(trace.inputSummary, null, 2)}</pre>
                  </div>
                  <div>
                    <p className="text-xs uppercase tracking-[0.18em] text-ink/45">Output summary</p>
                    <pre className="mt-2 whitespace-pre-wrap break-words text-xs">{JSON.stringify(trace.outputSummary, null, 2)}</pre>
                  </div>
                </div>
              </details>
            </article>
          ))}
      </div>
    </div>
  );
}
