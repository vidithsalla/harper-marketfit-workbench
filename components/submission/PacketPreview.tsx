import Link from "next/link";
import { StatusBadge } from "@/components/ui/status-badge";

type PacketPreviewProps = {
  submissionId: string;
  packet:
    | {
        status: string;
        packetMarkdown: string;
      }
    | null;
};

export function PacketPreview({ submissionId, packet }: PacketPreviewProps) {
  if (!packet) {
    return (
      <div className="rounded-2xl border border-dashed border-ink/20 p-5 text-sm text-ink/70">
        No packet has been generated yet. Run analysis first to assemble the underwriter-facing packet and evidence appendix.
      </div>
    );
  }

  return (
    <div className="min-w-0 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <StatusBadge value={packet.status} />
        <Link href={`/submissions/${submissionId}/packet`} className="text-sm font-medium text-pine">
          Open full packet
        </Link>
      </div>
      <pre className="max-h-[28rem] overflow-auto whitespace-pre-wrap break-words rounded-2xl bg-sand/60 p-4 text-sm leading-7 text-ink/75">
        {packet.packetMarkdown}
      </pre>
    </div>
  );
}
