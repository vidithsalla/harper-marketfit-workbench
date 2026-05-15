import { NextResponse } from "next/server";
import { ensureSchema } from "@/lib/db/client";
import { runReadiness } from "@/lib/services/readiness";

export async function POST(_: Request, { params }: { params: Promise<{ id: string }> }) {
  await ensureSchema();
  const { id } = await params;
  const result = await runReadiness(id);
  return NextResponse.json(result);
}
