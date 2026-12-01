/**
 * Single source of truth for completed-shift wage math in Edition 1 payroll.
 *
 * Rules (do not duplicate elsewhere):
 * - Compensable gross: Math.round((elapsedMs × hourlyRateCents) / 3_600_000).
 *   Uses full punch duration in milliseconds — no per-shift floor that drops worked seconds.
 * - Payable minutes (display / allocation hints): Math.round(elapsedMs / 60_000).
 * - Historical entries: stored payable minutes + preliminaryGrossCentsForMinutes.
 * - Shift must be completed with a non-null ended_at to be payable.
 * - Oregon net pay and withholding stay outside this ledger.
 */
import { preliminaryGrossCentsForMinutes } from "./money";

export type CanonicalShiftWageInput = {
  startedAt: string | Date;
  endedAt: string | Date;
  hourlyRateCents: number;
};

export function compensableElapsedMs(startedAt: string | Date, endedAt: string | Date): number {
  return Math.max(0, new Date(endedAt).getTime() - new Date(startedAt).getTime());
}

export function computeCanonicalShiftPayableMinutes(
  startedAt: string | Date,
  endedAt: string | Date,
): number {
  return Math.round(compensableElapsedMs(startedAt, endedAt) / 60_000);
}

export function computeCanonicalShiftGrossCents(input: CanonicalShiftWageInput): number {
  const ms = compensableElapsedMs(input.startedAt, input.endedAt);
  if (ms <= 0 || input.hourlyRateCents <= 0) return 0;
  return Math.round((ms * input.hourlyRateCents) / 3_600_000);
}

export function computeCanonicalShiftWage(input: CanonicalShiftWageInput): {
  payableMinutes: number;
  preliminaryGrossCents: number;
} {
  const payableMinutes = computeCanonicalShiftPayableMinutes(input.startedAt, input.endedAt);
  return {
    payableMinutes,
    preliminaryGrossCents: computeCanonicalShiftGrossCents(input),
  };
}

/** Historical / staging durations use stored minutes — same gross helper. */
export function computeCanonicalHistoricalGrossCents(
  payableMinutes: number,
  hourlyRateCents: number,
): number {
  return preliminaryGrossCentsForMinutes(payableMinutes, hourlyRateCents);
}