import "server-only";

import { getPayload } from "payload";
import config from "@payload-config";
import { resolveSalesIntelligenceOrgContext } from "@/lib/sales-intelligence/org/context";
import { classifyIntentFromEvidence } from "./pipeline";
import type { RadarIntentClass } from "./pipeline";
import {
  isOperationalCertRadarFixture,
  operationalCertRadarEvidence,
  visualReviewRadarEvidence,
} from "./fixture-scope";
import { evaluateProspectAcquisitionEligibility } from "@/lib/sales/prospect-eligibility-guard";

export type RadarIntakeInput = {
  businessName: string;
  evidenceSummary: string;
  /** Marks synthetic rows for operational certification (excluded from founder Discover). */
  fixtureScope?: "operational-cert" | "visual-review";
  sourceUrls?: string[];
  buyingSignals?: string;
  serviceFit?: string;
  contactVerificationStatus?: "unverified" | "partial" | "verified";
  businessIdentityVerified?: boolean;
  explicitBuyingSignal?: boolean;
  strongFit?: boolean;
  staffUserId: number;
};

export type RadarIntakeResult =
  | { ok: true; id: number; intentClass: RadarIntentClass | null }
  | { ok: false; status: number; error: string };

export async function createManualRadarReview(
  input: RadarIntakeInput,
): Promise<RadarIntakeResult> {
  if (input.fixtureScope !== "operational-cert" && input.fixtureScope !== "visual-review") {
    const eligibility = await evaluateProspectAcquisitionEligibility(
      { companyName: input.businessName },
      "radar_intake",
    );
    if (!eligibility.allowed) {
      return { ok: false, status: eligibility.status, error: eligibility.error };
    }
  }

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
      evidenceSummary: normalizeRadarEvidenceSummary(input),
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

  return { ok: true, id: Number(created.id), intentClass };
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
    const row = doc as unknown as { evidenceSummary?: string | null };
    return !isOperationalCertRadarFixture(row.evidenceSummary);
  });
}

function normalizeRadarEvidenceSummary(input: RadarIntakeInput): string {
  const raw = input.evidenceSummary.trim();
  if (input.fixtureScope === "operational-cert") {
    return operationalCertRadarEvidence(raw);
  }
  if (input.fixtureScope === "visual-review") {
    return visualReviewRadarEvidence(raw);
  }
  return raw;
}