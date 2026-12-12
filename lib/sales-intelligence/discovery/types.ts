export type DiscoveryCandidateSource =
  | "inquiry"
  | "project_inquiry"
  | "website_audit"
  | "research_lead"
  | "radar_review";

export type DiscoveryQualificationTier = "high" | "medium" | "low";

export type DiscoveryCandidate = {
  source: DiscoveryCandidateSource;
  sourceId: number;
  companyName: string;
  contactEmail: string | null;
  website: string | null;
  discoveredAt: string;
  sourceUrl: string | null;
  evidenceSummary: string;
  qualificationTier: DiscoveryQualificationTier;
  qualificationReason: string;
  recommendedServices: string[];
  eligibleForPromotion: boolean;
  blockReason?: string;
};