import { STAFF_PAYROLL_DEFAULTS } from "./constants";
import { addDateKeysInTimezone } from "./workweek";

export const STAFF_BIWEEKLY_PERIOD_DAYS = 14;
/** Payday is five civil days after period end (Pacific payroll cadence). */
export const STAFF_PAYDAY_OFFSET_DAYS_AFTER_PERIOD_END = 5;

export type StaffPayPeriodSeed = {
  periodStart: string;
  periodEnd: string;
  payday: string;
  periodKind: "initial_short" | "regular";
  label: string;
};

function formatPeriodLabel(start: string, end: string): string {
  const startDate = new Date(`${start}T12:00:00`);
  const endDate = new Date(`${end}T12:00:00`);
  const startLabel = startDate.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
  const endLabel = endDate.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
  return `${startLabel} – ${endLabel}`;
}

export function paydayAfterPeriodEnd(periodEnd: string, timeZone: string): string {
  return addDateKeysInTimezone(
    periodEnd,
    STAFF_PAYDAY_OFFSET_DAYS_AFTER_PERIOD_END,
    timeZone,
  );
}

export function nextRegularPeriodBounds(
  previousPeriodEnd: string,
  timeZone: string,
): { periodStart: string; periodEnd: string } {
  const periodStart = addDateKeysInTimezone(previousPeriodEnd, 1, timeZone);
  const periodEnd = addDateKeysInTimezone(periodStart, STAFF_BIWEEKLY_PERIOD_DAYS - 1, timeZone);
  return { periodStart, periodEnd };
}

/** Foundation periods — must match production migration seeds. */
export function staffPayrollFoundationPeriods(): StaffPayPeriodSeed[] {
  return [
    {
      periodStart: STAFF_PAYROLL_DEFAULTS.firstShortPeriod.start,
      periodEnd: STAFF_PAYROLL_DEFAULTS.firstShortPeriod.end,
      payday: STAFF_PAYROLL_DEFAULTS.firstShortPeriod.payday,
      periodKind: "initial_short",
      label: "Oct 15–25, 2026 (initial shortened period)",
    },
    {
      periodStart: STAFF_PAYROLL_DEFAULTS.firstRegularPeriod.start,
      periodEnd: STAFF_PAYROLL_DEFAULTS.firstRegularPeriod.end,
      payday: STAFF_PAYROLL_DEFAULTS.firstRegularPeriod.payday,
      periodKind: "regular",
      label: "Oct 26 – Nov 8, 2026",
    },
    {
      periodStart: "2026-11-09",
      periodEnd: "2026-11-22",
      payday: "2026-11-27",
      periodKind: "regular",
      label: "Nov 9 – Nov 22, 2026",
    },
  ];
}

export function verifiedNextRegularPeriodAfterNov2026(timeZone: string): StaffPayPeriodSeed {
  const { periodStart, periodEnd } = nextRegularPeriodBounds("2026-11-22", timeZone);
  const payday = paydayAfterPeriodEnd(periodEnd, timeZone);
  return {
    periodStart,
    periodEnd,
    payday,
    periodKind: "regular",
    label: formatPeriodLabel(periodStart, periodEnd),
  };
}