/**
 * Tyler Dec 2026 founder settlement — apply scripts and verifiers only.
 * Not imported by runtime payroll dashboards.
 */
import { TYLER_PAY_PERIOD_3_EARNED_GROSS_CENTS } from "../tyler-nov27-payroll-bundle";

export const TYLER_RENT_ADVANCE_2026_11_30 = {
  originalCents: 30_000,
  issuedOn: "2026-11-30",
  purpose: "Employee advance for rent, repayable to KXD",
  externalReference: "KXD-FOUNDER-TYLER-RENT-ADVANCE-2026-11-30",
} as const;

export const TYLER_NOVEMBER_30_PAYROLL_CASH_DISBURSEMENT = {
  amountCents: TYLER_PAY_PERIOD_3_EARNED_GROSS_CENTS,
  cashSentOn: "2026-11-30",
  officialPayrollDate: "2026-11-27",
  label: "November 27 payroll payment",
  externalReference: "KXD-FOUNDER-TYLER-PAYROLL-CASH-2026-11-27-VIA-NOV30",
  purposeNote:
    "Founder confirms $447.93 cash toward Nov 9–22 pay period (payday Nov 27). Wage earned amounts remain in wage payment allocations only. This row records the separate transfer without double-counting wages.",
} as const;

export const TYLER_LEDGER_EXCESS_NOT_EMPLOYEE_DEBT_CENTS = 2_922;