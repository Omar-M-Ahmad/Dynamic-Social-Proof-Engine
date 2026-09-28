import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { Link, redirect } from "@/i18n/navigation";
import { AuthShell } from "@/components/auth/auth-shell";
import { LoginForm } from "@/components/auth/login-form";
import { getCurrentTenantId } from "@/lib/auth/session";
import { isPaidPlan } from "@/lib/billing/plans";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("auth.login");
  return { title: t("metaTitle") };
}

export default async function LoginPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ plan?: string }>;
}) {
  const { locale } = await params;
  const { plan: rawPlan } = await searchParams;
  // Only a known plan slug is ever forwarded — arbitrary query input is dropped.
  const plan = isPaidPlan(rawPlan) ? rawPlan : undefined;

  // An already-authenticated visitor has no business on the login page.
  if (await getCurrentTenantId()) {
    redirect({
      href: plan ? { pathname: "/checkout", query: { plan } } : "/dashboard",
      locale,
    });
  }

  const t = await getTranslations("auth.login");

  return (
    <AuthShell
      title={t("title")}
      subtitle={t("subtitle")}
      footer={
        <>
          {t("noAccount")}{" "}
          <Link
            href={plan ? { pathname: "/register", query: { plan } } : "/register"}
            className="font-semibold text-brand-600 hover:text-brand-600/80"
          >
            {t("registerLink")}
          </Link>
        </>
      }
    >
      <LoginForm plan={plan} />
    </AuthShell>
  );
}
