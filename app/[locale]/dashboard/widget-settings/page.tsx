"use client";

import { useState } from "react";
import { Globe, GitBranch, Gauge, Plus, X } from "lucide-react";
import { useFormatter, useTranslations } from "next-intl";
import { useDemoStore } from "@/lib/demo/store";
import { PLAN_IMPRESSION_LIMITS } from "@/lib/demo/seed";
import { STATIC_IMPRESSIONS } from "@/lib/demo/analytics-constants";
import { CategoryBadge } from "@/components/ui/category-badge";
import { AddDomainModal } from "@/components/dashboard/add-domain-modal";
import { AddRuleModal } from "@/components/dashboard/add-rule-modal";

export default function WidgetSettingsPage() {
  const t = useTranslations("widgetSettingsPage");
  const tCommon = useTranslations("common");
  const format = useFormatter();
  const { state, removeDomain, removeRule } = useDemoStore();

  const [domainModalOpen, setDomainModalOpen] = useState(false);
  const [ruleModalOpen, setRuleModalOpen] = useState(false);

  const impressionLimit = PLAN_IMPRESSION_LIMITS[state.plan];
  const usagePercent = Math.min(100, Math.round((STATIC_IMPRESSIONS / impressionLimit) * 100));

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-semibold text-gray-900 sm:text-2xl">{t("title")}</h1>
        <p className="mt-1 text-sm text-gray-500">{t("subtitle")}</p>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <section className="rounded-xl border border-gray-100 bg-white p-4 sm:p-5">
          <div className="mb-1 flex items-center gap-2">
            <Globe className="h-4 w-4 text-brand-600" />
            <h2 className="text-[15px] font-semibold text-gray-900">{t("domainsTitle")}</h2>
          </div>
          <p className="mb-4 text-xs text-gray-400">{t("domainsDescription")}</p>

          {state.domains.length === 0 ? (
            <p className="rounded-lg bg-gray-50 px-3 py-4 text-center text-xs text-gray-400">
              {t("noDomains")}
            </p>
          ) : (
            <ul className="space-y-2">
              {state.domains.map((d) => (
                <li
                  key={d.id}
                  className="flex items-center justify-between rounded-lg border border-gray-100 px-3 py-2 text-sm text-gray-700"
                >
                  <span dir="ltr">{d.domain}</span>
                  <button
                    type="button"
                    onClick={() => removeDomain(d.id)}
                    aria-label={tCommon("remove")}
                    className="text-gray-300 hover:text-rose-600"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </li>
              ))}
            </ul>
          )}

          <button
            type="button"
            onClick={() => setDomainModalOpen(true)}
            className="mt-3 flex items-center gap-2 rounded-lg border border-dashed border-gray-200 px-3 py-2 text-sm font-medium text-gray-500 hover:border-gray-300"
          >
            <Plus className="h-4 w-4" />
            {t("addDomain")}
          </button>
        </section>

        <section className="rounded-xl border border-gray-100 bg-white p-4 sm:p-5">
          <div className="mb-1 flex items-center gap-2">
            <GitBranch className="h-4 w-4 text-brand-600" />
            <h2 className="text-[15px] font-semibold text-gray-900">{t("rulesTitle")}</h2>
          </div>
          <p className="mb-4 text-xs text-gray-400">{t("rulesDescription")}</p>

          {state.rules.length === 0 ? (
            <p className="rounded-lg bg-gray-50 px-3 py-4 text-center text-xs text-gray-400">
              {t("noRules")}
            </p>
          ) : (
            <ul className="space-y-2">
              {state.rules.map((rule) => (
                <li key={rule.id} className="rounded-lg border border-gray-100 px-3 py-2">
                  <div className="flex items-start justify-between gap-2">
                    <p dir="ltr" className="text-start font-mono text-xs text-gray-700">
                      {rule.matchType === "utm_param" ? `${rule.matchKey}=${rule.matchValue}` : rule.matchValue}
                    </p>
                    <button
                      type="button"
                      onClick={() => removeRule(rule.id)}
                      aria-label={tCommon("remove")}
                      className="shrink-0 text-gray-300 hover:text-rose-600"
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                  </div>
                  <div className="mt-1.5 flex flex-wrap gap-1.5">
                    {rule.tags.map((tag) => (
                      <CategoryBadge key={tag} categoryKey={tag} />
                    ))}
                  </div>
                </li>
              ))}
            </ul>
          )}

          <button
            type="button"
            onClick={() => setRuleModalOpen(true)}
            className="mt-3 flex items-center gap-2 rounded-lg border border-dashed border-gray-200 px-3 py-2 text-sm font-medium text-gray-500 hover:border-gray-300"
          >
            <Plus className="h-4 w-4" />
            {t("addRule")}
          </button>
        </section>

        <section className="rounded-xl border border-gray-100 bg-white p-4 sm:p-5 lg:col-span-2">
          <div className="mb-1 flex items-center gap-2">
            <Gauge className="h-4 w-4 text-brand-600" />
            <h2 className="text-[15px] font-semibold text-gray-900">{t("limitsTitle")}</h2>
          </div>
          <p className="mb-4 text-xs text-gray-400">{t("limitsDescription")}</p>

          <div className="h-2 w-full overflow-hidden rounded-full bg-gray-100">
            <div
              className="h-full rounded-full bg-brand-600 transition-all"
              style={{ width: `${usagePercent}%` }}
            />
          </div>
          <p className="mt-2 text-xs text-gray-500" dir="ltr">
            {format.number(STATIC_IMPRESSIONS)} / {format.number(impressionLimit)}
          </p>
        </section>
      </div>

      <AddDomainModal open={domainModalOpen} onClose={() => setDomainModalOpen(false)} />
      <AddRuleModal open={ruleModalOpen} onClose={() => setRuleModalOpen(false)} />
    </div>
  );
}
