import { randomBytes } from "node:crypto";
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

/** Fetches the fields the checkout flow needs (identity only — no secrets). */
export async function getTenantIdentity(
  tenantId: string
): Promise<{ id: string; email: string; name: string; plan: string; subscriptionStatus: string } | null> {
  const [row] = await db
    .select({
      id: tenantsTable.id,
      email: tenantsTable.email,
      name: tenantsTable.name,
      plan: tenantsTable.plan,
      subscriptionStatus: tenantsTable.subscriptionStatus,
    })
    .from(tenantsTable)
    .where(eq(tenantsTable.id, tenantId))
    .limit(1);

  return row ?? null;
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
