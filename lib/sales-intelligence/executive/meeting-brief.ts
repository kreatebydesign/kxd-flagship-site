import "server-only";

import type { StaffOpportunityIndicators } from "@/lib/staff/sales/indicators";
import { deriveStaffOpportunityIndicators } from "@/lib/staff/sales/indicators";
import type { SalesLeadDoc } from "@/lib/staff/sales/access";

export type FounderMeetingBrief = {
  generatedAt: string;
  companyName: string;
  contactName: string;
  email: string | null;
  phone: string | null;
  website: string | null;
  industry: string | null;
  pipelineStage: string;
  executiveSummary: string;
  conversationHistory: string[];
  identifiedNeeds: string[];
  buyingSignals: string[];
  suggestedServices: string[];
  discoveryQuestions: string[];
  talkingPoints: string[];
  portfolioExamples: string[];
  assumptionsAndUnknowns: string[];
  sources: string[];
  indicators: StaffOpportunityIndicators;
};

const KXD_SERVICE_HINTS = [
  "Website design and development",
  "Brand identity",
  "SEO and search visibility",
  "Digital marketing and content",
  "Custom software and KXD OS integrations",
];

export function buildDeterministicFounderMeetingBrief(input: {
  lead: SalesLeadDoc;
  staffNotes: string | null;
  activitySummaries: string[];
}): FounderMeetingBrief {
  const lead = input.lead;
  const indicators = deriveStaffOpportunityIndicators(lead);
  const status = String(lead.status ?? "new");

  const provenance: string[] = [];
  if (lead.sourceInquiry) provenance.push("First-party inquiry");
  if (lead.sourceProjectInquiry) provenance.push("Start project intake");
  if (lead.sourceResearchLead) provenance.push("Research desk promote");
  if (lead.sourceWebsiteAudit) provenance.push("Website audit");
  if (lead.sourcePartnerReferral) provenance.push("Partner referral");

  const buyingSignals: string[] = [];
  if (status === "nurturing") {
    buyingSignals.push("Active conversation stage on the sales record.");
  }
  if (provenance.length > 0) {
    buyingSignals.push(`Provenance: ${provenance.join(", ")}.`);
  }
  if (buyingSignals.length === 0) {
    buyingSignals.push("No verified buying intent recorded yet.");
  }

  const identifiedNeeds: string[] = [];
  if (typeof lead.notes === "string" && lead.notes.trim()) {
    identifiedNeeds.push(lead.notes.trim());
  }
  if (input.staffNotes?.trim()) {
    identifiedNeeds.push(input.staffNotes.trim());
  }

  return {
    generatedAt: new Date().toISOString(),
    companyName: String(lead.companyName ?? "Prospect"),
    contactName: String(lead.contactName ?? "Contact"),
    email: lead.email ? String(lead.email) : null,
    phone: lead.phone ? String(lead.phone) : null,
    website: lead.website ? String(lead.website) : null,
    industry: lead.industry ? String(lead.industry) : null,
    pipelineStage: status,
    executiveSummary: `${String(lead.companyName ?? "This business")} is scheduled for a founder discovery conversation. Review staff notes, provenance, and indicators before the call. Do not treat pipeline stage as confirmed purchasing intent.`,
    conversationHistory: input.activitySummaries.filter(Boolean).slice(0, 12),
    identifiedNeeds,
    buyingSignals,
    suggestedServices: [...KXD_SERVICE_HINTS],
    discoveryQuestions: [
      "What prompted you to explore help now?",
      "What does success look like in the next 90 days?",
      "Who else is involved in this decision?",
      "What have you already tried?",
      "What would make this partnership an easy yes?",
    ],
    talkingPoints: [
      "KXD builds premium websites, brand systems, and connected software for service businesses.",
      "Lead with listening. Confirm timing and scope before suggesting deliverables.",
    ],
    portfolioExamples: [
      "Reference relevant KXD client work only when it matches their industry and goals.",
    ],
    assumptionsAndUnknowns: [
      indicators.evidenceConfidence === "not-assessed"
        ? "Evidence confidence is not yet established."
        : indicators.evidenceConfidenceReason,
      "Budget and contract terms are not inferred in this brief.",
    ],
    sources: provenance,
    indicators,
  };
}