"use client";

import { startTransition, useActionState, useState } from "react";
import { LogOut } from "lucide-react";
import { useTranslations } from "next-intl";
import { LanguageSwitcher } from "@/components/language-switcher";
import { LogoutButton } from "@/components/auth/logout-button";
import { buttonClasses, Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { TextField } from "@/components/ui/form-field";
import { IDLE_STATE } from "@/lib/actions/state";
import { useActionToast } from "@/lib/actions/use-action-toast";
import { deleteAccountAction, updateProfileAction } from "@/lib/account/actions";

const SECTION = "rounded-xl border border-gray-100 bg-white p-4 sm:p-5";

interface AccountSettingsProps {
  name: string;
  email: string;
}

/**
 * Account self-service used by BOTH dashboards: interface language, profile
 * name, sign-out and permanent account deletion. Results (saved / refused /
 * failed) all surface as toasts via the shared action-state contract.
 */
export function AccountSettings({ name, email }: AccountSettingsProps) {
  const t = useTranslations("settingsPage");
  const tErrors = useTranslations("auth.errors");
  const tCommon = useTranslations("common");

  const [profileState, saveProfile, isSaving] = useActionState(updateProfileAction, IDLE_STATE);
  const [deleteState, deleteAccount] = useActionState(deleteAccountAction, IDLE_STATE);
  const [confirmOpen, setConfirmOpen] = useState(false);

  useActionToast(profileState, "feedback");
  useActionToast(deleteState, "feedback");

  const nameErrorCode = profileState.fieldErrors?.name;

  return (
    <div className="space-y-6">
      <section className={SECTION}>
        <h2 className="text-[15px] font-semibold text-gray-900">{t("languageTitle")}</h2>
        <p className="mb-4 mt-0.5 text-xs text-gray-400">{t("languageDescription")}</p>
        <LanguageSwitcher />
      </section>

      <section className={SECTION}>
        <h2 className="mb-4 text-[15px] font-semibold text-gray-900">{t("accountTitle")}</h2>
        <form action={saveProfile} noValidate className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <TextField
            id="profile-name"
            name="name"
            autoComplete="name"
            label={t("nameLabel")}
            defaultValue={profileState.values?.name ?? name}
            error={nameErrorCode ? tErrors(nameErrorCode) : undefined}
          />
          <TextField
            id="profile-email"
            type="email"
            dir="ltr"
            readOnly
            className="bg-gray-50 text-start text-gray-500"
            label={t("emailLabel")}
            hint={t("emailHint")}
            defaultValue={email}
          />
          <div className="sm:col-span-2">
            <Button type="submit" disabled={isSaving} className="disabled:opacity-60">
              {t("saveChanges")}
            </Button>
          </div>
        </form>
      </section>

      <section className={SECTION}>
        <h2 className="text-[15px] font-semibold text-gray-900">{t("sessionTitle")}</h2>
        <p className="mb-4 mt-0.5 text-xs text-gray-400">{t("sessionDescription")}</p>
        <LogoutButton label={tCommon("logout")} className={buttonClasses("secondary", "inline-flex items-center gap-2")}>
          <LogOut className="h-4 w-4 rtl:-scale-x-100" />
          {tCommon("logout")}
        </LogoutButton>
      </section>

      <section className="rounded-xl border border-rose-100 bg-rose-50/40 p-4 sm:p-5">
        <h2 className="mb-1 text-[15px] font-semibold text-rose-700">{t("dangerZoneTitle")}</h2>
        <p className="mb-4 text-xs text-rose-600/80">{t("dangerZoneDescription")}</p>
        <Button variant="dangerOutline" onClick={() => setConfirmOpen(true)}>
          {t("deleteAccount")}
        </Button>
      </section>

      <ConfirmDialog
        open={confirmOpen}
        onClose={() => setConfirmOpen(false)}
        onConfirm={() => startTransition(() => deleteAccount())}
        title={t("deleteConfirm.title")}
        description={t("deleteConfirm.description")}
        confirmLabel={t("deleteConfirm.confirm")}
        cancelLabel={t("deleteConfirm.cancel")}
        danger
      />
    </div>
  );
}
