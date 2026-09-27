import { Check, X } from "lucide-react";
import { useTranslations } from "next-intl";

export function ProblemSolution() {
  const t = useTranslations("landing.problem");
  const problemPoints = t.raw("problemPoints") as string[];
  const solutionPoints = t.raw("solutionPoints") as string[];

  return (
    <section className="mx-auto max-w-5xl px-4 py-16 sm:px-6 sm:py-20">
      <h2 className="text-center text-2xl font-bold text-gray-900 sm:text-3xl">{t("title")}</h2>

      <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-2">
        <div className="rounded-2xl border border-gray-200 bg-gray-50 p-6 sm:p-8">
          <h3 className="mb-5 text-sm font-semibold uppercase tracking-wide text-gray-500">
            {t("problemTitle")}
          </h3>
          <ul className="space-y-4">
            {problemPoints.map((point) => (
              <li key={point} className="flex items-start gap-3">
                <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-gray-200">
                  <X className="h-3 w-3 text-gray-500" strokeWidth={3} />
                </span>
                <span className="text-sm text-gray-600">{point}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="rounded-2xl border border-brand-100 bg-brand-50/50 p-6 sm:p-8">
          <h3 className="mb-5 text-sm font-semibold uppercase tracking-wide text-brand-600">
            {t("solutionTitle")}
          </h3>
          <ul className="space-y-4">
            {solutionPoints.map((point) => (
              <li key={point} className="flex items-start gap-3">
                <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-brand-600">
                  <Check className="h-3 w-3 text-white" strokeWidth={3} />
                </span>
                <span className="text-sm font-medium text-gray-800">{point}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
