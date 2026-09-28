import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { redirect } from "@/i18n/navigation";
import { AuthShell } from "@/components/auth/auth-shell";
import { CheckoutLauncher } from "@/components/billing/checkout-launcher";
import { getCurrentTenantId } from "@/lib/auth/session";
import { getTenantIdentity } from "@/lib/db/tenants";
import { getPaddlePriceId, isPaidPlan } from "@/lib/billing/plans";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("checkout");
  return { title: t("metaTitle") };
}

/**
 * Checkout gateway. Runs entirely on the server before any payment UI exists:
 *   1. unknown / missing plan      → back to the pricing section
 *   2. no session                  → register (plan is preserved in the URL)
 *   3. already-active subscription → billing page (prevents double-subscribing)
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

  if (!isPaidPlan(plan)) {
    redirect({ href: "/#pricing", locale });
    return null; // unreachable — narrows `plan` for TypeScript
  }

  const tenantId = await getCurrentTenantId();
  if (!tenantId) {
    redirect({ href: { pathname: "/register", query: { plan } }, locale });
    return null;
  }

  const tenant = await getTenantIdentity(tenantId);
  if (!tenant) {
    // Valid token but the account no longer exists (deleted) — restart from sign-up.
    redirect({ href: { pathname: "/register", query: { plan } }, locale });
    return null;
  }

  if (tenant.subscriptionStatus === "active") {
    redirect({ href: "/dashboard/billing", locale });
    return null;
  }

  const t = await getTranslations("checkout");
  const tPlans = await getTranslations("landing.pricing.plans");

  const priceId = getPaddlePriceId(plan);
  const clientToken = process.env.NEXT_PUBLIC_PADDLE_CLIENT_TOKEN ?? "";

  return (
    <AuthShell
      title={t("title")}
      subtitle={t("subtitle", { plan: tPlans(`${plan}.name`) })}
      footer={t("securedBy")}
    >
      <CheckoutLauncher
        priceId={priceId}
        clientToken={clientToken}
        tenantId={tenant.id}
        customerEmail={tenant.email}
        locale={locale}
        planName={tPlans(`${plan}.name`)}
        planPrice={tPlans(`${plan}.price`)}
      />
    </AuthShell>
  );
}
