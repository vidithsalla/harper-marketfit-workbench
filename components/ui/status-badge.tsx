import clsx from "clsx";
import { formatStatusLabel } from "@/lib/utils/display";

const styles: Record<string, string> = {
  draft: "bg-fog text-ink",
  seeded: "bg-pine/10 text-pine",
  market_ready: "bg-pine/10 text-pine",
  needs_info: "bg-rust/15 text-rust",
  needs_review: "bg-amber-100 text-amber-700",
  not_market_ready: "bg-red-100 text-red-700",
  eligible: "bg-pine/10 text-pine",
  ineligible: "bg-red-100 text-red-700",
  blocker: "bg-red-100 text-red-700",
  important: "bg-amber-100 text-amber-700",
  nice_to_have: "bg-fog text-ink",
  overridden: "bg-amber-100 text-amber-700",
  contradicted: "bg-red-100 text-red-700",
  missing: "bg-rust/15 text-rust",
  low_confidence: "bg-amber-100 text-amber-700",
  unsupported: "bg-red-100 text-red-700",
  supported: "bg-pine/10 text-pine",
  reviewed: "bg-fog text-ink",
  completed: "bg-pine/10 text-pine",
  started: "bg-amber-100 text-amber-700",
  failed: "bg-red-100 text-red-700"
};

export function StatusBadge({ value }: { value: string }) {
  return (
    <span className={clsx("inline-flex rounded-full px-2.5 py-1 text-xs font-medium", styles[value] ?? "bg-fog text-ink")}>
      {formatStatusLabel(value)}
    </span>
  );
}
