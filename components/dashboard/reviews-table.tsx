import { CheckCircle2 } from "lucide-react";
import { useFormatter, useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { recentReviews, type RecentReview } from "@/lib/mock-dashboard-data";

const CATEGORY_STYLES: Record<RecentReview["categoryColor"], string> = {
  blue: "bg-sky-50 text-sky-700",
  purple: "bg-violet-50 text-violet-700",
  orange: "bg-orange-50 text-orange-700",
  pink: "bg-rose-50 text-rose-700",
};

const SOURCE_STYLES: Record<RecentReview["source"], { label: string; className: string }> = {
  google: { label: "G", className: "bg-white text-[#4285F4] border border-gray-200" },
  trustpilot: { label: "★", className: "bg-emerald-500 text-white" },
  manual: { label: "★", className: "bg-amber-400 text-white" },
};

export function RecentReviewsTable() {
  const t = useTranslations("dashboard.reviews");
  const format = useFormatter();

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
            {recentReviews.map((review) => {
              const source = SOURCE_STYLES[review.source];
              return (
                <tr key={review.id}>
                  <td className="max-w-[260px] py-3 pe-4">
                    <div className="flex items-start gap-2.5">
                      <span
                        className={`mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-[11px] font-bold ${source.className}`}
                      >
                        {source.label}
                      </span>
                      <div className="min-w-0">
                        <p className="text-sm font-medium text-gray-900">{review.customer}</p>
                        <p className="truncate text-xs text-gray-400">&ldquo;{review.quote}&rdquo;</p>
                      </div>
                    </div>
                  </td>
                  <td className="py-3 pe-4">
                    <span
                      className={`inline-flex whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-medium ${CATEGORY_STYLES[review.categoryColor]}`}
                    >
                      {t(`categories.${review.categoryKey}`)}
                    </span>
                  </td>
                  <td className="py-3 pe-4">
                    <span className="inline-flex items-center gap-1.5 whitespace-nowrap text-sm text-emerald-600">
                      <CheckCircle2 className="h-4 w-4" strokeWidth={2} />
                      {t("sentimentPositive")}
                    </span>
                  </td>
                  <td className="py-3 pe-4 text-sm text-gray-500">
                    {format.dateTime(new Date(review.date), { year: "numeric", month: "short", day: "numeric" })}
                  </td>
                  <td className="py-3">
                    <span className="inline-flex whitespace-nowrap rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-medium text-emerald-700">
                      {t("statusPublished")}
                    </span>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
