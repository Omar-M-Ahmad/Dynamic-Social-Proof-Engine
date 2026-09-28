// =============================================================================
// Billing plan catalog — the single source of truth for plan slugs, their
// usage limits, and the mapping to Paddle price ids configured in the env.
//
// Price ids are read on the SERVER only and handed to the checkout page as
// props, so a price change is an env-var change, not a client rebuild.
// =============================================================================

export const PAID_PLANS = ["starter", "growth"] as const;
export type PaidPlan = (typeof PAID_PLANS)[number];

/** Type guard used to validate the `?plan=` query parameter. */
export function isPaidPlan(value: unknown): value is PaidPlan {
  return typeof value === "string" && (PAID_PLANS as readonly string[]).includes(value);
}

export interface PlanLimits {
  /** Monthly widget impressions included in the plan. */
  impressions: number;
  /** Maximum stored reviews; null = unlimited. */
  reviews: number | null;
}

const PLAN_LIMITS: Record<PaidPlan, PlanLimits> = {
  starter: { impressions: 10_000, reviews: 50 },
  growth: { impressions: 50_000, reviews: null },
};

/** Limits for a stored plan slug; unknown/legacy slugs get the Starter limits. */
export function limitsForPlan(plan: string): PlanLimits {
  return isPaidPlan(plan) ? PLAN_LIMITS[plan] : PLAN_LIMITS.starter;
}

const PRICE_ENV: Record<PaidPlan, string> = {
  starter: "PADDLE_PRICE_ID_STARTER",
  growth: "PADDLE_PRICE_ID_GROWTH",
};

/** Returns the Paddle price id for a plan, or null when it isn't configured. */
export function getPaddlePriceId(plan: PaidPlan): string | null {
  const priceId = process.env[PRICE_ENV[plan]];
  return priceId && priceId.length > 0 ? priceId : null;
}

/**
 * Reverse lookup used by the webhook. Unknown or missing price ids fall back to
 * Starter (the safe, lowest tier) rather than throwing on an unrecognized price.
 */
export function planFromPriceId(priceId: string | undefined): PaidPlan {
  if (!priceId) return "starter";
  return PAID_PLANS.find((plan) => getPaddlePriceId(plan) === priceId) ?? "starter";
}
