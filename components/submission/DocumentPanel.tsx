import { formatDocumentTypeLabel } from "@/lib/utils/display";

type DocumentPanelProps = {
  documents: Array<{
    id: string;
    documentType: string;
    fileName: string;
    rawText: string;
  }>;
};

export function DocumentPanel({ documents }: DocumentPanelProps) {
  if (documents.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed border-ink/20 p-5 text-sm text-ink/70">
        No supporting documents have been attached yet. Add document text or a transcript, then run analysis to build evidence-backed fields.
      </div>
    );
  }

  return (
    <div className="min-w-0 space-y-3">
      {documents.map((document) => (
        <article key={document.id} className="min-w-0 rounded-2xl border border-ink/10 bg-sand/50 p-4">
          <div className="flex items-center justify-between gap-3">
            <div>
              <p className="break-words font-semibold">{document.fileName}</p>
              <p className="text-xs uppercase tracking-[0.2em] text-ink/45">{formatDocumentTypeLabel(document.documentType)}</p>
            </div>
          </div>
          <p className="mt-3 whitespace-pre-wrap break-words text-sm text-ink/75">{document.rawText}</p>
        </article>
      ))}
    </div>
  );
}
