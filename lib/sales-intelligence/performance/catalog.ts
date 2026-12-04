/** Configurable scoreboard points (nonfinancial achievements). */

export const SCOREBOARD_POINT_CATALOG = {
  qualifiedProspect: 5,
  meaningfulConversation: 10,
  qualifiedReferral: 15,
  qualifiedMeetingBooked: 25,
  qualifiedMeetingAttended: 50,
  founderApprovedOpportunity: 75,
  signedClient: 150,
  newRecurringClient: 200,
} as const;

export type ScoreboardEventKind = keyof typeof SCOREBOARD_POINT_CATALOG;