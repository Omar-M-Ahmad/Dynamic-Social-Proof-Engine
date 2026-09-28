"use client";

import { useActionState, useEffect, useState } from "react";
import { Plus } from "lucide-react";
import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import { Modal } from "@/components/ui/modal";
import { SelectField, TextAreaField, TextField } from "@/components/ui/form-field";
import { IDLE_STATE } from "@/lib/actions/state";
import { useActionToast } from "@/lib/actions/use-action-toast";
import { addReviewAction } from "@/lib/workspace/actions";

const RATINGS = [5, 4, 3, 2, 1] as const;

/** "Add review" trigger + modal form. Saves to the database via a Server Action. */
export function AddReviewButton() {
  const t = useTranslations("workspace.reviews.addModal");
  const [open, setOpen] = useState(false);
  const [state, addReview, isPending] = useActionState(addReviewAction, IDLE_STATE);
  useActionToast(state, "feedback");

  // Close the dialog once the review is saved; keep it open (with the typed
  // values echoed back) on any failure so nothing has to be re-entered.
  useEffect(() => {
    if (state.status === "success") setOpen(false);
  }, [state]);

  return (
    <>
      <Button onClick={() => setOpen(true)} className="inline-flex items-center gap-1.5">
        <Plus className="h-4 w-4" />
        {t("trigger")}
      </Button>

      <Modal open={open} onClose={() => setOpen(false)} title={t("title")} description={t("description")}>
        <form action={addReview} className="space-y-3">
          <TextField
            id="authorName"
            name="authorName"
            required
            maxLength={255}
            label={t("customerLabel")}
            defaultValue={state.values?.authorName}
          />
          <TextField
            id="authorRoleCompany"
            name="authorRoleCompany"
            maxLength={255}
            label={t("roleCompanyLabel")}
            hint={t("roleCompanyHint")}
            defaultValue={state.values?.authorRoleCompany}
          />
          <TextAreaField
            id="content"
            name="content"
            required
            minLength={10}
            maxLength={2000}
            rows={4}
            label={t("contentLabel")}
            defaultValue={state.values?.content}
          />
          <SelectField id="rating" name="rating" label={t("ratingLabel")} defaultValue={state.values?.rating ?? "5"}>
            {RATINGS.map((rating) => (
              <option key={rating} value={rating}>
                {"★".repeat(rating)} ({rating}/5)
              </option>
            ))}
          </SelectField>

          <div className="flex justify-end gap-2 pt-1">
            <Button variant="secondary" onClick={() => setOpen(false)}>
              {t("cancel")}
            </Button>
            <Button type="submit" disabled={isPending} className="disabled:opacity-60">
              {t("submit")}
            </Button>
          </div>
        </form>
      </Modal>
    </>
  );
}
