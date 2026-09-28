import type { ReviewCategoryKey } from "./types";

interface CategoryMeta {
  pillClass: string;
  barClass: string;
}

export const CATEGORY_META: Record<ReviewCategoryKey, CategoryMeta> = {
  healthcare: { pillClass: "bg-sky-50 text-sky-700", barClass: "bg-sky-500" },
  saas: { pillClass: "bg-violet-50 text-violet-700", barClass: "bg-violet-500" },
  ecommerce: { pillClass: "bg-orange-50 text-orange-700", barClass: "bg-orange-500" },
  realEstate: { pillClass: "bg-rose-50 text-rose-700", barClass: "bg-rose-500" },
};
