import { useTranslations } from "next-intl";
import { CATEGORY_META } from "@/lib/demo/category-meta";
import type { ReviewCategoryKey } from "@/lib/demo/types";

export function CategoryBadge({ categoryKey }: { categoryKey: ReviewCategoryKey }) {
  const t = useTranslations("dashboard.reviews.categories");
  const meta = CATEGORY_META[categoryKey];

  return (
    <span
      className={`inline-flex whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-medium ${meta.pillClass}`}
    >
      {t(categoryKey)}
    </span>
  );
}
