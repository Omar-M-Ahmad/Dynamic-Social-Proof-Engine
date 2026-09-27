// =============================================================================
// GET /api/v1/widget/render
//
// Public, unauthenticated-by-session endpoint called directly from customer
// websites via the embedded widget script. Auth is via api_key query param,
// authorization is via per-tenant CORS whitelist (not a Bearer token — this
// runs in a <script> tag with no way to hide secrets).
//
// PERFORMANCE CONTRACT: this route must NEVER call an LLM. AI tagging happens
// once, asynchronously, when a review is created — not here.
// =============================================================================

import { NextRequest, NextResponse } from "next/server";
import { getTenantByApiKey, tenantCanServeWidget, incrementImpressionCount } from "@/lib/db/tenants";
import { getMatchingReviews, resolveTargetTags, logAnalyticsEvent } from "@/lib/db/reviews";
import { checkTenantCors, buildCorsHeaders, corsRejectionResponse } from "@/lib/middleware/cors";
import type { WidgetRenderResponse } from "@/lib/types";

export const runtime = "nodejs";

export async function OPTIONS(request: NextRequest) {
  // Preflight: we can't validate the tenant's domain list yet without the
  // api_key (browsers don't send query params reliably on preflight in all
  // cases), so we allow the preflight through and enforce on the real GET.
  const origin = request.headers.get("origin");
  return new NextResponse(null, {
    status: 204,
    headers: origin ? buildCorsHeaders(origin) : {},
  });
}

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const apiKey = searchParams.get("api_key");
  const pageUrl = searchParams.get("page_url") ?? "";
  const origin = request.headers.get("origin");

  if (!apiKey) {
    return NextResponse.json({ error: "Missing api_key parameter." }, { status: 400 });
  }

  const tenant = await getTenantByApiKey(apiKey);
  if (!tenant) {
    return NextResponse.json({ error: "Invalid api_key." }, { status: 401 });
  }

  // Enforce per-tenant CORS whitelist — this is the actual security boundary.
  const corsResult = checkTenantCors(origin, tenant.allowedDomains);
  if (!corsResult.allowed) {
    return corsRejectionResponse();
  }

  if (!tenantCanServeWidget(tenant)) {
    return NextResponse.json(
      { error: "Account is inactive or has exceeded its monthly impression limit." },
      { status: 402, headers: buildCorsHeaders(origin!) }
    );
  }

  // Collect UTM params the widget forwarded.
  const utmParams: Record<string, string> = {};
  searchParams.forEach((value, key) => {
    if (key.startsWith("utm_")) utmParams[key] = value;
  });

  const targetTags = await resolveTargetTags(tenant.id, pageUrl, utmParams);
  const reviews = await getMatchingReviews(tenant.id, targetTags);

  const responseBody: WidgetRenderResponse = {
    reviews: reviews.map((r) => ({
      id: r.id,
      authorName: r.authorName,
      authorRoleCompany: r.authorRoleCompany,
      content: r.content,
      rating: r.rating,
      avatarUrl: r.avatarUrl,
    })),
    matchedTags: targetTags,
  };

  // Fire-and-forget usage tracking — must never delay or fail the response.
  void incrementImpressionCount(tenant.id).catch(() => {});
  void logAnalyticsEvent({
    tenantId: tenant.id,
    reviewId: reviews[0]?.id ?? null,
    eventType: "impression",
    pageUrl,
    utmSource: utmParams.utm_source,
    utmCampaign: utmParams.utm_campaign,
    utmIndustry: utmParams.utm_industry,
  }).catch(() => {});

  return NextResponse.json(responseBody, {
    status: 200,
    headers: {
      ...buildCorsHeaders(origin!),
      "Cache-Control": "private, max-age=30", // short cache: balances freshness vs CAC load
    },
  });
}
