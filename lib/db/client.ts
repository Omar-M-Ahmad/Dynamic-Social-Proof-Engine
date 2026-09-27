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

function createPool(): Pool {
  return new Pool({
    connectionString: process.env.DATABASE_URL,
    max: 10,
    idleTimeoutMillis: 30_000,
    connectionTimeoutMillis: 5_000,
    // Supabase's pooler requires TLS but ships a certificate that Node
    // won't validate against a public CA by default.
    ssl: process.env.NODE_ENV === "production" ? { rejectUnauthorized: false } : undefined,
  });
}

// Reuse the pool across hot reloads in dev, and across invocations in serverless.
export const pool: Pool = global.__pgPool ?? createPool();

if (process.env.NODE_ENV !== "production") {
  global.__pgPool = pool;
}

export const db = drizzle(pool, { schema });
