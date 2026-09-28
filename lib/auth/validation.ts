// =============================================================================
// Auth input validation (zod). Schemas return stable error CODES instead of
// human text, so the UI can translate them per-locale (see messages/*.json
// under `auth.errors`) and the server never ships hard-coded copy.
// =============================================================================

import { z } from "zod";

export const PASSWORD_MIN_LENGTH = 8;
export const PASSWORD_MAX_LENGTH = 128; // caps scrypt work per request (DoS guard)

export type FieldErrorCode =
  | "nameRequired"
  | "emailInvalid"
  | "passwordTooShort"
  | "passwordTooLong"
  | "passwordRequired";

const emailSchema = z
  .string()
  .trim()
  .toLowerCase()
  .pipe(z.email({ error: "emailInvalid" }));

export const registerSchema = z.object({
  name: z.string().trim().min(1, { error: "nameRequired" }).max(255, { error: "nameRequired" }),
  email: emailSchema,
  password: z
    .string()
    .min(PASSWORD_MIN_LENGTH, { error: "passwordTooShort" })
    .max(PASSWORD_MAX_LENGTH, { error: "passwordTooLong" }),
});

// Login intentionally does NOT enforce the length policy: legacy or imported
// accounts must still be able to sign in. It only rejects empty input.
export const loginSchema = z.object({
  email: emailSchema,
  password: z.string().min(1, { error: "passwordRequired" }).max(PASSWORD_MAX_LENGTH, { error: "passwordTooLong" }),
});

/**
 * Flattens a zod error into `{ field: errorCode }` (first issue per field wins).
 * `fallbackField` names the field for single-value schemas, whose issues have
 * an empty path.
 */
export function toFieldErrors(
  error: z.ZodError,
  fallbackField = "form"
): Partial<Record<string, FieldErrorCode>> {
  const result: Partial<Record<string, FieldErrorCode>> = {};
  for (const issue of error.issues) {
    const field = String(issue.path[0] ?? fallbackField);
    if (!(field in result)) result[field] = issue.message as FieldErrorCode;
  }
  return result;
}
