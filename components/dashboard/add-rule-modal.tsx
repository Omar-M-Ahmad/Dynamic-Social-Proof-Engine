"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import { Modal } from "@/components/ui/modal";
import { SelectField, TextField } from "@/components/ui/form-field";
import { useDemoStore } from "@/lib/demo/store";
import type { ReviewCategoryKey, RuleMatchType } from "@/lib/demo/types";

const CATEGORY_KEYS: ReviewCategoryKey[] = ["healthcare", "saas", "ecommerce", "realEstate"];

export function AddRuleModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  const t = useTranslations("widgetSettingsPage.addRuleModal");
  const tCategories = useTranslations("dashboard.reviews.categories");
  const { addRule } = useDemoStore();

  const [matchType, setMatchType] = useState<RuleMatchType>("utm_param");
  const [matchKey, setMatchKey] = useState("utm_industry");
  const [matchValue, setMatchValue] = useState("");
  const [tags, setTags] = useState<ReviewCategoryKey[]>([]);

  function toggleTag(tag: ReviewCategoryKey) {
    setTags((prev) => (prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag]));
  }

  function resetForm() {
    setMatchType("utm_param");
    setMatchKey("utm_industry");
    setMatchValue("");
    setTags([]);
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!matchValue.trim() || tags.length === 0) return;

    addRule({
      matchType,
      matchKey: matchType === "utm_param" ? matchKey.trim() : "",
      matchValue: matchValue.trim(),
      tags,
    });
    resetForm();
    onClose();
  }

  return (
    <Modal open={open} onClose={onClose} title={t("title")} description={t("description")}>
      <form onSubmit={handleSubmit} className="space-y-4">
        <SelectField
          id="rule-match-type"
          label={t("matchTypeLabel")}
          value={matchType}
          onChange={(e) => setMatchType(e.target.value as RuleMatchType)}
        >
          <option value="utm_param">{t("utmParam")}</option>
          <option value="url_path">{t("urlPath")}</option>
        </SelectField>

        {matchType === "utm_param" ? (
          <div dir="ltr">
            <TextField
              id="rule-match-key"
              label={t("matchKeyLabel")}
              value={matchKey}
              onChange={(e) => setMatchKey(e.target.value)}
              placeholder={t("matchKeyPlaceholder")}
            />
          </div>
        ) : null}

        <div dir="ltr">
          <TextField
            id="rule-match-value"
            label={t("matchValueLabel")}
            value={matchValue}
            onChange={(e) => setMatchValue(e.target.value)}
            placeholder={
              matchType === "utm_param" ? t("matchValuePlaceholderUtm") : t("matchValuePlaceholderPath")
            }
          />
        </div>

        <div>
          <p className="mb-2 text-xs font-medium text-gray-500">{t("tagsLabel")}</p>
          <div className="flex flex-wrap gap-2">
            {CATEGORY_KEYS.map((key) => (
              <button
                key={key}
                type="button"
                onClick={() => toggleTag(key)}
                className={`rounded-full border px-3 py-1.5 text-xs font-medium transition-colors ${
                  tags.includes(key)
                    ? "border-brand-600 bg-brand-50 text-brand-600"
                    : "border-gray-200 text-gray-500 hover:border-gray-300"
                }`}
              >
                {tCategories(key)}
              </button>
            ))}
          </div>
        </div>

        <div className="flex justify-end gap-2 pt-1">
          <Button variant="secondary" onClick={onClose}>{t("cancel")}</Button>
          <Button type="submit">{t("submit")}</Button>
        </div>
      </form>
    </Modal>
  );
}
