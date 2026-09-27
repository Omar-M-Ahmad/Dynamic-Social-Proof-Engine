import { FileUp, Sparkles, Wand2, LineChart } from "lucide-react";
import { useTranslations } from "next-intl";

interface Step {
  title: string;
  description: string;
}

const STEP_ICONS = [FileUp, Sparkles, Wand2, LineChart];

export function HowItWorks() {
  const t = useTranslations("landing.howItWorks");
  const steps = t.raw("steps") as Step[];

  return (
    <section id="how-it-works" className="scroll-mt-20 bg-gray-50/60 py-16 sm:py-20">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="mx-auto max-w-2xl text-center">
          <h2 className="text-2xl font-bold text-gray-900 sm:text-3xl">{t("title")}</h2>
          <p className="mt-3 text-gray-600">{t("subtitle")}</p>
        </div>

        {/* Conceptual map: 4 connected steps. The connecting line is a single
            full-width bar behind the step numbers, so it reverses correctly
            in RTL without any direction-specific logic. */}
        <div className="relative mt-14 grid grid-cols-1 gap-y-10 sm:grid-cols-2 sm:gap-x-8 lg:grid-cols-4 lg:gap-x-6">
          <div className="absolute inset-x-0 top-6 hidden h-0.5 bg-gray-200 lg:block" aria-hidden />

          {steps.map((step, i) => {
            const Icon = STEP_ICONS[i] ?? Sparkles;
            return (
              <div key={step.title} className="relative flex flex-col items-center text-center">
                <div className="relative z-10 flex h-12 w-12 items-center justify-center rounded-full bg-brand-600 text-white shadow-md">
                  <Icon className="h-5 w-5" strokeWidth={2} />
                </div>
                <span className="mt-3 text-xs font-semibold text-brand-600">
                  {String(i + 1).padStart(2, "0")}
                </span>
                <h3 className="mt-1 text-base font-semibold text-gray-900">{step.title}</h3>
                <p className="mt-2 max-w-[240px] text-sm leading-relaxed text-gray-500">
                  {step.description}
                </p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
