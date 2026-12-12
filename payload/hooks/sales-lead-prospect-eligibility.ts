import type { CollectionBeforeChangeHook } from "payload";
import {
  evaluateProspectAcquisitionEligibility,
  prospectEligibilityToThrownError,
} from "@/lib/sales/prospect-eligibility-guard";

const IDENTITY_FIELDS = [
  "companyName",
  "email",
  "website",
  "opportunityUrl",
] as const;

export const salesLeadProspectEligibilityBeforeChange: CollectionBeforeChangeHook = async ({
  data,
  originalDoc,
  operation,
  context,
}) => {
  if (context?.skipProspectEligibilityGuard) return data;

  if (operation === "create") {
    const result = await evaluateProspectAcquisitionEligibility(
      {
        companyName: data?.companyName,
        email: data?.email,
        website: data?.website,
        opportunityUrl: data?.opportunityUrl,
        phone: data?.phone,
      },
      "payload_admin",
    );
    if (!result.allowed) throw prospectEligibilityToThrownError(result);
    return data;
  }

  if (operation === "update" && originalDoc) {
    const changed = IDENTITY_FIELDS.some((field) => {
      const next = data?.[field];
      if (next === undefined) return false;
      return String(next ?? "") !== String(originalDoc[field] ?? "");
    });
    if (!changed) return data;

    const result = await evaluateProspectAcquisitionEligibility(
      {
        companyName: data?.companyName ?? originalDoc.companyName,
        email: data?.email ?? originalDoc.email,
        website: data?.website ?? originalDoc.website,
        opportunityUrl: data?.opportunityUrl ?? originalDoc.opportunityUrl,
        phone: data?.phone ?? originalDoc.phone,
      },
      "payload_admin",
    );
    if (!result.allowed) throw prospectEligibilityToThrownError(result);
  }

  return data;
};