import { ensureSchema, getDbMode } from "@/lib/db/client";

async function main() {
  await ensureSchema();
  console.log(`Schema ensured using ${getDbMode()}.`);
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
