/**
 * Versioned Sales Club scoring (nonfinancial). Points awarded at event time using active policy.
 * Founder may publish new versions; historical events retain stored points.
 */

export type SalesClubScoringPolicy = {
  version: string;
  effectiveFrom: string;
  effectiveUntil?: string;
  label: string;
  points: {
    qualifiedProspect: number;
    meaningfulConversation: number;
    qualifiedReferral: number;
    qualifiedMeetingBooked: number;
    qualifiedMeetingAttended: number;
    founderApprovedOpportunity: number;
    signedClient: number;
    newRecurringClient: number;
  };
};

/** Approved Dec 2026 club weights (executive directive). Not compensation. */
export const SALES_CLUB_SCORING_POLICY_V1: SalesClubScoringPolicy = {
  version: "sales-club-scoring-v1-2026-12",
  effectiveFrom: "2026-12-01T00:00:00.000-08:00",
  label: "Sales Club — standard scoring",
  points: {
    qualifiedProspect: 5,
    meaningfulConversation: 10,
    qualifiedReferral: 15,
    qualifiedMeetingBooked: 15,
    qualifiedMeetingAttended: 25,
    founderApprovedOpportunity: 40,
    signedClient: 100,
    newRecurringClient: 125,
  },
};

export function getActiveSalesClubScoringPolicy(
  at: Date = new Date(),
): SalesClubScoringPolicy {
  const policies = [SALES_CLUB_SCORING_POLICY_V1];
  const iso = at.toISOString();
  const active = policies.filter((p) => {
    if (iso < new Date(p.effectiveFrom).toISOString()) return false;
    if (p.effectiveUntil && iso > new Date(p.effectiveUntil).toISOString()) return false;
    return true;
  });
  return active[active.length - 1] ?? SALES_CLUB_SCORING_POLICY_V1;
}