import { z } from "zod";

export const appetiteRuleSchema = z.object({
  ruleKey: z.string(),
  kind: z.string(),
  condition: z.record(z.unknown()),
  failReason: z.string().optional(),
  weight: z.number().optional(),
  reason: z.string().optional()
});

export const appetiteCardSchema = z.object({
  marketCode: z.string(),
  marketName: z.string(),
  marketType: z.string(),
  coverageLines: z.array(z.string()),
  allowedIndustries: z.array(z.string()),
  allowedStates: z.array(z.string()),
  hardRules: z.array(appetiteRuleSchema),
  softPreferences: z.array(appetiteRuleSchema)
});

export const marketMatchSchema = z.object({
  marketCode: z.string(),
  marketName: z.string(),
  eligibilityStatus: z.enum(["eligible", "needs_info", "ineligible"]),
  hardFailReasons: z.array(z.string()),
  requiredNextItems: z.array(z.string()),
  softScore: z.number(),
  softSignals: z.array(
    z.object({
      signal: z.string(),
      weight: z.number(),
      reason: z.string()
    })
  ),
  rank: z.number().int().nullable(),
  rationale: z.string()
});

export type AppetiteCard = z.infer<typeof appetiteCardSchema>;
export type MarketMatch = z.infer<typeof marketMatchSchema>;
