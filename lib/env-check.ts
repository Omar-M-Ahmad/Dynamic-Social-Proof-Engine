// =============================================================================
// Startup environment validation.
//
// Run once from instrumentation.ts before the server accepts any request.
// Its job is to turn "why did checkout silently fail in production" into a
// clear message printed the moment `pnpm dev` / `next start` boots — every
// check here is a mistake that previously surfaced as a confusing runtime
// error deep in a request instead.
// =============================================================================

type Severity = "error" | "warning";
interface Finding {
  severity: Severity;
  message: string;
}

function checkDatabaseUrl(value: string | undefined, findings: Finding[]): void {
  if (!value) {
    findings.push({ severity: "error", message: "DATABASE_URL is not set." });
    return;
  }
  if (/pooler\.supabase\.com:6543/.test(value)) {
    findings.push({
      severity: "error",
      message:
        "DATABASE_URL uses Supabase's Transaction pooler (port 6543). This app keeps a " +
        "persistent connection pool, which the Transaction pooler will silently disconnect " +
        "(you'll see intermittent \"Connection terminated\" errors). Open Supabase → Connect, " +
        "and copy the Session pooler or Direct connection string instead (port 5432).",
    });
  }
}

function checkPaddleWebhookSecret(value: string | undefined, findings: Finding[]): void {
  if (!value) {
    findings.push({
      severity: "warning",
      message: "PADDLE_WEBHOOK_SECRET is not set — incoming Paddle webhooks will be rejected.",
    });
    return;
  }
  // The webhook NOTIFICATION secret (pdl_ntfset_...) is a different credential
  // from a Paddle API key (pdl_sdbx_apikey_... / pdl_live_apikey_...). Pasting
  // the wrong one passes validation silently and only fails at the first real
  // webhook, activating a subscription's account.
  if (/^pdl_(sdbx|live)_apikey_/.test(value)) {
    findings.push({
      severity: "error",
      message:
        "PADDLE_WEBHOOK_SECRET looks like a Paddle API key, not a webhook secret — they are " +
        "different credentials. Get the correct one from Paddle Dashboard → Developer Tools → " +
        "Notifications → (your webhook destination) → \"Secret key\" (starts with pdl_ntfset_). " +
        "With the wrong secret, EVERY real payment will fail signature verification and the " +
        "customer's account will never be marked as subscribed.",
    });
  } else if (!/^pdl_ntfset_/.test(value)) {
    findings.push({
      severity: "warning",
      message:
        "PADDLE_WEBHOOK_SECRET doesn't look like a Paddle notification secret (expected to " +
        "start with pdl_ntfset_). Double-check it against Paddle Dashboard → Developer Tools → " +
        "Notifications → your destination → \"Secret key\".",
    });
  }
}

function checkOpenAiKey(value: string | undefined, findings: Finding[]): void {
  if (!value || value === "sk-..." || value.length < 20) {
    findings.push({
      severity: "warning",
      message:
        "OPENAI_API_KEY is missing or still a placeholder. Reviews will save fine, but " +
        "AI auto-tagging will fail in the background (each review stays 'pending').",
    });
  }
}

function checkAppUrl(value: string | undefined, findings: Finding[]): void {
  if (!value) return; // optional — derived from request headers when empty.
  try {
    new URL(value);
  } catch {
    findings.push({
      severity: "error",
      message:
        `NEXT_PUBLIC_APP_URL is set to "${value}", which isn't a valid URL. Leave it empty to ` +
        "auto-detect from the request, or set it to your real origin, e.g. http://localhost:3000.",
    });
  }
}

/** Runs every check and prints a clear, grouped report. Never throws — dev should still boot. */
export function validateEnvironment(): void {
  const findings: Finding[] = [];

  checkDatabaseUrl(process.env.DATABASE_URL, findings);
  checkPaddleWebhookSecret(process.env.PADDLE_WEBHOOK_SECRET, findings);
  checkOpenAiKey(process.env.OPENAI_API_KEY, findings);
  checkAppUrl(process.env.NEXT_PUBLIC_APP_URL, findings);

  if (findings.length === 0) return;

  const errors = findings.filter((f) => f.severity === "error");
  const warnings = findings.filter((f) => f.severity === "warning");

  console.log("\n" + "─".repeat(72));
  console.log("  Environment check — found " + findings.length + " item(s) to review");
  console.log("─".repeat(72));
  for (const f of errors) console.log(`  ✗ ${f.message}\n`);
  for (const f of warnings) console.log(`  ⚠ ${f.message}\n`);
  console.log("─".repeat(72) + "\n");
}
