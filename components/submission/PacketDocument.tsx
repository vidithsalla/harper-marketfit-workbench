import { StatusBadge } from "@/components/ui/status-badge";

type PacketDocumentProps = {
  status: string;
  packet: {
    business?: string;
    industry?: string;
    requestedLines?: string;
    executiveSummary?: string;
    operationsNarrative?: string;
    exposureHighlights?: string[];
    priorCoverage?: string;
    lossHistory?: string;
    openBlockers?: Array<{
      reason?: string;
      suggestedQuestion?: string | null;
    }>;
    recommendedMarkets?: Array<{
      market?: string;
      rationale?: string;
      status?: string;
    }>;
    emailDraft?: string;
    evidenceAppendix?: string;
  };
};

function PacketSection({
  title,
  children,
  className
}: {
  title: string;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <section className={`rounded-2xl border border-ink/10 bg-white p-5 ${className ?? ""}`}>
      <p className="text-xs uppercase tracking-[0.18em] text-ink/45">{title}</p>
      <div className="mt-3 min-w-0 text-sm leading-7 text-ink/80">{children}</div>
    </section>
  );
}

export function PacketDocument({ status, packet }: PacketDocumentProps) {
  const evidenceLines = (packet.evidenceAppendix ?? "")
    .split("\n")
    .map((line) => line.replace(/^- /, "").trim())
    .filter(Boolean);

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-3xl border border-ink/10 bg-sand/45 p-5">
        <div>
          <p className="text-xs uppercase tracking-[0.22em] text-pine">Printable draft</p>
          <h3 className="mt-1 text-2xl font-semibold">{packet.business ?? "Submission packet"}</h3>
          <p className="mt-2 max-w-3xl text-sm text-ink/70">
            This packet is assembled from supported submission facts and stays conservative when evidence is incomplete.
          </p>
        </div>
        <StatusBadge value={status} />
      </div>

      <div className="grid gap-4 xl:grid-cols-2">
        <PacketSection title="Business snapshot">
          <div className="space-y-1">
            <p><span className="font-medium">Business:</span> {packet.business ?? "Needs confirmation"}</p>
            <p><span className="font-medium">Industry:</span> {packet.industry ?? "Needs confirmation"}</p>
          </div>
        </PacketSection>

        <PacketSection title="Requested lines">
          <p>{packet.requestedLines ?? "Needs confirmation"}</p>
        </PacketSection>

        <PacketSection title="Executive summary" className="xl:col-span-2">
          <p className="whitespace-normal break-words">{packet.executiveSummary ?? "Needs confirmation"}</p>
        </PacketSection>

        <PacketSection title="Operations narrative">
          <p className="whitespace-normal break-words">{packet.operationsNarrative ?? "Needs confirmation"}</p>
        </PacketSection>

        <PacketSection title="Exposure highlights">
          <ul className="space-y-2">
            {(packet.exposureHighlights ?? []).map((item, index) => (
              <li key={`${item}_${index}`} className="whitespace-normal break-words">
                {item}
              </li>
            ))}
            {(packet.exposureHighlights ?? []).length === 0 ? <li>Needs confirmation</li> : null}
          </ul>
        </PacketSection>

        <PacketSection title="Prior coverage">
          <p className="whitespace-normal break-words">{packet.priorCoverage ?? "Needs confirmation"}</p>
        </PacketSection>

        <PacketSection title="Loss history">
          <p className="whitespace-normal break-words">{packet.lossHistory ?? "Needs confirmation"}</p>
        </PacketSection>

        <PacketSection title="Open blockers" className="xl:col-span-2">
          {(packet.openBlockers ?? []).length > 0 ? (
            <ul className="space-y-3">
              {(packet.openBlockers ?? []).map((item, index) => (
                <li key={`${item.reason}_${index}`} className="rounded-2xl bg-rust/8 p-4">
                  <p className="whitespace-normal break-words font-medium">{item.reason ?? "Needs confirmation"}</p>
                  {item.suggestedQuestion ? (
                    <p className="mt-2 whitespace-normal break-words text-sm text-ink/70">
                      Suggested follow-up: {item.suggestedQuestion}
                    </p>
                  ) : null}
                </li>
              ))}
            </ul>
          ) : (
            <p>No open blockers.</p>
          )}
        </PacketSection>

        <PacketSection title="Recommended markets" className="xl:col-span-2">
          {(packet.recommendedMarkets ?? []).length > 0 ? (
            <div className="space-y-3">
              {(packet.recommendedMarkets ?? []).map((item, index) => (
                <div key={`${item.market}_${index}`} className="rounded-2xl border border-ink/10 bg-sand/35 p-4">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <p className="font-medium">{item.market ?? "Needs confirmation"}</p>
                    {item.status ? <StatusBadge value={item.status} /> : null}
                  </div>
                  <p className="mt-2 whitespace-normal break-words text-sm text-ink/70">{item.rationale ?? "Needs confirmation"}</p>
                </div>
              ))}
            </div>
          ) : (
            <p>Needs confirmation</p>
          )}
        </PacketSection>

        <PacketSection title="Draft underwriter email" className="xl:col-span-2">
          <pre className="whitespace-pre-wrap break-words rounded-2xl bg-fog/45 p-4 text-sm leading-7 text-ink/80">
            {packet.emailDraft ?? "Needs confirmation"}
          </pre>
        </PacketSection>

        <PacketSection title="Evidence appendix" className="xl:col-span-2">
          {evidenceLines.length > 0 ? (
            <ul className="space-y-2">
              {evidenceLines.map((line, index) => (
                <li key={`${line}_${index}`} className="whitespace-normal break-words rounded-2xl bg-fog/45 p-3 text-sm text-ink/75">
                  {line}
                </li>
              ))}
            </ul>
          ) : (
            <p>Needs confirmation</p>
          )}
        </PacketSection>
      </div>
    </div>
  );
}
