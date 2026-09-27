import { getTranslations } from "next-intl/server";
import { StatCard } from "@/components/dashboard/stat-card";
import { dashboardStats, recentReviews } from "@/lib/mock-dashboard-data";

const WEEKLY_IMPRESSIONS = [40, 55, 48, 70, 65, 82, 90];

const INDUSTRY_BREAKDOWN = [
  { key: "healthcare", pct: 34, color: "bg-sky-500" },
  { key: "saas", pct: 28, color: "bg-violet-500" },
  { key: "ecommerce", pct: 22, color: "bg-orange-500" },
  { key: "realEstate", pct: 16, color: "bg-rose-500" },
];

export default async function AnalyticsPage() {
  const t = await getTranslations("analyticsPage");
  const tCategories = await getTranslations("dashboard.reviews.categories");

  const maxBar = Math.max(...WEEKLY_IMPRESSIONS);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-semibold text-gray-900 sm:text-2xl">{t("title")}</h1>
        <p className="mt-1 text-sm text-gray-500">{t("subtitle")}</p>
      </div>

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {dashboardStats.map((stat) => (
          <StatCard key={stat.key} stat={stat} />
        ))}
      </div>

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
          <div className="space-y-3">
            {INDUSTRY_BREAKDOWN.map((row) => (
              <div key={row.key}>
                <div className="mb-1 flex items-center justify-between text-xs">
                  <span className="font-medium text-gray-700">{tCategories(row.key)}</span>
                  <span className="text-gray-400">{row.pct}%</span>
                </div>
                <div className="h-1.5 w-full overflow-hidden rounded-full bg-gray-100">
                  <div className={`h-full rounded-full ${row.color}`} style={{ width: `${row.pct}%` }} />
                </div>
              </div>
            ))}
          </div>
        </section>

        <section className="rounded-xl border border-gray-100 bg-white p-4 sm:p-5 lg:col-span-3">
          <h2 className="mb-4 text-[15px] font-semibold text-gray-900">
            {t("topPerformingReviews")}
          </h2>
          <ul className="divide-y divide-gray-50">
            {recentReviews.map((review) => (
              <li key={review.id} className="flex items-center justify-between py-2.5 text-sm">
                <span className="font-medium text-gray-900">{review.customer}</span>
                <span className="text-gray-400">{tCategories(review.categoryKey)}</span>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </div>
  );
}
