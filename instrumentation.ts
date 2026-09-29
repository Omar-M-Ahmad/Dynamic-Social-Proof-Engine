// Next.js calls this once when the server process starts (both `next dev` and
// `next start`), before the first request. Perfect place to catch environment
// misconfiguration up front instead of as a confusing error mid-request.
export async function register() {
  if (process.env.NEXT_RUNTIME === "nodejs") {
    const { validateEnvironment } = await import("./lib/env-check");
    validateEnvironment();
  }
}
