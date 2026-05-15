import { NextResponse } from "next/server";
import { runEvalSuite } from "@/lib/services/eval-runner";

export async function POST() {
  const summary = await runEvalSuite();
  return NextResponse.json(summary);
}
