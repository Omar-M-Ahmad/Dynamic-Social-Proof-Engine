import { ArrowRight, PlayCircle, Sparkles } from "lucide-react";
import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";

export function Hero() {
  const t = useTranslations("landing.hero");

  const stats = [
    { value: t("stats.customersValue"), label: t("stats.customersLabel") },
    { value: t("stats.ratingValue"), label: t("stats.ratingLabel") },
    { value: t("stats.uptimeValue"), label: t("stats.uptimeLabel") },
  ];

  return (
    <section className="relative overflow-hidden bg-gradient-to-b from-brand-50/60 to-white">
      <div className="mx-auto max-w-4xl px-4 py-16 text-center sm:px-6 sm:py-24">
        <div className="mb-6 inline-flex items-center gap-1.5 rounded-full border border-brand-100 bg-white px-3.5 py-1.5 text-xs font-medium text-brand-600 shadow-sm">
          <Sparkles className="h-3.5 w-3.5" />
          {t("badge")}
        </div>

        <h1 className="mx-auto max-w-3xl text-3xl font-bold leading-tight tracking-tight text-gray-900 sm:text-5xl sm:leading-tight">
          {t("title")}
        </h1>

        <p className="mx-auto mt-5 max-w-2xl text-base leading-relaxed text-gray-600 sm:text-lg">
          {t("subtitle")}
        </p>

        <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
          <Link
            href="/dashboard"
            className="flex w-full items-center justify-center gap-2 rounded-lg bg-brand-600 px-6 py-3 text-sm font-semibold text-white shadow-sm hover:bg-brand-600/90 sm:w-auto"
          >
            {t("ctaPrimary")}
            <ArrowRight className="h-4 w-4 rtl:rotate-180" />
          </Link>
          <a
            href="#how-it-works"
            className="flex w-full items-center justify-center gap-2 rounded-lg border border-gray-200 bg-white px-6 py-3 text-sm font-semibold text-gray-700 hover:bg-gray-50 sm:w-auto"
          >
            <PlayCircle className="h-4 w-4" />
            {t("ctaSecondary")}
          </a>
        </div>

        <dl className="mx-auto mt-14 grid max-w-2xl grid-cols-3 gap-4 border-t border-gray-100 pt-8">
          {stats.map((stat) => (
            <div key={stat.label}>
              <dt className="sr-only">{stat.label}</dt>
              <dd className="text-xl font-bold text-gray-900 sm:text-2xl">{stat.value}</dd>
              <p className="mt-1 text-xs text-gray-500 sm:text-sm">{stat.label}</p>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
