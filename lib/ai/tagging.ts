// =============================================================================
// AI tagging pipeline.
//
// CRITICAL CONSTRAINT: this module is NEVER imported by the widget render
// path (app/api/v1/widget/render/route.ts). It only runs:
//   1. Right after a review is created (fire-and-forget, not awaited by the
//      HTTP response to the dashboard user), or
//   2. From a scheduled worker that sweeps rows with ai_tagging_status='pending'.
//
// Using gpt-4o-mini keeps this cheap enough to run once per review with no
// need to ever re-run it on the read path.
// =============================================================================

import { eq, inArray } from "drizzle-orm";
import { db } from "../db/client";
import { reviews as reviewsTable } from "../db/schema";

const OPENAI_API_URL = "https://api.openai.com/v1/chat/completions";
const MODEL = "gpt-4o-mini";

const TAGGING_SYSTEM_PROMPT = `You are a classification engine for customer testimonials.
Given a review's text and the author's role/company, return ONLY a JSON object
(no markdown, no prose) with this exact shape:
{
  "tags": string[],      // 2-5 lowercase, hyphenated tags describing industry/use-case, e.g. ["medical","b2b","high-ticket"]
  "sentiment": string     // one of: "positive", "neutral", "negative"
}
Tags must describe the INDUSTRY or CONTEXT of the reviewer (e.g. "real-estate",
"saas", "medical", "legal", "e-commerce"), not generic marketing words.`;

interface TaggingResult {
  tags: string[];
  sentiment: "positive" | "neutral" | "negative";
}

async function callOpenAiForTags(content: string, roleCompany: string | null): Promise<TaggingResult> {
  const response = await fetch(OPENAI_API_URL, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${process.env.OPENAI_API_KEY}`,
    },
    body: JSON.stringify({
      model: MODEL,
      temperature: 0,
      response_format: { type: "json_object" },
      messages: [
        { role: "system", content: TAGGING_SYSTEM_PROMPT },
        {
          role: "user",
          content: `Review author role/company: ${roleCompany ?? "unknown"}\n\nReview text:\n${content}`,
        },
      ],
    }),
  });

  if (!response.ok) {
    throw new Error(`OpenAI tagging request failed: ${response.status}`);
  }

  const data = await response.json();
  const raw = data.choices?.[0]?.message?.content;
  if (!raw) throw new Error("OpenAI response missing content");

  const parsed = JSON.parse(raw) as TaggingResult;

  // Defensive normalization — never trust the model blindly.
  return {
    tags: Array.isArray(parsed.tags)
      ? parsed.tags.filter((t) => typeof t === "string").slice(0, 5)
      : [],
    sentiment: ["positive", "neutral", "negative"].includes(parsed.sentiment)
      ? parsed.sentiment
      : "neutral",
  };
}

/**
 * Tags a single review by id. Safe to call multiple times (idempotent —
 * it just overwrites the tagging columns).
 */
export async function tagReview(reviewId: string): Promise<void> {
  await db
    .update(reviewsTable)
    .set({ aiTaggingStatus: "processing" })
    .where(eq(reviewsTable.id, reviewId));

  const [row] = await db
    .select({ content: reviewsTable.content, authorRoleCompany: reviewsTable.authorRoleCompany })
    .from(reviewsTable)
    .where(eq(reviewsTable.id, reviewId));

  if (!row) return;

  try {
    const result = await callOpenAiForTags(row.content, row.authorRoleCompany);

    await db
      .update(reviewsTable)
      .set({
        aiTags: result.tags,
        aiSentiment: result.sentiment,
        aiTaggingStatus: "done",
        aiTaggedAt: new Date(),
      })
      .where(eq(reviewsTable.id, reviewId));
  } catch (error) {
    await db
      .update(reviewsTable)
      .set({ aiTaggingStatus: "failed" })
      .where(eq(reviewsTable.id, reviewId));
    // Re-throw so the caller (e.g. a queue worker) can retry/log per its own policy.
    throw error;
  }
}

/**
 * Sweeps for any reviews stuck in 'pending' or 'failed' and tags them.
 * Intended to be called from a cron/scheduled job (e.g. every 2 minutes),
 * acting as a safety net if the fire-and-forget call after creation was lost
 * (serverless function killed, network blip, etc).
 */
export async function processPendingTaggingQueue(batchSize = 20): Promise<number> {
  const pending = await db
    .select({ id: reviewsTable.id })
    .from(reviewsTable)
    .where(inArray(reviewsTable.aiTaggingStatus, ["pending", "failed"]))
    .orderBy(reviewsTable.createdAt)
    .limit(batchSize);

  let processed = 0;
  for (const row of pending) {
    try {
      await tagReview(row.id);
      processed++;
    } catch {
      // Individual failures don't stop the batch; the row stays 'failed'
      // and will be retried on the next sweep.
    }
  }
  return processed;
}
