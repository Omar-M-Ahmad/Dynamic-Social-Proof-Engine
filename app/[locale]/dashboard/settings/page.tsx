import { getTranslations } from "next-intl/server";
import { LanguageSwitcher } from "@/components/language-switcher";

export default async function SettingsPage() {
  const t = await getTranslations("settingsPage");

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-semibold text-gray-900 sm:text-2xl">{t("title")}</h1>
        <p className="mt-1 text-sm text-gray-500">{t("subtitle")}</p>
      </div>

      <section className="rounded-xl border border-gray-100 bg-white p-4 sm:p-5">
        <h2 className="text-[15px] font-semibold text-gray-900">{t("languageTitle")}</h2>
        <p className="mb-4 mt-0.5 text-xs text-gray-400">{t("languageDescription")}</p>
        <LanguageSwitcher />
      </section>

      <section className="rounded-xl border border-gray-100 bg-white p-4 sm:p-5">
        <h2 className="mb-4 text-[15px] font-semibold text-gray-900">{t("accountTitle")}</h2>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <label className="block">
            <span className="mb-1.5 block text-xs font-medium text-gray-500">
              {t("nameLabel")}
            </span>
            <input
              type="text"
              defaultValue="Omar Ahmad"
              className="w-full rounded-lg border border-gray-200 px-3 py-2 text-sm text-gray-700 focus:border-brand-600 focus:outline-none"
            />
          </label>
          <label className="block">
            <span className="mb-1.5 block text-xs font-medium text-gray-500">
              {t("emailLabel")}
            </span>
            <input
              type="email"
              dir="ltr"
              defaultValue="omar@example.com"
              className="w-full rounded-lg border border-gray-200 px-3 py-2 text-start text-sm text-gray-700 focus:border-brand-600 focus:outline-none"
            />
          </label>
        </div>
        <button
          type="button"
          className="mt-4 rounded-lg bg-brand-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-brand-600/90"
        >
          {t("saveChanges")}
        </button>
      </section>

      <section className="rounded-xl border border-rose-100 bg-rose-50/40 p-4 sm:p-5">
        <h2 className="mb-1 text-[15px] font-semibold text-rose-700">{t("dangerZoneTitle")}</h2>
        <p className="mb-4 text-xs text-rose-600/80">
          {t("dangerZoneDescription")}
        </p>
        <button
          type="button"
          className="rounded-lg border border-rose-300 px-4 py-2 text-sm font-medium text-rose-600 hover:bg-rose-100"
        >
          {t("deleteAccount")}
        </button>
      </section>
    </div>
  );
}
