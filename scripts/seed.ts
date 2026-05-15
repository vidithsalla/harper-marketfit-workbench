import { ensureSchema } from "@/lib/db/client";
import { seedDemoData } from "@/lib/data/seed-runtime";

async function main() {
  await ensureSchema();
  const result = await seedDemoData();
  console.log(`Seeded ${result.submissionCount} submissions and ${result.marketCount} markets.`);
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});

export {};
