"use client";

import { useState } from "react";
import { CheckCircle2, AlertCircle } from "lucide-react";
import { useFormatter, useTranslations } from "next-intl";
import { useDemoStore } from "@/lib/demo/store";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import type { PlanId } from "@/lib/demo/types";

const PLAN_KEYS: PlanId[] = ["starter", "growth"];

export default function BillingPage() {
  const t = useTranslations("billingPage");
  const format = useFormatter();
  const { state, setPlan, cancelSubscription, reactivateSubscription } = useDemoStore();
  const [cancelOpen, setCancelOpen] = useState(false);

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
            <div className="mt-1 flex flex-wrap items-center gap-2">
              <h2 className="text-lg font-semibold text-gray-900">{t(`plans.${state.plan}.name`)}</h2>
              <span className="rounded-full bg-emerald-50 px-2 py-0.5 text-xs font-medium text-emerald-700">
                {t(`plans.${state.plan}.price`)}
              </span>
              {state.subscriptionActive ? (
                <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 text-xs font-medium text-emerald-700">
                  <CheckCircle2 className="h-3 w-3" />
                  {t("statusActive")}
                </span>
              ) : (
                <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2 py-0.5 text-xs font-medium text-amber-700">
                  <AlertCircle className="h-3 w-3" />
                  {t("statusCanceled")}
                </span>
              )}
            </div>
            <p className="mt-1 text-sm text-gray-500">{t(`plans.${state.plan}.description`)}</p>
          </div>
          <div className="flex gap-2">
            {state.subscriptionActive ? (
              <Button variant="dangerOutline" onClick={() => setCancelOpen(true)}>
                {t("cancelSubscription")}
              </Button>
            ) : (
              <Button onClick={reactivateSubscription}>{t("reactivateSubscription")}</Button>
            )}
          </div>
        </div>
      </section>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        {PLAN_KEYS.map((planKey) => {
          const isCurrent = state.plan === planKey;
          return (
            <div
              key={planKey}
              className={`rounded-xl border p-4 sm:p-5 ${
                isCurrent ? "border-brand-600 bg-brand-50/40" : "border-gray-100 bg-white"
              }`}
            >
              <div className="flex items-center justify-between">
                <h3 className="font-semibold text-gray-900">{t(`plans.${planKey}.name`)}</h3>
                {isCurrent ? <CheckCircle2 className="h-4 w-4 text-brand-600" /> : null}
              </div>
              <p className="mt-1 text-xl font-bold text-gray-900">{t(`plans.${planKey}.price`)}</p>
              <p className="mt-1 text-sm text-gray-500">{t(`plans.${planKey}.description`)}</p>

              {isCurrent ? (
                <span className="mt-4 inline-block rounded-lg bg-brand-100 px-3 py-1.5 text-xs font-semibold text-brand-700">
                  {t("currentPlanBadge")}
                </span>
              ) : (
                <button
                  type="button"
                  onClick={() => setPlan(planKey)}
                  className="mt-4 rounded-lg border border-gray-200 px-3 py-1.5 text-xs font-semibold text-gray-700 hover:bg-gray-50"
                >
                  {t("switchToPlan")}
                </button>
              )}
            </div>
          );
        })}
      </div>

      <section className="rounded-xl border border-gray-100 bg-white p-4 sm:p-5">
        <h2 className="mb-4 text-[15px] font-semibold text-gray-900">{t("invoiceHistory")}</h2>
        <ul className="divide-y divide-gray-50">
          {state.invoices.map((invoice) => (
            <li key={invoice.id} className="flex items-center justify-between py-2.5 text-sm">
              <span dir="ltr" className="font-mono text-gray-700">
                {invoice.id}
              </span>
              <span className="text-gray-400">
                {format.dateTime(new Date(invoice.date), { year: "numeric", month: "short", day: "numeric" })}
              </span>
              <span className="font-medium text-gray-900" dir="ltr">
                {invoice.amount}
              </span>
            </li>
          ))}
        </ul>
      </section>

      <ConfirmDialog
        open={cancelOpen}
        onClose={() => setCancelOpen(false)}
        onConfirm={cancelSubscription}
        title={t("cancelConfirm.title")}
        description={t("cancelConfirm.description")}
        confirmLabel={t("cancelConfirm.confirm")}
        cancelLabel={t("cancelConfirm.cancel")}
        danger
      />
    </div>
  );
}
