/**
 * Configurable compensation agreement templates — not activated without founder approval.
 */

export type CompensationAgreementTemplate = {
  id: string;
  label: string;
  status: "draft" | "approved" | "inactive";
  hourlyRateCents: number;
  plannedMonthlyHours: number;
  payrollCadence: "biweekly";
  commissionPercentEligibleCollected: number;
  qualifiedMeetingBonusCents: number;
  performanceBonusTiers: Array<{
    eligibleCollectedSalesCents: number;
    bonusCents: number;
    nonCumulative: true;
  }>;
  initialReviewDays: number;
};

/** Proposed Cathy Lunger terms — draft only, not active. */
export const COMPENSATION_TEMPLATE_CATHY_LUNGER_DRAFT: CompensationAgreementTemplate = {
  id: "cathy-lunger-client-development-draft",
  label: "Client Development Specialist (draft)",
  status: "draft",
  hourlyRateCents: 2000,
  plannedMonthlyHours: 50,
  payrollCadence: "biweekly",
  commissionPercentEligibleCollected: 5,
  qualifiedMeetingBonusCents: 2500,
  performanceBonusTiers: [
    { eligibleCollectedSalesCents: 1_500_000, bonusCents: 25_000, nonCumulative: true },
    { eligibleCollectedSalesCents: 2_500_000, bonusCents: 50_000, nonCumulative: true },
    { eligibleCollectedSalesCents: 5_000_000, bonusCents: 100_000, nonCumulative: true },
  ],
  initialReviewDays: 90,
};