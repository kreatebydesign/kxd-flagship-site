import "server-only";

import { getPayload } from "payload";
import config from "@payload-config";
import { resolveSalesIntelligenceOrgContext } from "@/lib/sales-intelligence/org/context";
import { classifyIntentFromEvidence } from "./pipeline";
import type { RadarIntentClass } from "./pipeline";

export type RadarIntakeInput = {
  businessName: string;
  evidenceSummary: string;
  sourceUrls?: string[];
  buyingSignals?: string;
  serviceFit?: string;
  contactVerificationStatus?: "unverified" | "partial" | "verified";
  businessIdentityVerified?: boolean;
  explicitBuyingSignal?: boolean;
  strongFit?: boolean;
  staffUserId: number;
};

export async function createManualRadarReview(
  input: RadarIntakeInput,
): Promise<{ id: number; intentClass: RadarIntentClass | null }> {
  const payload = await getPayload({ config });
  const org = await resolveSalesIntelligenceOrgContext();

  const verifiedContact = input.contactVerificationStatus === "verified";
  const intentClass = classifyIntentFromEvidence({
    explicitBuyingSignal: Boolean(input.explicitBuyingSignal),
    strongFit: Boolean(input.strongFit),
    verifiedContact,
  });

  const created = await payload.create({
    collection: "sales-radar-reviews",
    data: {
      organizationId: org.organizationId,
      stage: "review-queue",
      intentClass,
      businessName: input.businessName.trim(),
      businessIdentityVerified: Boolean(input.businessIdentityVerified),
      contactVerificationStatus: input.contactVerificationStatus ?? "unverified",
      evidenceSummary: input.evidenceSummary.trim(),
      buyingSignals: input.buyingSignals,
      serviceFit: input.serviceFit,
      priority: intentClass === "HOT" ? "high" : "normal",
      sourceUrls: (input.sourceUrls ?? []).map((url) => ({ url: url.trim() })).filter((r) => r.url),
      sourceCapturedAt: new Date().toISOString(),
      providerExecutionStatus: "idle",
      researchCostCents: 0,
      createdByStaffUser: input.staffUserId,
    } as never,
    overrideAccess: true,
  });

  return { id: Number(created.id), intentClass };
}

export async function listRadarReviewQueue(limit = 50) {
  const payload = await getPayload({ config });
  const found = await payload.find({
    collection: "sales-radar-reviews",
    where: { stage: { equals: "review-queue" } },
    sort: "-updatedAt",
    limit,
    depth: 1,
    overrideAccess: true,
  });
  return found.docs.filter((doc) => {
    const businessName = (doc as unknown as { businessName?: string | null }).businessName;
    const name = typeof businessName === "string" ? businessName.trim() : "";
    return !OPERATIONAL_CERT_BUSINESS_NAMES.has(name);
  });
}

/** Automated certification rows — not founder review fixtures. */
const OPERATIONAL_CERT_BUSINESS_NAMES = new Set(["Cert Radar Biz"]);