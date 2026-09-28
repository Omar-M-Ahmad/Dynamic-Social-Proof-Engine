import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { Link, redirect } from "@/i18n/navigation";
import { AuthShell } from "@/components/auth/auth-shell";
import { RegisterForm } from "@/components/auth/register-form";
import { dashboardPathFor, getViewer } from "@/lib/auth/viewer";
import { isPaidPlan } from "@/lib/billing/plans";
import { attempt } from "@/lib/result";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("auth.register");
  return { title: t("metaTitle") };
}

export default async function RegisterPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ plan?: string }>;
}) {
  const { locale } = await params;
  const { plan: rawPlan } = await searchParams;
  const plan = isPaidPlan(rawPlan) ? rawPlan : undefined;

  const viewer = await attempt(getViewer, "auth:page-viewer");
  if (viewer.ok && viewer.data) {
    redirect({
      href: plan ? { pathname: "/checkout", query: { plan } } : dashboardPathFor(viewer.data),
      locale,
    });
  }

  const t = await getTranslations("auth.register");
  const tPlans = await getTranslations("landing.pricing.plans");

  return (
    <AuthShell
      title={t("title")}
      subtitle={plan ? t("subtitleWithPlan", { plan: tPlans(`${plan}.name`) }) : t("subtitle")}
      footer={
        <>
          {t("haveAccount")}{" "}
          <Link
            href={plan ? { pathname: "/login", query: { plan } } : "/login"}
            className="font-semibold text-brand-600 hover:text-brand-600/80"
          >
            {t("loginLink")}
          </Link>
        </>
      }
    >
      <RegisterForm plan={plan} />
    </AuthShell>
  );
}
