import { NextResponse } from "next/server";
import { ensureSchema } from "@/lib/db/client";
import { runExtraction } from "@/lib/services/extraction";

export async function POST(_: Request, { params }: { params: Promise<{ id: string }> }) {
  await ensureSchema();
  const { id } = await params;
  const result = await runExtraction(id);
  return NextResponse.json(result);
}
