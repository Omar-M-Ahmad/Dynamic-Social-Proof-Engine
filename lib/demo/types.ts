// =============================================================================
// Shared types for the interactive demo layer. Everything a visitor does in
// the dashboard without a real account (add a review, add a domain, change
// plan...) mutates this shape, persisted to localStorage — see store.tsx.
// =============================================================================

export type ReviewCategoryKey = "healthcare" | "saas" | "ecommerce" | "realEstate";
export type ReviewSource = "google" | "trustpilot" | "manual";
export type Sentiment = "positive" | "neutral" | "negative";
export type TaggingStatus = "pending" | "done";

export interface DemoReview {
  id: string;
  customer: string;
  roleCompany: string;
  quote: string;
  rating: number;
  categoryKey: ReviewCategoryKey | null;
  sentiment: Sentiment | null;
  taggingStatus: TaggingStatus;
  createdAt: string;
  source: ReviewSource;
}

export interface DemoDomain {
  id: string;
  domain: string;
}

export type RuleMatchType = "utm_param" | "url_path";

export interface DemoDisplayRule {
  id: string;
  matchType: RuleMatchType;
  matchKey: string;
  matchValue: string;
  tags: ReviewCategoryKey[];
}

export type PlanId = "starter" | "growth";

export interface DemoAccount {
  name: string;
  email: string;
}

export interface DemoInvoice {
  id: string;
  date: string;
  amount: string;
}

export interface DemoState {
  reviews: DemoReview[];
  domains: DemoDomain[];
  rules: DemoDisplayRule[];
  plan: PlanId;
  subscriptionActive: boolean;
  account: DemoAccount;
  invoices: DemoInvoice[];
}
