import { getFormatter, getTranslations } from "next-intl/server";
import { AccountSettings } from "@/components/account/account-settings";
import { PageHeading } from "@/components/dashboard/page-heading";
import { LoadError } from "@/components/feedback/load-error";
import { isPaidPlan } from "@/lib/billing/plans";
import { loadTenant } from "@/lib/workspace/data";

export default async function WorkspaceSettingsPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const t = await getTranslations("workspace.settings");
  const tSettings = await getTranslations("settingsPage");
  const tPlans = await getTranslations("landing.pricing.plans");
  const format = await getFormatter();

  const result = await loadTenant(locale);
  if (!result.ok) return <LoadError />;
  const tenant = result.data;

  return (
    <div className="space-y-6">
      <PageHeading title={tSettings("title")} subtitle={tSettings("subtitle")} />

      <section className="rounded-xl border border-gray-100 bg-white p-4 sm:p-5">
        <h2 className="text-[15px] font-semibold text-gray-900">{t("subscriptionTitle")}</h2>
        <dl className="mt-4 grid grid-cols-1 gap-4 text-sm sm:grid-cols-3">
          <div>
            <dt className="text-xs text-gray-400">{t("plan")}</dt>
            <dd className="mt-0.5 font-medium text-gray-900">
              {isPaidPlan(tenant.plan) ? tPlans(`${tenant.plan}.name`) : tenant.plan}
            </dd>
          </div>
          <div>
            <dt className="text-xs text-gray-400">{t("status")}</dt>
            <dd className="mt-0.5 font-medium text-emerald-600">{t(`statuses.${tenant.subscriptionStatus}`)}</dd>
          </div>
          <div>
            <dt className="text-xs text-gray-400">{t("renews")}</dt>
            <dd className="mt-0.5 font-medium text-gray-900">
              {tenant.currentPeriodEnd
                ? format.dateTime(new Date(tenant.currentPeriodEnd), { dateStyle: "medium" })
                : "—"}
            </dd>
          </div>
        </dl>
        <p className="mt-4 text-xs text-gray-400">{t("manageHint")}</p>
      </section>

      <AccountSettings name={tenant.name} email={tenant.email} />
    </div>
  );
}
