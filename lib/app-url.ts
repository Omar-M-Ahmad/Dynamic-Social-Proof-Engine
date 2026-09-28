import { headers } from "next/headers";

/**
 * Public origin of this deployment, used to build the embed snippet.
 * Prefers NEXT_PUBLIC_APP_URL; otherwise derives it from the request headers
 * (works behind Vercel/Nginx via x-forwarded-*), so no configuration is needed
 * to get a correct snippet in a fresh environment.
 */
export async function getAppUrl(): Promise<string> {
  const configured = process.env.NEXT_PUBLIC_APP_URL?.trim();
  if (configured) return configured.replace(/\/+$/, "");

  const requestHeaders = await headers();
  const host = requestHeaders.get("x-forwarded-host") ?? requestHeaders.get("host") ?? "localhost:3000";
  const protocol =
    requestHeaders.get("x-forwarded-proto") ?? (host.startsWith("localhost") ? "http" : "https");
  return `${protocol}://${host}`;
}
