// =============================================================================
// Dashboard session handling.
//
// Deliberately minimal (signed JWT in an httpOnly cookie) rather than pulling
// in a full auth framework — swap for NextAuth/Clerk later without touching
// callers, since the only exported contract is getSessionTenantId().
// =============================================================================

import { NextRequest } from "next/server";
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

/**
 * Extracts and verifies the tenant_id from the session cookie.
 * Returns null on any failure (missing cookie, expired, tampered) —
 * callers should treat null as "unauthorized", never throw to the client.
 */
export async function getSessionTenantId(request: NextRequest): Promise<string | null> {
  const token = request.cookies.get(SESSION_COOKIE_NAME)?.value;
  if (!token) return null;

  try {
    const { payload } = await jwtVerify(token, getSecretKey());
    return typeof payload.tenantId === "string" ? payload.tenantId : null;
  } catch {
    return null;
  }
}

export const sessionCookieOptions = {
  name: SESSION_COOKIE_NAME,
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: "lax" as const,
  path: "/",
  maxAge: SESSION_TTL_SECONDS,
};
