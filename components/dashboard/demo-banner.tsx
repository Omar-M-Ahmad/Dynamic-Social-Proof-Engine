"use client";

import { Info } from "lucide-react";
import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { useDemoStore } from "@/lib/demo/store";

export function DemoBanner() {
  const t = useTranslations("demoBanner");
  const { resetDemoData } = useDemoStore();

  return (
    <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5 border-b border-brand-100 bg-brand-50/70 px-4 py-2 text-xs text-brand-800 sm:px-6">
      <span className="flex items-center gap-1.5 font-medium">
        <Info className="h-3.5 w-3.5 shrink-0" />
        {t("message")}
      </span>
      <button
        type="button"
        onClick={resetDemoData}
        className="font-semibold underline decoration-brand-300 underline-offset-2 hover:text-brand-900"
      >
        {t("reset")}
      </button>
      <span className="text-brand-300">·</span>
      <Link
        href={{ pathname: "/", hash: "pricing" }}
        className="font-semibold underline decoration-brand-300 underline-offset-2 hover:text-brand-900"
      >
        {t("pricingLink")}
      </Link>
    </div>
  );
}
