import { NextResponse } from "next/server";
import { ensureSchema } from "@/lib/db/client";
import { repo } from "@/lib/db/repositories";

export async function GET() {
  await ensureSchema();
  const latest = await repo.latestEvalRun();
  return NextResponse.json({ latest });
}
