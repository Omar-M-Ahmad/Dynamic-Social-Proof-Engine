import { ChevronDown } from "lucide-react";
import { useTranslations } from "next-intl";

interface FaqItem {
  question: string;
  answer: string;
}

export function Faq() {
  const t = useTranslations("landing.faq");
  const items = t.raw("items") as FaqItem[];

  return (
    <section id="faq" className="scroll-mt-20 mx-auto max-w-3xl px-4 py-16 sm:px-6 sm:py-20">
      <div className="mx-auto max-w-2xl text-center">
        <h2 className="text-2xl font-bold text-gray-900 sm:text-3xl">{t("title")}</h2>
        <p className="mt-3 text-gray-600">{t("subtitle")}</p>
      </div>

      <div className="mt-10 divide-y divide-gray-100 rounded-2xl border border-gray-100 bg-white">
        {items.map((item) => (
          <details key={item.question} className="group p-5 sm:p-6">
            <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-start text-sm font-semibold text-gray-900 marker:content-none">
              {item.question}
              <ChevronDown className="h-4 w-4 shrink-0 text-gray-400 transition-transform group-open:rotate-180" />
            </summary>
            <p className="mt-3 text-sm leading-relaxed text-gray-500">{item.answer}</p>
          </details>
        ))}
      </div>
    </section>
  );
}
