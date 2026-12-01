import "server-only";

import { TYLER_RETHWILL_STAFF_USER_ID } from "./tyler-october-historical-reference";
import { TYLER_PERIOD_1_ROUNDING_TRUE_UP_CENTS } from "./tyler-nov27-payroll-bundle";
import { STAFF_PAYROLL_DEFAULTS } from "./constants";
import type { StaffWagePaymentAllocationView } from "./wage-payments/types";

/**
 * Period 1 clock settlement used per-allocation minute rounding in the first Nov payment.
 * The remaining $0.43 is a documented adjustment — not a shift duration change.
 */
export function tylerPeriod1RoundingTrueUpIfUnsettled(
  staffUserId: number,
  allocations: StaffWagePaymentAllocationView[],
): {
  payPeriodId: number;
  localDateKey: string;
  grossCents: number;
  payableMinutes: number;
} | null {
  if (staffUserId !== TYLER_RETHWILL_STAFF_USER_ID) return null;

  const settledRounding = allocations
    .filter((a) => a.status === "active" && a.sourceKind === "rounding_true_up")
    .reduce((s, a) => s + a.grossCents, 0);

  if (settledRounding >= TYLER_PERIOD_1_ROUNDING_TRUE_UP_CENTS) return null;

  const outstanding = TYLER_PERIOD_1_ROUNDING_TRUE_UP_CENTS - settledRounding;

  return {
    payPeriodId: 1,
    localDateKey: STAFF_PAYROLL_DEFAULTS.firstShortPeriod.end,
    grossCents: outstanding,
    payableMinutes: 1,
  };
}