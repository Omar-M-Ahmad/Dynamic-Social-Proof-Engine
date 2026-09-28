// =============================================================================
// Billing plan catalog — the single mapping between our plan slugs and the
// Paddle price ids configured in the environment.
//
// Price ids are read on the SERVER only and handed to the checkout page as
// props, so the client bundle never needs them at build time and a price change
// is an env-var change, not a redeploy of client code.
// =============================================================================

export const PAID_PLANS = ["starter", "growth"] as const;
export type PaidPlan = (typeof PAID_PLANS)[number];

/** Type guard used to validate the `?plan=` query parameter. */
export function isPaidPlan(value: unknown): value is PaidPlan {
  return typeof value === "string" && (PAID_PLANS as readonly string[]).includes(value);
}

/** Returns the Paddle price id for a plan, or null when it isn't configured. */
export function getPaddlePriceId(plan: PaidPlan): string | null {
  const priceId =
    plan === "starter" ? process.env.PADDLE_PRICE_ID_STARTER : process.env.PADDLE_PRICE_ID_GROWTH;
  return priceId && priceId.length > 0 ? priceId : null;
}
