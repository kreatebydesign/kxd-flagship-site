import type { StaffEmployeeAdvanceSummary } from "./advances/types";
import type { StaffCashDisbursementView } from "./cash-disbursements/types";

export type StaffPayrollSettlementView = {
  staffUserId: number;
  allClosedPayPeriodsWagesSettled: boolean;
  wageOutstandingCents: number;
  unresolvedWageLedgerExcessCents: number;
  /** Wage payment excess is tracked separately; not treated as employee repayment debt. */
  wageLedgerExcessIsNotEmployeeDebt: boolean;
  employeeRepaymentObligationCents: number;
  /** When true, closed wage periods are satisfied and only advance balance remains as repayment. */
  onlyRepaymentObligationIsAdvance: boolean;
  highlightedPayPeriod: {
    payPeriodId: number;
    label: string;
    officialPayday: string;
    earnedGrossCents: number;
    settledGrossCents: number;
    outstandingGrossCents: number;
  } | null;
  cashDisbursements: StaffCashDisbursementView[];
  advanceSummary: StaffEmployeeAdvanceSummary;
};

/** @deprecated Use StaffPayrollSettlementView */
export type FounderPayrollSettlementConfirmation = StaffPayrollSettlementView;