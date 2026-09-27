// =============================================================================
// CORS validation for the public widget-facing endpoints.
//
// Unlike normal app CORS (which is static), this is dynamic per-tenant:
// each tenant registers a list of domains allowed to call the widget API
// using their api_key. We must validate the request Origin against THAT
// tenant's whitelist, not a global one.
// =============================================================================

import { NextResponse } from "next/server";

export interface CorsCheckResult {
  allowed: boolean;
  origin: string | null;
}

/**
 * Normalizes a domain string for comparison (strips protocol, www, trailing slash).
 */
function normalizeDomain(input: string): string {
  return input
    .trim()
    .toLowerCase()
    .replace(/^https?:\/\//, "")
    .replace(/^www\./, "")
    .replace(/\/$/, "");
}

/**
 * Checks whether the request's Origin header is present in the tenant's
 * allowed_domains list. Wildcard subdomain support: an entry like
 * "example.com" also matches "app.example.com".
 */
export function checkTenantCors(
  requestOrigin: string | null,
  allowedDomains: string[]
): CorsCheckResult {
  if (!requestOrigin) {
    return { allowed: false, origin: null };
  }

  const normalizedOrigin = normalizeDomain(requestOrigin);

  const isAllowed = allowedDomains.some((domain) => {
    const normalizedAllowed = normalizeDomain(domain);
    return (
      normalizedOrigin === normalizedAllowed ||
      normalizedOrigin.endsWith(`.${normalizedAllowed}`)
    );
  });

  return { allowed: isAllowed, origin: requestOrigin };
}

/**
 * Builds the CORS response headers for an allowed origin.
 * Only call this AFTER checkTenantCors() has returned allowed: true.
 */
export function buildCorsHeaders(origin: string): HeadersInit {
  return {
    "Access-Control-Allow-Origin": origin,
    "Access-Control-Allow-Methods": "GET, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type",
    "Access-Control-Max-Age": "86400",
    Vary: "Origin",
  };
}

/**
 * Standard rejection response for a disallowed origin.
 * Deliberately vague — we don't want to leak whether the api_key itself
 * is valid to an unauthorized caller.
 */
export function corsRejectionResponse(): NextResponse {
  return NextResponse.json(
    { error: "Origin not authorized for this API key." },
    { status: 403 }
  );
}
