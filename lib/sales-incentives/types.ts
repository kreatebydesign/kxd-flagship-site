/**
 * Founder-configurable compensation and incentive policies (draft until explicitly activated).
 * Does not execute payroll or automatic payments.
 */

export type IncentivePolicyStatus =
  | "draft"
  | "pending_founder_approval"
  | "approved"
  | "active"
  | "expired"
  | "superseded";

export type CommissionRatePolicy = {
  id: string;
  status: IncentivePolicyStatus;
  label: string;
  standardRateBps: number;
  promotionalRateBps?: number;
  promotionalReplacesStandard: boolean;
  timezone: string;
  effectiveFrom: string;
  effectiveUntil?: string;
  eligibleStaffRoleIds: string[];
  eligibleIndividualUserIds?: number[];
  notes?: string;
};

export type MeetingRewardPolicy = {
  id: string;
  status: IncentivePolicyStatus;
  label: string;
  amountCents: number;
  per: "qualified_attended_first_meeting";
  eligibleStaffRoleIds?: string[];
  eligibleIndividualUserIds?: number[];
  timezone: string;
  effectiveFrom: string;
  effectiveUntil?: string;
};

export type SalesIncentivePolicyBundle = {
  bundleId: string;
  status: IncentivePolicyStatus;
  label: string;
  commission?: CommissionRatePolicy;
  meetingRewards?: MeetingRewardPolicy[];
  monthlyExcellenceAwardCents?: number;
  collectionMilestones?: Array<{
    eligibleCollectionsCents: number;
    bonusCents: number;
    nonCumulative: boolean;
  }>;
};