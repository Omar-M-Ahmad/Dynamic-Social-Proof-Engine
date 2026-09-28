"use server";

// =============================================================================
// Auth Server Actions: register / login / logout.
//
// Security notes:
//  - All input is re-validated on the server; the client form is UX only.
//  - Login returns ONE generic error for "unknown email" and "wrong password",
//    and burns equal CPU in both branches (no account enumeration).
//  - The post-auth destination is derived from a validated `plan` slug, never
//    from a caller-supplied URL, so there is no open-redirect surface.
// =============================================================================

import { getLocale } from "next-intl/server";
import { redirect } from "@/i18n/navigation";
import { actionError, type ActionState } from "../actions/state";
import { DUMMY_PASSWORD_HASH, hashPassword, verifyPassword } from "./password";
import { endSession, startSession } from "./session";
import { loginSchema, registerSchema, toFieldErrors } from "./validation";
import {
  createTenant,
  EmailAlreadyRegisteredError,
  getTenantCredentialsByEmail,
} from "../db/tenants";
import { isPaidPlan } from "../billing/plans";

/** Toast codes under messages `auth.errors`. */
export type AuthErrorCode = "invalidCredentials" | "emailTaken" | "unexpected";
export type AuthFormState = ActionState<AuthErrorCode>;

/** Reads a form field as a string ("" when absent or a File). */
function field(formData: FormData, key: string): string {
  const value = formData.get(key);
  return typeof value === "string" ? value : "";
}

/**
 * Chooses where to send the user after authenticating. Paid-plan intent goes to
 * checkout; otherwise /dashboard, whose guard forwards subscribers to /workspace.
 */
async function redirectAfterAuth(formData: FormData): Promise<never> {
  const locale = await getLocale();
  const plan = field(formData, "plan");

  if (isPaidPlan(plan)) {
    return redirect({ href: { pathname: "/checkout", query: { plan } }, locale });
  }
  return redirect({ href: "/dashboard", locale });
}

export async function registerAction(
  _prev: AuthFormState,
  formData: FormData
): Promise<AuthFormState> {
  const input = {
    name: field(formData, "name"),
    email: field(formData, "email"),
    password: field(formData, "password"),
  };
  const values = { name: input.name, email: input.email };

  const parsed = registerSchema.safeParse(input);
  if (!parsed.success) {
    return actionError("unexpected", { fieldErrors: toFieldErrors(parsed.error), values });
  }

  try {
    const passwordHash = await hashPassword(parsed.data.password);
    const tenant = await createTenant({
      name: parsed.data.name,
      email: parsed.data.email,
      passwordHash,
    });
    await startSession(tenant.id);
  } catch (error) {
    if (error instanceof EmailAlreadyRegisteredError) return actionError("emailTaken", { values });
    console.error("[auth] register failed:", error);
    return actionError("unexpected", { values });
  }

  // redirect() throws by design, so it must live OUTSIDE the try/catch above.
  return redirectAfterAuth(formData);
}

export async function loginAction(
  _prev: AuthFormState,
  formData: FormData
): Promise<AuthFormState> {
  const input = { email: field(formData, "email"), password: field(formData, "password") };
  const values = { email: input.email };

  const parsed = loginSchema.safeParse(input);
  if (!parsed.success) {
    return actionError("unexpected", { fieldErrors: toFieldErrors(parsed.error), values });
  }

  try {
    const credentials = await getTenantCredentialsByEmail(parsed.data.email);

    // Always run one scrypt verification, even for unknown emails, so timing
    // does not reveal whether the account exists.
    const passwordOk = await verifyPassword(
      parsed.data.password,
      credentials?.passwordHash ?? DUMMY_PASSWORD_HASH
    );

    if (!credentials || !passwordOk) return actionError("invalidCredentials", { values });

    await startSession(credentials.id);
  } catch (error) {
    console.error("[auth] login failed:", error);
    return actionError("unexpected", { values });
  }

  return redirectAfterAuth(formData);
}

/** Ends the session and returns to the landing page (its navbar flips to guest). */
export async function logoutAction(): Promise<void> {
  await endSession();
  redirect({ href: "/", locale: await getLocale() });
}
