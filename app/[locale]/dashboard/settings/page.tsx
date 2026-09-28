"use client";

import { useEffect, useState } from "react";
import { Check } from "lucide-react";
import { useTranslations } from "next-intl";
import { LanguageSwitcher } from "@/components/language-switcher";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { useDemoStore } from "@/lib/demo/store";

export default function SettingsPage() {
  const t = useTranslations("settingsPage");
  const tCommon = useTranslations("common");
  const { state, updateAccount, resetDemoData } = useDemoStore();

  const [name, setName] = useState(state.account.name);
  const [email, setEmail] = useState(state.account.email);
  const [justSaved, setJustSaved] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);

  // Keeps the form in sync when the account changes from outside this form
  // (e.g. "Delete Account" resets demo data back to the seed values).
  useEffect(() => {
    setName(state.account.name);
    setEmail(state.account.email);
  }, [state.account.name, state.account.email]);

  function handleSave(e: React.FormEvent) {
    e.preventDefault();
    updateAccount(name.trim() || state.account.name, email.trim() || state.account.email);
    setJustSaved(true);
    setTimeout(() => setJustSaved(false), 2000);
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-semibold text-gray-900 sm:text-2xl">{t("title")}</h1>
        <p className="mt-1 text-sm text-gray-500">{t("subtitle")}</p>
      </div>

      <section className="rounded-xl border border-gray-100 bg-white p-4 sm:p-5">
        <h2 className="text-[15px] font-semibold text-gray-900">{t("languageTitle")}</h2>
        <p className="mb-4 mt-0.5 text-xs text-gray-400">{t("languageDescription")}</p>
        <LanguageSwitcher />
      </section>

      <section className="rounded-xl border border-gray-100 bg-white p-4 sm:p-5">
        <h2 className="mb-4 text-[15px] font-semibold text-gray-900">{t("accountTitle")}</h2>
        <form onSubmit={handleSave} className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <label className="block">
            <span className="mb-1.5 block text-xs font-medium text-gray-500">{t("nameLabel")}</span>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full rounded-lg border border-gray-200 px-3 py-2 text-sm text-gray-700 focus:border-brand-600 focus:outline-none"
            />
          </label>
          <label className="block">
            <span className="mb-1.5 block text-xs font-medium text-gray-500">{t("emailLabel")}</span>
            <input
              type="email"
              dir="ltr"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full rounded-lg border border-gray-200 px-3 py-2 text-start text-sm text-gray-700 focus:border-brand-600 focus:outline-none"
            />
          </label>
          <div className="flex items-center gap-3 sm:col-span-2">
            <Button type="submit">{t("saveChanges")}</Button>
            {justSaved ? (
              <span className="flex items-center gap-1 text-sm font-medium text-emerald-600">
                <Check className="h-4 w-4" />
                {tCommon("saved")}
              </span>
            ) : null}
          </div>
        </form>
      </section>

      <section className="rounded-xl border border-rose-100 bg-rose-50/40 p-4 sm:p-5">
        <h2 className="mb-1 text-[15px] font-semibold text-rose-700">{t("dangerZoneTitle")}</h2>
        <p className="mb-4 text-xs text-rose-600/80">{t("dangerZoneDescription")}</p>
        <Button variant="dangerOutline" onClick={() => setDeleteOpen(true)}>
          {t("deleteAccount")}
        </Button>
      </section>

      <ConfirmDialog
        open={deleteOpen}
        onClose={() => setDeleteOpen(false)}
        onConfirm={resetDemoData}
        title={t("deleteConfirm.title")}
        description={t("deleteConfirm.description")}
        confirmLabel={t("deleteConfirm.confirm")}
        cancelLabel={t("deleteConfirm.cancel")}
        danger
      />
    </div>
  );
}
