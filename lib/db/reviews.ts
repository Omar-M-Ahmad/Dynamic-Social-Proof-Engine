import { and, desc, eq, sql } from "drizzle-orm";
import { db } from "./client";
import { displayRules, reviews as reviewsTable, widgetAnalytics } from "./schema";
import type { Review } from "../types";

/**
 * Resolves which tags apply to the current visitor based on the tenant's
 * configured display rules, evaluated in priority order.
 * Falls back to an empty array (caller then serves top-rated general reviews).
 */
export async function resolveTargetTags(
  tenantId: string,
  pageUrl: string,
  utmParams: Record<string, string>
): Promise<string[]> {
  const rules = await db
    .select()
    .from(displayRules)
    .where(eq(displayRules.tenantId, tenantId))
    .orderBy(desc(displayRules.priority));

  for (const rule of rules) {
    if (rule.matchType === "utm_param" && rule.matchKey) {
      const utmValue = utmParams[rule.matchKey];
      if (utmValue && utmValue === rule.matchValue) {
        return rule.targetTags as string[];
      }
    }

    if (rule.matchType === "url_path" && rule.matchValue) {
      if (pageUrl.includes(rule.matchValue)) {
        return rule.targetTags as string[];
      }
    }
  }

  // No specific rule matched — caller falls back to general top reviews.
  return [];
}

/**
 * Fetches active reviews for a tenant, optionally filtered by matching tags.
 * When tags is empty, returns the highest-rated recent reviews as fallback.
 */
export async function getMatchingReviews(
  tenantId: string,
  tags: string[],
  limit = 6
): Promise<Review[]> {
  if (tags.length > 0) {
    // ai_tags is a jsonb array of strings — `?|` checks for overlap with
    // any of the given tags, same operator the GIN index was built for.
    const tagMatches = await db
      .select()
      .from(reviewsTable)
      .where(
        and(
          eq(reviewsTable.tenantId, tenantId),
          eq(reviewsTable.isActive, true),
          eq(reviewsTable.aiTaggingStatus, "done"),
          sql`${reviewsTable.aiTags} ?| ${tags}::text[]`
        )
      )
      .orderBy(desc(reviewsTable.rating), desc(reviewsTable.createdAt))
      .limit(limit);

    if (tagMatches.length > 0) {
      return tagMatches.map(mapReview);
    }
    // Graceful fallback: an empty tag match falls through to top reviews below.
  }

  const fallback = await db
    .select()
    .from(reviewsTable)
    .where(and(eq(reviewsTable.tenantId, tenantId), eq(reviewsTable.isActive, true)))
    .orderBy(desc(reviewsTable.rating), desc(reviewsTable.createdAt))
    .limit(limit);

  return fallback.map(mapReview);
}

function mapReview(row: typeof reviewsTable.$inferSelect): Review {
  return {
    id: row.id,
    tenantId: row.tenantId,
    authorName: row.authorName,
    authorRoleCompany: row.authorRoleCompany,
    content: row.content,
    rating: row.rating,
    avatarUrl: row.avatarUrl,
    aiTags: row.aiTags as string[],
    aiSentiment: row.aiSentiment as Review["aiSentiment"],
    aiTaggingStatus: row.aiTaggingStatus as Review["aiTaggingStatus"],
    isActive: row.isActive,
    createdAt: row.createdAt.toISOString(),
  };
}

/**
 * Records an impression/click event. Called async, never awaited on the
 * critical render path.
 */
export async function logAnalyticsEvent(params: {
  tenantId: string;
  reviewId: string | null;
  eventType: "impression" | "click";
  pageUrl: string;
  utmSource?: string;
  utmCampaign?: string;
  utmIndustry?: string;
}): Promise<void> {
  await db.insert(widgetAnalytics).values({
    tenantId: params.tenantId,
    reviewId: params.reviewId,
    eventType: params.eventType,
    pageUrl: params.pageUrl,
    utmSource: params.utmSource ?? null,
    utmCampaign: params.utmCampaign ?? null,
    utmIndustry: params.utmIndustry ?? null,
  });
}
