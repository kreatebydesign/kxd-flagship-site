/**
 * Tyler Rethwill — Nov 27, 2026 payday wage bundle (read-only reference).
 * Gross cents from production punch timestamps + compensable-ms wage math @ $20/hr.
 */
import { TYLER_RETHWILL_STAFF_USER_ID } from "./tyler-october-historical-reference";

/** Documented period-1 clock settlement rounding true-up (founder-approved, not in historical table). */
export const TYLER_PERIOD_1_ROUNDING_TRUE_UP_CENTS = 43;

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