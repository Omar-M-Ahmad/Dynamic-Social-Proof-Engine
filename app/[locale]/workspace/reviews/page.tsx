import { getTranslations } from "next-intl/server";
import { PageHeading } from "@/components/dashboard/page-heading";
import { LoadError } from "@/components/feedback/load-error";
import { AddReviewButton } from "@/components/workspace/add-review-button";
import { ReviewsTable } from "@/components/workspace/reviews-table";
import { listReviews } from "@/lib/db/reviews";
import { attempt } from "@/lib/result";
import { loadWorkspaceViewer } from "@/lib/workspace/data";

export default async function WorkspaceReviewsPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const t = await getTranslations("workspace.reviews");

  const access = await loadWorkspaceViewer(locale);
  if (!access.ok) return <LoadError />;

  const result = await attempt(() => listReviews(access.data.id), "workspace:reviews");
  if (!result.ok) return <LoadError />;

  return (
    <div className="space-y-6">
      <PageHeading title={t("title")} subtitle={t("subtitle")} action={<AddReviewButton />} />
      <ReviewsTable reviews={result.data} />
    </div>
  );
}
