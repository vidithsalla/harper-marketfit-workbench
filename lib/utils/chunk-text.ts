import { makeId } from "@/lib/db/repositories";

export type ChunkInput = {
  documentId: string;
  submissionId: string;
  text: string;
};

export function chunkText({ documentId, submissionId, text }: ChunkInput) {
  const maxLength = 360;
  const chunks: Array<{
    id: string;
    documentId: string;
    submissionId: string;
    chunkIndex: number;
    text: string;
    charStart: number;
    charEnd: number;
    metadata: Record<string, unknown>;
  }> = [];

  let cursor = 0;
  let chunkIndex = 0;
  while (cursor < text.length) {
    const slice = text.slice(cursor, cursor + maxLength);
    chunks.push({
      id: makeId("chunk"),
      documentId,
      submissionId,
      chunkIndex,
      text: slice,
      charStart: cursor,
      charEnd: cursor + slice.length,
      metadata: {}
    });
    cursor += slice.length;
    chunkIndex += 1;
  }

  return chunks;
}
