/** Client-safe pay period payroll presentation (no server-only imports). */

export type PayPeriodPaymentLedgerSlice = {
  paymentId: number;
  officialScheduledPayday: string;
  cashSentDate: string;
  /** Gross wage allocations applied to this pay period only. */
  allocatedToPeriodCents: number;
  /** Full declared payment total (may span multiple periods). */
  paymentTotalCents: number;
  /** Ledger excess on payment; not wages and not applied to this period's earned balance. */
  unresolvedExcessCents: number;
};

export type PayPeriodPayrollCard = {
  payPeriodId: number;
  label: string;
  periodStart: string;
  periodEnd: string;
  officialScheduledPayday: string;
  periodOpen: boolean;
  earnedMinutes: number;
  earnedGrossCents: number;
  settledGrossCents: number;
  outstandingGrossCents: number;
  /** Sum of remaining gross in all prior pay periods (reconciled state). */
  carriedForwardGrossCents: number;
  payments: PayPeriodPaymentLedgerSlice[];
};

export type StaffPayPeriodPayrollPresentation = {
  staffUserId: number;
  ledgerReady: boolean;
  defaultPayPeriodId: number;
  unresolvedLedgerExcessCents: number;
  periods: PayPeriodPayrollCard[];
};