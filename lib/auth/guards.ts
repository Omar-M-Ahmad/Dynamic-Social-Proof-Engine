// =============================================================================
// Route guards for server layouts. Centralizing the redirect rules here means
// the demo dashboard and the real workspace can never drift apart:
//
//   guest                → /login
//   member (unsubscribed)→ demo dashboard only; workspace bounces back to it
//   subscriber           → workspace only; demo dashboard bounces to it
// =============================================================================

import { redirect } from "@/i18n/navigation";
import { attempt, type Result } from "../result";
import { dashboardPathFor, getViewer, type Viewer } from "./viewer";

export type DashboardArea = "demo" | "workspace";

/**
 * Enforces access to a dashboard area. Redirects (never returns) when the
 * visitor doesn't belong there; returns `{ ok: false }` only when the account
 * lookup itself failed, so the layout can show the error UI instead of crashing.
 */
export async function requireViewer(locale: string, area: DashboardArea): Promise<Result<Viewer>> {
  const result = await attempt(getViewer, "auth:viewer");
  if (!result.ok) return result;

  const viewer = result.data;
  if (!viewer) return redirect({ href: "/login", locale });

  const home = dashboardPathFor(viewer);
  const expected = area === "workspace" ? "/workspace" : "/dashboard";
  if (home !== expected) return redirect({ href: home, locale });

  return { ok: true, data: viewer };
}
