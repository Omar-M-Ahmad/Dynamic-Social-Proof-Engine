"use client";

import { startTransition, useActionState, useState } from "react";
import { Trash2 } from "lucide-react";
import { useTranslations } from "next-intl";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { IDLE_STATE } from "@/lib/actions/state";
import { useActionToast } from "@/lib/actions/use-action-toast";
import { deleteReviewAction } from "@/lib/workspace/actions";

/** Trash icon → confirmation dialog → Server Action delete. */
export function DeleteReviewButton({ reviewId }: { reviewId: string }) {
  const t = useTranslations("workspace.reviews.deleteConfirm");
  const [open, setOpen] = useState(false);
  const [state, deleteReview, isPending] = useActionState(deleteReviewAction, IDLE_STATE);
  useActionToast(state, "feedback");

  function confirmDelete() {
    const formData = new FormData();
    formData.set("reviewId", reviewId);
    startTransition(() => deleteReview(formData));
  }

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        disabled={isPending}
        aria-label={t("trigger")}
        className="rounded-md p-1.5 text-gray-400 transition-colors hover:bg-rose-50 hover:text-rose-600 disabled:opacity-50"
      >
        <Trash2 className="h-4 w-4" />
      </button>
      <ConfirmDialog
        open={open}
        onClose={() => setOpen(false)}
        onConfirm={confirmDelete}
        title={t("title")}
        description={t("description")}
        confirmLabel={t("confirm")}
        cancelLabel={t("cancel")}
        danger
      />
    </>
  );
}
