import "server-only";

import { getPayload } from "payload";
import config from "@payload-config";
import { evaluateProspectAcquisitionEligibility } from "@/lib/sales/prospect-eligibility-guard";
import {
  isInquiryEligibleForPromotion,
  isProjectInquiryEligibleForPromotion,
  isWebsiteAuditEligibleForPromotion,
} from "@/lib/sales/promote-helpers";
import { qualifyDiscoveryCandidate } from "./qualify";
import type { DiscoveryCandidate } from "./types";

function relId(value: unknown): number | null {
  if (typeof value === "number" && Number.isFinite(value)) return value;
  if (typeof value === "string" && /^\d+$/.test(value)) return Number(value);
  if (value && typeof value === "object" && "id" in value) {
    const id = (value as { id: unknown }).id;
    if (typeof id === "number") return id;
  }
  return null;
}

async function eligibilityForCandidate(input: {
  companyName: string;
  email?: string | null;
  website?: string | null;
}): Promise<{ eligible: boolean; blockReason?: string }> {
  const result = await evaluateProspectAcquisitionEligibility(
    {
      companyName: input.companyName,
      email: input.email,
      website: input.website,
      opportunityUrl: input.website,
    },
    "discovery_materialize",
  );
  if (!result.allowed) {
    return { eligible: false, blockReason: result.error };
  }
  return { eligible: true };
}

export type DiscoveryScanResult = {
  scannedAt: string;
  candidates: DiscoveryCandidate[];
  summary: {
    total: number;
    eligible: number;
    blocked: number;
    high: number;
    medium: number;
    low: number;
  };
};

export async function scanDiscoverableProspects(limitPerSource = 40): Promise<DiscoveryScanResult> {
  const payload = await getPayload({ config });
  const candidates: DiscoveryCandidate[] = [];

  const inquiries = await payload.find({
    collection: "inquiries",
    where: {
      and: [
        { promotedSalesLead: { exists: false } },
        { status: { not_in: ["spam", "archived"] } },
      ],
    },
    limit: limitPerSource,
    depth: 0,
    overrideAccess: true,
  });

  for (const doc of inquiries.docs) {
    const row = doc as unknown as Record<string, unknown>;
    if (!isInquiryEligibleForPromotion(String(row.status ?? ""))) continue;
    const companyName =
      String(row.company ?? row.name ?? "").trim() || `Inquiry #${doc.id}`;
    const email = String(row.email ?? "").trim() || null;
    const website = String(row.website ?? "").trim() || null;
    const qualification = qualifyDiscoveryCandidate({
      companyName,
      hasEmail: Boolean(email),
      hasWebsite: Boolean(website),
      serviceSignals: [
        String(row.inquiryType ?? ""),
        String(row.message ?? ""),
        String(row.partnershipPackage ?? ""),
      ],
      buyingSignals: String(row.message ?? ""),
    });
    const gate = await eligibilityForCandidate({ companyName, email, website });
    candidates.push({
      source: "inquiry",
      sourceId: Number(doc.id),
      companyName,
      contactEmail: email,
      website,
      discoveredAt: String(row.createdAt ?? new Date().toISOString()),
      sourceUrl: website,
      evidenceSummary: String(row.message ?? "First-party inbound inquiry."),
      qualificationTier: qualification.tier,
      qualificationReason: qualification.reason,
      recommendedServices: qualification.recommendedServices,
      eligibleForPromotion: gate.eligible,
      blockReason: gate.blockReason,
    });
  }

  const projectInquiries = await payload.find({
    collection: "project-inquiries",
    where: { promotedSalesLead: { exists: false } },
    limit: limitPerSource,
    depth: 0,
    overrideAccess: true,
  });

  for (const doc of projectInquiries.docs) {
    const row = doc as unknown as Record<string, unknown>;
    if (!isProjectInquiryEligibleForPromotion(String(row.status ?? ""))) continue;
    const companyName =
      String(row.companyName ?? row.contactName ?? "").trim() ||
      `Project inquiry #${doc.id}`;
    const email = String(row.email ?? "").trim() || null;
    const website = String(row.websiteUrl ?? "").trim() || null;
    const qualification = qualifyDiscoveryCandidate({
      companyName,
      hasEmail: Boolean(email),
      hasWebsite: Boolean(website),
      serviceSignals: [
        String(row.servicesInterested ?? ""),
        String(row.businessGoals ?? ""),
        String(row.investmentRange ?? ""),
      ],
      buyingSignals: String(row.businessGoals ?? ""),
    });
    const gate = await eligibilityForCandidate({ companyName, email, website });
    candidates.push({
      source: "project_inquiry",
      sourceId: Number(doc.id),
      companyName,
      contactEmail: email,
      website,
      discoveredAt: String(row.createdAt ?? new Date().toISOString()),
      sourceUrl: website,
      evidenceSummary: String(row.businessGoals ?? "Start Project application."),
      qualificationTier: qualification.tier,
      qualificationReason: qualification.reason,
      recommendedServices: qualification.recommendedServices,
      eligibleForPromotion: gate.eligible,
      blockReason: gate.blockReason,
    });
  }

  const audits = await payload.find({
    collection: "website-audits",
    where: { promotedSalesLead: { exists: false } },
    limit: limitPerSource,
    depth: 0,
    overrideAccess: true,
  });

  for (const doc of audits.docs) {
    const row = doc as unknown as Record<string, unknown>;
    if (!isWebsiteAuditEligibleForPromotion(String(row.status ?? ""))) continue;
    const companyName =
      String(row.company ?? row.name ?? "").trim() || `Audit #${doc.id}`;
    const email = String(row.email ?? "").trim() || null;
    const website = String(row.website ?? "").trim() || null;
    const auditScore =
      row.overallScore != null && Number.isFinite(Number(row.overallScore))
        ? Number(row.overallScore)
        : null;
    const qualification = qualifyDiscoveryCandidate({
      companyName,
      hasEmail: Boolean(email),
      hasWebsite: Boolean(website),
      serviceSignals: ["website", "audit", String(row.grade ?? "")],
      auditScore,
    });
    const gate = await eligibilityForCandidate({ companyName, email, website });
    candidates.push({
      source: "website_audit",
      sourceId: Number(doc.id),
      website,
      companyName,
      contactEmail: email,
      discoveredAt: String(row.createdAt ?? new Date().toISOString()),
      sourceUrl: website,
      evidenceSummary: `Public website audit${auditScore != null ? ` (score ${auditScore})` : ""}.`,
      qualificationTier: qualification.tier,
      qualificationReason: qualification.reason,
      recommendedServices: qualification.recommendedServices,
      eligibleForPromotion: gate.eligible,
      blockReason: gate.blockReason,
    });
  }

  const research = await payload.find({
    collection: "research-leads",
    where: { promotedSalesLead: { exists: false } },
    limit: limitPerSource,
    depth: 0,
    overrideAccess: true,
  });

  for (const doc of research.docs) {
    const row = doc as unknown as Record<string, unknown>;
    const companyName = String(row.businessName ?? "").trim() || `Research #${doc.id}`;
    const email = String(row.contactEmail ?? "").trim() || null;
    const website = String(row.opportunityUrl ?? "").trim() || null;
    const qualification = qualifyDiscoveryCandidate({
      companyName,
      hasEmail: Boolean(email),
      hasWebsite: Boolean(website),
      serviceSignals: [String(row.estimatedService ?? ""), String(row.notes ?? "")],
      buyingSignals: String(row.notes ?? ""),
    });
    const gate = await eligibilityForCandidate({ companyName, email, website });
    candidates.push({
      source: "research_lead",
      sourceId: Number(doc.id),
      companyName,
      contactEmail: email,
      website,
      discoveredAt: String(row.createdAt ?? new Date().toISOString()),
      sourceUrl: website,
      evidenceSummary: String(row.notes ?? "Research desk submission."),
      qualificationTier: qualification.tier,
      qualificationReason: qualification.reason,
      recommendedServices: qualification.recommendedServices,
      eligibleForPromotion: gate.eligible,
      blockReason: gate.blockReason,
    });
  }

  const radar = await payload.find({
    collection: "sales-radar-reviews",
    where: {
      and: [
        { stage: { equals: "review-queue" } },
        { salesLead: { exists: false } },
      ],
    },
    limit: limitPerSource,
    depth: 0,
    overrideAccess: true,
  });

  for (const doc of radar.docs) {
    const row = doc as unknown as Record<string, unknown>;
    const companyName = String(row.businessName ?? "").trim() || `Radar #${doc.id}`;
    const qualification = qualifyDiscoveryCandidate({
      companyName,
      hasEmail: row.contactVerificationStatus === "verified",
      hasWebsite: Boolean(relId(row.sourceUrls)),
      serviceSignals: [String(row.serviceFit ?? ""), String(row.buyingSignals ?? "")],
      buyingSignals: String(row.buyingSignals ?? ""),
    });
    const gate = await eligibilityForCandidate({ companyName });
    candidates.push({
      source: "radar_review",
      sourceId: Number(doc.id),
      companyName,
      contactEmail: null,
      website: null,
      discoveredAt: String(row.sourceCapturedAt ?? row.createdAt ?? new Date().toISOString()),
      sourceUrl: null,
      evidenceSummary: String(row.evidenceSummary ?? "Radar review queue item."),
      qualificationTier: qualification.tier,
      qualificationReason: qualification.reason,
      recommendedServices: qualification.recommendedServices,
      eligibleForPromotion: gate.eligible,
      blockReason: gate.blockReason,
    });
  }

  candidates.sort((a, b) => {
    const tierRank = { high: 0, medium: 1, low: 2 };
    const tierDelta = tierRank[a.qualificationTier] - tierRank[b.qualificationTier];
    if (tierDelta !== 0) return tierDelta;
    if (a.eligibleForPromotion !== b.eligibleForPromotion) {
      return a.eligibleForPromotion ? -1 : 1;
    }
    return b.discoveredAt.localeCompare(a.discoveredAt);
  });

  const summary = {
    total: candidates.length,
    eligible: candidates.filter((row) => row.eligibleForPromotion).length,
    blocked: candidates.filter((row) => !row.eligibleForPromotion).length,
    high: candidates.filter((row) => row.qualificationTier === "high").length,
    medium: candidates.filter((row) => row.qualificationTier === "medium").length,
    low: candidates.filter((row) => row.qualificationTier === "low").length,
  };

  return { scannedAt: new Date().toISOString(), candidates, summary };
}