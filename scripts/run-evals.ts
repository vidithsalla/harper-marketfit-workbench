import { runEvalSuite } from "@/lib/services/eval-runner";

async function main() {
  const summary = await runEvalSuite();
  console.log(`Ran ${summary.caseCount} eval cases in deterministic mode.`);
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});

export {};
