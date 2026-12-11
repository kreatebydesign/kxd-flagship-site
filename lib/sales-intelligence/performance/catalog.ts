/** Configurable scoreboard points (nonfinancial achievements). */
import {
  getActiveSalesClubScoringPolicy,
  type SalesClubScoringPolicy,
} from "@/lib/sales-club/scoring-policy";

export const SCOREBOARD_POINT_CATALOG = getActiveSalesClubScoringPolicy().points;

export type ScoreboardEventKind = keyof SalesClubScoringPolicy["points"];