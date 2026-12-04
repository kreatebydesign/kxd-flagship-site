import type { SalesOpportunityCard, SalesWorkspaceData } from "./workspace";
import { filterSignatureLeads, isFounderSignatureHighlightLead } from "./signature-visuals";

function attentionScore(a: SalesOpportunityCard, b: SalesOpportunityCard): number {
  const rank = (c: SalesOpportunityCard) => {
    if (c.attentionKind === "overdue" || c.attentionKind === "overdue-response") return 0;
    if (c.attentionKind === "respond-today") return 1;
    if (c.attentionKind === "due-today") return 2;
    if (c.attentionKind === "proposal-idle") return 3;
    if (c.attentionKind === "stale") return 4;
    if (c.attentionKind === "scheduled") return 6;
    return 5;
  };
  return rank(a) - rank(b);
}

export function isScheduledExecutiveItem(card: SalesOpportunityCard): boolean {
  return card.attentionKind === "scheduled";
}

export function isImmediateExecutiveItem(card: SalesOpportunityCard): boolean {
  if (!card.attentionKind) return true;
  return card.attentionKind !== "scheduled";
}

/** Founder-facing open pipeline rows in needs-response and new-leads (review set). */
export function executiveNeedsYouLeads(data: SalesWorkspaceData): SalesOpportunityCard[] {
  const sectionIds = ["needs-response", "new-leads"] as const;
  const merged: SalesOpportunityCard[] = [];
  for (const id of sectionIds) {
    const section = data.sections.find((s) => s.id === id);
    if (section) merged.push(...section.opportunities);
  }
  return filterSignatureLeads(merged).sort(attentionScore);
}

/** Immediate judgment items (excludes scheduled-only labeling). */
export function executiveImmediateLeads(data: SalesWorkspaceData): SalesOpportunityCard[] {
  return executiveNeedsYouLeads(data).filter(isImmediateExecutiveItem);
}

export function executiveImmediateCount(data: SalesWorkspaceData): number {
  return executiveImmediateLeads(data).length;
}

export function executiveNeedsYouCount(data: SalesWorkspaceData): number {
  return executiveImmediateCount(data);
}

export function executiveAttentionQueue(data: SalesWorkspaceData, limit = 12): SalesOpportunityCard[] {
  const fromAttention = filterSignatureLeads(data.attention);
  const base = fromAttention.length > 0 ? fromAttention : executiveNeedsYouLeads(data);
  return base
    .filter((c) => isFounderSignatureHighlightLead(c))
    .sort(attentionScore)
    .slice(0, limit);
}

export function partitionExecutiveQueue(cards: SalesOpportunityCard[]): {
  immediate: SalesOpportunityCard[];
  scheduled: SalesOpportunityCard[];
} {
  const immediate: SalesOpportunityCard[] = [];
  const scheduled: SalesOpportunityCard[] = [];
  for (const card of cards) {
    if (isScheduledExecutiveItem(card)) scheduled.push(card);
    else immediate.push(card);
  }
  return { immediate, scheduled };
}