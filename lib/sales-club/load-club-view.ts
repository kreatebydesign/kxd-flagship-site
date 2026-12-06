import "server-only";

import { getActiveSalesClubScoringPolicy } from "./scoring-policy";
import { DECEMBER_2026_INCENTIVE_DRAFT } from "@/lib/sales-incentives/drafts/december-2026-promo";
import {
  loadActiveTeamSalesScoreboardForMonth,
  loadStaffPerformanceRollup,
  type TeamSalesScoreboardRow,
} from "@/lib/sales-intelligence/performance/ledger";

function currentMonthKey(): string {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, "0")}`;
}

export type StaffSalesClubView = {
  scoringPolicyLabel: string;
  scoringPolicyVersion: string;
  personalAllTime: Awaited<ReturnType<typeof loadStaffPerformanceRollup>>;
  monthlyStandings: TeamSalesScoreboardRow[];
  campaignDraftLabel: string;
  campaignDraftStatus: string;
};

export async function loadStaffSalesClubView(staffUserId: number): Promise<StaffSalesClubView> {
  const policy = getActiveSalesClubScoringPolicy();
  const monthKey = currentMonthKey();
  const [personalAllTime, monthlyStandings] = await Promise.all([
    loadStaffPerformanceRollup(staffUserId),
    loadActiveTeamSalesScoreboardForMonth(monthKey),
  ]);

  return {
    scoringPolicyLabel: policy.label,
    scoringPolicyVersion: policy.version,
    personalAllTime,
    monthlyStandings,
    campaignDraftLabel: DECEMBER_2026_INCENTIVE_DRAFT.label,
    campaignDraftStatus: DECEMBER_2026_INCENTIVE_DRAFT.status,
  };
}