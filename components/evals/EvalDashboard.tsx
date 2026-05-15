export type EvalDashboardData = {
  createdAt: string;
  summary: {
    caseCount: number;
    metrics: {
      extractionAccuracy: number;
      blockerRecall: number;
      top3MarketRecall: number;
      packetCompleteness: number;
      unsupportedClaimRate: number;
    };
    metricsByCaseType: Record<
      string,
      {
        caseCount: number;
        extractionAccuracy: number;
        blockerRecall: number;
        top3MarketRecall: number;
        packetCompleteness: number;
        unsupportedClaimRate: number;
      }
    >;
    caseResults: Array<{
      caseId: string;
      vertical: string;
      difficulty: string;
      caseType: string;
      extractionPass: boolean;
      blockerPass: boolean;
      marketPass: boolean;
      packetPass: boolean;
      notes: string;
    }>;
    failureModes: string[];
    knownLimitations: string[];
  };
};

type EvalDashboardProps = {
  latest: EvalDashboardData | null;
  reviewerLabels: {
    labelCount: number;
    checksPassing: number;
    openRegressionSignals: number;
    latestLabel: {
      submissionId: string;
      fieldKey: string;
      correctedValue: unknown;
      createdAt: string;
    } | null;
    availableForRegressionChecks: boolean;
  };
};

function formatMetric(value: number) {
  return `${(value * 100).toFixed(0)}%`;
}

export function EvalDashboard({ latest, reviewerLabels }: EvalDashboardProps) {
  if (!latest) {
    return <p className="text-sm text-ink/70">No eval run recorded yet. Run `npm run eval` to populate this dashboard.</p>;
  }

  const { summary } = latest;

  return (
    <div className="space-y-6">
      <div className="grid gap-3 md:grid-cols-5">
        <MetricCard label="Cases" value={String(summary.caseCount)} />
        <MetricCard label="Extraction" value={formatMetric(summary.metrics.extractionAccuracy)} />
        <MetricCard label="Blocker recall" value={formatMetric(summary.metrics.blockerRecall)} />
        <MetricCard label="Top-3 recall" value={formatMetric(summary.metrics.top3MarketRecall)} />
        <MetricCard label="Packet completeness" value={formatMetric(summary.metrics.packetCompleteness)} />
      </div>

      <div className="rounded-3xl border border-ink/10 bg-white p-5 shadow-panel">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-xs uppercase tracking-[0.22em] text-pine">Latest run</p>
            <h2 className="mt-1 text-xl font-semibold">{latest.createdAt}</h2>
          </div>
          <div className="rounded-2xl bg-rust/8 px-4 py-3 text-sm text-ink/75">
            Unsupported-claim rate: {formatMetric(summary.metrics.unsupportedClaimRate)}
          </div>
        </div>

        <div className="mt-5 overflow-x-auto">
          <table className="min-w-full text-left text-sm">
            <thead className="text-xs uppercase tracking-[0.18em] text-ink/45">
              <tr>
                <th className="pb-3">Case</th>
                <th className="pb-3">Type</th>
                <th className="pb-3">Vertical</th>
                <th className="pb-3">Difficulty</th>
                <th className="pb-3">Extraction</th>
                <th className="pb-3">Blockers</th>
                <th className="pb-3">Markets</th>
                <th className="pb-3">Packet</th>
                <th className="pb-3">Notes</th>
              </tr>
            </thead>
            <tbody>
              {summary.caseResults.map((result) => (
                <tr key={result.caseId} className="border-t border-ink/10 align-top">
                  <td className="py-3 font-medium">{result.caseId}</td>
                  <td className="py-3">{result.caseType}</td>
                  <td className="py-3">{result.vertical}</td>
                  <td className="py-3">{result.difficulty}</td>
                  <td className="py-3">{String(result.extractionPass)}</td>
                  <td className="py-3">{String(result.blockerPass)}</td>
                  <td className="py-3">{String(result.marketPass)}</td>
                  <td className="py-3">{String(result.packetPass)}</td>
                  <td className="py-3 text-ink/70">{result.notes}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="rounded-3xl border border-ink/10 bg-white p-5 shadow-panel lg:col-span-2">
          <p className="text-xs uppercase tracking-[0.22em] text-pine">Breakdown by case type</p>
          <div className="mt-4 grid gap-4 md:grid-cols-3">
            {Object.entries(summary.metricsByCaseType).map(([label, metrics]) => (
              <div key={label} className="rounded-2xl bg-sand/60 p-4 text-sm text-ink/75">
                <p className="font-semibold">{label}</p>
                <p className="mt-2">cases: {metrics.caseCount}</p>
                <p>extraction: {formatMetric(metrics.extractionAccuracy)}</p>
                <p>blockers: {formatMetric(metrics.blockerRecall)}</p>
                <p>top-3: {formatMetric(metrics.top3MarketRecall)}</p>
                <p>packet: {formatMetric(metrics.packetCompleteness)}</p>
                <p>unsupported: {formatMetric(metrics.unsupportedClaimRate)}</p>
              </div>
            ))}
          </div>
          <p className="mt-4 text-sm text-ink/70">
            The contradictory and adversarial bucket is intentionally harder and should be read separately from the clean and incomplete hero-style flows.
          </p>
        </div>
        <div className="rounded-3xl border border-ink/10 bg-white p-5 shadow-panel">
          <p className="text-xs uppercase tracking-[0.22em] text-pine">Failure modes</p>
          <ul className="mt-3 space-y-2 text-sm text-ink/75">
            {summary.failureModes.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </div>
        <div className="rounded-3xl border border-ink/10 bg-white p-5 shadow-panel">
          <p className="text-xs uppercase tracking-[0.22em] text-pine">Reviewer labels captured</p>
          {reviewerLabels.labelCount === 0 ? (
            <div className="mt-3 rounded-2xl border border-dashed border-ink/20 p-4 text-sm text-ink/70">
              No reviewer labels captured yet. Override a field on the review page to create a regression check.
            </div>
          ) : (
            <div className="mt-3 space-y-2 text-sm text-ink/75">
              <p>Labels captured: {reviewerLabels.labelCount}</p>
              <p>Checks passing: {reviewerLabels.checksPassing}</p>
              <p>Open regression signals: {reviewerLabels.openRegressionSignals}</p>
              <p>
                Latest corrected field:{" "}
                {reviewerLabels.latestLabel
                  ? `${reviewerLabels.latestLabel.fieldKey} on ${reviewerLabels.latestLabel.submissionId}`
                  : "No reviewer override recorded yet"}
              </p>
            </div>
          )}
          <p className="mt-3 text-sm text-ink/60">
            Reviewer labels are persisted as regression checks. They do not retrain the deterministic extractor automatically.
          </p>
        </div>
        <div className="rounded-3xl border border-ink/10 bg-white p-5 shadow-panel">
          <p className="text-xs uppercase tracking-[0.22em] text-pine">Known limitations</p>
          <ul className="mt-3 space-y-2 text-sm text-ink/75">
            {summary.knownLimitations.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}

function MetricCard({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-3xl border border-ink/10 bg-white p-4 shadow-panel">
      <p className="text-xs uppercase tracking-[0.18em] text-ink/45">{label}</p>
      <p className="mt-2 text-3xl font-semibold">{value}</p>
    </div>
  );
}
