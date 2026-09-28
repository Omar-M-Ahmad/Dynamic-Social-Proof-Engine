"use client";

import { useActionState } from "react";
import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { registerAction, type AuthFormState } from "@/lib/auth/actions";
import { IDLE_STATE } from "@/lib/actions/state";
import { PASSWORD_MIN_LENGTH } from "@/lib/auth/validation";
import { Button } from "@/components/ui/button";
import { TextField } from "@/components/ui/form-field";
import { PasswordField } from "@/components/auth/password-field";
import { useActionToast } from "@/lib/actions/use-action-toast";

/** Registration form; see LoginForm for the purpose of the hidden `plan` field. */
export function RegisterForm({ plan }: { plan?: string }) {
  const t = useTranslations("auth");
  const [state, formAction, isPending] = useActionState(registerAction, IDLE_STATE);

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
        id="name"
        name="name"
        autoComplete="name"
        required
        label={t("fields.name")}
        placeholder={t("fields.namePlaceholder")}
        defaultValue={state.values?.name}
        error={fieldError("name")}
      />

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
        autoComplete="new-password"
        required
        minLength={PASSWORD_MIN_LENGTH}
        label={t("fields.password")}
        hint={t("fields.passwordHint", { min: PASSWORD_MIN_LENGTH })}
        error={fieldError("password")}
      />

      <Button type="submit" disabled={isPending} className="w-full py-2.5 disabled:opacity-60">
        {isPending ? t("register.submitting") : t("register.submit")}
      </Button>

      <p className="text-center text-xs leading-relaxed text-gray-400">
        {t.rich("register.legal", {
          terms: (chunks) => (
            <Link href="/terms" className="font-medium text-gray-600 underline underline-offset-2">
              {chunks}
            </Link>
          ),
          privacy: (chunks) => (
            <Link href="/privacy" className="font-medium text-gray-600 underline underline-offset-2">
              {chunks}
            </Link>
          ),
        })}
      </p>
    </form>
  );
}
