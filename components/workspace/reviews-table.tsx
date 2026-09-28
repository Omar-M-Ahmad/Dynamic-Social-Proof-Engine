import { Star } from "lucide-react";
import { useFormatter, useTranslations } from "next-intl";
import { TaggingStatusBadge } from "@/components/ui/status-badges";
import { DeleteReviewButton } from "@/components/workspace/delete-review-button";
import type { Review } from "@/lib/types";

const MAX_VISIBLE_TAGS = 3;

/** Read-only table of the tenant's real reviews (server-rendered). */
export function ReviewsTable({ reviews }: { reviews: Review[] }) {
  const t = useTranslations("workspace.reviews");
  const format = useFormatter();

  if (reviews.length === 0) {
    return (
      <p className="rounded-xl border border-dashed border-gray-200 bg-white px-4 py-12 text-center text-sm text-gray-400">
        {t("empty")}
      </p>
    );
  }

  return (
    <div className="overflow-x-auto rounded-xl border border-gray-100 bg-white">
      <table className="w-full min-w-[720px] text-start text-sm">
        <thead>
          <tr className="border-b border-gray-100 text-xs text-gray-400">
            {(["customer", "review", "tags", "rating", "status", "date"] as const).map((column) => (
              <th key={column} className="px-4 py-3 text-start font-medium">
                {t(`columns.${column}`)}
              </th>
            ))}
            <th className="w-12 px-4 py-3" />
          </tr>
        </thead>
        <tbody className="divide-y divide-gray-50">
          {reviews.map((review) => (
            <tr key={review.id} className="align-top">
              <td className="px-4 py-3.5">
                <p className="font-medium text-gray-900">{review.authorName}</p>
                {review.authorRoleCompany ? (
                  <p className="text-xs text-gray-400">{review.authorRoleCompany}</p>
                ) : null}
              </td>
              <td className="max-w-xs px-4 py-3.5 text-gray-600">
                <p className="line-clamp-2">{review.content}</p>
              </td>
              <td className="px-4 py-3.5">
                <div className="flex flex-wrap gap-1.5">
                  {review.aiTags.slice(0, MAX_VISIBLE_TAGS).map((tag) => (
                    <span key={tag} className="rounded-full bg-gray-100 px-2 py-0.5 text-xs text-gray-600">
                      {tag}
                    </span>
                  ))}
                  {review.aiTags.length === 0 ? <span className="text-gray-300">—</span> : null}
                </div>
              </td>
              <td className="whitespace-nowrap px-4 py-3.5">
                {review.rating ? (
                  <span className="inline-flex items-center gap-1 text-gray-700">
                    <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                    {review.rating}
                  </span>
                ) : (
                  <span className="text-gray-300">—</span>
                )}
              </td>
              <td className="px-4 py-3.5">
                <TaggingStatusBadge status={review.aiTaggingStatus} />
              </td>
              <td className="whitespace-nowrap px-4 py-3.5 text-gray-500">
                {format.dateTime(new Date(review.createdAt), { dateStyle: "medium" })}
              </td>
              <td className="px-4 py-3.5">
                <DeleteReviewButton reviewId={review.id} />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
