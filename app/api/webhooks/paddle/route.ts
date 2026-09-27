// =============================================================================
// POST /api/webhooks/paddle
//
// Handles Paddle Billing webhook events. Signature verification is mandatory
// and happens BEFORE any parsing/DB writes — never trust an unverified payload,
// this endpoint controls who gets billed and who gets widget access.
// =============================================================================

import { NextRequest, NextResponse } from "next/server";
import crypto from "crypto";
import { eq } from "drizzle-orm";
import { db } from "@/lib/db/client";
import { tenants as tenantsTable } from "@/lib/db/schema";

interface PlanLimits {
  impressions: number;
  reviews: number | null; // null = unlimited
}

const STARTER_LIMITS: PlanLimits = { impressions: 10_000, reviews: 50 };
const GROWTH_LIMITS: PlanLimits = { impressions: 50_000, reviews: null };

const PLAN_LIMITS: Record<string, PlanLimits> = {
  starter: STARTER_LIMITS,
  growth: GROWTH_LIMITS,
};

function limitsForPlan(planName: string): PlanLimits {
  return PLAN_LIMITS[planName] ?? STARTER_LIMITS;
}

/**
 * Verifies the Paddle-Signature header using HMAC-SHA256 against the raw body.
 * Paddle's signature format: "ts=<timestamp>;h1=<hex_hmac>"
 */
function verifyPaddleSignature(rawBody: string, signatureHeader: string | null): boolean {
  if (!signatureHeader) return false;

  const secret = process.env.PADDLE_WEBHOOK_SECRET;
  if (!secret) {
    throw new Error("PADDLE_WEBHOOK_SECRET environment variable is not set.");
  }

  const parts = Object.fromEntries(
    signatureHeader.split(";").map((p) => p.split("=") as [string, string])
  );

  const timestamp = parts["ts"];
  const receivedHash = parts["h1"];
  if (!timestamp || !receivedHash) return false;

  const signedPayload = `${timestamp}:${rawBody}`;
  const expectedHash = crypto.createHmac("sha256", secret).update(signedPayload).digest("hex");

  // Constant-time comparison to avoid timing attacks.
  const expectedBuffer = Buffer.from(expectedHash, "hex");
  const receivedBuffer = Buffer.from(receivedHash, "hex");
  if (expectedBuffer.length !== receivedBuffer.length) return false;

  return crypto.timingSafeEqual(expectedBuffer, receivedBuffer);
}

export async function POST(request: NextRequest) {
  const rawBody = await request.text();
  const signature = request.headers.get("paddle-signature");

  let isValid: boolean;
  try {
    isValid = verifyPaddleSignature(rawBody, signature);
  } catch (error) {
    console.error("[paddle-webhook] configuration error:", error);
    return NextResponse.json({ error: "Server misconfiguration." }, { status: 500 });
  }

  if (!isValid) {
    return NextResponse.json({ error: "Invalid signature." }, { status: 401 });
  }

  const event = JSON.parse(rawBody);
  const eventType: string = event.event_type;
  const data = event.data;

  try {
    switch (eventType) {
      case "subscription.created":
      case "subscription.activated": {
        const tenantId = data.custom_data?.tenant_id;
        const planName = resolvePlanFromPriceId(data.items?.[0]?.price?.id);
        if (!tenantId) break;

        const limits = limitsForPlan(planName);
        await db
          .update(tenantsTable)
          .set({
            paddleCustomerId: data.customer_id,
            paddleSubscriptionId: data.id,
            plan: planName,
            subscriptionStatus: "active",
            monthlyImpressionLimit: limits.impressions,
            currentPeriodEnd: data.current_billing_period?.ends_at
              ? new Date(data.current_billing_period.ends_at)
              : null,
          })
          .where(eq(tenantsTable.id, tenantId));
        break;
      }

      case "subscription.updated": {
        const planName = resolvePlanFromPriceId(data.items?.[0]?.price?.id);
        const limits = limitsForPlan(planName);
        await db
          .update(tenantsTable)
          .set({
            plan: planName,
            subscriptionStatus: data.status === "active" ? "active" : "past_due",
            monthlyImpressionLimit: limits.impressions,
            currentPeriodEnd: data.current_billing_period?.ends_at
              ? new Date(data.current_billing_period.ends_at)
              : null,
          })
          .where(eq(tenantsTable.paddleSubscriptionId, data.id));
        break;
      }

      case "subscription.canceled": {
        await db
          .update(tenantsTable)
          .set({ subscriptionStatus: "canceled" })
          .where(eq(tenantsTable.paddleSubscriptionId, data.id));
        break;
      }

      case "transaction.payment_failed": {
        await db
          .update(tenantsTable)
          .set({ subscriptionStatus: "past_due" })
          .where(eq(tenantsTable.paddleSubscriptionId, data.subscription_id));
        break;
      }

      default:
        // Unhandled event types are logged but not treated as errors —
        // Paddle sends many events we don't need to act on.
        console.info(`[paddle-webhook] ignored event type: ${eventType}`);
    }
  } catch (error) {
    console.error(`[paddle-webhook] failed processing ${eventType}:`, error);
    // Return 500 so Paddle retries delivery.
    return NextResponse.json({ error: "Processing failed." }, { status: 500 });
  }

  return NextResponse.json({ received: true }, { status: 200 });
}

function resolvePlanFromPriceId(priceId: string | undefined): string {
  const starterPriceId = process.env.PADDLE_PRICE_ID_STARTER;
  const growthPriceId = process.env.PADDLE_PRICE_ID_GROWTH;

  if (priceId === growthPriceId) return "growth";
  if (priceId === starterPriceId) return "starter";
  return "starter"; // safe default rather than throwing on an unrecognized price
}
