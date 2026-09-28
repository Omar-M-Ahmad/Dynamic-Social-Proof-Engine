import { Check } from "lucide-react";
import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";

type PlanSlug = "starter" | "growth";

interface Plan {
  name: string;
  price: string;
  description: string;
  cta: string;
  features: string[];
}

export function Pricing() {
  const t = useTranslations("landing.pricing");
  const starter = t.raw("plans.starter") as Plan;
  const growth = t.raw("plans.growth") as Plan;
  const perMonth = t("perMonth");

  return (
    <section id="pricing" className="scroll-mt-20 bg-gray-50/60 py-16 sm:py-20">
      <div className="mx-auto max-w-5xl px-4 sm:px-6">
        <div className="mx-auto max-w-2xl text-center">
          <h2 className="text-2xl font-bold text-gray-900 sm:text-3xl">{t("title")}</h2>
          <p className="mt-3 text-gray-600">{t("subtitle")}</p>
        </div>

        <div className="mx-auto mt-12 grid max-w-3xl grid-cols-1 gap-6 sm:grid-cols-2">
          <PlanCard slug="starter" plan={starter} perMonth={perMonth} highlighted={false} />
          <PlanCard slug="growth" plan={growth} perMonth={perMonth} highlighted popularLabel={t("mostPopular")} />
        </div>

        <p className="mt-8 text-center text-sm text-gray-500">
          {t("enterpriseNote")}{" "}
          <a href="mailto:support@socialproofai.com" className="font-medium text-brand-600 hover:text-brand-600/80">
            {t("enterpriseContactLink")}
          </a>
        </p>
      </div>
    </section>
  );
}

/**
 * A single pricing tier. The CTA points at /checkout?plan=<slug>, which is a
 * server-side gateway: it sends signed-out visitors through registration and
 * signed-in ones straight to the Paddle overlay.
 */
function PlanCard({
  slug,
  plan,
  perMonth,
  highlighted,
  popularLabel,
}: {
  slug: PlanSlug;
  plan: Plan;
  perMonth: string;
  highlighted: boolean;
  popularLabel?: string;
}) {
  return (
    <div
      className={`relative rounded-2xl border bg-white p-6 sm:p-8 ${
        highlighted ? "border-brand-600 shadow-xl" : "border-gray-200"
      }`}
    >
      {highlighted && popularLabel ? (
        <span className="absolute -top-3 start-6 rounded-full bg-brand-600 px-3 py-1 text-xs font-semibold text-white">
          {popularLabel}
        </span>
      ) : null}

      <h3 className="text-lg font-semibold text-gray-900">{plan.name}</h3>
      <p className="mt-1 text-sm text-gray-500">{plan.description}</p>

      <p className="mt-5 flex items-baseline gap-1">
        <span dir="ltr" className="text-3xl font-bold text-gray-900">
          {plan.price}
        </span>
        <span className="text-sm text-gray-400">{perMonth}</span>
      </p>

      <Link
        href={{ pathname: "/checkout", query: { plan: slug } }}
        className={`mt-6 block rounded-lg px-4 py-2.5 text-center text-sm font-semibold transition-colors ${
          highlighted
            ? "bg-brand-600 text-white hover:bg-brand-600/90"
            : "border border-gray-200 text-gray-700 hover:bg-gray-50"
        }`}
      >
        {plan.cta}
      </Link>

      <ul className="mt-6 space-y-3">
        {plan.features.map((feature) => (
          <li key={feature} className="flex items-start gap-2.5 text-sm text-gray-600">
            <Check className="mt-0.5 h-4 w-4 shrink-0 text-brand-600" strokeWidth={2.5} />
            {feature}
          </li>
        ))}
      </ul>
    </div>
  );
}
