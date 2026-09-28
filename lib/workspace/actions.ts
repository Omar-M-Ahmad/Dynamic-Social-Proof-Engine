"use server";

// =============================================================================
// Workspace Server Actions (real, database-backed dashboard).
//
// Every action re-authorizes on the server: it requires a signed-in tenant with
// an ACTIVE subscription. The UI hides these controls from others, but the
// server is the only thing that is trusted.
// =============================================================================

import { after } from "next/server";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { actionError, actionSuccess, type ActionState } from "../actions/state";
import { getViewer, type Viewer } from "../auth/viewer";
import { limitsForPlan } from "../billing/plans";
import { parseDomainInput } from "../domains";
import { addAllowedDomain, removeAllowedDomain } from "../db/tenants";
import { countReviews, createReview, deleteReview } from "../db/reviews";
import { tagReview } from "../ai/tagging";

/** Toast codes under messages `feedback`. */
export type WorkspaceFeedbackCode =
  | "domainAdded"
  | "domainRemoved"
  | "invalidDomain"
  | "domainExists"
  | "domainLimit"
  | "reviewAdded"
  | "reviewDeleted"
  | "reviewLimit"
  | "invalidReview"
  | "unauthorized"
  | "unexpected";

export type WorkspaceActionState = ActionState<WorkspaceFeedbackCode>;

const reviewSchema = z.object({
  authorName: z.string().trim().min(1).max(255),
  authorRoleCompany: z.string().trim().max(255).optional(),
  content: z.string().trim().min(10).max(2000),
  rating: z.coerce.number().int().min(1).max(5),
});

/** Returns the subscribed viewer, or null when the caller isn't allowed in. */
async function authorize(): Promise<Viewer | null> {
  const viewer = await getViewer();
  return viewer?.isSubscribed ? viewer : null;
}

function text(formData: FormData, key: string): string {
  const value = formData.get(key);
  return typeof value === "string" ? value : "";
}

function refresh(): void {
  revalidatePath("/[locale]/workspace", "layout");
}

export async function addDomainAction(
  _prev: WorkspaceActionState,
  formData: FormData
): Promise<WorkspaceActionState> {
  const raw = text(formData, "domain");
  const domain = parseDomainInput(raw);
  if (!domain) return actionError("invalidDomain", { values: { domain: raw } });

  try {
    const viewer = await authorize();
    if (!viewer) return actionError("unauthorized");

    const outcome = await addAllowedDomain(viewer.id, domain);
    if (outcome === "exists") return actionError("domainExists", { values: { domain: raw } });
    if (outcome === "limit") return actionError("domainLimit", { values: { domain: raw } });

    refresh();
    return actionSuccess("domainAdded");
  } catch (error) {
    console.error("[workspace] add domain failed:", error);
    return actionError("unexpected", { values: { domain: raw } });
  }
}

export async function removeDomainAction(
  _prev: WorkspaceActionState,
  formData: FormData
): Promise<WorkspaceActionState> {
  try {
    const viewer = await authorize();
    if (!viewer) return actionError("unauthorized");

    await removeAllowedDomain(viewer.id, text(formData, "domain"));
    refresh();
    return actionSuccess("domainRemoved");
  } catch (error) {
    console.error("[workspace] remove domain failed:", error);
    return actionError("unexpected");
  }
}

export async function addReviewAction(
  _prev: WorkspaceActionState,
  formData: FormData
): Promise<WorkspaceActionState> {
  const values = {
    authorName: text(formData, "authorName"),
    authorRoleCompany: text(formData, "authorRoleCompany"),
    content: text(formData, "content"),
    rating: text(formData, "rating"),
  };

  const parsed = reviewSchema.safeParse(values);
  if (!parsed.success) return actionError("invalidReview", { values });

  try {
    const viewer = await authorize();
    if (!viewer) return actionError("unauthorized");

    const cap = limitsForPlan(viewer.plan).reviews;
    if (cap !== null && (await countReviews(viewer.id)) >= cap) {
      return actionError("reviewLimit", { values });
    }

    const reviewId = await createReview(viewer.id, {
      authorName: parsed.data.authorName,
      authorRoleCompany: parsed.data.authorRoleCompany || null,
      content: parsed.data.content,
      rating: parsed.data.rating,
    });

    // AI tagging runs AFTER the response is sent and never on the widget path.
    // A failure leaves the row 'pending' for the scheduled sweep to retry.
    after(() =>
      tagReview(reviewId).catch((error) => {
        console.error(`[ai-tagging] failed for review ${reviewId}:`, error);
      })
    );

    refresh();
    return actionSuccess("reviewAdded");
  } catch (error) {
    console.error("[workspace] add review failed:", error);
    return actionError("unexpected", { values });
  }
}

export async function deleteReviewAction(
  _prev: WorkspaceActionState,
  formData: FormData
): Promise<WorkspaceActionState> {
  try {
    const viewer = await authorize();
    if (!viewer) return actionError("unauthorized");

    await deleteReview(viewer.id, text(formData, "reviewId"));
    refresh();
    return actionSuccess("reviewDeleted");
  } catch (error) {
    console.error("[workspace] delete review failed:", error);
    return actionError("unexpected");
  }
}
