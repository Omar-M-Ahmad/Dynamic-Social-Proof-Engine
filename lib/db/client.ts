// =============================================================================
// Drizzle ORM client, backed by a shared node-postgres Pool.
// Works with Supabase or Neon connection strings (both are plain Postgres).
//
// POOLER COMPATIBILITY (read this before changing DATABASE_URL):
// Supabase exposes three connection strings. This app holds a small, LONG-LIVED
// pool of real TCP connections (typical for a Next.js server, not a serverless
// function), so it must use one of the two that support that:
//   - Direct connection            (port 5432)  — best for a single long-running server
//   - Session pooler               (port 5432, via *.pooler.supabase.com) — best when
//     the network only allows IPv4 (e.g. some Windows/ISP setups)
// The Transaction pooler (port 6543, PgBouncer transaction mode) is for
// serverless functions that open ONE connection per request and disconnect
// immediately. Pointed at a persistent Pool like this one, PgBouncer will
// silently recycle backend connections out from under us, which surfaces as
// random "Connection terminated unexpectedly" errors on otherwise-fine
// requests. If DATABASE_URL uses :6543, switch it to the Session pooler or
// Direct connection string from the Supabase dashboard's "Connect" panel.
// =============================================================================

import { Pool, type PoolClient } from "pg";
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

/** One-time dev-only nudge — see the pooler note above. Never blocks the app. */
function warnIfUsingTransactionPooler(connectionString: string | undefined): void {
  if (process.env.NODE_ENV === "production" || !connectionString) return;
  if (/pooler\.supabase\.com:6543/.test(connectionString)) {
    console.warn(
      "[db] DATABASE_URL uses Supabase's Transaction pooler (port 6543), which is " +
        "not meant for a persistent connection pool and causes intermittent " +
        "'Connection terminated' errors. Use the Session pooler or Direct " +
        "connection string (port 5432) instead — see lib/db/client.ts."
    );
  }
}

function createPool(): Pool {
  warnIfUsingTransactionPooler(process.env.DATABASE_URL);

  const newPool = new Pool({
    connectionString: process.env.DATABASE_URL,
    max: 10,
    // Kept well under typical pooler-side idle timeouts (often ~30-60s) so WE
    // close a connection before the pooler does — a self-closed idle client is
    // just removed from the pool, while a pooler-closed one surfaces as an error.
    idleTimeoutMillis: 10_000,
    connectionTimeoutMillis: 5_000,
    keepAlive: true,
    // Supabase's pooler requires TLS but ships a certificate that Node
    // won't validate against a public CA by default.
    ssl: shouldUseSsl(process.env.DATABASE_URL) ? { rejectUnauthorized: false } : undefined,
  });

  // A pooler-side disconnect fires 'error' on the idle client that owned that
  // socket. Without a handler, that is an unhandled 'error' event — which
  // crashes the Node process. Logging and letting the Pool discard the client
  // (its default behavior) is the correct, non-fatal response.
  newPool.on("error", (error) => {
    console.error("[db] idle client error (connection recycled by the pooler):", error.message);
  });

  return newPool;
}

// Reuse the pool across hot reloads in dev, and across invocations in serverless.
export const pool: Pool = global.__pgPool ?? createPool();

if (process.env.NODE_ENV !== "production") {
  global.__pgPool = pool;
}

export const db = drizzle(pool, { schema });

/** Transient failure class: worth one silent retry, never worth surfacing as-is. */
function isTransientConnectionError(error: unknown): boolean {
  const message = error instanceof Error ? error.message : String(error);
  return /Connection terminated|ECONNRESET|timeout exceeded/i.test(message);
}

/**
 * Runs a READ-ONLY query function with one automatic retry on a transient
 * connection drop (pooler recycling, brief network blip). Every request-scoped
 * loader that hits the database on hot paths (session/tenant lookups feeding
 * the navbar and route guards) should go through this rather than call the
 * pool directly, so a single flaky connection doesn't show a signed-in visitor
 * as a guest for one request.
 *
 * NEVER use this for writes: a write that "succeeded but the response was
 * lost" must not be silently repeated.
 */
export async function queryWithRetry<T>(run: (client: PoolClient | Pool) => Promise<T>): Promise<T> {
  try {
    return await run(pool);
  } catch (error) {
    if (!isTransientConnectionError(error)) throw error;
    await new Promise((resolve) => setTimeout(resolve, 150));
    return run(pool);
  }
}
