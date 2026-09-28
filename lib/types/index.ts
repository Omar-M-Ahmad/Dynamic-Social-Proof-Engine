// =============================================================================
// Shared domain types
// =============================================================================

export interface Tenant {
  id: string;
  email: string;
  name: string;
  apiKey: string;
  allowedDomains: string[];
  plan: "trial" | "starter" | "growth";
  subscriptionStatus: "trialing" | "active" | "past_due" | "canceled";
  monthlyImpressionLimit: number;
  monthlyImpressionCount: number;
  /** ISO end of the current paid period; null before the first payment. */
  currentPeriodEnd: string | null;
}

export type AiTaggingStatus = "pending" | "processing" | "done" | "failed";

export interface Review {
  id: string;
  tenantId: string;
  authorName: string;
  authorRoleCompany: string | null;
  content: string;
  rating: number | null;
  avatarUrl: string | null;
  aiTags: string[];
  aiSentiment: "positive" | "neutral" | "negative" | null;
  aiTaggingStatus: AiTaggingStatus;
  isActive: boolean;
  createdAt: string;
}

export type DisplayRuleMatchType = "utm_param" | "url_path" | "fallback";

export interface DisplayRule {
  id: string;
  tenantId: string;
  matchType: DisplayRuleMatchType;
  matchKey: string | null;
  matchValue: string | null;
  targetTags: string[];
  priority: number;
}

// Payload the embedded widget sends when asking for reviews to render
export interface WidgetRenderRequest {
  apiKey: string;
  pageUrl: string;
  utmParams: Record<string, string>;
}

export interface WidgetRenderResponse {
  reviews: Array<{
    id: string;
    authorName: string;
    authorRoleCompany: string | null;
    content: string;
    rating: number | null;
    avatarUrl: string | null;
  }>;
  matchedTags: string[];
}
