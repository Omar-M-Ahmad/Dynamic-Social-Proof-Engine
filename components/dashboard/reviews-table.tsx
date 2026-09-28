"use client";

import { useFormatter, useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { useDemoStore } from "@/lib/demo/store";
import { CategoryBadge } from "@/components/ui/category-badge";
import { SentimentBadge, TaggingStatusBadge } from "@/components/ui/status-badges";
import { SourceAvatar } from "@/components/ui/source-avatar";

const RECENT_REVIEWS_LIMIT = 4;

export function RecentReviewsTable() {
  const t = useTranslations("dashboard.reviews");
  const format = useFormatter();
  const { state } = useDemoStore();
  const reviews = state.reviews.slice(0, RECENT_REVIEWS_LIMIT);

  return (
    <div className="rounded-xl border border-gray-100 bg-white p-4 sm:p-5">
      <div className="mb-4 flex items-center justify-between">
        <h2 className="text-[15px] font-semibold text-gray-900">{t("title")}</h2>
        <Link
          href="/dashboard/reviews"
          className="text-sm font-medium text-brand-600 hover:text-brand-600/80"
        >
          {t("viewAll")}
        </Link>
      </div>

      <div className="-mx-4 overflow-x-auto px-4 sm:mx-0 sm:px-0">
        <table className="w-full min-w-[560px] border-collapse text-start">
          <thead>
            <tr className="text-xs text-gray-400">
              <th className="pb-3 text-start font-medium">{t("columns.customer")}</th>
              <th className="pb-3 text-start font-medium">{t("columns.category")}</th>
              <th className="pb-3 text-start font-medium">{t("columns.sentiment")}</th>
              <th className="pb-3 text-start font-medium">{t("columns.date")}</th>
              <th className="pb-3 text-start font-medium">{t("columns.status")}</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-50">
            {reviews.map((review) => (
              <tr key={review.id}>
                <td className="max-w-[260px] py-3 pe-4">
                  <div className="flex items-start gap-2.5">
                    <SourceAvatar source={review.source} />
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-gray-900">{review.customer}</p>
                      <p className="truncate text-xs text-gray-400">&ldquo;{review.quote}&rdquo;</p>
                    </div>
                  </div>
                </td>
                <td className="py-3 pe-4">
                  {review.categoryKey ? <CategoryBadge categoryKey={review.categoryKey} /> : null}
                </td>
                <td className="py-3 pe-4">
                  <SentimentBadge sentiment={review.sentiment} />
                </td>
                <td className="py-3 pe-4 text-sm text-gray-500">
                  {format.dateTime(new Date(review.createdAt), {
                    year: "numeric",
                    month: "short",
                    day: "numeric",
                  })}
                </td>
                <td className="py-3">
                  <TaggingStatusBadge status={review.taggingStatus} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
