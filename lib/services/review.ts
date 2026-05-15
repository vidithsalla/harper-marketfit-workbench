import { and, eq } from "drizzle-orm";
import { getDb } from "@/lib/db/client";
import { extractedFields, packets } from "@/lib/db/schema";
import { makeId, nowIso, repo } from "@/lib/db/repositories";
import { appendTrace } from "@/lib/services/trace";

export async function overrideField(args: {
  submissionId: string;
  fieldKey: string;
  value: string;
  comment: string;
}) {
  const snapshot = await repo.getSubmission(args.submissionId);
  if (!snapshot) throw new Error("Submission not found");
  const current = snapshot.fields.find((field) => field.fieldKey === args.fieldKey);
  if (!current) throw new Error("Field not found");

  const db = getDb();
  await db
    .update(extractedFields)
    .set({
      rawValue: args.value,
      normalizedValueJson: JSON.stringify(args.value),
      status: "overridden",
      confidence: 100,
      reviewedAt: nowIso()
    })
    .where(and(eq(extractedFields.submissionId, args.submissionId), eq(extractedFields.fieldKey, args.fieldKey)));

  await repo.addReviewEvent({
    id: makeId("review"),
    submissionId: args.submissionId,
    actorRole: "reviewer",
    action: "override_field",
    targetType: "field",
    targetId: args.fieldKey,
    before: current,
    after: { ...current, rawValue: args.value, normalizedValue: args.value, status: "overridden", confidence: 100 },
    comment: args.comment,
    createdAt: nowIso()
  });

  await appendTrace({
    submissionId: args.submissionId,
    stage: "review_field_overridden",
    status: "completed",
    inputSummary: { fieldKey: args.fieldKey },
    outputSummary: { value: args.value }
  });
}

export async function approvePacket(args: { submissionId: string; comment?: string }) {
  const snapshot = await repo.getSubmission(args.submissionId);
  if (!snapshot || !snapshot.packet) throw new Error("Packet not found");
  const db = getDb();
  await db.update(packets).set({ status: "approved" }).where(eq(packets.submissionId, args.submissionId));
  await repo.addReviewEvent({
    id: makeId("review"),
    submissionId: args.submissionId,
    actorRole: "reviewer",
    action: "approve_packet",
    targetType: "packet",
    targetId: snapshot.packet.id,
    before: { status: snapshot.packet.status },
    after: { status: "approved" },
    comment: args.comment ?? null,
    createdAt: nowIso()
  });
  await appendTrace({
    submissionId: args.submissionId,
    stage: "review_packet_approved",
    status: "completed",
    inputSummary: { priorStatus: snapshot.packet.status },
    outputSummary: { status: "approved" }
  });
}

export async function escalatePacket(args: { submissionId: string; comment: string }) {
  const snapshot = await repo.getSubmission(args.submissionId);
  if (!snapshot || !snapshot.packet) throw new Error("Packet not found");
  const db = getDb();
  await db.update(packets).set({ status: "escalated" }).where(eq(packets.submissionId, args.submissionId));
  await repo.addReviewEvent({
    id: makeId("review"),
    submissionId: args.submissionId,
    actorRole: "reviewer",
    action: "escalate_packet",
    targetType: "packet",
    targetId: snapshot.packet.id,
    before: { status: snapshot.packet.status },
    after: { status: "escalated" },
    comment: args.comment,
    createdAt: nowIso()
  });
  await appendTrace({
    submissionId: args.submissionId,
    stage: "review_packet_escalated",
    status: "needs_review",
    inputSummary: { priorStatus: snapshot.packet.status },
    outputSummary: { status: "escalated", comment: args.comment }
  });
}
