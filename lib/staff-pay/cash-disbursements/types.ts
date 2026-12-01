export type StaffCashDisbursementKind =
  | "payroll_settlement_cash"
  | "employee_advance"
  | "commission"
  | "other"
  | "unclassified";

export type StaffCashDisbursementView = {
  id: number;
  staffUserId: number;
  amountCents: number;
  disbursementKind: StaffCashDisbursementKind;
  label: string;
  cashSentOn: string;
  officialPayrollDate: string | null;
  payPeriodId: number | null;
  externalReference: string;
  purposeNote: string;
};

export const CASH_DISBURSEMENT_KIND_LABELS: Record<StaffCashDisbursementKind, string> = {
  payroll_settlement_cash:
    "Payroll settlement cash (wage accounting stays in wage payment allocations)",
  employee_advance: "Employee advance (also tracked in advance ledger when issued through advances)",
  commission: "Commission (not in wage ledger)",
  other: "Other disbursement",
  unclassified: "Unclassified cash",
};

export const PAYROLL_SETTLEMENT_CASH_DISCLAIMER =
  "This records cash sent off-platform. Wage earned amounts are settled only through wage payment allocations. This row does not add to earned wages.";