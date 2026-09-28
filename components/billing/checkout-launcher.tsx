"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { AlertCircle, Loader2, Lock } from "lucide-react";
import { initializePaddle, type Paddle } from "@paddle/paddle-js";
import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { Button } from "@/components/ui/button";

interface CheckoutLauncherProps {
  /** Paddle price id resolved on the server; null when the env var is missing. */
  priceId: string | null;
  /** Public Paddle client-side token (`test_…` = sandbox, `live_…` = production). */
  clientToken: string;
  /** Sent as Paddle `custom_data` so the webhook can map the payment to a tenant. */
  tenantId: string;
  customerEmail: string;
  locale: string;
  planName: string;
  planPrice: string;
}

type Status = "initializing" | "open" | "closed" | "misconfigured" | "failed";

/** Paddle tokens are self-describing: `test_` tokens only work in the sandbox. */
function resolveEnvironment(token: string): "sandbox" | "production" {
  return token.startsWith("test_") ? "sandbox" : "production";
}

/**
 * Loads Paddle.js and opens the overlay checkout for the selected plan.
 *
 * Tenant attribution: `customData.tenant_id` is echoed back by Paddle in the
 * `subscription.created` webhook, which is the ONLY thing that activates the
 * account (see app/api/webhooks/paddle/route.ts). The client never marks
 * anything as paid — a closed tab after payment still ends up activated.
 */
export function CheckoutLauncher({
  priceId,
  clientToken,
  tenantId,
  customerEmail,
  locale,
  planName,
  planPrice,
}: CheckoutLauncherProps) {
  const t = useTranslations("checkout");
  const isConfigured = Boolean(priceId && clientToken);

  const [status, setStatus] = useState<Status>(isConfigured ? "initializing" : "misconfigured");
  const paddleRef = useRef<Paddle | undefined>(undefined);
  // Guards against React Strict Mode's double-invoked effect opening two overlays.
  const autoOpenedRef = useRef(false);

  const openCheckout = useCallback(() => {
    const paddle = paddleRef.current;
    if (!paddle || !priceId) return;

    setStatus("open");
    paddle.Checkout.open({
      items: [{ priceId, quantity: 1 }],
      customer: { email: customerEmail },
      customData: { tenant_id: tenantId },
      settings: {
        displayMode: "overlay",
        locale,
        allowLogout: false,
        successUrl: `${window.location.origin}/${locale}/dashboard/billing?checkout=success`,
      },
    });
  }, [priceId, customerEmail, tenantId, locale]);

  useEffect(() => {
    if (!isConfigured || autoOpenedRef.current) return;
    autoOpenedRef.current = true;

    let cancelled = false;

    initializePaddle({
      token: clientToken,
      environment: resolveEnvironment(clientToken),
      eventCallback: (event) => {
        // Compared as string literals: Paddle's CheckoutEventNames enum is type-only.
        if (event.name === "checkout.closed") setStatus("closed");
        if (event.name === "checkout.error" || event.name === "checkout.failed") setStatus("failed");
      },
    })
      .then((paddle) => {
        if (cancelled) return;
        if (!paddle) {
          setStatus("failed");
          return;
        }
        paddleRef.current = paddle;
        openCheckout();
      })
      .catch((error) => {
        console.error("[checkout] Paddle.js failed to initialize:", error);
        if (!cancelled) setStatus("failed");
      });

    return () => {
      cancelled = true;
    };
  }, [isConfigured, clientToken, openCheckout]);

  if (status === "misconfigured") {
    return (
      <div role="alert" className="flex items-start gap-2.5 rounded-lg border border-amber-200 bg-amber-50 px-3.5 py-3 text-sm text-amber-800">
        <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
        <span>{t("misconfigured")}</span>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between rounded-xl border border-gray-100 bg-gray-50/60 px-4 py-3.5">
        <span className="text-sm font-semibold text-gray-900">{planName}</span>
        <span dir="ltr" className="text-sm font-semibold text-gray-900">
          {planPrice}
          <span className="ms-1 text-xs font-normal text-gray-400">{t("perMonth")}</span>
        </span>
      </div>

      {status === "initializing" ? (
        <p className="flex items-center justify-center gap-2 text-sm text-gray-500" aria-live="polite">
          <Loader2 className="h-4 w-4 animate-spin" />
          {t("loading")}
        </p>
      ) : (
        <>
          {status === "failed" ? (
            <div role="alert" className="flex items-start gap-2.5 rounded-lg border border-rose-100 bg-rose-50 px-3.5 py-3 text-sm text-rose-700">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{t("failed")}</span>
            </div>
          ) : null}

          <Button
            onClick={openCheckout}
            disabled={status === "open"}
            className="flex w-full items-center justify-center gap-2 py-2.5 disabled:opacity-60"
          >
            <Lock className="h-4 w-4" />
            {status === "closed" || status === "failed" ? t("retry") : t("continue")}
          </Button>
        </>
      )}

      <p className="text-center text-xs text-gray-400">
        <Link href={{ pathname: "/", hash: "pricing" }} className="underline underline-offset-2 hover:text-gray-600">
          {t("changePlan")}
        </Link>
      </p>
    </div>
  );
}
