/**
 * Opportunity Radar — progressive research stages (deterministic contracts).
 * No external provider calls in this module.
 */

export const RADAR_PIPELINE_STAGES = [
  "broad-discovery",
  "preliminary-qualification",
  "duplicate-elimination",
  "poor-fit-elimination",
  "selective-deep-research",
  "signal-verification",
  "contact-verification",
  "explainable-scoring",
  "review-queue",
  "approved-assignment",
] as const;

export type RadarPipelineStage = (typeof RADAR_PIPELINE_STAGES)[number];

export type RadarIntentClass = "HOT" | "WARM" | "WATCH" | "REJECTED";

export type RadarCostLedgerEntry = {
  organizationId: number;
  stage: RadarPipelineStage;
  estimatedCostCents: number;
  currency: "USD";
  recordedAt: string;
  note: string;
};

export type RadarCandidateRecord = {
  id: string;
  organizationId: number;
  businessName: string;
  stage: RadarPipelineStage;
  intentClass: RadarIntentClass | null;
  evidenceSummary: string;
  sourceReferences: string[];
  researchCostCents: number;
  createdAt: string;
  updatedAt: string;
};

export function classifyIntentFromEvidence(input: {
  explicitBuyingSignal: boolean;
  strongFit: boolean;
  verifiedContact: boolean;
}): RadarIntentClass {
  if (!input.verifiedContact && input.explicitBuyingSignal) {
    return "WATCH";
  }
  if (input.explicitBuyingSignal && input.strongFit && input.verifiedContact) {
    return "HOT";
  }
  if (input.strongFit) {
    return "WARM";
  }
  return "WATCH";
}