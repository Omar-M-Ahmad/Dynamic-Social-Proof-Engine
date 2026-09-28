"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import { Modal } from "@/components/ui/modal";
import { SelectField, TextAreaField, TextField } from "@/components/ui/form-field";
import { useDemoStore } from "@/lib/demo/store";
import type { ReviewSource } from "@/lib/demo/types";

export function AddReviewModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  const t = useTranslations("reviewsPage.addModal");
  const tSources = useTranslations("reviewsPage.sourceLabels");
  const { addReview } = useDemoStore();

  const [customer, setCustomer] = useState("");
  const [roleCompany, setRoleCompany] = useState("");
  const [quote, setQuote] = useState("");
  const [rating, setRating] = useState(5);
  const [source, setSource] = useState<ReviewSource>("manual");

  function resetForm() {
    setCustomer("");
    setRoleCompany("");
    setQuote("");
    setRating(5);
    setSource("manual");
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!customer.trim() || !quote.trim()) return;

    addReview({ customer: customer.trim(), roleCompany: roleCompany.trim(), quote: quote.trim(), rating, source });
    resetForm();
    onClose();
  }

  return (
    <Modal open={open} onClose={onClose} title={t("title")} description={t("description")}>
      <form onSubmit={handleSubmit} className="space-y-4">
        <TextField
          id="review-customer"
          label={t("customerLabel")}
          value={customer}
          onChange={(e) => setCustomer(e.target.value)}
          required
        />
        <div>
          <TextField
            id="review-role-company"
            label={t("roleCompanyLabel")}
            value={roleCompany}
            onChange={(e) => setRoleCompany(e.target.value)}
            placeholder="e.g. Clinic Director, Northside Health"
            required
          />
          <p className="mt-1.5 text-xs text-gray-400">{t("roleCompanyHelper")}</p>
        </div>
        <TextAreaField
          id="review-content"
          label={t("contentLabel")}
          rows={3}
          value={quote}
          onChange={(e) => setQuote(e.target.value)}
          required
        />
        <div className="grid grid-cols-2 gap-3">
          <SelectField
            id="review-rating"
            label={t("ratingLabel")}
            value={rating}
            onChange={(e) => setRating(Number(e.target.value))}
          >
            {[5, 4, 3, 2, 1].map((n) => (
              <option key={n} value={n}>
                {"\u2605".repeat(n)}
              </option>
            ))}
          </SelectField>
          <SelectField
            id="review-source"
            label={t("sourceLabel")}
            value={source}
            onChange={(e) => setSource(e.target.value as ReviewSource)}
          >
            <option value="manual">{tSources("manual")}</option>
            <option value="google">{tSources("google")}</option>
            <option value="trustpilot">{tSources("trustpilot")}</option>
          </SelectField>
        </div>

        <div className="flex justify-end gap-2 pt-2">
          <Button variant="secondary" onClick={onClose}>{t("cancel")}</Button>
          <Button type="submit">{t("submit")}</Button>
        </div>
      </form>
    </Modal>
  );
}
