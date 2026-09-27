"use client";

import { Menu, Sparkles } from "lucide-react";
import { useTranslations } from "next-intl";

export function MobileTopbar({ onOpenMenu }: { onOpenMenu: () => void }) {
  const t = useTranslations("sidebar");

  return (
    <div className="sticky top-0 z-30 flex items-center justify-between border-b border-gray-100 bg-white px-4 py-3 lg:hidden">
      <div className="flex items-center gap-2.5">
        <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-brand-600">
          <Sparkles className="h-4 w-4 text-white" strokeWidth={2.25} />
        </div>
        <p className="text-sm font-semibold text-gray-900">{t("brand")}</p>
      </div>
      <button
        type="button"
        onClick={onOpenMenu}
        aria-label="Open menu"
        className="rounded-lg border border-gray-200 p-2 text-gray-600 hover:bg-gray-50"
      >
        <Menu className="h-5 w-5" />
      </button>
    </div>
  );
}
