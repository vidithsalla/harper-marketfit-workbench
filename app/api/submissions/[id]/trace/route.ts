import { NextResponse } from "next/server";
import { ensureSchema } from "@/lib/db/client";
import { repo } from "@/lib/db/repositories";

export async function GET(_: Request, { params }: { params: Promise<{ id: string }> }) {
  await ensureSchema();
  const { id } = await params;
  const submission = await repo.getSubmission(id);
  if (!submission) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }
  return NextResponse.json({ traces: submission.traces });
}
