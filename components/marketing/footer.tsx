import { Sparkles } from "lucide-react";
import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";

const SECTION_LINKS = [
  { hash: "how-it-works", key: "howItWorks" },
  { hash: "features", key: "features" },
  { hash: "pricing", key: "pricing" },
  { hash: "faq", key: "faq" },
] as const;

export function MarketingFooter() {
  const t = useTranslations("landing.footer");
  const tNav = useTranslations("landing.nav");
  const tSidebar = useTranslations("sidebar");
  const year = new Date().getFullYear();

  return (
    <footer className="border-t border-gray-100 bg-white">
      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
        <div className="grid grid-cols-2 gap-8 sm:grid-cols-4">
          <div className="col-span-2">
            <div className="flex items-center gap-2.5">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-brand-600">
                <Sparkles className="h-4 w-4 text-white" strokeWidth={2.25} />
              </div>
              <span className="text-sm font-semibold text-gray-900">{tSidebar("brand")}</span>
            </div>
            <p className="mt-3 max-w-xs text-sm text-gray-500">{t("tagline")}</p>
          </div>

          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wide text-gray-400">
              {t("productHeading")}
            </h3>
            <ul className="mt-4 space-y-2.5">
              {SECTION_LINKS.map((link) => (
                <li key={link.hash}>
                  <Link href={{ pathname: "/", hash: link.hash }} className="text-sm text-gray-600 hover:text-gray-900">
                    {tNav(link.key)}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wide text-gray-400">
              {t("legalHeading")}
            </h3>
            <ul className="mt-4 space-y-2.5">
              <li>
                <Link href="/guide" className="text-sm text-gray-600 hover:text-gray-900">
                  {t("guide")}
                </Link>
              </li>
              <li>
                <Link href="/usage-policy" className="text-sm text-gray-600 hover:text-gray-900">
                  {t("usagePolicy")}
                </Link>
              </li>
              <li>
                <Link href="/privacy" className="text-sm text-gray-600 hover:text-gray-900">
                  {t("privacy")}
                </Link>
              </li>
              <li>
                <Link href="/terms" className="text-sm text-gray-600 hover:text-gray-900">
                  {t("terms")}
                </Link>
              </li>
              <li>
                <Link href="/refund" className="text-sm text-gray-600 hover:text-gray-900">
                  {t("refund")}
                </Link>
              </li>
              <li>
                <a
                  href="mailto:support@socialproofai.com"
                  dir="ltr"
                  className="inline-block text-sm text-gray-600 hover:text-gray-900"
                >
                  {t("contact")}
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-col gap-3 border-t border-gray-100 pt-6 text-xs text-gray-400 sm:flex-row sm:items-center sm:justify-between">
          <p>{t("copyright", { year })}</p>
          <p className="max-w-md sm:text-end">{t("paddleNotice")}</p>
        </div>
      </div>
    </footer>
  );
}
