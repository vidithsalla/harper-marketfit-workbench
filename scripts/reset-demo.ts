import { ensureSchema } from "@/lib/db/client";
import { repo } from "@/lib/db/repositories";

async function main() {
  await ensureSchema();
  await repo.clearAll({ preserveEvalRuns: true });
  console.log("Demo data cleared while preserving latest eval runs. Run `npm run db:seed` to reload the hero cases.");
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});

export {};
