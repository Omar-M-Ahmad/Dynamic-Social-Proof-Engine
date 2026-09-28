// =============================================================================
// "Who is looking at this page?" — the single server-side answer used by the
// landing navbar, route guards, login redirects and checkout.
//
// Wrapped in React's cache(): layout + page + components in the same request
// share ONE database round-trip instead of each re-querying the tenant.
// =============================================================================

import { cache } from "react";
import { getCurrentTenantId } from "./session";
import { getTenantById } from "../db/tenants";
import type { Tenant } from "../types";

export interface Viewer {
  id: string;
  name: string;
  email: string;
  plan: Tenant["plan"];
  subscriptionStatus: Tenant["subscriptionStatus"];
  /** True only for a paid, active subscription (trial/canceled/past_due are false). */
  isSubscribed: boolean;
}

/**
 * Resolves the signed-in tenant, or null for guests. A valid token whose
 * tenant no longer exists (deleted account) is treated as a guest.
 * Throws on database failure — callers wrap it with attempt().
 */
export const getViewer = cache(async (): Promise<Viewer | null> => {
  const tenantId = await getCurrentTenantId();
  if (!tenantId) return null;

  const tenant = await getTenantById(tenantId);
  if (!tenant) return null;

  return {
    id: tenant.id,
    name: tenant.name,
    email: tenant.email,
    plan: tenant.plan,
    subscriptionStatus: tenant.subscriptionStatus,
    isSubscribed: tenant.subscriptionStatus === "active",
  };
});

export type DashboardPath = "/workspace" | "/dashboard";

/** Subscribers get the real workspace; everyone else gets the sample-data demo. */
export function dashboardPathFor(viewer: Pick<Viewer, "isSubscribed">): DashboardPath {
  return viewer.isSubscribed ? "/workspace" : "/dashboard";
}
