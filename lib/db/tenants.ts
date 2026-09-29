import { randomBytes } from "node:crypto";
import { and, eq, sql } from "drizzle-orm";
import { db, queryWithRetry } from "./client";
import { tenants as tenantsTable } from "./schema";
import type { Tenant } from "../types";
import { MAX_ALLOWED_DOMAINS } from "../domains";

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
    currentPeriodEnd: row.currentPeriodEnd?.toISOString() ?? null,
  };
}

/** Internal auth view of a tenant: the public shape plus the credential hash. */
export interface TenantCredentials {
  id: string;
  passwordHash: string;
}

/** Thrown by createTenant() when the email is already registered. */
export class EmailAlreadyRegisteredError extends Error {
  constructor() {
    super("A tenant with this email already exists.");
    this.name = "EmailAlreadyRegisteredError";
  }
}

/** Generates the public widget key: unguessable, prefixed for easy log/secret scanning. */
function generateApiKey(): string {
  return `dspe_${randomBytes(24).toString("hex")}`; // 5 + 48 = 53 chars (column limit: 64)
}

/**
 * Detects a Postgres unique-violation (SQLSTATE 23505). Drizzle wraps driver
 * errors and exposes the original one on `cause`, so both levels are checked.
 */
function isUniqueViolation(error: unknown): boolean {
  const candidates = [error, (error as { cause?: unknown } | null)?.cause];
  return candidates.some((e) => (e as { code?: string } | null)?.code === "23505");
}

/**
 * Creates a new tenant account. The email must already be normalized
 * (trimmed + lowercased). Relies on the UNIQUE constraint — not a prior
 * SELECT — so two concurrent sign-ups can never both succeed.
 */
export async function createTenant(params: {
  name: string;
  email: string;
  passwordHash: string;
}): Promise<{ id: string }> {
  try {
    const [row] = await db
      .insert(tenantsTable)
      .values({
        name: params.name,
        email: params.email,
        passwordHash: params.passwordHash,
        apiKey: generateApiKey(),
      })
      .returning({ id: tenantsTable.id });

    if (!row) throw new Error("Tenant insert returned no row.");
    return row;
  } catch (error) {
    if (isUniqueViolation(error)) throw new EmailAlreadyRegisteredError();
    throw error;
  }
}

/** Looks up login credentials by (normalized) email. Returns null if unknown. */
export async function getTenantCredentialsByEmail(email: string): Promise<TenantCredentials | null> {
  const [row] = await db
    .select({ id: tenantsTable.id, passwordHash: tenantsTable.passwordHash })
    .from(tenantsTable)
    .where(eq(tenantsTable.email, email))
    .limit(1);

  return row ?? null;
}

/**
 * Fetches a full tenant by primary key. Returns null when it no longer exists.
 * Retried once on a transient connection drop — this is the query behind the
 * navbar and every dashboard guard, so it runs on nearly every request.
 */
export async function getTenantById(tenantId: string): Promise<Tenant | null> {
  const [row] = await queryWithRetry(() =>
    db.select().from(tenantsTable).where(eq(tenantsTable.id, tenantId)).limit(1)
  );
  return row ? mapTenant(row) : null;
}

/** Updates the display name. Returns false when the tenant no longer exists. */
export async function updateTenantName(tenantId: string, name: string): Promise<boolean> {
  const updated = await db
    .update(tenantsTable)
    .set({ name, updatedAt: new Date() })
    .where(eq(tenantsTable.id, tenantId))
    .returning({ id: tenantsTable.id });
  return updated.length > 0;
}

/** Permanently deletes a tenant; reviews, rules and analytics cascade in the DB. */
export async function deleteTenant(tenantId: string): Promise<void> {
  await db.delete(tenantsTable).where(eq(tenantsTable.id, tenantId));
}

export type AddDomainOutcome = "added" | "exists" | "limit";

/**
 * Appends a domain in ONE atomic UPDATE. The WHERE clause enforces both
 * "not already present" and the per-tenant cap, so concurrent requests can
 * never exceed the limit or create duplicates. On a miss, a cheap follow-up
 * read tells the caller which rule blocked it.
 */
export async function addAllowedDomain(tenantId: string, domain: string): Promise<AddDomainOutcome> {
  const column = tenantsTable.allowedDomains;
  const updated = await db
    .update(tenantsTable)
    .set({ allowedDomains: sql`array_append(${column}, ${domain}::text)`, updatedAt: new Date() })
    .where(
      and(
        eq(tenantsTable.id, tenantId),
        sql`NOT (${domain}::text = ANY(${column}))`,
        sql`coalesce(array_length(${column}, 1), 0) < ${MAX_ALLOWED_DOMAINS}`
      )
    )
    .returning({ id: tenantsTable.id });

  if (updated.length > 0) return "added";

  const tenant = await getTenantById(tenantId);
  return tenant?.allowedDomains.includes(domain) ? "exists" : "limit";
}

/** Removes a domain from the tenant's allow-list (no-op when absent). */
export async function removeAllowedDomain(tenantId: string, domain: string): Promise<void> {
  await db
    .update(tenantsTable)
    .set({
      allowedDomains: sql`array_remove(${tenantsTable.allowedDomains}, ${domain}::text)`,
      updatedAt: new Date(),
    })
    .where(eq(tenantsTable.id, tenantId));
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
