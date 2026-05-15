import { z } from "zod";

export const evalCaseSchema = z.object({
  id: z.string(),
  family: z.enum(["technology", "fleet", "care_provider"]),
  difficulty: z.enum(["clean", "incomplete", "contradictory", "out_of_appetite"]),
  intake: z.record(z.unknown()),
  documents: z.array(
    z.object({
      id: z.string(),
      documentType: z.string(),
      fileName: z.string(),
      rawText: z.string(),
      normalizedText: z.string()
    })
  ),
  gold: z.object({
    requiredFields: z.record(z.unknown()),
    missingItems: z.array(z.string()),
    topMarkets: z.array(z.string()),
    packetChecklist: z.array(z.string()),
    expectedFailureReason: z.string().optional()
  })
});

export type EvalCase = z.infer<typeof evalCaseSchema>;
