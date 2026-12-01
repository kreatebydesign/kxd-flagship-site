/**
 * Tyler Rethwill — allocation-plan reference only (not a paycheck label).
 * The Nov 27 paycheck is pay period Nov 9–22 ($447.93 earned). Shifts 12–17 plus P1 rounding
 * appear in greedy reconciliation plans; do not surface `tylerNov27PaydayBundleGrossCents` in UI.
 * Gross cents from production punch timestamps + compensable-ms wage math @ $20/hr.
 */
import { TYLER_RETHWILL_STAFF_USER_ID } from "./tyler-october-historical-reference";

/** Documented period-1 clock settlement rounding true-up (founder-approved, not in historical table). */
export const TYLER_PERIOD_1_ROUNDING_TRUE_UP_CENTS = 43;

/**
 * Period 2 (Nov 13 payday): Oct 30 payment allocation lines for shifts 5–11 used
 * minute snapshots; compensable-ms gross on those shifts is 90¢ higher (auditable, no punch edits).
 */
export const TYLER_PERIOD_2_MS_RECONCILIATION_ADJUSTMENT_CENTS = 90;

export const TYLER_HOURLY_RATE_CENTS = 2000;

/** Production `staff_time_shifts.id` gross @ canonical compensable-ms rules (verified 2026-11-30). */
export const TYLER_SHIFT_CANONICAL_GROSS_CENTS: Readonly<Record<number, number>> = {
  12: 7852,
  13: 4075,
  14: 4770,
  15: 16742,
  16: 9757,
  17: 9449,
  18: 4042,
};

export const TYLER_NOV27_PAYDAY_SHIFT_IDS = [12, 13, 14, 15, 16, 17] as const;

/** Pay period Nov 9–22, 2026 (official payday Nov 27). Shift 12 belongs to the prior period. */
export const TYLER_PAY_PERIOD_3_SHIFT_IDS = [13, 14, 15, 16, 17] as const;

/** Verified compensable-ms gross for Nov 9–22 pay period only. */
export const TYLER_PAY_PERIOD_3_EARNED_GROSS_CENTS = 44_793;

export function sumTylerShiftGrossCents(shiftIds: readonly number[]): number {
  return shiftIds.reduce((sum, id) => sum + (TYLER_SHIFT_CANONICAL_GROSS_CENTS[id] ?? 0), 0);
}

export function tylerNov27PaydayBundleGrossCents(): number {
  return (
    sumTylerShiftGrossCents(TYLER_NOV27_PAYDAY_SHIFT_IDS) +
    TYLER_PERIOD_1_ROUNDING_TRUE_UP_CENTS
  );
}

export const TYLER_STAFF_USER_ID = TYLER_RETHWILL_STAFF_USER_ID;