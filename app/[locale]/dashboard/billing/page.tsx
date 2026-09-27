import { CheckCircle2 } from "lucide-react";
import { getTranslations } from "next-intl/server";

const INVOICES = [
  { id: "INV-0006", date: "2025-04-01", amount: "$79.00" },
  { id: "INV-0005", date: "2025-03-01", amount: "$79.00" },
  { id: "INV-0004", date: "2025-02-01", amount: "$29.00" },
];

export default async function BillingPage() {
  const t = await getTranslations("billingPage");

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-semibold text-gray-900 sm:text-2xl">{t("title")}</h1>
        <p className="mt-1 text-sm text-gray-500">{t("subtitle")}</p>
      </div>

      <section className="rounded-xl border border-gray-100 bg-white p-4 sm:p-5">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-xs font-medium text-gray-400">{t("currentPlan")}</p>
            <div className="mt-1 flex items-center gap-2">
              <h2 className="text-lg font-semibold text-gray-900">
                {t("plans.growth.name")}
              </h2>
              <span className="rounded-full bg-emerald-50 px-2 py-0.5 text-xs font-medium text-emerald-700">
                {t("plans.growth.price")}
              </span>
            </div>
            <p className="mt-1 text-sm text-gray-500">{t("plans.growth.description")}</p>
          </div>
          <div className="flex gap-2">
            <button
              type="button"
              className="rounded-lg border border-gray-200 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50"
            >
              {t("changePlan")}
            </button>
            <button
              type="button"
              className="rounded-lg border border-rose-200 px-4 py-2 text-sm font-medium text-rose-600 hover:bg-rose-50"
            >
              {t("cancelSubscription")}
            </button>
          </div>
        </div>
      </section>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        {(["starter", "growth"] as const).map((planKey) => (
          <div
            key={planKey}
            className={`rounded-xl border p-4 sm:p-5 ${
              planKey === "growth" ? "border-brand-600 bg-brand-50/40" : "border-gray-100 bg-white"
            }`}
          >
            <div className="flex items-center justify-between">
              <h3 className="font-semibold text-gray-900">{t(`plans.${planKey}.name`)}</h3>
              {planKey === "growth" ? <CheckCircle2 className="h-4 w-4 text-brand-600" /> : null}
            </div>
            <p className="mt-1 text-xl font-bold text-gray-900">{t(`plans.${planKey}.price`)}</p>
            <p className="mt-1 text-sm text-gray-500">{t(`plans.${planKey}.description`)}</p>
          </div>
        ))}
      </div>

      <section className="rounded-xl border border-gray-100 bg-white p-4 sm:p-5">
        <h2 className="mb-4 text-[15px] font-semibold text-gray-900">{t("invoiceHistory")}</h2>
        <ul className="divide-y divide-gray-50">
          {INVOICES.map((invoice) => (
            <li key={invoice.id} className="flex items-center justify-between py-2.5 text-sm">
              <span dir="ltr" className="font-mono text-gray-700">
                {invoice.id}
              </span>
              <span className="text-gray-400">{invoice.date}</span>
              <span className="font-medium text-gray-900" dir="ltr">
                {invoice.amount}
              </span>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
