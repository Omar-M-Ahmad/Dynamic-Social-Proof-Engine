import { CheckCircle2, Plus } from "lucide-react";
import { getTranslations } from "next-intl/server";
import { recentReviews } from "@/lib/mock-dashboard-data";

const CATEGORY_STYLES: Record<string, string> = {
  blue: "bg-sky-50 text-sky-700",
  purple: "bg-violet-50 text-violet-700",
  orange: "bg-orange-50 text-orange-700",
  pink: "bg-rose-50 text-rose-700",
};

export default async function ReviewsPage() {
  const t = await getTranslations("reviewsPage");
  const tCategories = await getTranslations("dashboard.reviews.categories");
  const tStatus = await getTranslations("dashboard.reviews");

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h1 className="text-xl font-semibold text-gray-900 sm:text-2xl">{t("title")}</h1>
          <p className="mt-1 text-sm text-gray-500">{t("subtitle")}</p>
        </div>
        <button
          type="button"
          className="flex items-center gap-2 self-start rounded-lg bg-brand-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-brand-600/90"
        >
          <Plus className="h-4 w-4" />
          {t("addReview")}
        </button>
      </div>

      <div className="flex gap-2 overflow-x-auto">
        {(["all", "pending", "published"] as const).map((filterKey, i) => (
          <button
            key={filterKey}
            type="button"
            className={`shrink-0 rounded-full px-3.5 py-1.5 text-sm font-medium ${
              i === 0 ? "bg-brand-50 text-brand-600" : "text-gray-500 hover:bg-gray-100"
            }`}
          >
            {t(`filters.${filterKey}`)}
          </button>
        ))}
      </div>

      <div className="rounded-xl border border-gray-100 bg-white p-4 sm:p-5">
        <div className="-mx-4 overflow-x-auto px-4 sm:mx-0 sm:px-0">
          <table className="w-full min-w-[640px] border-collapse text-start">
            <thead>
              <tr className="text-xs text-gray-400">
                <th className="pb-3 text-start font-medium">{t("table.customer")}</th>
                <th className="pb-3 text-start font-medium">{t("table.content")}</th>
                <th className="pb-3 text-start font-medium">{t("table.category")}</th>
                <th className="pb-3 text-start font-medium">{t("table.source")}</th>
                <th className="pb-3 text-start font-medium">{t("table.status")}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {recentReviews.map((review) => (
                <tr key={review.id}>
                  <td className="py-3 pe-4 text-sm font-medium text-gray-900">{review.customer}</td>
                  <td className="max-w-[280px] truncate py-3 pe-4 text-sm text-gray-500">
                    &ldquo;{review.quote}&rdquo;
                  </td>
                  <td className="py-3 pe-4">
                    <span
                      className={`inline-flex whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-medium ${CATEGORY_STYLES[review.categoryColor]}`}
                    >
                      {tCategories(review.categoryKey)}
                    </span>
                  </td>
                  <td className="py-3 pe-4 text-sm capitalize text-gray-500">{review.source}</td>
                  <td className="py-3">
                    <span className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-medium text-emerald-700">
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      {tStatus("statusPublished")}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
