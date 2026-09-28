"use client";

import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { LogoutButton } from "@/components/auth/logout-button";
import type { DashboardPath } from "@/lib/auth/viewer";

type Layout = "inline" | "stacked";

const STYLES: Record<Layout, { secondary: string; primary: string }> = {
  inline: {
    secondary: "text-sm font-medium text-gray-600 transition-colors hover:text-gray-900",
    primary: "rounded-lg bg-brand-600 px-4 py-2 text-sm font-medium text-white hover:bg-brand-600/90",
  },
  stacked: {
    secondary:
      "block w-full rounded-lg border border-gray-200 px-4 py-2.5 text-center text-sm font-medium text-gray-700 hover:bg-gray-50",
    primary:
      "block w-full rounded-lg bg-brand-600 px-4 py-2.5 text-center text-sm font-medium text-white hover:bg-brand-600/90",
  },
};

interface AuthActionsProps {
  /** Where the dashboard button points; null means the visitor is a guest. */
  dashboardPath: DashboardPath | null;
  layout: Layout;
  onNavigate?: () => void;
}

/**
 * The navbar's session-aware action group, used by both the desktop bar and the
 * mobile menu:  guest → [Log in][Create account]   member → [Dashboard][Log out]
 */
export function AuthActions({ dashboardPath, layout, onNavigate }: AuthActionsProps) {
  const t = useTranslations("landing.nav");
  const styles = STYLES[layout];

  if (dashboardPath) {
    return (
      <>
        <Link href={dashboardPath} onClick={onNavigate} className={styles.primary}>
          {t("dashboard")}
        </Link>
        <LogoutButton label={t("logout")} className={`${styles.secondary} ${layout === "stacked" ? "" : "cursor-pointer"}`}>
          {t("logout")}
        </LogoutButton>
      </>
    );
  }

  return (
    <>
      <Link href="/login" onClick={onNavigate} className={styles.secondary}>
        {t("login")}
      </Link>
      <Link href="/register" onClick={onNavigate} className={styles.primary}>
        {t("register")}
      </Link>
    </>
  );
}
