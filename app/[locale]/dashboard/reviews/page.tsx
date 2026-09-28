"use client";

import { useMemo, useState } from "react";
import { Plus, Trash2 } from "lucide-react";
import { useTranslations } from "next-intl";
import { useDemoStore } from "@/lib/demo/store";
import { CategoryBadge } from "@/components/ui/category-badge";
import { TaggingStatusBadge } from "@/components/ui/status-badges";
import { SourceAvatar } from "@/components/ui/source-avatar";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { AddReviewModal } from "@/components/dashboard/add-review-modal";

type FilterKey = "all" | "pending" | "published";

export default function ReviewsPage() {
  const t = useTranslations("reviewsPage");
  const tSources = useTranslations("reviewsPage.sourceLabels");
  const { state, removeReview } = useDemoStore();

  const [filter, setFilter] = useState<FilterKey>("all");
  const [addOpen, setAddOpen] = useState(false);
  const [pendingDeleteId, setPendingDeleteId] = useState<string | null>(null);

  const filteredReviews = useMemo(() => {
    if (filter === "all") return state.reviews;
    if (filter === "pending") return state.reviews.filter((r) => r.taggingStatus === "pending");
    return state.reviews.filter((r) => r.taggingStatus === "done");
  }, [state.reviews, filter]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h1 className="text-xl font-semibold text-gray-900 sm:text-2xl">{t("title")}</h1>
          <p className="mt-1 text-sm text-gray-500">{t("subtitle")}</p>
        </div>
        <button
          type="button"
          onClick={() => setAddOpen(true)}
          className="flex items-center gap-2 self-start rounded-lg bg-brand-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-brand-600/90"
        >
          <Plus className="h-4 w-4" />
          {t("addReview")}
        </button>
      </div>

      <div className="flex gap-2 overflow-x-auto">
        {(["all", "pending", "published"] as const).map((filterKey) => (
          <button
            key={filterKey}
            type="button"
            onClick={() => setFilter(filterKey)}
            className={`shrink-0 rounded-full px-3.5 py-1.5 text-sm font-medium transition-colors ${
              filter === filterKey
                ? "bg-brand-50 text-brand-600"
                : "text-gray-500 hover:bg-gray-100"
            }`}
          >
            {t(`filters.${filterKey}`)}
          </button>
        ))}
      </div>

      <div className="rounded-xl border border-gray-100 bg-white p-4 sm:p-5">
        {filteredReviews.length === 0 ? (
          <p className="py-10 text-center text-sm text-gray-400">
            {state.reviews.length === 0 ? t("empty") : t("emptyFiltered")}
          </p>
        ) : (
          <div className="-mx-4 overflow-x-auto px-4 sm:mx-0 sm:px-0">
            <table className="w-full min-w-[680px] border-collapse text-start">
              <thead>
                <tr className="text-xs text-gray-400">
                  <th className="pb-3 text-start font-medium">{t("table.customer")}</th>
                  <th className="pb-3 text-start font-medium">{t("table.content")}</th>
                  <th className="pb-3 text-start font-medium">{t("table.category")}</th>
                  <th className="pb-3 text-start font-medium">{t("table.source")}</th>
                  <th className="pb-3 text-start font-medium">{t("table.status")}</th>
                  <th className="pb-3" />
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {filteredReviews.map((review) => (
                  <tr key={review.id}>
                    <td className="py-3 pe-4">
                      <div className="flex items-center gap-2.5">
                        <SourceAvatar source={review.source} />
                        <span className="text-sm font-medium text-gray-900">{review.customer}</span>
                      </div>
                    </td>
                    <td className="max-w-[280px] truncate py-3 pe-4 text-sm text-gray-500">
                      &ldquo;{review.quote}&rdquo;
                    </td>
                    <td className="py-3 pe-4">
                      {review.categoryKey ? (
                        <CategoryBadge categoryKey={review.categoryKey} />
                      ) : (
                        <span className="text-xs text-gray-300">\u2014</span>
                      )}
                    </td>
                    <td className="py-3 pe-4 text-sm text-gray-500">{tSources(review.source)}</td>
                    <td className="py-3 pe-4">
                      <TaggingStatusBadge status={review.taggingStatus} />
                    </td>
                    <td className="py-3 text-end">
                      <button
                        type="button"
                        onClick={() => setPendingDeleteId(review.id)}
                        aria-label={t("deleteAction")}
                        className="text-gray-300 hover:text-rose-600"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <AddReviewModal open={addOpen} onClose={() => setAddOpen(false)} />

      <ConfirmDialog
        open={pendingDeleteId !== null}
        onClose={() => setPendingDeleteId(null)}
        onConfirm={() => {
          if (pendingDeleteId) removeReview(pendingDeleteId);
        }}
        title={t("deleteConfirm.title")}
        description={t("deleteConfirm.description")}
        confirmLabel={t("deleteConfirm.confirm")}
        cancelLabel={t("deleteConfirm.cancel")}
        danger
      />
    </div>
  );
}
