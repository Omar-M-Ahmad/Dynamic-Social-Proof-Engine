import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { redirect } from "@/i18n/navigation";
import { AuthShell } from "@/components/auth/auth-shell";
import { CheckoutLauncher } from "@/components/billing/checkout-launcher";
import { LoadError } from "@/components/feedback/load-error";
import { getViewer } from "@/lib/auth/viewer";
import { getPaddlePriceId, isPaidPlan } from "@/lib/billing/plans";
import { attempt } from "@/lib/result";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("checkout");
  return { title: t("metaTitle") };
}

/**
 * Checkout gateway. Runs entirely on the server before any payment UI exists:
 *   1. unknown / missing plan      → back to the pricing section
 *   2. no session                  → register (plan is preserved in the URL)
 *   3. already-active subscription → workspace (prevents double-subscribing)
 *   4. otherwise                   → mount the Paddle overlay launcher
 */
export default async function CheckoutPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ plan?: string }>;
}) {
  const { locale } = await params;
  const { plan } = await searchParams;

  if (!isPaidPlan(plan)) return redirect({ href: "/#pricing", locale });

  // A database failure here must not crash the page: show the retry UI + toast.
  const result = await attempt(getViewer, "checkout:viewer");
  if (!result.ok) return <LoadError />;

  const viewer = result.data;
  // No session (or the account was deleted) — sign up first, keep the plan.
  if (!viewer) return redirect({ href: { pathname: "/register", query: { plan } }, locale });
  if (viewer.isSubscribed) return redirect({ href: "/workspace", locale });

  const t = await getTranslations("checkout");
  const tPlans = await getTranslations("landing.pricing.plans");

  return (
    <AuthShell
      title={t("title")}
      subtitle={t("subtitle", { plan: tPlans(`${plan}.name`) })}
      footer={t("securedBy")}
    >
      <CheckoutLauncher
        priceId={getPaddlePriceId(plan)}
        clientToken={process.env.NEXT_PUBLIC_PADDLE_CLIENT_TOKEN ?? ""}
        tenantId={viewer.id}
        customerEmail={viewer.email}
        locale={locale}
        planName={tPlans(`${plan}.name`)}
        planPrice={tPlans(`${plan}.price`)}
      />
    </AuthShell>
  );
}
