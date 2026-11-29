import type { ClientInquiryRecord } from "@/lib/managed-client-leads/types";
import {
  primalAdvancedSchoolApplicationUrl,
  primalAdvancedSchoolOperationsUrl,
} from "@/lib/primal/operational-urls";

/** Matches Primal website ingest campaign for Advanced School applications. */
export const PRIMAL_ADVANCED_SCHOOL_APPLICATION_CAMPAIGN = "advanced-school-application";

const PRIMAL_CLIENT_KEY = "primal-motorsports";

export function isPrimalAdvancedSchoolApplicationLead(
  inquiry: ClientInquiryRecord,
): boolean {
  if (inquiry.clientKey !== PRIMAL_CLIENT_KEY) return false;

  const campaign =
    inquiry.campaign?.trim().toLowerCase() ??
    inquiry.utmCampaign?.trim().toLowerCase() ??
    "";
  if (campaign === PRIMAL_ADVANCED_SCHOOL_APPLICATION_CAMPAIGN) return true;

  if (inquiry.registrationId?.trim().startsWith("advapp_")) return true;

  const interest = inquiry.programInterest?.trim().toLowerCase() ?? "";
  if (interest.includes("advanced school")) return true;

  return false;
}

export function resolvePrimalAdvancedSchoolReviewHref(
  inquiry: ClientInquiryRecord,
): string {
  const id = inquiry.registrationId?.trim();
  if (id && /^advapp_[a-z0-9_]+$/i.test(id)) {
    return primalAdvancedSchoolApplicationUrl(id);
  }
  return primalAdvancedSchoolOperationsUrl();
}