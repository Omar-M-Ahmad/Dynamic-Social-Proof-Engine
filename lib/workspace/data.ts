// =============================================================================
// Server-side loaders for the real workspace pages.
//
// IMPORTANT: Next.js renders a layout and its page IN PARALLEL, so a layout
// guard alone does not stop a page's data fetching. Every loader here therefore
// re-runs the guard itself (cheap: getViewer is cached per request), making the
// data layer safe even if it is ever reused outside the layout.
// =============================================================================

import { requireViewer } from "../auth/guards";
import type { Viewer } from "../auth/viewer";
import { getTenantById } from "../db/tenants";
import { attempt, type Result } from "../result";
import type { Tenant } from "../types";

/** Guards the request as a subscriber; redirects otherwise. */
export function loadWorkspaceViewer(locale: string): Promise<Result<Viewer>> {
  return requireViewer(locale, "workspace");
}

/** Loads the signed-in tenant's full record (usage counters, domains, API key). */
export async function loadTenant(locale: string): Promise<Result<Tenant>> {
  const access = await loadWorkspaceViewer(locale);
  if (!access.ok) return access;

  return attempt(async () => {
    const tenant = await getTenantById(access.data.id);
    if (!tenant) throw new Error(`Tenant ${access.data.id} not found.`);
    return tenant;
  }, "workspace:tenant");
}
