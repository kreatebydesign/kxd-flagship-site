import type { SalesOpportunityCard, SalesWorkspaceData, SalesWorkspaceSection } from "./workspace";

export type SalesPipelineStageStat = {
  id: string;
  label: string;
  count: number;
};

export type SalesFollowUpRow = {
  id: number;
  companyName: string;
  contactName: string;
  followUpLabel: string;
  href: string;
};

export type SalesTeamStat = {
  name: string;
  openCount: number;
};

export type SalesProductDerivations = {
  pipelineStages: SalesPipelineStageStat[];
  followUps: SalesFollowUpRow[];
  teamStats: SalesTeamStat[];
  allOpenCards: SalesOpportunityCard[];
};

const PIPELINE_SECTION_IDS = [
  "new-leads",
  "needs-response",
  "in-conversation",
  "proposal-decision",
] as const;

function displayCompany(name: string): string {
  return name.replace(/^\[(?:DEV|SYNTH|QA)\]\s*/i, "").trim() || name;
}

function fmtFollowUp(iso: string | null): string {
  if (!iso) return "—";
  const when = new Date(iso);
  if (Number.isNaN(when.getTime())) return "—";
  const now = new Date();
  const sameDay =
    when.getFullYear() === now.getFullYear() &&
    when.getMonth() === now.getMonth() &&
    when.getDate() === now.getDate();
  if (sameDay) {
    return when.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" });
  }
  return when.toLocaleDateString("en-US", { month: "short", day: "numeric" });
}

export function deriveSalesProductContext(data: SalesWorkspaceData): SalesProductDerivations {
  const allOpenCards = data.sections
    .flatMap((s) => s.opportunities)
    .filter((c) => c.status !== "won" && c.status !== "lost");

  const byId = new Map<string, SalesWorkspaceSection>();
  for (const section of data.sections) {
    byId.set(section.id, section);
  }

  const pipelineStages: SalesPipelineStageStat[] = PIPELINE_SECTION_IDS.map((id) => {
    const section = byId.get(id);
    return {
      id,
      label: section?.label ?? id,
      count: section?.count ?? 0,
    };
  });

  const followUps: SalesFollowUpRow[] = [...allOpenCards]
    .filter((c) => c.nextFollowUp)
    .sort((a, b) => {
      const ta = new Date(a.nextFollowUp ?? 0).getTime();
      const tb = new Date(b.nextFollowUp ?? 0).getTime();
      return ta - tb;
    })
    .slice(0, 8)
    .map((c) => ({
      id: c.id,
      companyName: displayCompany(c.companyName),
      contactName: c.contactName,
      followUpLabel: fmtFollowUp(c.nextFollowUp),
      href: `/admin/sales?focus=${c.id}`,
    }));

  const teamMap = new Map<string, number>();
  for (const card of allOpenCards) {
    const owner = card.assignedTo?.trim() || "Unassigned";
    teamMap.set(owner, (teamMap.get(owner) ?? 0) + 1);
  }
  const teamStats: SalesTeamStat[] = [...teamMap.entries()]
    .map(([name, openCount]) => ({ name, openCount }))
    .sort((a, b) => b.openCount - a.openCount)
    .slice(0, 5);

  return { pipelineStages, followUps, teamStats, allOpenCards };
}

export function findOpportunityCard(
  data: SalesWorkspaceData,
  id: number,
): SalesOpportunityCard | null {
  for (const section of data.sections) {
    const found = section.opportunities.find((c) => c.id === id);
    if (found) return found;
  }
  return data.attention.find((c) => c.id === id) ?? null;
}

export function filterOpportunitiesByQuery(
  cards: SalesOpportunityCard[],
  query: string,
): SalesOpportunityCard[] {
  const q = query.trim().toLowerCase();
  if (!q) return cards;
  return cards.filter((c) => {
    const hay = [
      c.companyName,
      c.contactName,
      c.sectionLabel,
      c.nextActionLabel,
      c.assignedTo,
      c.attentionLabel,
    ]
      .filter(Boolean)
      .join(" ")
      .toLowerCase();
    return hay.includes(q);
  });
}