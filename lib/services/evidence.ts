import { chunkText } from "@/lib/utils/chunk-text";
import { normalizeText } from "@/lib/utils/normalize";
import { EvidenceLink } from "@/lib/schema/risk-profile";

type SubmissionDocument = {
  id: string;
  submissionId: string;
  documentType: string;
  fileName: string;
  rawText: string;
  normalizedText: string;
};

export function buildChunks(documents: SubmissionDocument[]) {
  return documents.flatMap((document) =>
    chunkText({
      documentId: document.id,
      submissionId: document.submissionId,
      text: document.rawText
    })
  );
}

export function findEvidence(
  documents: SubmissionDocument[],
  matcher: {
    quote?: string;
    includes?: string;
    documentType?: string;
    confidence?: number;
  }
): EvidenceLink[] {
  const candidates = matcher.documentType
    ? documents.filter((document) => document.documentType === matcher.documentType)
    : documents;

  const needle = normalizeText(matcher.quote ?? matcher.includes ?? "");
  if (!needle) return [];

  const links: EvidenceLink[] = [];
  for (const document of candidates) {
    const haystack = document.normalizedText || normalizeText(document.rawText);
    const index = haystack.indexOf(needle);
    if (index >= 0) {
      links.push({
        documentId: document.id,
        documentType: document.documentType,
        fileName: document.fileName,
        quote: matcher.quote ?? matcher.includes ?? "",
        charStart: index,
        charEnd: index + needle.length,
        confidence: matcher.confidence ?? 90
      });
    }
  }

  return links;
}

export function evidenceIsValid(evidence: EvidenceLink[], documents: SubmissionDocument[]) {
  return evidence.every((link) => {
    const document = documents.find((item) => item.id === link.documentId);
    if (!document) return false;
    const normalizedQuote = normalizeText(link.quote);
    if (!normalizedQuote) return false;
    return (document.normalizedText || normalizeText(document.rawText)).includes(normalizedQuote);
  });
}
