import { eq, sql } from "drizzle-orm";
import { db } from "./client";
import { tenants as tenantsTable } from "./schema";
import type { Tenant } from "../types";

function mapTenant(row: typeof tenantsTable.$inferSelect): Tenant {
  return {
    id: row.id,
    email: row.email,
    name: row.name,
    apiKey: row.apiKey,
    allowedDomains: row.allowedDomains,
    plan: row.plan as Tenant["plan"],
    subscriptionStatus: row.subscriptionStatus as Tenant["subscriptionStatus"],
    monthlyImpressionLimit: row.monthlyImpressionLimit,
    monthlyImpressionCount: row.monthlyImpressionCount,
  };
}

/**
 * Fetches a tenant by its public API key. Returns null if not found.
 */
export async function getTenantByApiKey(apiKey: string): Promise<Tenant | null> {
  const [row] = await db
    .select()
    .from(tenantsTable)
    .where(eq(tenantsTable.apiKey, apiKey))
    .limit(1);

  if (!row) return null;
  return mapTenant(row);
}

/**
 * Returns true if the tenant is allowed to serve widget traffic
 * (active/trialing subscription AND under their monthly impression cap).
 */
export function tenantCanServeWidget(tenant: Tenant): boolean {
  const statusOk =
    tenant.subscriptionStatus === "active" || tenant.subscriptionStatus === "trialing";
  const underLimit = tenant.monthlyImpressionCount < tenant.monthlyImpressionLimit;
  return statusOk && underLimit;
}

/**
 * Atomically increments the tenant's monthly impression counter.
 * Fire-and-forget from the render path — must never block the response.
 */
export async function incrementImpressionCount(tenantId: string): Promise<void> {
  await db
    .update(tenantsTable)
    .set({ monthlyImpressionCount: sqlIncrement(tenantsTable.monthlyImpressionCount) })
    .where(eq(tenantsTable.id, tenantId));
}

// Small helper so the increment reads as `column + 1` at the SQL level
// (avoids a read-modify-write race under concurrent widget requests).
function sqlIncrement(column: typeof tenantsTable.monthlyImpressionCount) {
  return sql`${column} + 1`;
}
