import type { SalesIncentivePolicyBundle } from "../types";

/**
 * December 2026 promotional direction — DRAFT ONLY.
 * Requires founder approval, signed agreements, and explicit activation before any production accrual.
 */
export const DECEMBER_2026_INCENTIVE_DRAFT: SalesIncentivePolicyBundle = {
  bundleId: "december-2026-sales-promo-draft",
  status: "pending_founder_approval",
  label: "December 2026 sales promotion (draft)",
  commission: {
    id: "dec-2026-commission-draft",
    status: "pending_founder_approval",
    label: "December project commission override",
    standardRateBps: 1000,
    promotionalRateBps: 1800,
    promotionalReplacesStandard: true,
    timezone: "America/Los_Angeles",
    effectiveFrom: "2026-12-01T00:00:00-08:00",
    effectiveUntil: "2026-12-31T23:59:59-08:00",
    eligibleStaffRoleIds: [
      "business_development_specialist",
      "client_development_specialist",
      "business_development_coordinator",
    ],
    notes:
      "Restores standard 10% automatically after window end. Reconcile with executed staff agreements before activation.",
  },
  meetingRewards: [
    {
      id: "cds-first-meeting-dec-2026-draft",
      status: "pending_founder_approval",
      label: "Cathy — qualified attended first meeting",
      amountCents: 2500,
      per: "qualified_attended_first_meeting",
      eligibleIndividualUserIds: undefined,
      eligibleStaffRoleIds: ["client_development_specialist"],
      timezone: "America/Los_Angeles",
      effectiveFrom: "2026-12-01T00:00:00-08:00",
    },
    {
      id: "bdc-first-meeting-dec-2026-draft",
      status: "pending_founder_approval",
      label: "Teresa — qualified attended first meeting",
      amountCents: 1000,
      per: "qualified_attended_first_meeting",
      eligibleStaffRoleIds: ["business_development_coordinator"],
      timezone: "America/Los_Angeles",
      effectiveFrom: "2026-12-01T00:00:00-08:00",
    },
  ],
  monthlyExcellenceAwardCents: 15000,
  collectionMilestones: [
    { eligibleCollectionsCents: 1_500_000, bonusCents: 25_000, nonCumulative: true },
    { eligibleCollectionsCents: 2_500_000, bonusCents: 50_000, nonCumulative: true },
    { eligibleCollectionsCents: 5_000_000, bonusCents: 100_000, nonCumulative: true },
  ],
};