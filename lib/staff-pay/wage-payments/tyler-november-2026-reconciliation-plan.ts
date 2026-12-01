/**
 * Founder approval packet for Tyler off-ledger November 2026 wage settlements.
 * Read-only plan — not executed against production without explicit operator action.
 */

import type { RecordStaffWagePaymentInput, StaffWagePayableSourceRef } from "./types";
import { TYLER_RETHWILL_STAFF_USER_ID } from "../tyler-october-historical-reference";
import { TYLER_PERIOD_1_ROUNDING_TRUE_UP_CENTS } from "../tyler-nov27-payroll-bundle";
import { buildTylerNovember2026GreedyPlans } from "./greedy-wage-allocation-plan";

export { TYLER_PERIOD_1_ROUNDING_TRUE_UP_CENTS };

export type TylerReconciliationPaymentPlan = {
  label: string;
  /** Requires founder-supplied bank reference before API record. */
  externalReferencePlaceholder: string;
  declaredTotalCents: number;
  settledAt: string;
  officialPayrollDate: string;
  paymentMethod: "zelle" | "other";
  allocations: StaffWagePayableSourceRef[];
  allocatedCents: number;
  unresolvedExcessCents: number;
  requiresFounderExcessConfirmation: boolean;
  founderNote: string;
};

function buildPaymentPlans(): TylerReconciliationPaymentPlan[] {
  const { nov21, nov30 } = buildTylerNovember2026GreedyPlans();

  const paymentNov21: TylerReconciliationPaymentPlan = {
    label: "Reported Nov 21, 2026 cash",
    externalReferencePlaceholder: "FOUNDER_CONFIRM_ZELLE_OR_BANK_REF_NOV21",
    declaredTotalCents: nov21.declaredTotalCents,
    settledAt: "2026-11-21T17:00:00.000Z",
    officialPayrollDate: "2026-11-21",
    paymentMethod: "zelle",
    allocations: nov21.allocations,
    allocatedCents: nov21.allocatedCents,
    unresolvedExcessCents: nov21.unresolvedExcessCents,
    requiresFounderExcessConfirmation: nov21.unresolvedExcessCents > 0,
    founderNote:
      "Allocates oldest outstanding wages first: period 1 rounding, shift 12 (Nov 5), then period 3 shifts 13–15 and partial shift 16.",
  };

  const paymentNov30: TylerReconciliationPaymentPlan = {
    label: "Reported Nov 30, 2026 cash",
    externalReferencePlaceholder: "FOUNDER_CONFIRM_ZELLE_OR_BANK_REF_NOV30",
    declaredTotalCents: nov30.declaredTotalCents,
    settledAt: "2026-11-30T17:00:00.000Z",
    officialPayrollDate: "2026-11-30",
    paymentMethod: "zelle",
    allocations: nov30.allocations,
    allocatedCents: nov30.allocatedCents,
    unresolvedExcessCents: nov30.unresolvedExcessCents,
    requiresFounderExcessConfirmation: nov30.unresolvedExcessCents > 0,
    founderNote:
      "Completes shift 16 and shift 17, plus a $0.90 auditable period-2 ms reconciliation adjustment (shifts 5–11 ledger residue). $29.22 unresolved cash is stored unclassified—not commission, bonus, advance, or future wage credit.",
  };

  return [paymentNov21, paymentNov30];
}

export const TYLER_NOVEMBER_2026_RECONCILIATION_PLANS = buildPaymentPlans();

export function tylerReconciliationRecordInputs(
  externalReferences: { nov21: string; nov30: string },
  founderConfirmedExcessOnNov30: boolean,
): RecordStaffWagePaymentInput[] {
  const [nov21, nov30] = TYLER_NOVEMBER_2026_RECONCILIATION_PLANS;
  return [
    {
      staffUserId: TYLER_RETHWILL_STAFF_USER_ID,
      paymentMethod: nov21.paymentMethod,
      officialPayrollDate: nov21.officialPayrollDate,
      settledAt: nov21.settledAt,
      externalReference: externalReferences.nov21,
      ownerNote: nov21.founderNote,
      declaredTotalCents: nov21.declaredTotalCents,
      allocations: nov21.allocations,
    },
    {
      staffUserId: TYLER_RETHWILL_STAFF_USER_ID,
      paymentMethod: nov30.paymentMethod,
      officialPayrollDate: nov30.officialPayrollDate,
      settledAt: nov30.settledAt,
      externalReference: externalReferences.nov30,
      ownerNote: nov30.founderNote,
      declaredTotalCents: nov30.declaredTotalCents,
      acknowledgeUnresolvedCash:
        nov30.unresolvedExcessCents > 0 ? true : founderConfirmedExcessOnNov30,
      allocations: nov30.allocations,
    },
  ];
}

export const TYLER_NOVEMBER_RECONCILIATION_DISCLAIMER =
  "Gross wages are preliminary straight-time amounts from Time Clock and owner-approved historical durations. Commissions and net pay are not tracked in the wage ledger.";