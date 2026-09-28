// =============================================================================
// Drizzle ORM client, backed by a shared node-postgres Pool.
// Works with Supabase or Neon connection strings (both are plain Postgres).
// =============================================================================

import { Pool } from "pg";
import { drizzle } from "drizzle-orm/node-postgres";
import * as schema from "./schema";

declare global {
  // eslint-disable-next-line no-var
  var __pgPool: Pool | undefined;
}

/**
 * TLS is required by managed hosts (Supabase/Neon) in production, but a
 * database on localhost (docker-compose, CI) usually has none — so a
 * production build pointed at a local DB must not force it.
 */
function shouldUseSsl(connectionString: string | undefined): boolean {
  if (process.env.NODE_ENV !== "production") return false;
  return !/@(localhost|127\.0\.0\.1)(:|\/|$)/.test(connectionString ?? "");
}

function createPool(): Pool {
  return new Pool({
    connectionString: process.env.DATABASE_URL,
    max: 10,
    idleTimeoutMillis: 30_000,
    connectionTimeoutMillis: 5_000,
    // Supabase's pooler requires TLS but ships a certificate that Node
    // won't validate against a public CA by default.
    ssl: shouldUseSsl(process.env.DATABASE_URL) ? { rejectUnauthorized: false } : undefined,
  });
}

// Reuse the pool across hot reloads in dev, and across invocations in serverless.
export const pool: Pool = global.__pgPool ?? createPool();

if (process.env.NODE_ENV !== "production") {
  global.__pgPool = pool;
}

export const db = drizzle(pool, { schema });
