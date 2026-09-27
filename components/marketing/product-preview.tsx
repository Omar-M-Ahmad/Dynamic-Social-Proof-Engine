import { Star } from "lucide-react";
import { useTranslations } from "next-intl";

/**
 * A lightweight, pure-CSS illustration of the widget appearing on a
 * customer's site \u2014 not a real screenshot, so it never breaks and needs
 * no image assets. Mirrors correctly in RTL because the floating card uses
 * logical inset utilities (bottom + end) instead of fixed left/right.
 */
export function ProductPreview() {
  const t = useTranslations("dashboard.widgetCustomization");

  return (
    <section className="mx-auto max-w-5xl px-4 pb-16 sm:px-6 sm:pb-20">
      <div className="overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-xl">
        {/* Fake browser chrome */}
        <div className="flex items-center gap-1.5 border-b border-gray-100 bg-gray-50 px-4 py-3">
          <span className="h-2.5 w-2.5 rounded-full bg-red-300" />
          <span className="h-2.5 w-2.5 rounded-full bg-amber-300" />
          <span className="h-2.5 w-2.5 rounded-full bg-emerald-300" />
          <span
            dir="ltr"
            className="ms-3 rounded-md bg-white px-3 py-1 text-xs text-gray-400 shadow-inner"
          >
            yourwebsite.com
          </span>
        </div>

        {/* Fake page content */}
        <div className="relative min-h-[280px] bg-gradient-to-br from-gray-50 to-white p-6 sm:min-h-[340px] sm:p-10">
          <div className="mb-4 h-3 w-32 rounded bg-gray-200" />
          <div className="mb-2 h-6 w-3/4 max-w-md rounded bg-gray-300 sm:h-8" />
          <div className="mb-6 h-6 w-1/2 max-w-xs rounded bg-gray-300 sm:h-8" />
          <div className="h-9 w-32 rounded-lg bg-brand-600/90" />

          {/* Floating widget card */}
          <div className="absolute bottom-4 end-4 w-64 rounded-xl border border-gray-100 bg-white p-4 shadow-2xl sm:bottom-8 sm:end-8 sm:w-72">
            <div className="flex items-center gap-2.5">
              <div className="flex h-8 w-8 items-center justify-center rounded-full bg-gray-100 text-xs font-semibold text-gray-500">
                SJ
              </div>
              <div>
                <p className="text-sm font-medium text-gray-900">{t("previewCustomer")}</p>
                <p className="text-xs text-gray-400">{t("previewIndustry")}</p>
              </div>
            </div>
            <p className="mt-2.5 text-sm text-gray-600">{t("previewQuote")}</p>
            <div className="mt-2 flex gap-0.5 text-amber-400">
              {Array.from({ length: 5 }).map((_, i) => (
                <Star key={i} className="h-3.5 w-3.5 fill-current" strokeWidth={0} />
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
