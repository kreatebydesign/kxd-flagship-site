import "server-only";

import { getPayload } from "payload";
import config from "@payload-config";
import { getActiveSalesClubScoringPolicy } from "@/lib/sales-club/scoring-policy";
import {
  SCOREBOARD_POINT_CATALOG,
  type ScoreboardEventKind,
} from "./catalog";
import type { SalesBookingProviderMode } from "../scheduling/booking-states";

function weekKey(iso: string): string {
  const d = new Date(iso);
  const year = d.getUTCFullYear();
  const start = new Date(Date.UTC(year, 0, 1));
  const week = Math.ceil(((d.getTime() - start.getTime()) / 86400000 + start.getUTCDay() + 1) / 7);
  return `${year}-W${String(week).padStart(2, "0")}`;
}

function monthKey(iso: string): string {
  const d = new Date(iso);
  return `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, "0")}`;
}

export async function awardAchievementEvent(input: {
  eventKind: ScoreboardEventKind;
  staffUserId: number;
  sourceEventKey: string;
  sourceType: "booking" | "activity" | "lead" | "manual" | "reversal";
  sourceBookingId?: number;
  sourceLeadId?: number;
  auditNote?: string;
}): Promise<{ awarded: boolean; points: number }> {
  const payload = await getPayload({ config });
  const existing = await payload.find({
    collection: "sales-achievement-events",
    where: { sourceEventKey: { equals: input.sourceEventKey } },
    limit: 1,
    depth: 0,
    overrideAccess: true,
  });
  if (existing.docs[0]) {
    return { awarded: false, points: Number(existing.docs[0].points) };
  }

  const now = new Date().toISOString();
  const policy = getActiveSalesClubScoringPolicy();
  const points = SCOREBOARD_POINT_CATALOG[input.eventKind];
  const auditNote = [input.auditNote, `scoringPolicy:${policy.version}`]
    .filter(Boolean)
    .join(" | ");
  await payload.create({
    collection: "sales-achievement-events",
    data: {
      eventKind: input.eventKind,
      points,
      staffUser: input.staffUserId,
      sourceEventKey: input.sourceEventKey,
      sourceType: input.sourceType,
      sourceBooking: input.sourceBookingId,
      sourceLead: input.sourceLeadId,
      status: "active",
      awardedAt: now,
      weekKey: weekKey(now),
      monthKey: monthKey(now),
      auditNote,
    } as never,
    overrideAccess: true,
  });
  return { awarded: true, points };
}

export async function tryAwardAchievementForBooking(input: {
  bookingId: number;
  staffUserId: number;
  leadId: number;
  providerMode: SalesBookingProviderMode;
  attended?: boolean;
}): Promise<void> {
  if (input.providerMode === "simulated") return;

  const kind: ScoreboardEventKind = input.attended
    ? "qualifiedMeetingAttended"
    : "qualifiedMeetingBooked";

  await awardAchievementEvent({
    eventKind: kind,
    staffUserId: input.staffUserId,
    sourceEventKey: `booking:${input.bookingId}:${kind}`,
    sourceType: "booking",
    sourceBookingId: input.bookingId,
    sourceLeadId: input.leadId,
    auditNote: input.attended ? "Verified attended meeting." : "Verified provider-confirmed booking.",
  });
}

export type PerformanceRollup = {
  totalPoints: number;
  weekPoints: number;
  monthPoints: number;
  recent: Array<{ eventKind: string; points: number; awardedAt: string }>;
};

export async function loadStaffPerformanceRollup(staffUserId: number): Promise<PerformanceRollup> {
  const payload = await getPayload({ config });
  const now = new Date().toISOString();
  const wk = weekKey(now);
  const mo = monthKey(now);
  const found = await payload.find({
    collection: "sales-achievement-events",
    where: {
      and: [
        { staffUser: { equals: staffUserId } },
        { status: { equals: "active" } },
      ],
    },
    sort: "-awardedAt",
    limit: 100,
    depth: 0,
    overrideAccess: true,
  });

  let totalPoints = 0;
  let weekPoints = 0;
  let monthPoints = 0;
  const recent: PerformanceRollup["recent"] = [];

  for (const doc of found.docs) {
    const pts = Number(doc.points);
    totalPoints += pts;
    if (doc.weekKey === wk) weekPoints += pts;
    if (doc.monthKey === mo) monthPoints += pts;
    if (recent.length < 8) {
      recent.push({
        eventKind: String(doc.eventKind),
        points: pts,
        awardedAt: String(doc.awardedAt),
      });
    }
  }

  return { totalPoints, weekPoints, monthPoints, recent };
}

export type TeamSalesScoreboardRow = {
  staffUserId: number;
  displayName: string;
  meetingsBooked: number;
  meetingsAttended: number;
  closedWon: number;
  totalPoints: number;
};

function bumpScoreboardRow(
  map: Map<number, TeamSalesScoreboardRow>,
  staffUserId: number,
  displayName: string,
  eventKind: string,
  points: number,
): void {
  const row = map.get(staffUserId) ?? {
    staffUserId,
    displayName,
    meetingsBooked: 0,
    meetingsAttended: 0,
    closedWon: 0,
    totalPoints: 0,
  };
  row.totalPoints += points;
  if (eventKind === "qualifiedMeetingBooked") row.meetingsBooked += 1;
  if (eventKind === "qualifiedMeetingAttended") row.meetingsAttended += 1;
  if (eventKind === "signedClient") row.closedWon += 1;
  map.set(staffUserId, row);
}

/** Shared team scoreboard: nonfinancial counts only; no compensation or deal values. */
export async function loadTeamSalesScoreboard(
  eligibleStaffUserIds: ReadonlySet<number>,
  limit = 12,
  monthKeyFilter?: string,
): Promise<TeamSalesScoreboardRow[]> {
  if (eligibleStaffUserIds.size === 0) return [];

  const payload = await getPayload({ config });
  const where: Record<string, unknown> = {
    and: [
      { status: { equals: "active" } },
      { staffUser: { in: [...eligibleStaffUserIds] } },
    ],
  };
  if (monthKeyFilter) {
    (where.and as unknown[]).push({ monthKey: { equals: monthKeyFilter } });
  }

  const found = await payload.find({
    collection: "sales-achievement-events",
    where: where as never,
    limit: 1000,
    depth: 1,
    overrideAccess: true,
  });

  const totals = new Map<number, TeamSalesScoreboardRow>();
  for (const doc of found.docs) {
    const user = doc.staffUser;
    const staffUserId =
      typeof user === "object" && user
        ? Number((user as { id: number }).id)
        : Number(user);
    if (!staffUserId || !eligibleStaffUserIds.has(staffUserId)) continue;
    const name =
      typeof user === "object" && user && "displayName" in user
        ? String((user as { displayName?: string }).displayName ?? "Team member")
        : "Team member";
    bumpScoreboardRow(
      totals,
      staffUserId,
      name,
      String(doc.eventKind),
      Number(doc.points),
    );
  }

  return [...totals.values()]
    .sort((a, b) => b.totalPoints - a.totalPoints || a.displayName.localeCompare(b.displayName))
    .slice(0, limit);
}

export async function loadTeamLeaderboard(limit = 10): Promise<
  Array<{ staffUserId: number; displayName: string; totalPoints: number }>
> {
  const payload = await getPayload({ config });
  const found = await payload.find({
    collection: "sales-achievement-events",
    where: { status: { equals: "active" } },
    limit: 500,
    depth: 1,
    overrideAccess: true,
  });

  const totals = new Map<number, { points: number; displayName: string }>();
  for (const doc of found.docs) {
    const user = doc.staffUser;
    const staffUserId =
      typeof user === "object" && user
        ? Number((user as { id: number }).id)
        : Number(user);
    if (!staffUserId) continue;
    const name =
      typeof user === "object" && user && "displayName" in user
        ? String((user as { displayName?: string }).displayName ?? "Team member")
        : "Team member";
    const prev = totals.get(staffUserId) ?? { points: 0, displayName: name };
    prev.points += Number(doc.points);
    totals.set(staffUserId, prev);
  }

  return [...totals.entries()]
    .map(([staffUserId, v]) => ({
      staffUserId,
      displayName: v.displayName,
      totalPoints: v.points,
    }))
    .sort((a, b) => b.totalPoints - a.totalPoints)
    .slice(0, limit);
}

export async function loadActiveTeamSalesScoreboard(
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  payload?: any,
  limit = 12,
): Promise<TeamSalesScoreboardRow[]> {
  const { listEligibleInboundSalesAssignees } = await import(
    "@/lib/sales/inbound-staff-assignment"
  );
  const eligible = await listEligibleInboundSalesAssignees(payload);
  const ids = new Set(eligible.map((row) => row.userId));
  return loadTeamSalesScoreboard(ids, limit);
}

export async function loadActiveTeamSalesScoreboardForMonth(
  monthKey: string,
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  payload?: any,
  limit = 12,
): Promise<TeamSalesScoreboardRow[]> {
  const { listEligibleInboundSalesAssignees } = await import(
    "@/lib/sales/inbound-staff-assignment"
  );
  const eligible = await listEligibleInboundSalesAssignees(payload);
  const ids = new Set(eligible.map((row) => row.userId));
  return loadTeamSalesScoreboard(ids, limit, monthKey);
}

const CLUB_MILESTONES = [25, 50, 100, 250, 500] as const;

export type StaffSalesClubPersonalInsights = {
  bestMonthPoints: number;
  bestMonthKey: string | null;
  nextMilestonePoints: number | null;
  monthRank: number | null;
  monthPoints: number;
};

export async function loadStaffSalesClubPersonalInsights(
  staffUserId: number,
  monthKey: string,
  monthlyStandings: TeamSalesScoreboardRow[],
): Promise<StaffSalesClubPersonalInsights> {
  const payload = await getPayload({ config });
  const found = await payload.find({
    collection: "sales-achievement-events",
    where: {
      and: [
        { staffUser: { equals: staffUserId } },
        { status: { equals: "active" } },
      ],
    },
    limit: 2000,
    depth: 0,
    overrideAccess: true,
  });

  const byMonth = new Map<string, number>();
  let monthPoints = 0;
  for (const doc of found.docs) {
    const pts = Number(doc.points);
    const key = String(doc.monthKey ?? "");
    if (key) byMonth.set(key, (byMonth.get(key) ?? 0) + pts);
    if (key === monthKey) monthPoints += pts;
  }

  let bestMonthPoints = 0;
  let bestMonthKey: string | null = null;
  for (const [key, pts] of byMonth) {
    if (pts > bestMonthPoints) {
      bestMonthPoints = pts;
      bestMonthKey = key;
    }
  }

  const totalPoints = [...byMonth.values()].reduce((a, b) => a + b, 0);
  let nextMilestonePoints: number | null = null;
  for (const threshold of CLUB_MILESTONES) {
    if (totalPoints < threshold) {
      nextMilestonePoints = threshold;
      break;
    }
  }

  const rankIndex = monthlyStandings.findIndex((row) => row.staffUserId === staffUserId);
  const monthRank = rankIndex >= 0 ? rankIndex + 1 : null;

  return {
    bestMonthPoints,
    bestMonthKey,
    nextMilestonePoints,
    monthRank,
    monthPoints,
  };
}