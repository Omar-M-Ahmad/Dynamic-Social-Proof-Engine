import { ArrowRight } from "lucide-react";
import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";

export function FinalCta() {
  const t = useTranslations("landing.finalCta");

  return (
    <section className="mx-auto max-w-5xl px-4 pb-16 sm:px-6 sm:pb-20">
      <div className="rounded-2xl bg-brand-600 px-6 py-12 text-center sm:px-12 sm:py-16">
        <h2 className="text-2xl font-bold text-white sm:text-3xl">{t("title")}</h2>
        <p className="mx-auto mt-3 max-w-xl text-brand-50/90">{t("subtitle")}</p>
        <Link
          href="/dashboard"
          className="mt-7 inline-flex items-center gap-2 rounded-lg bg-white px-6 py-3 text-sm font-semibold text-brand-600 shadow-sm hover:bg-brand-50"
        >
          {t("cta")}
          <ArrowRight className="h-4 w-4 rtl:rotate-180" />
        </Link>
      </div>
    </section>
  );
}
