// =============================================================================
// POST /api/v1/reviews
//
// Dashboard-authenticated endpoint (session cookie, not api_key) used by the
// tenant to add a new review. The write itself is synchronous and fast;
// AI tagging is dispatched AFTER the response is committed to the client,
// so the user never waits on an LLM round-trip to see their review saved.
// =============================================================================

import { after, NextRequest, NextResponse } from "next/server";
import { createReview } from "@/lib/db/reviews";
import { tagReview } from "@/lib/ai/tagging";
import { getSessionTenantId } from "@/lib/auth/session";

interface CreateReviewBody {
  authorName: string;
  authorRoleCompany?: string;
  content: string;
  rating?: number;
  avatarUrl?: string;
  source?: "manual" | "csv" | "google" | "trustpilot";
}

export async function POST(request: NextRequest) {
  const tenantId = await getSessionTenantId(request);
  if (!tenantId) {
    return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  }

  const body = (await request.json()) as CreateReviewBody;

  if (!body.authorName?.trim() || !body.content?.trim()) {
    return NextResponse.json(
      { error: "authorName and content are required." },
      { status: 400 }
    );
  }

  if (body.rating !== undefined && (body.rating < 1 || body.rating > 5)) {
    return NextResponse.json({ error: "rating must be between 1 and 5." }, { status: 400 });
  }

  const reviewId = await createReview(tenantId, {
    authorName: body.authorName.trim(),
    authorRoleCompany: body.authorRoleCompany?.trim(),
    content: body.content.trim(),
    rating: body.rating,
    avatarUrl: body.avatarUrl,
    source: body.source,
  });

  // Dispatch AI tagging after the response is committed. If the process dies
  // first, the row stays 'pending' and the scheduled sweep picks it up.
  after(() =>
    tagReview(reviewId).catch((err) => {
      console.error(`[ai-tagging] failed for review ${reviewId}:`, err);
    })
  );

  return NextResponse.json({ id: reviewId, status: "created" }, { status: 201 });
}
