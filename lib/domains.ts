// =============================================================================
// Allowed-domain parsing. Tenants paste anything ("https://www.Example.com/",
// "shop.example.com"); we store one canonical host per entry so the CORS check
// in lib/middleware/cors.ts compares like with like.
// =============================================================================

/** Hard cap per tenant — keeps the CORS allow-list scan and row size bounded. */
export const MAX_ALLOWED_DOMAINS = 10;

const HOSTNAME_PATTERN = /^(?=.{1,253}$)([a-z0-9]([a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,63}$/;

/**
 * Normalizes user input to a bare host (`example.com`, `shop.example.com`,
 * `localhost:3000`), or returns null when it isn't a plausible domain.
 * Wildcards, paths and credentials are rejected/stripped by design.
 */
export function parseDomainInput(raw: string): string | null {
  const trimmed = raw.trim().toLowerCase();
  if (!trimmed || /\s/.test(trimmed) || trimmed.includes("*")) return null;

  let url: URL;
  try {
    url = new URL(trimmed.includes("://") ? trimmed : `https://${trimmed}`);
  } catch {
    return null;
  }

  const hostname = url.hostname.replace(/^www\./, "");
  const isLocalhost = hostname === "localhost";
  if (!isLocalhost && !HOSTNAME_PATTERN.test(hostname)) return null;

  // Ports are only meaningful for local development (Origin includes them).
  return isLocalhost && url.port ? `${hostname}:${url.port}` : hostname;
}
