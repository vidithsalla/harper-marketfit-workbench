"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

export function RunPipelineButton({ submissionId }: { submissionId: string }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  return (
    <div className="flex flex-col items-start gap-2">
      <button
        type="button"
        disabled={busy}
        onClick={async () => {
          setBusy(true);
          setError(null);
          try {
            const response = await fetch(`/api/submissions/${submissionId}/run`, { method: "POST" });
            if (!response.ok) {
              const payload = (await response.json().catch(() => ({}))) as { error?: string };
              throw new Error(payload.error ?? "Analysis could not be completed.");
            }
            router.refresh();
          } catch (caught) {
            setError(caught instanceof Error ? caught.message : "Analysis could not be completed.");
          } finally {
            setBusy(false);
          }
        }}
        className="rounded-full bg-pine px-4 py-2 text-sm text-white disabled:opacity-60"
      >
        {busy ? "Running analysis..." : "Rerun analysis"}
      </button>
      {error ? <p className="max-w-xs text-sm text-red-700">{error}</p> : null}
    </div>
  );
}
