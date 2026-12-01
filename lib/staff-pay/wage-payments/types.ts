export type StaffWagePaymentStatus = "recorded" | "voided";

export type StaffWagePaymentMethod =
  | "zelle"
  | "ach"
  | "check"
  | "cash"
  | "wire"
  | "cash-app"
  | "other";

export type StaffWageAllocationSourceKind =
  | "time_shift"
  | "historical_entry"
  | "rounding_true_up";

export type StaffWageAllocationStatus = "active" | "voided";

export type StaffWagePaymentAuditEvent = {
  id: string;
  at: string;
  actorUserId: number;
  action: string;
  note: string | null;
  detail: Record<string, unknown> | null;
};

export type StaffWagePaymentView = {
  id: number;
  staffUserId: number;
  totalCents: number;
  allocatedCents: number | null;
  unresolvedExcessCents: number;
  paymentMethod: StaffWagePaymentMethod;
  officialPayrollDate: string;
  settledAt: string;
  externalReference: string;
  status: StaffWagePaymentStatus;
  ownerNote: string | null;
  recordedByUserId: number;
  allocationCount: number;
};

export type StaffWagePaymentAllocationView = {
  id: number;
  wagePaymentId: number;
  staffUserId: number;
  sourceKind: StaffWageAllocationSourceKind;
  shiftId: number | null;
  historicalEntryId: number | null;
  payPeriodId: number | null;
  localDateKey: string;
  payableMinutes: number;
  hourlyRateCents: number;
  grossCents: number;
  status: StaffWageAllocationStatus;
};

export type StaffWageSettlementTotals = {
  documentedGrossCents: number;
  settledGrossCents: number;
  outstandingGrossCents: number;
  documentedMinutes: number;
  settledMinutes: number;
  outstandingMinutes: number;
};

export type StaffWagePayableSourceRef =
  | { sourceKind: "time_shift"; shiftId: number; allocatedGrossCents?: number }
  | { sourceKind: "historical_entry"; historicalEntryId: number; allocatedGrossCents?: number }
  | {
      sourceKind: "rounding_true_up";
      payPeriodId: number;
      localDateKey: string;
      allocatedGrossCents: number;
      allocatedMinutes: number;
    };

export type RecordStaffWagePaymentInput = {
  staffUserId: number;
  paymentMethod: StaffWagePaymentMethod;
  officialPayrollDate: string;
  settledAt: string;
  externalReference: string;
  ownerNote?: string | null;
  /** Actual cash movement. When set, may exceed sum of wage allocations (unresolved excess). */
  declaredTotalCents?: number;
  /**
   * Required when declared cash exceeds allocated wage lines: founder acknowledges
   * the remainder will be stored as unresolved (not commission/credit unless noted).
   */
  founderConfirmedExcessPurpose?: boolean;
  /** @deprecated alias — use founderConfirmedExcessPurpose */
  acknowledgeUnresolvedCash?: boolean;
  allocations: StaffWagePayableSourceRef[];
};

export const STAFF_WAGE_PAYMENT_METHODS: readonly StaffWagePaymentMethod[] = [
  "zelle",
  "ach",
  "check",
  "cash",
  "wire",
  "cash-app",
  "other",
] as const;

export const WAGE_PAYMENT_DISCLAIMER =
  "External wage payments record off-platform settlements only. Not tax withholding, net pay, or payment authorization.";

/** Edition 1.1: cumulative allocations per source must not exceed documented gross. Partial lines allowed. */
export const WAGE_PAYMENT_V1_SOURCE_RULE =
  "Allocations may settle a shift or historical duration in one or more lines until documented gross is reached. Declared payment totals that exceed allocated wages require founder confirmation of the excess purpose (not auto-classified as commission or overpayment).";

export const STAFF_WAGE_SELF_VIEW_DISCLAIMER =
  "Settled wages are amounts KXD OS has recorded as paid externally. This is not net pay and does not include taxes or deductions.";
