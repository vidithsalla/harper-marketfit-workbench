import { StatusBadge } from "@/components/ui/status-badge";
import { formatMarketName, formatStatusLabel } from "@/lib/utils/display";

type MarketFitPanelProps = {
  readinessStatus: string;
  readinessScore: number | null;
  matches: Array<{
    id: string;
    marketId: string;
    marketName?: string;
    eligibilityStatus: string;
    rank: number | null;
    softScore: number;
    rationale: string;
    hardFailReasons: string[];
    requiredNextItems: string[];
  }>;
};

export function MarketFitPanel({ readinessStatus, readinessScore, matches }: MarketFitPanelProps) {
  const sections = [
    { title: "Eligible", value: "eligible" },
    { title: "Needs info", value: "needs_info" },
    { title: "Excluded", value: "ineligible" }
  ] as const;

  return (
    <div className="min-w-0 space-y-4">
      <div className="rounded-2xl border border-ink/10 bg-sand/60 p-4">
        <p className="text-sm uppercase tracking-[0.18em] text-ink/45">Readiness</p>
        <div className="mt-2 flex flex-wrap items-center justify-between gap-2">
          <StatusBadge value={readinessStatus} />
          <p className="text-sm text-ink/70">Readiness score {readinessScore ?? 0}</p>
        </div>
        <p className="mt-3 text-sm text-ink/70">
          {readinessStatus === "market_ready"
            ? "This submission is ready for external marketing."
            : readinessStatus === "needs_info"
              ? "This submission still needs more detail before it should be marketed."
              : "This submission should stay internal until the blockers are resolved."}
        </p>
      </div>
      {matches.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-ink/20 p-5 text-sm text-ink/70">
          No market routing results yet. Run analysis to score this submission against the demo appetite cards.
        </div>
      ) : null}
      {sections.map((section) => {
        const sectionMatches = matches.filter((match) => match.eligibilityStatus === section.value);
        if (sectionMatches.length === 0) return null;
        return (
          <div key={section.value} className="space-y-3">
            <p className="text-sm uppercase tracking-[0.18em] text-ink/45">{section.title}</p>
            {sectionMatches.map((match) => (
              <article key={match.id} className="min-w-0 rounded-2xl border border-ink/10 p-4">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="min-w-0 flex-1">
                    <p className="break-words font-semibold">
                      {formatMarketName(match.marketName ?? match.marketId)}
                    </p>
                    <p className="mt-1 whitespace-normal break-words text-sm text-ink/70">{match.rationale}</p>
                  </div>
                  <div className="flex flex-col items-start gap-2 sm:items-end">
                    <StatusBadge value={match.eligibilityStatus} />
                    <p className="text-xs uppercase tracking-[0.18em] text-ink/45">
                      {match.rank ? `Rank ${match.rank}` : formatStatusLabel(match.eligibilityStatus)} · score {match.softScore}
                    </p>
                  </div>
                </div>
                {match.hardFailReasons.length > 0 ? (
                  <div className="mt-3 whitespace-normal break-words rounded-2xl bg-red-50 p-3 text-sm text-red-700">
                    Exclusion reason: {match.hardFailReasons.join(" ")}
                  </div>
                ) : null}
                {match.requiredNextItems.length > 0 ? (
                  <div className="mt-3 whitespace-normal break-words rounded-2xl bg-rust/8 p-3 text-sm text-ink/75">
                    Additional submission detail needed: {match.requiredNextItems.join(" ")}
                  </div>
                ) : null}
              </article>
            ))}
          </div>
        );
      })}
    </div>
  );
}
