// =============================================================================
// Dashboard session handling.
//
// Deliberately minimal (signed JWT in an httpOnly cookie) rather than pulling
// in a full auth framework — swap for NextAuth/Clerk later without touching
// callers. Two entry points exist because Next.js exposes cookies differently:
//   - getSessionTenantId(request)  → Route Handlers (has a NextRequest)
//   - getCurrentTenantId()         → Server Components / Server Actions
// =============================================================================

import { NextRequest } from "next/server";
import { cookies } from "next/headers";
import { jwtVerify, SignJWT } from "jose";

const SESSION_COOKIE_NAME = "dspe_session";
const SESSION_TTL_SECONDS = 60 * 60 * 24 * 7; // 7 days

function getSecretKey(): Uint8Array {
  const secret = process.env.SESSION_SECRET;
  if (!secret) {
    throw new Error("SESSION_SECRET environment variable is not set.");
  }
  return new TextEncoder().encode(secret);
}

export async function createSessionToken(tenantId: string): Promise<string> {
  return new SignJWT({ tenantId })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime(`${SESSION_TTL_SECONDS}s`)
    .sign(getSecretKey());
}

/** Verifies a raw session token and returns its tenant id, or null on any failure. */
async function verifySessionToken(token: string | undefined): Promise<string | null> {
  if (!token) return null;

  try {
    const { payload } = await jwtVerify(token, getSecretKey());
    return typeof payload.tenantId === "string" ? payload.tenantId : null;
  } catch {
    return null;
  }
}

/**
 * Extracts and verifies the tenant_id from the session cookie (Route Handlers).
 * Returns null on any failure (missing cookie, expired, tampered) —
 * callers should treat null as "unauthorized", never throw to the client.
 */
export async function getSessionTenantId(request: NextRequest): Promise<string | null> {
  return verifySessionToken(request.cookies.get(SESSION_COOKIE_NAME)?.value);
}

/** Same as getSessionTenantId, for Server Components and Server Actions. */
export async function getCurrentTenantId(): Promise<string | null> {
  const cookieStore = await cookies();
  return verifySessionToken(cookieStore.get(SESSION_COOKIE_NAME)?.value);
}

export const sessionCookieOptions = {
  name: SESSION_COOKIE_NAME,
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: "lax" as const,
  path: "/",
  maxAge: SESSION_TTL_SECONDS,
};

/** Issues a fresh session cookie for the given tenant (Server Actions only). */
export async function startSession(tenantId: string): Promise<void> {
  const { name, ...options } = sessionCookieOptions;
  const cookieStore = await cookies();
  cookieStore.set(name, await createSessionToken(tenantId), options);
}

/** Destroys the current session cookie (Server Actions only). */
export async function endSession(): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.delete(SESSION_COOKIE_NAME);
}
