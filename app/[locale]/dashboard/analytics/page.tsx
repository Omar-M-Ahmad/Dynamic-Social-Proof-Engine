"use client";

import { useMemo } from "react";
import { useTranslations } from "next-intl";
import { useDemoStore } from "@/lib/demo/store";
import { DashboardStatsGrid } from "@/components/dashboard/dashboard-stats-grid";
import { CategoryBadge } from "@/components/ui/category-badge";
import { CATEGORY_META } from "@/lib/demo/category-meta";
import { WEEKLY_IMPRESSIONS } from "@/lib/demo/analytics-constants";
import type { ReviewCategoryKey } from "@/lib/demo/types";

const CATEGORY_KEYS: ReviewCategoryKey[] = ["healthcare", "saas", "ecommerce", "realEstate"];

export default function AnalyticsPage() {
  const t = useTranslations("analyticsPage");
  const tCategories = useTranslations("dashboard.reviews.categories");
  const { state } = useDemoStore();

  const maxBar = Math.max(...WEEKLY_IMPRESSIONS);

  const taggedReviews = state.reviews.filter((r) => r.categoryKey !== null);
  const industryBreakdown = useMemo(() => {
    return CATEGORY_KEYS.map((key) => {
      const count = taggedReviews.filter((r) => r.categoryKey === key).length;
      const pct = taggedReviews.length > 0 ? Math.round((count / taggedReviews.length) * 100) : 0;
      return { key, pct };
    }).filter((row) => row.pct > 0);
  }, [taggedReviews]);

  const topReviews = [...state.reviews].sort((a, b) => b.rating - a.rating).slice(0, 5);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-semibold text-gray-900 sm:text-2xl">{t("title")}</h1>
        <p className="mt-1 text-sm text-gray-500">{t("subtitle")}</p>
      </div>

      <DashboardStatsGrid className="grid grid-cols-2 gap-4 lg:grid-cols-4" />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <section className="rounded-xl border border-gray-100 bg-white p-4 sm:p-5 lg:col-span-2">
          <h2 className="mb-4 text-[15px] font-semibold text-gray-900">
            {t("impressionsOverTime")}
          </h2>
          <div className="flex h-40 items-end gap-3">
            {WEEKLY_IMPRESSIONS.map((value, i) => (
              <div key={i} className="flex flex-1 flex-col items-center gap-2">
                <div
                  className="w-full rounded-t-md bg-brand-500/80"
                  style={{ height: `${(value / maxBar) * 100}%` }}
                />
              </div>
            ))}
          </div>
        </section>

        <section className="rounded-xl border border-gray-100 bg-white p-4 sm:p-5">
          <h2 className="mb-4 text-[15px] font-semibold text-gray-900">{t("byIndustry")}</h2>
          {industryBreakdown.length === 0 ? (
            <p className="text-xs text-gray-400">{t("noTaggedReviews")}</p>
          ) : (
            <div className="space-y-3">
              {industryBreakdown.map((row) => (
                <div key={row.key}>
                  <div className="mb-1 flex items-center justify-between text-xs">
                    <span className="font-medium text-gray-700">{tCategories(row.key)}</span>
                    <span className="text-gray-400">{row.pct}%</span>
                  </div>
                  <div className="h-1.5 w-full overflow-hidden rounded-full bg-gray-100">
                    <div
                      className={`h-full rounded-full ${CATEGORY_META[row.key].barClass}`}
                      style={{ width: `${row.pct}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        <section className="rounded-xl border border-gray-100 bg-white p-4 sm:p-5 lg:col-span-3">
          <h2 className="mb-4 text-[15px] font-semibold text-gray-900">
            {t("topPerformingReviews")}
          </h2>
          {topReviews.length === 0 ? (
            <p className="text-xs text-gray-400">{t("noReviews")}</p>
          ) : (
            <ul className="divide-y divide-gray-50">
              {topReviews.map((review) => (
                <li key={review.id} className="flex items-center justify-between gap-3 py-2.5 text-sm">
                  <span className="font-medium text-gray-900">{review.customer}</span>
                  <span className="flex items-center gap-2">
                    <span dir="ltr" className="text-amber-500">
                      {"\u2605".repeat(review.rating)}
                    </span>
                    {review.categoryKey ? <CategoryBadge categoryKey={review.categoryKey} /> : null}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </div>
  );
}
