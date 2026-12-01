import "server-only";

import { loadStaffPayPeriodPayrollPresentation } from "./pay-period-payroll-presentation";
import { loadStaffWageSettlementSummary } from "./wage-payments/load-settlement";
import { loadStaffEmployeeAdvanceSummary } from "./advances/load";
import { listStaffCashDisbursements } from "./cash-disbursements/load";
import type { StaffPayrollSettlementView } from "./staff-payroll-settlement-types";

export type { StaffPayrollSettlementView } from "./staff-payroll-settlement-types";

export async function loadStaffPayrollSettlementView(
  staffUserId: number,
): Promise<StaffPayrollSettlementView> {
  const [settlement, periodPayroll, advanceSummary, cashDisbursements] = await Promise.all([
    loadStaffWageSettlementSummary(staffUserId),
    loadStaffPayPeriodPayrollPresentation(staffUserId),
    loadStaffEmployeeAdvanceSummary(staffUserId),
    listStaffCashDisbursements(staffUserId),
  ]);

  const unresolvedWageLedgerExcessCents = settlement.wagePayments
    .filter((p) => p.status === "recorded")
    .reduce((s, p) => s + (p.unresolvedExcessCents ?? 0), 0);

  const closedPeriods = periodPayroll.periods.filter((p) => !p.periodOpen);
  const allClosedPayPeriodsWagesSettled =
    settlement.ledgerReady &&
    closedPeriods.length > 0 &&
    closedPeriods.every((p) => p.outstandingGrossCents === 0);

  const closedOutstandingSum = closedPeriods.reduce(
    (s, p) => s + p.outstandingGrossCents,
    0,
  );

  const employeeRepaymentObligationCents = advanceSummary.totalOutstandingCents;
  const onlyRepaymentObligationIsAdvance =
    allClosedPayPeriodsWagesSettled &&
    closedOutstandingSum === 0 &&
    employeeRepaymentObligationCents > 0;

  const defaultPeriod =
    periodPayroll.periods.find((p) => p.payPeriodId === periodPayroll.defaultPayPeriodId) ??
    periodPayroll.periods[periodPayroll.periods.length - 1];

  const highlightedPayPeriod = defaultPeriod
    ? {
        payPeriodId: defaultPeriod.payPeriodId,
        label: defaultPeriod.label,
        officialPayday: defaultPeriod.officialScheduledPayday,
        earnedGrossCents: defaultPeriod.earnedGrossCents,
        settledGrossCents: defaultPeriod.settledGrossCents,
        outstandingGrossCents: defaultPeriod.outstandingGrossCents,
      }
    : null;

  return {
    staffUserId,
    allClosedPayPeriodsWagesSettled,
    wageOutstandingCents: settlement.outstandingGrossCents,
    unresolvedWageLedgerExcessCents,
    wageLedgerExcessIsNotEmployeeDebt: unresolvedWageLedgerExcessCents > 0,
    employeeRepaymentObligationCents,
    onlyRepaymentObligationIsAdvance,
    highlightedPayPeriod,
    cashDisbursements,
    advanceSummary: {
      ...advanceSummary,
      onlyRepaymentIsAdvance: onlyRepaymentObligationIsAdvance,
    },
  };
}

/** @deprecated Use loadStaffPayrollSettlementView */
export const loadFounderPayrollSettlementConfirmation = loadStaffPayrollSettlementView;