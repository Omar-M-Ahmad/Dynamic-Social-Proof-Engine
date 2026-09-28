import { ArrowLeft } from "lucide-react";
import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { MarketingNavbar } from "@/components/marketing/navbar";
import { MarketingFooter } from "@/components/marketing/footer";

export interface LegalSection {
  heading: string;
  body: string;
}

export function LegalPageLayout({
  title,
  intro,
  sections,
}: {
  title: string;
  intro: string;
  sections: LegalSection[];
}) {
  const t = useTranslations("legalPages");
  const lastUpdated = t("lastUpdated", {
    date: new Date().toLocaleDateString(undefined, { year: "numeric", month: "long", day: "numeric" }),
  });

  return (
    <div className="min-h-screen bg-white">
      <MarketingNavbar />
      <main className="mx-auto max-w-3xl px-4 py-14 sm:px-6">
        <Link
          href="/"
          className="mb-8 inline-flex items-center gap-1.5 text-sm font-medium text-gray-500 hover:text-gray-700"
        >
          <ArrowLeft className="h-4 w-4 rtl:rotate-180" />
          {t("backHome")}
        </Link>

        <h1 className="text-2xl font-bold text-gray-900 sm:text-3xl">{title}</h1>
        <p className="mt-2 text-sm text-gray-400">{lastUpdated}</p>
        <p className="mt-6 text-gray-600">{intro}</p>

        <div className="mt-8 space-y-8">
          {sections.map((section) => (
            <section key={section.heading}>
              <h2 className="text-lg font-semibold text-gray-900">{section.heading}</h2>
              <p className="mt-2 leading-relaxed text-gray-600">{section.body}</p>
            </section>
          ))}
        </div>
      </main>
      <MarketingFooter />
    </div>
  );
}
