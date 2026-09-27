// =============================================================================
// Mock data for the dashboard UI. Replace with real fetches against
// /api/v1/reviews, widget_analytics, etc. once the data layer is wired up.
// Labels/categories are translation KEYS, not display strings — components
// resolve them via next-intl so the UI is fully bilingual.
// =============================================================================

export type StatKey = "impressions" | "clicks" | "conversionRate" | "activeWidgets";

export interface DashboardStat {
  key: StatKey;
  value: number;
  /** Value is a plain count (formatted with thousands separators) or a percentage. */
  valueType: "count" | "percent";
  deltaPercent: number;
  icon: "eye" | "click" | "trend" | "widget";
}

export const dashboardStats: DashboardStat[] = [
  { key: "impressions", value: 12482, valueType: "count", deltaPercent: 24, icon: "eye" },
  { key: "clicks", value: 3204, valueType: "count", deltaPercent: 32, icon: "click" },
  { key: "conversionRate", value: 25.7, valueType: "percent", deltaPercent: 8, icon: "trend" },
  { key: "activeWidgets", value: 3, valueType: "count", deltaPercent: 0, icon: "widget" },
];

export type ReviewSource = "google" | "trustpilot" | "manual";
export type Sentiment = "positive" | "neutral" | "negative";
export type ReviewCategoryKey = "healthcare" | "saas" | "ecommerce" | "realEstate";

export interface RecentReview {
  id: string;
  customer: string;
  quote: string;
  categoryKey: ReviewCategoryKey;
  categoryColor: "blue" | "purple" | "orange" | "pink";
  sentiment: Sentiment;
  /** ISO date string — formatted per-locale by the component. */
  date: string;
  status: "published" | "pending";
  source: ReviewSource;
}

export const recentReviews: RecentReview[] = [
  {
    id: "1",
    customer: "Sarah Johnson",
    quote: "Excellent service! The platform is easy to use a...",
    categoryKey: "healthcare",
    categoryColor: "blue",
    sentiment: "positive",
    date: "2025-04-28",
    status: "published",
    source: "google",
  },
  {
    id: "2",
    customer: "Michael Chen",
    quote: "Very professional team and great support.",
    categoryKey: "saas",
    categoryColor: "purple",
    sentiment: "positive",
    date: "2025-04-27",
    status: "published",
    source: "manual",
  },
  {
    id: "3",
    customer: "Emily Carter",
    quote: "Fast, reliable and exactly what we needed.",
    categoryKey: "ecommerce",
    categoryColor: "orange",
    sentiment: "positive",
    date: "2025-04-26",
    status: "published",
    source: "google",
  },
  {
    id: "4",
    customer: "David Wilson",
    quote: "Highly recommend! Great results and support.",
    categoryKey: "realEstate",
    categoryColor: "pink",
    sentiment: "positive",
    date: "2025-04-25",
    status: "published",
    source: "trustpilot",
  },
];
