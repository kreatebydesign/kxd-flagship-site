import type { SalesOpportunityCard, SalesWorkspaceData, SalesWorkspaceSection } from "./workspace";

/** De-emphasize internal certification fixtures in Signature review. */
export function isFounderSignatureHighlightLead(card: SalesOpportunityCard): boolean {
  if (card.companyName.includes("[DEV]")) return true;
  if (/^Certification Co\s+\d+/i.test(card.companyName)) return false;
  return true;
}

export function filterSignatureLeads(cards: SalesOpportunityCard[]): SalesOpportunityCard[] {
  return cards.filter(isFounderSignatureHighlightLead);
}

export type PipelineStageVisual = {
  id: string;
  label: string;
  count: number;
  pct: number;
};

export function pipelineStageVisuals(data: SalesWorkspaceData): PipelineStageVisual[] {
  const stages = data.sections.filter(
    (s) =>
      s.id === "new-leads" ||
      s.id === "needs-response" ||
      s.id === "in-conversation" ||
      s.id === "proposal-decision",
  );
  const total = stages.reduce((n, s) => n + s.count, 0) || 1;
  return stages.map((s) => ({
    id: s.id,
    label: s.label,
    count: s.count,
    pct: Math.round((s.count / total) * 100),
  }));
}

export function sectionForReview(section: SalesWorkspaceSection): SalesWorkspaceSection {
  return {
    ...section,
    opportunities: filterSignatureLeads(section.opportunities),
    count: filterSignatureLeads(section.opportunities).length,
  };
}