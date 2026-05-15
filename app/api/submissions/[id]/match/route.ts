import { NextResponse } from "next/server";
import { ensureSchema } from "@/lib/db/client";
import { runMatching } from "@/lib/services/matcher";

export async function POST(_: Request, { params }: { params: Promise<{ id: string }> }) {
  await ensureSchema();
  const { id } = await params;
  const result = await runMatching(id);
  return NextResponse.json(result);
}
