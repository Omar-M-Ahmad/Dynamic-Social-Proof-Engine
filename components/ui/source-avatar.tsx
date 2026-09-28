import type { ReviewSource } from "@/lib/demo/types";

const SOURCE_STYLES: Record<ReviewSource, { label: string; className: string }> = {
  google: { label: "G", className: "bg-white text-[#4285F4] border border-gray-200" },
  trustpilot: { label: "\u2605", className: "bg-emerald-500 text-white" },
  manual: { label: "\u2605", className: "bg-amber-400 text-white" },
};

export function SourceAvatar({ source }: { source: ReviewSource }) {
  const style = SOURCE_STYLES[source];
  return (
    <span
      className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-[11px] font-bold ${style.className}`}
    >
      {style.label}
    </span>
  );
}
