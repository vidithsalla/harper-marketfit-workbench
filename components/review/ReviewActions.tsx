"use client";

import { useRouter } from "next/navigation";
import { FormEvent, useState } from "react";
import { formatFieldLabel, formatStatusLabel } from "@/lib/utils/display";

type ReviewActionsProps = {
  submissionId: string;
  fields: Array<{ fieldKey: string; rawValue: string | null }>;
  packetStatus: string | null;
};

export function ReviewActions({ submissionId, fields, packetStatus }: ReviewActionsProps) {
  const router = useRouter();
  const [fieldKey, setFieldKey] = useState(fields[0]?.fieldKey ?? "");
  const [fieldValue, setFieldValue] = useState(fields[0]?.rawValue ?? "");
  const [comment, setComment] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function submit(action: "override_field" | "approve_packet" | "escalate_packet", event?: FormEvent) {
    event?.preventDefault();
    setBusy(true);
    setError(null);
    try {
      const response = await fetch(`/api/submissions/${submissionId}/review`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action,
          fieldKey,
          value: fieldValue,
          comment
        })
      });
      if (!response.ok) {
        const payload = (await response.json().catch(() => ({}))) as { error?: string };
        throw new Error(payload.error ?? "The review action could not be completed.");
      }
      router.refresh();
      setComment("");
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "The review action could not be completed.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="space-y-4">
      <form onSubmit={(event) => submit("override_field", event)} className="space-y-3 rounded-2xl border border-ink/10 p-4">
        <p className="font-semibold">Override field</p>
        {fields.length === 0 ? (
          <p className="text-sm text-ink/70">No extracted fields are available yet. Run analysis first, then return here to record a reviewer correction.</p>
        ) : null}
        <select
          className="w-full rounded-xl border border-ink/15 px-3 py-2"
          value={fieldKey}
          onChange={(event) => {
            setFieldKey(event.target.value);
            const next = fields.find((field) => field.fieldKey === event.target.value);
            setFieldValue(next?.rawValue ?? "");
          }}
        >
          {fields.map((field) => (
            <option key={field.fieldKey} value={field.fieldKey}>
              {formatFieldLabel(field.fieldKey)}
            </option>
          ))}
        </select>
        <input
          className="w-full rounded-xl border border-ink/15 px-3 py-2"
          value={fieldValue}
          onChange={(event) => setFieldValue(event.target.value)}
          placeholder="Corrected value"
        />
        <textarea
          className="min-h-24 w-full rounded-xl border border-ink/15 px-3 py-2"
          value={comment}
          onChange={(event) => setComment(event.target.value)}
          placeholder="Reviewer note"
        />
        <p className="text-sm text-ink/65">
          This stores a reviewer correction for {fieldKey ? formatFieldLabel(fieldKey).toLowerCase() : "the selected field"} and records it as a future regression check.
        </p>
        <button disabled={busy || !fieldKey || fields.length === 0} className="rounded-full bg-ink px-4 py-2 text-sm text-white disabled:opacity-60">
          {busy ? "Saving override..." : "Save override"}
        </button>
      </form>

      <div className="rounded-2xl border border-ink/10 p-4">
        <p className="font-semibold">Packet decision</p>
        <p className="mt-1 text-sm text-ink/70">
          Current packet status: {packetStatus ? formatStatusLabel(packetStatus) : "No packet generated yet"}
        </p>
        <textarea
          className="mt-3 min-h-24 w-full rounded-xl border border-ink/15 px-3 py-2"
          value={comment}
          onChange={(event) => setComment(event.target.value)}
          placeholder="Approval or escalation comment"
        />
        <div className="mt-3 flex gap-3">
          <button
            type="button"
            onClick={() => submit("approve_packet")}
            disabled={busy || !packetStatus}
            className="rounded-full bg-pine px-4 py-2 text-sm text-white disabled:opacity-60"
          >
            {busy ? "Submitting..." : "Approve packet"}
          </button>
          <button
            type="button"
            onClick={() => submit("escalate_packet")}
            disabled={busy || !packetStatus}
            className="rounded-full bg-rust px-4 py-2 text-sm text-white disabled:opacity-60"
          >
            {busy ? "Submitting..." : "Escalate packet"}
          </button>
        </div>
      </div>
      {error ? <p className="text-sm text-red-700">{error}</p> : null}
    </div>
  );
}
