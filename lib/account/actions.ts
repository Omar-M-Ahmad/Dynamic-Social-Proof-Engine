"use server";

// =============================================================================
// Account self-service actions, shared by BOTH dashboards (demo + workspace):
// update profile name and permanently delete the account.
// =============================================================================

import { revalidatePath } from "next/cache";
import { getLocale } from "next-intl/server";
import { redirect } from "@/i18n/navigation";
import { actionError, actionSuccess, type ActionState } from "../actions/state";
import { endSession } from "../auth/session";
import { registerSchema, toFieldErrors } from "../auth/validation";
import { getViewer } from "../auth/viewer";
import { deleteTenant, updateTenantName } from "../db/tenants";

export type AccountFeedbackCode =
  | "profileSaved"
  | "unauthorized"
  | "unexpected"
  | "activeSubscription";

export type AccountActionState = ActionState<AccountFeedbackCode>;

export async function updateProfileAction(
  _prev: AccountActionState,
  formData: FormData
): Promise<AccountActionState> {
  const rawName = formData.get("name");
  const parsed = registerSchema.shape.name.safeParse(typeof rawName === "string" ? rawName : "");
  if (!parsed.success) {
    return actionError("unexpected", {
      fieldErrors: toFieldErrors(parsed.error, "name"),
      values: { name: typeof rawName === "string" ? rawName : "" },
    });
  }

  try {
    const viewer = await getViewer();
    if (!viewer) return actionError("unauthorized");

    await updateTenantName(viewer.id, parsed.data);
    // Name appears in both dashboard shells' sidebars.
    revalidatePath("/[locale]", "layout");
    return actionSuccess("profileSaved");
  } catch (error) {
    console.error("[account] update profile failed:", error);
    return actionError("unexpected");
  }
}

/**
 * Permanently deletes the signed-in account. An account with a live Paddle
 * subscription is refused: deleting it here would orphan a recurring charge
 * that we cannot cancel from this code path.
 */
export async function deleteAccountAction(): Promise<AccountActionState> {
  try {
    const viewer = await getViewer();
    if (!viewer) return actionError("unauthorized");
    if (viewer.subscriptionStatus === "active" || viewer.subscriptionStatus === "past_due") {
      return actionError("activeSubscription");
    }

    await deleteTenant(viewer.id);
    await endSession();
  } catch (error) {
    console.error("[account] delete failed:", error);
    return actionError("unexpected");
  }

  return redirect({ href: "/", locale: await getLocale() });
}
