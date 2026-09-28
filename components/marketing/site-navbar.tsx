import { MarketingNavbar } from "@/components/marketing/navbar";
import { dashboardPathFor, getViewer } from "@/lib/auth/viewer";
import { attempt } from "@/lib/result";

/**
 * Server wrapper that resolves the visitor's session once and feeds the
 * (client) navbar. Every public page uses THIS component, so the guest/member
 * switch can never be forgotten on a page.
 *
 * Public pages must never depend on the database being up: a failed lookup
 * simply renders the guest navbar.
 */
export async function SiteNavbar() {
  const result = await attempt(getViewer, "site-navbar:viewer");
  const dashboardPath = result.ok && result.data ? dashboardPathFor(result.data) : null;

  return <MarketingNavbar dashboardPath={dashboardPath} />;
}
