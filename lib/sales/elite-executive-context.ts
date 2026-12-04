import "server-only";

import { getPayload } from "payload";
import config from "@payload-config";
import type { SalesOpportunityCard, SalesWorkspaceData } from "./workspace";

export type EliteUpcomingCommitment = {
  leadId: number;
  companyName: string;
  contactName: string;
  dueAt: string;
  label: string;
};

export type EliteContributorSignal = {
  label: string;
  opportunityCount: number;
};

export type EliteAchievementSignal = {
  eventKind: string;
  points: number;
  awardedAt: string;
  staffLabel: string;
};

export type EliteExecutiveContext = {
  executiveGreetingName: string | null;
  upcoming: EliteUpcomingCommitment[];
  contributors: EliteContributorSignal[];
  recentAchievements: EliteAchievementSignal[];
  pipelineFriction: { label: string; count: number }[];
  scheduledCount: number;
};

function relStaffLabel(value: unknown): string {
  if (!value) return "Team";
  if (typeof value === "object" && value !== null && "displayName" in value) {
    return String((value as { displayName: unknown }).displayName || "Team");
  }
  return "Team";
}

function upcomingFromCards(cards: SalesOpportunityCard[]): EliteUpcomingCommitment[] {
  const now = Date.now();
  const items: EliteUpcomingCommitment[] = [];
  for (const card of cards) {
    if (!card.nextFollowUp) continue;
    const t = new Date(card.nextFollowUp).getTime();
    if (Number.isNaN(t)) continue;
    items.push({
      leadId: card.id,
      companyName: card.companyName,
      contactName: card.contactName,
      dueAt: card.nextFollowUp,
      label: card.nextActionLabel || "Follow-up",
    });
  }
  return items
    .sort((a, b) => new Date(a.dueAt).getTime() - new Date(b.dueAt).getTime())
    .filter((i) => new Date(i.dueAt).getTime() >= now - 24 * 60 * 60 * 1000)
    .slice(0, 8);
}

export async function getEliteExecutiveContext(
  data: SalesWorkspaceData,
  user: { firstName?: string | null; name?: string | null; email?: string | null },
): Promise<EliteExecutiveContext> {
  const open = data.sections
    .flatMap((s) => s.opportunities)
    .filter((c) => c.status !== "won" && c.status !== "lost");

  const scheduledCount = open.filter((c) => c.attentionKind === "scheduled").length;

  const contributorMap = new Map<string, number>();
  for (const card of open) {
    const key = card.sourcedBy?.trim() || "Unattributed";
    contributorMap.set(key, (contributorMap.get(key) ?? 0) + 1);
  }
  const contributors = [...contributorMap.entries()]
    .map(([label, opportunityCount]) => ({ label, opportunityCount }))
    .sort((a, b) => b.opportunityCount - a.opportunityCount)
    .slice(0, 6);

  const frictionDefs: Array<{ id: string; label: string; match: (c: SalesOpportunityCard) => boolean }> = [
    { id: "overdue", label: "Overdue follow-ups", match: (c) => c.attentionKind === "overdue" },
    { id: "respond", label: "Respond today", match: (c) => c.nextAction === "respond-today" },
    { id: "proposal-idle", label: "Proposal idle", match: (c) => c.sectionId === "proposal-decision" && c.attentionKind === "stale" },
    { id: "stale", label: "Stale conversations", match: (c) => c.attentionKind === "stale" },
  ];
  const pipelineFriction = frictionDefs
    .map((d) => ({ label: d.label, count: open.filter(d.match).length }))
    .filter((x) => x.count > 0);

  let recentAchievements: EliteAchievementSignal[] = [];
  try {
    const payload = await getPayload({ config });
    const events = await payload.find({
      collection: "sales-achievement-events",
      limit: 12,
      depth: 1,
      sort: "-awardedAt",
      overrideAccess: true,
    });
    recentAchievements = (events.docs as Array<Record<string, unknown>>).map((doc) => ({
      eventKind: String(doc.eventKind ?? "achievement"),
      points: Number(doc.points ?? 0),
      awardedAt: String(doc.awardedAt ?? doc.createdAt ?? ""),
      staffLabel: relStaffLabel(doc.staffUser),
    }));
  } catch {
    recentAchievements = [];
  }

  const greeting =
    user.firstName?.trim() ||
    user.name?.split(/\s+/)[0]?.trim() ||
    null;

  return {
    executiveGreetingName: greeting,
    upcoming: upcomingFromCards(open),
    contributors,
    recentAchievements,
    pipelineFriction,
    scheduledCount,
  };
}