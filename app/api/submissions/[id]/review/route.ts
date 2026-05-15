import { NextResponse } from "next/server";
import { ensureSchema } from "@/lib/db/client";
import { approvePacket, escalatePacket, overrideField } from "@/lib/services/review";

export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) {
  await ensureSchema();
  try {
    const { id } = await params;
    const body = (await request.json()) as {
      action: "override_field" | "approve_packet" | "escalate_packet";
      fieldKey?: string;
      value?: string;
      comment?: string;
    };

    if (body.action === "override_field") {
      if (!body.fieldKey || body.value === undefined) {
        return NextResponse.json({ error: "A field and corrected value are required to save a reviewer override." }, { status: 400 });
      }
      await overrideField({
        submissionId: id,
        fieldKey: body.fieldKey,
        value: body.value,
        comment: body.comment ?? "Reviewer override"
      });
    }

    if (body.action === "approve_packet") {
      await approvePacket({ submissionId: id, comment: body.comment });
    }

    if (body.action === "escalate_packet") {
      await escalatePacket({ submissionId: id, comment: body.comment ?? "Escalated for further review" });
    }

    return NextResponse.json({ ok: true });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "The review action could not be completed." },
      { status: 500 }
    );
  }
}
