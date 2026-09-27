import { Brain, Crosshair, Zap, LayoutTemplate, ShieldCheck, BarChart3 } from "lucide-react";
import { useTranslations } from "next-intl";

interface FeatureItem {
  title: string;
  description: string;
}

const FEATURE_ICONS = [Brain, Crosshair, Zap, LayoutTemplate, ShieldCheck, BarChart3];

export function Features() {
  const t = useTranslations("landing.features");
  const items = t.raw("items") as FeatureItem[];

  return (
    <section id="features" className="scroll-mt-20 mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-20">
      <div className="mx-auto max-w-2xl text-center">
        <h2 className="text-2xl font-bold text-gray-900 sm:text-3xl">{t("title")}</h2>
        <p className="mt-3 text-gray-600">{t("subtitle")}</p>
      </div>

      <div className="mt-12 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {items.map((item, i) => {
          const Icon = FEATURE_ICONS[i] ?? Brain;
          return (
            <div
              key={item.title}
              className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm transition-shadow hover:shadow-md"
            >
              <div className="mb-4 flex h-10 w-10 items-center justify-center rounded-xl bg-brand-50">
                <Icon className="h-5 w-5 text-brand-600" strokeWidth={2} />
              </div>
              <h3 className="text-base font-semibold text-gray-900">{item.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-gray-500">{item.description}</p>
            </div>
          );
        })}
      </div>
    </section>
  );
}
