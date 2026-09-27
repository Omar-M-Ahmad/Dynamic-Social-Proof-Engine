import { Globe, GitBranch, Gauge, Plus } from "lucide-react";
import { getTranslations } from "next-intl/server";

const ALLOWED_DOMAINS = ["example.com", "app.example.com"];

const DISPLAY_RULES = [
  { match: "utm_industry = medical", tags: ["healthcare"] },
  { match: "/solutions/real-estate", tags: ["real-estate"] },
];

export default async function WidgetSettingsPage() {
  const t = await getTranslations("widgetSettingsPage");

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

          <ul className="space-y-2">
            {ALLOWED_DOMAINS.map((domain) => (
              <li
                key={domain}
                className="flex items-center justify-between rounded-lg border border-gray-100 px-3 py-2 text-sm text-gray-700"
                dir="ltr"
              >
                {domain}
              </li>
            ))}
          </ul>

          <button
            type="button"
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

          <ul className="space-y-2">
            {DISPLAY_RULES.map((rule) => (
              <li key={rule.match} className="rounded-lg border border-gray-100 px-3 py-2">
                <p dir="ltr" className="text-start font-mono text-xs text-gray-700">
                  {rule.match}
                </p>
                <div className="mt-1.5 flex gap-1.5">
                  {rule.tags.map((tag) => (
                    <span
                      key={tag}
                      className="rounded-full bg-violet-50 px-2 py-0.5 text-[11px] font-medium text-violet-700"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              </li>
            ))}
          </ul>

          <button
            type="button"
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
            <div className="h-full w-[62%] rounded-full bg-brand-600" />
          </div>
          <p className="mt-2 text-xs text-gray-500" dir="ltr">
            12,482 / 20,000
          </p>
        </section>
      </div>
    </div>
  );
}
