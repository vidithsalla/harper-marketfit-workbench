"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

type DocumentInput = {
  fileName: string;
  documentType: string;
  rawText: string;
};

const industryOptions = [
  { value: "ai_software", label: "AI software" },
  { value: "trucking", label: "Trucking / fleet" },
  { value: "daycare", label: "Daycare / care provider" },
  { value: "digital_services", label: "Digital services" }
];

export function NewSubmissionForm() {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [documents, setDocuments] = useState<DocumentInput[]>([]);
  const [transcriptEnabled, setTranscriptEnabled] = useState(true);
  const [transcriptFileName, setTranscriptFileName] = useState("intake_call.txt");
  const [transcriptText, setTranscriptText] = useState("");
  const [form, setForm] = useState({
    businessName: "",
    entityType: "",
    states: "",
    revenueBand: "",
    employeeCount: "",
    industryClass: "ai_software",
    requestedLines: "",
    operationsSummary: "",
    priorCoverageStatus: "",
    lossHistorySummary: ""
  });

  async function submit() {
    setBusy(true);
    setError(null);
    try {
      const response = await fetch("/api/submissions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          intake: {
            businessName: form.businessName,
            entityType: form.entityType,
            states: form.states.split(",").map((item) => item.trim()).filter(Boolean),
            revenueBand: form.revenueBand,
            employeeCount: form.employeeCount ? Number(form.employeeCount) : null,
            industryClass: form.industryClass,
            requestedLines: form.requestedLines.split(",").map((item) => item.trim()).filter(Boolean),
            operationsSummary: form.operationsSummary,
            priorCoverageStatus: form.priorCoverageStatus,
            lossHistorySummary: form.lossHistorySummary
          },
          documents: documents.filter((document) => document.fileName.trim() && document.rawText.trim()),
          transcript:
            transcriptEnabled && transcriptText.trim()
              ? {
                  fileName: transcriptFileName.trim() || "intake_call.txt",
                  rawText: transcriptText
                }
              : null
        })
      });

      if (!response.ok) {
        const payload = (await response.json()) as { error?: string };
        throw new Error(payload.error ?? "Unable to create submission");
      }

      const payload = (await response.json()) as { submissionId: string };
      router.push(`/submissions/${payload.submissionId}`);
      router.refresh();
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Unable to create submission");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <Field label="Business name">
          <input className="w-full rounded-xl border border-ink/15 px-3 py-2" value={form.businessName} onChange={(event) => setForm({ ...form, businessName: event.target.value })} />
        </Field>
        <Field label="Entity type">
          <input className="w-full rounded-xl border border-ink/15 px-3 py-2" value={form.entityType} onChange={(event) => setForm({ ...form, entityType: event.target.value })} />
        </Field>
        <Field label="States">
          <input className="w-full rounded-xl border border-ink/15 px-3 py-2" placeholder="CA, NY, TX" value={form.states} onChange={(event) => setForm({ ...form, states: event.target.value })} />
        </Field>
        <Field label="Revenue band">
          <input className="w-full rounded-xl border border-ink/15 px-3 py-2" placeholder="$1M-$5M" value={form.revenueBand} onChange={(event) => setForm({ ...form, revenueBand: event.target.value })} />
        </Field>
        <Field label="Employee count">
          <input className="w-full rounded-xl border border-ink/15 px-3 py-2" value={form.employeeCount} onChange={(event) => setForm({ ...form, employeeCount: event.target.value })} />
        </Field>
        <Field label="Industry class">
          <select className="w-full rounded-xl border border-ink/15 px-3 py-2" value={form.industryClass} onChange={(event) => setForm({ ...form, industryClass: event.target.value })}>
            {industryOptions.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </Field>
        <Field label="Requested lines" className="md:col-span-2">
          <input className="w-full rounded-xl border border-ink/15 px-3 py-2" placeholder="Tech E&O, Cyber, General Liability" value={form.requestedLines} onChange={(event) => setForm({ ...form, requestedLines: event.target.value })} />
        </Field>
        <Field label="Operations summary" className="md:col-span-2">
          <textarea className="min-h-28 w-full rounded-xl border border-ink/15 px-3 py-2" value={form.operationsSummary} onChange={(event) => setForm({ ...form, operationsSummary: event.target.value })} />
        </Field>
        <Field label="Prior coverage status" className="md:col-span-2">
          <textarea className="min-h-24 w-full rounded-xl border border-ink/15 px-3 py-2" value={form.priorCoverageStatus} onChange={(event) => setForm({ ...form, priorCoverageStatus: event.target.value })} />
        </Field>
        <Field label="Loss history summary" className="md:col-span-2">
          <textarea className="min-h-24 w-full rounded-xl border border-ink/15 px-3 py-2" value={form.lossHistorySummary} onChange={(event) => setForm({ ...form, lossHistorySummary: event.target.value })} />
        </Field>
      </div>

      <section className="space-y-4 rounded-3xl border border-ink/10 bg-sand/50 p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-xs uppercase tracking-[0.22em] text-pine">Documents</p>
            <h3 className="mt-1 text-lg font-semibold">Document-like text artifacts</h3>
            <p className="mt-2 max-w-2xl text-sm text-ink/70">
              Add supporting submission text if you have it. Leaving this empty is okay; blank entries are ignored until you add content.
            </p>
          </div>
          <button
            type="button"
            className="rounded-full border border-ink/15 px-4 py-2 text-sm"
            onClick={() => setDocuments([...documents, { fileName: `supporting_doc_${documents.length + 1}.txt`, documentType: "supporting_doc", rawText: "" }])}
          >
            Add document
          </button>
        </div>
        <div className="space-y-4">
          {documents.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-ink/20 bg-white p-5 text-sm text-ink/70">
              No documents added yet. Use “Add document” to attach operations notes, applications, loss runs, or other supporting text.
            </div>
          ) : (
            documents.map((document, index) => (
              <div key={index} className="grid grid-cols-1 gap-3 rounded-2xl border border-ink/10 bg-white p-4 md:grid-cols-[0.8fr_0.6fr]">
                <Field label="Document name">
                  <input
                    className="w-full rounded-xl border border-ink/15 px-3 py-2"
                    value={document.fileName}
                    onChange={(event) => {
                      const next = [...documents];
                      next[index] = { ...next[index], fileName: event.target.value };
                      setDocuments(next);
                    }}
                  />
                </Field>
                <Field label="Document type">
                  <input
                    className="w-full rounded-xl border border-ink/15 px-3 py-2"
                    value={document.documentType}
                    onChange={(event) => {
                      const next = [...documents];
                      next[index] = { ...next[index], documentType: event.target.value };
                      setDocuments(next);
                    }}
                  />
                </Field>
                <Field label="Body text" className="md:col-span-2">
                  <textarea
                    className="min-h-28 w-full rounded-xl border border-ink/15 px-3 py-2"
                    value={document.rawText}
                    onChange={(event) => {
                      const next = [...documents];
                      next[index] = { ...next[index], rawText: event.target.value };
                      setDocuments(next);
                    }}
                  />
                </Field>
                <div className="md:col-span-2">
                  <button
                    type="button"
                    className="rounded-full border border-ink/15 px-4 py-2 text-sm text-ink/75"
                    onClick={() => setDocuments(documents.filter((_, itemIndex) => itemIndex !== index))}
                  >
                    Remove document
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </section>

      <section className="space-y-4 rounded-3xl border border-ink/10 bg-white p-5">
        <div className="flex items-center gap-3">
          <input id="transcript_enabled" type="checkbox" checked={transcriptEnabled} onChange={(event) => setTranscriptEnabled(event.target.checked)} />
          <label htmlFor="transcript_enabled" className="text-sm font-medium">
            Add transcript text
          </label>
        </div>
        {transcriptEnabled ? (
          <div className="grid grid-cols-1 gap-3">
            <Field label="Transcript name">
              <input className="w-full rounded-xl border border-ink/15 px-3 py-2" value={transcriptFileName} onChange={(event) => setTranscriptFileName(event.target.value)} />
            </Field>
            <Field label="Transcript body">
              <textarea className="min-h-32 w-full rounded-xl border border-ink/15 px-3 py-2" value={transcriptText} onChange={(event) => setTranscriptText(event.target.value)} />
            </Field>
          </div>
        ) : null}
      </section>

      {error ? <p className="text-sm text-red-700">{error}</p> : null}

      <div className="flex flex-wrap gap-3">
        <button type="button" disabled={busy} onClick={submit} className="rounded-full bg-ink px-5 py-2.5 text-sm text-white disabled:opacity-60">
          {busy ? "Creating submission..." : "Create submission"}
        </button>
        <p className="self-center text-sm text-ink/65">You can create an intake-only submission and enrich it later with documents or a transcript.</p>
      </div>
    </div>
  );
}

function Field({ label, children, className }: { label: string; children: React.ReactNode; className?: string }) {
  return (
    <label className={className}>
      <span className="mb-2 block text-xs uppercase tracking-[0.18em] text-ink/50">{label}</span>
      {children}
    </label>
  );
}
