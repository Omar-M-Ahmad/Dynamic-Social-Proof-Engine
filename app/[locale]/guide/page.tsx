import { ArrowLeft, Lightbulb } from "lucide-react";
import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { MarketingNavbar } from "@/components/marketing/navbar";
import { MarketingFooter } from "@/components/marketing/footer";

interface TitledItem {
  title: string;
  description: string;
}

export default function GuidePage() {
  const t = useTranslations("guidePage");
  const tLegal = useTranslations("legalPages");
  const steps = t.raw("quickStartSteps") as TitledItem[];
  const pages = t.raw("pagesOverviewItems") as TitledItem[];
  const tips = t.raw("tipsItems") as string[];

  return (
    <div className="min-h-screen bg-white">
      <MarketingNavbar />
      <main className="mx-auto max-w-3xl px-4 py-14 sm:px-6">
        <Link
          href="/"
          className="mb-8 inline-flex items-center gap-1.5 text-sm font-medium text-gray-500 hover:text-gray-700"
        >
          <ArrowLeft className="h-4 w-4 rtl:rotate-180" />
          {tLegal("backHome")}
        </Link>

        <h1 className="text-2xl font-bold text-gray-900 sm:text-3xl">{t("title")}</h1>
        <p className="mt-3 text-gray-600">{t("subtitle")}</p>

        <section className="mt-10">
          <h2 className="text-lg font-semibold text-gray-900">{t("quickStartTitle")}</h2>
          <ol className="mt-5 space-y-5">
            {steps.map((step, i) => (
              <li key={step.title} className="flex gap-4">
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-brand-600 text-sm font-semibold text-white">
                  {i + 1}
                </span>
                <div>
                  <h3 className="font-semibold text-gray-900">{step.title}</h3>
                  <p className="mt-1 text-sm leading-relaxed text-gray-600">{step.description}</p>
                </div>
              </li>
            ))}
          </ol>
        </section>

        <section className="mt-12">
          <h2 className="text-lg font-semibold text-gray-900">{t("pagesOverviewTitle")}</h2>
          <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
            {pages.map((page) => (
              <div key={page.title} className="rounded-xl border border-gray-100 p-4">
                <h3 className="text-sm font-semibold text-gray-900">{page.title}</h3>
                <p className="mt-1 text-sm leading-relaxed text-gray-500">{page.description}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="mt-12 rounded-2xl border border-brand-100 bg-brand-50/50 p-5 sm:p-6">
          <h2 className="flex items-center gap-2 text-lg font-semibold text-gray-900">
            <Lightbulb className="h-5 w-5 text-brand-600" />
            {t("tipsTitle")}
          </h2>
          <ul className="mt-4 list-disc space-y-2 ps-5 text-sm leading-relaxed text-gray-700">
            {tips.map((tip) => (
              <li key={tip}>{tip}</li>
            ))}
          </ul>
        </section>

        <div className="mt-12 text-center">
          <h2 className="text-lg font-semibold text-gray-900">{t("ctaTitle")}</h2>
          <Link
            href="/dashboard"
            className="mt-4 inline-block rounded-lg bg-brand-600 px-6 py-3 text-sm font-semibold text-white hover:bg-brand-600/90"
          >
            {t("ctaButton")}
          </Link>
        </div>
      </main>
      <MarketingFooter />
    </div>
  );
}
