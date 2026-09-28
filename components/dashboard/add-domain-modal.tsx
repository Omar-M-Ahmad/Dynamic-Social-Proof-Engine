"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import { Modal } from "@/components/ui/modal";
import { TextField } from "@/components/ui/form-field";
import { useDemoStore } from "@/lib/demo/store";

const DOMAIN_PATTERN = /^(?!-)[a-z0-9-]+(\.[a-z0-9-]+)+$/i;

export function AddDomainModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  const t = useTranslations("widgetSettingsPage.addDomainModal");
  const { state, addDomain } = useDemoStore();
  const [value, setValue] = useState("");
  const [error, setError] = useState<string | null>(null);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const domain = value.trim().toLowerCase();

    if (!DOMAIN_PATTERN.test(domain)) {
      setError(t("invalid"));
      return;
    }
    if (state.domains.some((d) => d.domain === domain)) {
      setError(t("duplicate"));
      return;
    }

    addDomain(domain);
    setValue("");
    setError(null);
    onClose();
  }

  return (
    <Modal
      open={open}
      onClose={() => {
        setError(null);
        onClose();
      }}
      title={t("title")}
      description={t("description")}
    >
      <form onSubmit={handleSubmit} className="space-y-3">
        <div dir="ltr">
          <TextField
            id="new-domain"
            label={t("label")}
            value={value}
            onChange={(e) => {
              setValue(e.target.value);
              setError(null);
            }}
            placeholder={t("placeholder")}
          />
        </div>
        {error ? <p className="text-xs text-rose-600">{error}</p> : null}
        <div className="flex justify-end gap-2 pt-1">
          <Button variant="secondary" onClick={onClose}>{t("cancel")}</Button>
          <Button type="submit">{t("submit")}</Button>
        </div>
      </form>
    </Modal>
  );
}
