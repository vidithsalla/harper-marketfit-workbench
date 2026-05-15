import { StatusBadge } from "@/components/ui/status-badge";
import { formatFieldLabel, formatFieldValue } from "@/lib/utils/display";

type RiskProfilePanelProps = {
  fields: Array<{
    id: string;
    fieldKey: string;
    normalizedValue: unknown;
    rawValue: string | null;
    status: string;
    confidence: number;
    evidence: Array<{ fileName?: string; quote?: string }>;
  }>;
  blockers: Array<{
    id: string;
    itemKey: string;
    severity: string;
    reason: string;
    suggestedQuestion?: string | null;
  }>;
};

export function RiskProfilePanel({ fields, blockers }: RiskProfilePanelProps) {
  return (
    <div className="min-w-0 space-y-5">
      <div className="space-y-3">
        {fields.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-ink/20 p-5 text-sm text-ink/70">
            No extracted fields yet. Run analysis to build the evidence-linked risk profile for this submission.
          </div>
        ) : (
          fields.map((field) => (
            <div key={field.id} className="min-w-0 rounded-2xl border border-ink/10 p-4">
              <div className="min-w-0">
                <p className="break-words text-sm font-medium uppercase tracking-[0.14em] text-ink/45">
                  {formatFieldLabel(field.fieldKey)}
                </p>
                <p className="mt-2 whitespace-normal break-words font-medium text-ink">
                  {field.status === "missing"
                    ? `Missing: ${formatFieldLabel(field.fieldKey).toLowerCase()}`
                    : field.status === "unsupported"
                      ? `Needs confirmation: ${formatFieldLabel(field.fieldKey).toLowerCase()}`
                      : field.status === "contradicted"
                        ? `Conflicting evidence: ${formatFieldValue(field.normalizedValue ?? field.rawValue)}`
                        : field.status === "low_confidence"
                          ? `Low-confidence extraction: ${formatFieldValue(field.normalizedValue ?? field.rawValue)}`
                          : formatFieldValue(field.normalizedValue ?? field.rawValue)}
                </p>
                <div className="mt-3 flex flex-wrap items-center gap-2">
                  <StatusBadge value={field.status} />
                  <p className="text-xs uppercase tracking-[0.18em] text-ink/45">{field.confidence}% confidence</p>
                </div>
              </div>
              {field.evidence.length > 0 ? (
                <div className="mt-3 space-y-2">
                  {field.evidence.map((evidence, index) => (
                    <div key={`${field.id}_${index}`} className="min-w-0 rounded-2xl bg-fog/50 p-3 text-sm text-ink/75">
                      <p className="break-words font-medium">{evidence.fileName ?? "Source"}</p>
                      <p className="mt-1 whitespace-normal break-words">"{evidence.quote ?? ""}"</p>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="mt-3 rounded-2xl bg-fog/40 p-3 text-sm text-ink/65">No evidence excerpt is attached to this field yet.</div>
              )}
            </div>
          ))
        )}
      </div>
      <div className="rounded-2xl border border-ink/10 bg-white p-4">
        <p className="text-sm uppercase tracking-[0.18em] text-ink/45">Blockers and follow-up questions</p>
        <div className="mt-3 space-y-3">
          {blockers.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-ink/20 p-4 text-sm text-ink/70">
              No open blockers right now. This submission can move forward unless a reviewer sees something missing.
            </div>
          ) : (
            blockers.map((blocker) => (
              <div key={blocker.id} className="min-w-0 rounded-2xl bg-rust/8 p-4">
                <div className="flex flex-wrap items-center gap-2">
                  <StatusBadge value={blocker.severity} />
                </div>
                <p className="mt-2 whitespace-normal break-words font-medium text-ink">{blocker.reason}</p>
                {blocker.suggestedQuestion ? (
                  <p className="mt-3 whitespace-normal break-words text-sm text-ink/70">
                    Suggested follow-up: {blocker.suggestedQuestion}
                  </p>
                ) : null}
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
