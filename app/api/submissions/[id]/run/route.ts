import { NextResponse } from "next/server";
import { ensureSchema } from "@/lib/db/client";
import { runFullPipeline } from "@/lib/services/pipeline";

export async function POST(_: Request, { params }: { params: Promise<{ id: string }> }) {
  await ensureSchema();
  try {
    const { id } = await params;
    const result = await runFullPipeline(id);
    return NextResponse.json({ ok: true, result });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "The pipeline could not be completed for this submission." },
      { status: 500 }
    );
  }
}
