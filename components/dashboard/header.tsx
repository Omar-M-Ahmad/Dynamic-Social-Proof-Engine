import { useTranslations } from "next-intl";

export function DashboardHeader() {
  const t = useTranslations("dashboard.header");

  return (
    <div>
      <h1 className="text-xl font-semibold text-gray-900 sm:text-2xl">{t("title")}</h1>
      <p className="mt-1 text-sm text-gray-500">{t("subtitle")}</p>
    </div>
  );
}
