"use client";

import { useActionState } from "react";
import { useTranslations } from "next-intl";
import { loginAction, type AuthFormState } from "@/lib/auth/actions";
import { IDLE_STATE } from "@/lib/actions/state";
import { Button } from "@/components/ui/button";
import { TextField } from "@/components/ui/form-field";
import { PasswordField } from "@/components/auth/password-field";
import { useActionToast } from "@/lib/actions/use-action-toast";

/**
 * Login form. `plan` is forwarded as a hidden field so a visitor who clicked
 * "Subscribe" on the landing page lands back in the checkout after signing in.
 */
export function LoginForm({ plan }: { plan?: string }) {
  const t = useTranslations("auth");
  const [state, formAction, isPending] = useActionState(loginAction, IDLE_STATE);

  // Form-level failures (wrong credentials, DB down...) surface as a toast.
  useActionToast(state, "auth.errors");

  const fieldError = (name: string) => {
    const code = state.fieldErrors?.[name];
    return code ? t(`errors.${code}`) : undefined;
  };

  return (
    <form action={formAction} noValidate className="space-y-4">
      {plan ? <input type="hidden" name="plan" value={plan} /> : null}

      <TextField
        id="email"
        name="email"
        type="email"
        dir="ltr"
        autoComplete="email"
        inputMode="email"
        required
        className="text-start"
        label={t("fields.email")}
        placeholder={t("fields.emailPlaceholder")}
        defaultValue={state.values?.email}
        error={fieldError("email")}
      />

      <PasswordField
        id="password"
        name="password"
        autoComplete="current-password"
        required
        label={t("fields.password")}
        error={fieldError("password")}
      />

      <Button type="submit" disabled={isPending} className="w-full py-2.5 disabled:opacity-60">
        {isPending ? t("login.submitting") : t("login.submit")}
      </Button>
    </form>
  );
}
