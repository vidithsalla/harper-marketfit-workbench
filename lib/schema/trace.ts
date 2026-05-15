import { z } from "zod";

export const traceEventSchema = z.object({
  submissionId: z.string(),
  stage: z.string(),
  status: z.enum(["started", "completed", "failed", "needs_review"]),
  inputSummary: z.record(z.unknown()),
  outputSummary: z.record(z.unknown()),
  modelConfig: z.record(z.unknown()).nullable().optional(),
  latencyMs: z.number().int().nullable().optional(),
  createdAt: z.string()
});

export type TraceEvent = z.infer<typeof traceEventSchema>;
