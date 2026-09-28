import { CheckCircle2, Circle } from "lucide-react";
import { getFormatter, getTranslations } from "next-intl/server";
import { PageHeading } from "@/components/dashboard/page-heading";
import { LoadError } from "@/components/feedback/load-error";
import { Link } from "@/i18n/navigation";
import { isPaidPlan, limitsForPlan } from "@/lib/billing/plans";
import { countReviews } from "@/lib/db/reviews";
import { attempt } from "@/lib/result";
import { loadTenant } from "@/lib/workspace/data";

const CARD = "rounded-xl border border-gray-100 bg-white p-4 sm:p-5";

export default async function WorkspaceOverviewPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const t = await getTranslations("workspace.overview");
  const tPlans = await getTranslations("landing.pricing.plans");
  const format = await getFormatter();

  const tenantResult = await loadTenant(locale);
  if (!tenantResult.ok) return <LoadError />;
  const tenant = tenantResult.data;

  const reviewsResult = await attempt(() => countReviews(tenant.id), "workspace:review-count");
  if (!reviewsResult.ok) return <LoadError />;

  const limits = limitsForPlan(tenant.plan);
  const usedPercent = Math.min(100, Math.round((tenant.monthlyImpressionCount / tenant.monthlyImpressionLimit) * 100));

  // Setup checklist — each step is derived from real data, so it ticks itself off.
  const steps = [
    { key: "domain", done: tenant.allowedDomains.length > 0, href: "/workspace/connect" },
    { key: "review", done: reviewsResult.data > 0, href: "/workspace/reviews" },
    { key: "install", done: tenant.monthlyImpressionCount > 0, href: "/workspace/connect" },
  ] as const;
  const allDone = steps.every((step) => step.done);

  return (
    <div className="space-y-6">
      <PageHeading title={t("title", { name: tenant.name.split(" ")[0] ?? tenant.name })} subtitle={t("subtitle")} />

      <section className={CARD}>
        <h2 className="text-[15px] font-semibold text-gray-900">
          {allDone ? t("checklist.allDoneTitle") : t("checklist.title")}
        </h2>
        <ol className="mt-4 space-y-3">
          {steps.map((step) => (
            <li key={step.key}>
              <Link
                href={step.href}
                className="flex items-start gap-3 rounded-lg border border-gray-100 p-3.5 transition-colors hover:bg-gray-50"
              >
                {step.done ? (
                  <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-500" />
                ) : (
                  <Circle className="mt-0.5 h-5 w-5 shrink-0 text-gray-300" />
                )}
                <span>
                  <span className={`block text-sm font-medium ${step.done ? "text-gray-400 line-through" : "text-gray-900"}`}>
                    {t(`checklist.${step.key}.title`)}
                  </span>
                  <span className="mt-0.5 block text-xs text-gray-400">{t(`checklist.${step.key}.description`)}</span>
                </span>
              </Link>
            </li>
          ))}
        </ol>
      </section>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <section className={CARD}>
          <h2 className="text-[15px] font-semibold text-gray-900">{t("usage.title")}</h2>
          <p className="mt-3 text-2xl font-semibold text-gray-900">
            {format.number(tenant.monthlyImpressionCount)}
            <span className="text-sm font-normal text-gray-400"> / {format.number(tenant.monthlyImpressionLimit)}</span>
          </p>
          <div
            className="mt-3 h-2 overflow-hidden rounded-full bg-gray-100"
            role="progressbar"
            aria-valuenow={usedPercent}
            aria-valuemin={0}
            aria-valuemax={100}
          >
            <div className="h-full rounded-full bg-brand-600" style={{ width: `${usedPercent}%` }} />
          </div>
          <p className="mt-2 text-xs text-gray-400">{t("usage.helper")}</p>
        </section>

        <section className={CARD}>
          <h2 className="text-[15px] font-semibold text-gray-900">{t("plan.title")}</h2>
          <p className="mt-3 text-2xl font-semibold text-gray-900">
            {isPaidPlan(tenant.plan) ? tPlans(`${tenant.plan}.name`) : tenant.plan}
          </p>
          <p className="mt-2 text-xs text-gray-400">
            {limits.reviews === null
              ? t("plan.reviewsUnlimited")
              : t("plan.reviewsLimited", { count: reviewsResult.data, max: limits.reviews })}
          </p>
        </section>
      </div>
    </div>
  );
}
