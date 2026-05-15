import { makeId, nowIso, repo } from "@/lib/db/repositories";

export async function appendTrace(input: {
  submissionId: string;
  stage: string;
  status: "started" | "completed" | "failed" | "needs_review";
  inputSummary: Record<string, unknown>;
  outputSummary: Record<string, unknown>;
  modelConfig?: Record<string, unknown> | null;
  latencyMs?: number | null;
}) {
  await repo.addTrace(input.submissionId, {
    id: makeId("trace"),
    stage: input.stage,
    status: input.status,
    inputSummary: input.inputSummary,
    outputSummary: input.outputSummary,
    modelConfig: input.modelConfig ?? null,
    latencyMs: input.latencyMs ?? null,
    createdAt: nowIso()
  });
}
