import { StatusBadge } from "@/components/ui/status-badge";
import { formatStatusLabel } from "@/lib/utils/display";

type TraceTimelineProps = {
  traces: Array<{
    id: string;
    stage: string;
    status: string;
    createdAt: string;
    outputSummary: Record<string, unknown>;
  }>;
};

const compactStageLabels: Record<string, string> = {
  extraction_started: "Extraction started",
  extraction_completed: "Extraction complete",
  evidence_validation_completed: "Evidence check",
  contradiction_detected: "Contradiction",
  readiness_scored: "Readiness scored",
  hard_filters_applied: "Hard filters",
  soft_ranking_completed: "Soft ranking",
  packet_generated: "Packet generated",
  review_field_overridden: "Field overridden",
  review_packet_approved: "Packet approved",
  review_packet_escalated: "Packet escalated"
};

function traceSummary(trace: TraceTimelineProps["traces"][number]) {
  if (trace.stage === "extraction_completed") {
    return `${String(trace.outputSummary.fieldCount ?? 0)} fields extracted.`;
  }
  if (trace.stage === "evidence_validation_completed") {
    return `${String(trace.outputSummary.validatedFields ?? 0)} fields passed evidence checks.`;
  }
  if (trace.stage === "readiness_scored") {
    return `${String(trace.outputSummary.blockerCount ?? 0)} blockers remain open.`;
  }
  if (trace.stage === "hard_filters_applied") {
    return `${String(trace.outputSummary.eligible ?? 0)} eligible, ${String(trace.outputSummary.needsInfo ?? 0)} need more detail, ${String(trace.outputSummary.ineligible ?? 0)} excluded.`;
  }
  if (trace.stage === "packet_generated") {
    return `Packet status: ${formatStatusLabel(String(trace.outputSummary.packetStatus ?? "draft"))}.`;
  }
  if (trace.stage === "contradiction_detected") {
    return "Conflicting evidence was routed to review.";
  }
  if (trace.stage.startsWith("review_")) {
    return "Reviewer action recorded.";
  }
  return "Workflow event recorded.";
}

export function TraceTimeline({ traces }: TraceTimelineProps) {
  if (traces.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed border-ink/20 p-5 text-sm text-ink/70">
        No trace events yet. Run analysis first to create the stage-by-stage audit trail for this submission.
      </div>
    );
  }

  return (
    <div className="min-w-0 space-y-3">
      {traces.map((trace) => (
        <div key={trace.id} className="min-w-0 rounded-2xl border border-ink/10 p-4">
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0 flex-1">
              <p className="truncate whitespace-nowrap text-sm font-medium">
                {compactStageLabels[trace.stage] ?? trace.stage.replaceAll("_", " ")}
              </p>
              <p className="text-xs uppercase tracking-[0.18em] text-ink/45">{trace.createdAt}</p>
            </div>
            <StatusBadge value={trace.status} />
          </div>
          <p className="mt-3 whitespace-normal break-words text-sm text-ink/70">{traceSummary(trace)}</p>
        </div>
      ))}
    </div>
  );
}
