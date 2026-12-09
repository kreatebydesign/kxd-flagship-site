import "server-only";

import { redirect } from "next/navigation";
import { getPayload } from "payload";
import config from "@payload-config";
import { staffActorFromUser } from "../actor";
import {
  actorHasStaffCapability,
  isRestrictedStaff,
  STAFF_HOME_PATH,
} from "../permissions";
import { requireStaffAwarePage } from "../guard";
import { getStaffPreviewSession } from "../preview";
import type { StaffPreviewSession } from "../types";
import type { StaffActor } from "../types";
import { SALES_VISUAL_REVIEW_HUB_PATH } from "@/lib/sales-intelligence/dev/review-hub";
import {
  evaluateSalesOperationalReadiness,
  staffRoleRequiresSalesOperationalGate,
} from "../onboarding/sales-operational-gate";

export type StaffSalesPageGate = {
  user: object;
  actor: StaffActor;
  preview: StaffPreviewSession | null;
  isPreviewReadOnly: boolean;
};

export const STAFF_SALES_REVIEW_HUB_PATH = SALES_VISUAL_REVIEW_HUB_PATH;

/**
 * Resolves the effective staff actor for sales workspace pages.
 * Restricted staff use their session. Operators with an active preview cookie
 * view the previewed teammate's scoped data (read-only APIs).
 */
export async function requireStaffSalesPage(
  returnPath: string,
): Promise<StaffSalesPageGate> {
  const user = await requireStaffAwarePage(returnPath);
  const operator = staffActorFromUser(user);
  if (!operator) {
    redirect(STAFF_HOME_PATH);
  }

  const preview = await getStaffPreviewSession();

  if (isRestrictedStaff(operator)) {
    if (!actorHasStaffCapability(operator, "staff.sales.read")) {
      redirect(STAFF_HOME_PATH);
    }
    if (
      staffRoleRequiresSalesOperationalGate(operator.staffRole) &&
      !returnPath.startsWith("/admin/operations/staff/documents")
    ) {
      const readiness = await evaluateSalesOperationalReadiness(operator);
      if (!readiness.ready) {
        const query = encodeURIComponent(readiness.missingLabels.join(","));
        redirect(`${readiness.documentsPath}?salesOnboarding=1&missing=${query}`);
      }
    }
    return { user, actor: operator, preview: null, isPreviewReadOnly: false };
  }

  if (!actorHasStaffCapability(operator, "admin.preview-staff")) {
    redirect("/admin/sales");
  }

  if (!preview) {
    redirect(STAFF_SALES_REVIEW_HUB_PATH);
  }

  const payload = await getPayload({ config });
  let staffDoc: object;
  try {
    staffDoc = await payload.findByID({
      collection: "users",
      id: preview.staffUserId,
      depth: 0,
      overrideAccess: true,
    });
  } catch {
    redirect(STAFF_SALES_REVIEW_HUB_PATH);
  }

  const actor = staffActorFromUser(staffDoc);
  if (!actor || actor.staffRole === "none") {
    redirect(STAFF_SALES_REVIEW_HUB_PATH);
  }
  if (!actorHasStaffCapability(actor, "staff.sales.read")) {
    redirect(STAFF_SALES_REVIEW_HUB_PATH);
  }

  return {
    user,
    actor,
    preview,
    isPreviewReadOnly: true,
  };
}