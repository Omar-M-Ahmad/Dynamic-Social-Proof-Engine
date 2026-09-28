"use client";

import { useEffect, useRef } from "react";
import { useTranslations } from "next-intl";
import { useToast } from "@/components/ui/toast";
import type { ActionState } from "./state";

/**
 * Turns a Server Action result into a toast.
 *
 * `namespace` is the messages namespace holding the codes (e.g. "auth.errors"
 * or "feedback"). Each result object is handled exactly once — the ref guard
 * stops a re-render (or a locale switch changing `t`) from replaying old toasts.
 */
export function useActionToast(state: ActionState, namespace: string): void {
  const t = useTranslations(namespace);
  const toast = useToast();
  const handled = useRef<ActionState>(state);

  useEffect(() => {
    if (handled.current === state) return;
    handled.current = state;

    if (state.status === "idle" || !state.code) return;
    // Field-level validation problems are rendered inline; don't double-report.
    if (state.status === "error" && state.fieldErrors) return;

    const message = t(state.code);
    if (state.status === "error") toast.error(message);
    else toast.success(message);
  }, [state, t, toast]);
}
