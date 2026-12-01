export type StaffEmployeeAdvanceStatus = "outstanding" | "partially_repaid" | "repaid" | "voided";

export type StaffEmployeeAdvanceAuditEvent = {
  id: string;
  at: string;
  actorUserId: number;
  action: string;
  note: string | null;
};

export type StaffEmployeeAdvanceRepaymentView = {
  id: number;
  advanceId: number;
  amountCents: number;
  repaidAt: string;
  note: string | null;
  recordedByUserId: number;
};

export type StaffEmployeeAdvanceView = {
  id: number;
  staffUserId: number;
  originalCents: number;
  outstandingCents: number;
  issuedOn: string;
  purpose: string;
  status: StaffEmployeeAdvanceStatus;
  externalReference: string;
  ownerNote: string | null;
  repayments: StaffEmployeeAdvanceRepaymentView[];
};

export type StaffEmployeeAdvanceSummary = {
  ledgerReady: boolean;
  advances: StaffEmployeeAdvanceView[];
  totalOriginalCents: number;
  totalOutstandingCents: number;
  /** Sole employee repayment obligation when founder has confirmed no wage debt. */
  onlyRepaymentIsAdvance: boolean;
};

export const STAFF_ADVANCE_DISCLAIMER =
  "Advances are repayable to Kreate by Design. KXD OS does not deduct advances from payroll automatically. Any payroll offset requires separate authorization and must comply with Oregon wage laws.";