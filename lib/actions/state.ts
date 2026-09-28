// =============================================================================
// Shared Server Action result contract.
//
// Every form action returns an ActionState instead of throwing or returning
// ad-hoc shapes. `code` is a stable, translatable key (never human text), which
// lets the client render a localized toast and keeps the server free of copy.
// A NEW object is returned per submission, so identity alone tells the client
// hook that a fresh result arrived — even when the code is the same as before.
// =============================================================================

import type { FieldErrorCode } from "@/lib/auth/validation";

export interface ActionState<Code extends string = string> {
  status: "idle" | "success" | "error";
  /** Translation key for the toast (namespace chosen by the calling form). */
  code?: Code;
  /** Per-field validation codes, rendered inline next to each input. */
  fieldErrors?: Partial<Record<string, FieldErrorCode>>;
  /** Echoed submitted values so React 19's form reset doesn't wipe user input. */
  values?: Record<string, string>;
}

/** Initial value for useActionState; assignable to every ActionState<Code>. */
export const IDLE_STATE: { readonly status: "idle" } = { status: "idle" };

export function actionSuccess<Code extends string>(code: Code): ActionState<Code> {
  return { status: "success", code };
}

export function actionError<Code extends string>(
  code: Code,
  extra?: Pick<ActionState, "fieldErrors" | "values">
): ActionState<Code> {
  return { status: "error", code, ...extra };
}
