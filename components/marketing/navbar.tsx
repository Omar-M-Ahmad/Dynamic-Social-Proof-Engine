"use client";

import { useState } from "react";
import { Menu, Sparkles, X } from "lucide-react";
import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { LanguageSwitcher } from "@/components/language-switcher";

const SECTION_LINKS = [
  { hash: "how-it-works", key: "howItWorks" },
  { hash: "features", key: "features" },
  { hash: "pricing", key: "pricing" },
  { hash: "faq", key: "faq" },
] as const;

export function MarketingNavbar() {
  const t = useTranslations("landing.nav");
  const tSidebar = useTranslations("sidebar");
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <header className="sticky top-0 z-50 border-b border-gray-100 bg-white/80 backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3 sm:px-6">
        <Link href="/" className="flex shrink-0 items-center gap-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-brand-600">
            <Sparkles className="h-4 w-4 text-white" strokeWidth={2.25} />
          </div>
          <span className="text-sm font-semibold text-gray-900">{tSidebar("brand")}</span>
        </Link>

        <nav className="hidden items-center gap-7 lg:flex">
          {SECTION_LINKS.map((link) => (
            <Link
              key={link.hash}
              href={{ pathname: "/", hash: link.hash }}
              className="text-sm font-medium text-gray-600 transition-colors hover:text-gray-900"
            >
              {t(link.key)}
            </Link>
          ))}
          <Link
            href="/guide"
            className="text-sm font-medium text-gray-600 transition-colors hover:text-gray-900"
          >
            {t("guide")}
          </Link>
        </nav>

        <div className="hidden items-center gap-3 lg:flex">
          <LanguageSwitcher />
          <Link
            href="/login"
            className="text-sm font-medium text-gray-600 transition-colors hover:text-gray-900"
          >
            {t("login")}
          </Link>
          {/* Scrolls to the plan cards — each card's button starts a real checkout. */}
          <Link
            href={{ pathname: "/", hash: "pricing" }}
            className="rounded-lg bg-brand-600 px-4 py-2 text-sm font-medium text-white hover:bg-brand-600/90"
          >
            {t("subscribe")}
          </Link>
        </div>

        <button
          type="button"
          onClick={() => setMobileOpen((v) => !v)}
          aria-label="Toggle menu"
          className="rounded-lg border border-gray-200 p-2 text-gray-600 lg:hidden"
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {mobileOpen ? (
        <div className="border-t border-gray-100 bg-white px-4 pb-5 pt-3 lg:hidden">
          <nav className="flex flex-col gap-1">
            {SECTION_LINKS.map((link) => (
              <Link
                key={link.hash}
                href={{ pathname: "/", hash: link.hash }}
                onClick={() => setMobileOpen(false)}
                className="rounded-lg px-3 py-2.5 text-sm font-medium text-gray-600 hover:bg-gray-50"
              >
                {t(link.key)}
              </Link>
            ))}
            <Link
              href="/guide"
              onClick={() => setMobileOpen(false)}
              className="rounded-lg px-3 py-2.5 text-sm font-medium text-gray-600 hover:bg-gray-50"
            >
              {t("guide")}
            </Link>
          </nav>
          <div className="mt-3 flex flex-col gap-3 border-t border-gray-100 pt-3">
            <LanguageSwitcher className="self-start" />
            <Link
              href="/login"
              onClick={() => setMobileOpen(false)}
              className="rounded-lg border border-gray-200 px-4 py-2.5 text-center text-sm font-medium text-gray-700 hover:bg-gray-50"
            >
              {t("login")}
            </Link>
            <Link
              href={{ pathname: "/", hash: "pricing" }}
              onClick={() => setMobileOpen(false)}
              className="rounded-lg bg-brand-600 px-4 py-2.5 text-center text-sm font-medium text-white hover:bg-brand-600/90"
            >
              {t("subscribe")}
            </Link>
          </div>
        </div>
      ) : null}
    </header>
  );
}
