import { z } from "zod";

export const evidenceLinkSchema = z.object({
  documentId: z.string(),
  documentType: z.string().optional(),
  fileName: z.string().optional(),
  chunkId: z.string().optional(),
  quote: z.string(),
  charStart: z.number().int().nonnegative(),
  charEnd: z.number().int().nonnegative(),
  confidence: z.number().int().min(0).max(100).optional()
});

export const fieldStatusSchema = z.enum([
  "supported",
  "missing",
  "unsupported",
  "low_confidence",
  "contradicted",
  "reviewed",
  "overridden"
]);

export const riskFieldSchema = z.object({
  fieldKey: z.string(),
  fieldPath: z.string(),
  rawValue: z.string().nullable().optional(),
  normalizedValue: z.unknown().optional(),
  status: fieldStatusSchema,
  confidence: z.number().int().min(0).max(100),
  evidence: z.array(evidenceLinkSchema)
});

export const riskProfileSchema = z.object({
  submissionId: z.string(),
  fields: z.record(riskFieldSchema),
  openQuestions: z.array(z.string()),
  blockers: z.array(z.string())
});

export type EvidenceLink = z.infer<typeof evidenceLinkSchema>;
export type FieldStatus = z.infer<typeof fieldStatusSchema>;
export type RiskField = z.infer<typeof riskFieldSchema>;
export type RiskProfile = z.infer<typeof riskProfileSchema>;
