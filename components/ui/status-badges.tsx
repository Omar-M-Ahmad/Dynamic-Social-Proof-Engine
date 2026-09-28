import { AlertTriangle, CheckCircle2, Clock3 } from "lucide-react";
import { useTranslations } from "next-intl";
import type { Sentiment, TaggingStatus } from "@/lib/demo/types";
import type { AiTaggingStatus } from "@/lib/types";

/** Accepts the demo's 2-state status and the real pipeline's 4-state status. */
export function TaggingStatusBadge({ status }: { status: TaggingStatus | AiTaggingStatus }) {
  const t = useTranslations("reviewsPage.filters");

  if (status === "failed") {
    return (
      <span className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-full bg-rose-50 px-2.5 py-1 text-xs font-medium text-rose-700">
        <AlertTriangle className="h-3.5 w-3.5" />
        {t("failed")}
      </span>
    );
  }

  if (status === "pending" || status === "processing") {
    return (
      <span className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-full bg-amber-50 px-2.5 py-1 text-xs font-medium text-amber-700">
        <Clock3 className="h-3.5 w-3.5 animate-pulse" />
        {t("pending")}
      </span>
    );
  }

  return (
    <span className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-medium text-emerald-700">
      <CheckCircle2 className="h-3.5 w-3.5" />
      {t("published")}
    </span>
  );
}

export function SentimentBadge({ sentiment }: { sentiment: Sentiment | null }) {
  const t = useTranslations("dashboard.reviews");

  if (!sentiment) {
    return (
      <span className="inline-flex items-center gap-1.5 whitespace-nowrap text-sm text-gray-400">
        <Clock3 className="h-4 w-4 animate-pulse" strokeWidth={2} />
        {t("sentimentPending")}
      </span>
    );
  }

  const styles: Record<Sentiment, string> = {
    positive: "text-emerald-600",
    neutral: "text-gray-500",
    negative: "text-rose-600",
  };

  const sentimentKey = `sentiment${sentiment.charAt(0).toUpperCase()}${sentiment.slice(1)}`;

  return (
    <span className={`inline-flex items-center gap-1.5 whitespace-nowrap text-sm ${styles[sentiment]}`}>
      <CheckCircle2 className="h-4 w-4" strokeWidth={2} />
      {t(sentimentKey)}
    </span>
  );
}
