import { repo } from "@/lib/db/repositories";
import { runExtraction } from "@/lib/services/extraction";
import { runReadiness } from "@/lib/services/readiness";
import { runMatching } from "@/lib/services/matcher";
import { generatePacket } from "@/lib/services/packet";

export async function runFullPipeline(submissionId: string) {
  await repo.clearTraces(submissionId);
  const extraction = await runExtraction(submissionId);
  const readiness = await runReadiness(submissionId);
  const matches = await runMatching(submissionId);
  const packet = await generatePacket(submissionId);
  return { extraction, readiness, matches, packet };
}
