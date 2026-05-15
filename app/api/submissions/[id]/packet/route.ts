import { NextResponse } from "next/server";
import { ensureSchema } from "@/lib/db/client";
import { generatePacket } from "@/lib/services/packet";

export async function POST(_: Request, { params }: { params: Promise<{ id: string }> }) {
  await ensureSchema();
  const { id } = await params;
  const result = await generatePacket(id);
  return NextResponse.json(result);
}
