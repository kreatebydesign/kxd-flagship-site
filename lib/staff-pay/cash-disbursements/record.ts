import "server-only";

import { sql } from "@payloadcms/db-postgres";
import { getPayload } from "payload";
import config from "@payload-config";
import type { StaffActor } from "@/lib/staff/types";
import { assertStaffCapability } from "@/lib/staff/permissions";
import { getConnectPostgresExecutor } from "@/lib/connect/db";
import type { StaffCashDisbursementKind } from "./types";
import { staffCashDisbursementsTableReady } from "./table-ready";

export type RecordStaffCashDisbursementInput = {
  staffUserId: number;
  amountCents: number;
  disbursementKind: StaffCashDisbursementKind;
  label: string;
  cashSentOn: string;
  officialPayrollDate?: string | null;
  payPeriodId?: number | null;
  externalReference: string;
  purposeNote: string;
};

export async function recordStaffCashDisbursement(
  operator: StaffActor,
  input: RecordStaffCashDisbursementInput,
): Promise<{ id: number; idempotent: boolean }> {
  assertStaffCapability(operator, "admin.payroll.review");
  if (!(await staffCashDisbursementsTableReady())) {
    throw new Error("STAFF_CASH_DISBURSEMENTS_MIGRATION_REQUIRED");
  }
  const ref = input.externalReference.trim();
  if (!ref) throw new Error("CASH_DISBURSEMENT_REFERENCE_REQUIRED");
  if (input.amountCents <= 0) throw new Error("CASH_DISBURSEMENT_AMOUNT_INVALID");

  const payload = await getPayload({ config });
  const db = getConnectPostgresExecutor(payload);
  if (!db) throw new Error("CASH_DISBURSEMENT_REQUIRES_POSTGRES");

  const existing = await db.execute(
    sql`
      SELECT id FROM staff_cash_disbursements
      WHERE staff_user_id = ${input.staffUserId}
        AND external_reference = ${ref}
      LIMIT 1
    `,
  );
  const existingId = (existing as { rows?: { id: number }[] }).rows?.[0]?.id;
  if (existingId != null) {
    return { id: Number(existingId), idempotent: true };
  }

  const cashSentOn = input.cashSentOn.slice(0, 10);
  const officialPayrollDate = input.officialPayrollDate?.slice(0, 10) ?? null;

  const result = await db.execute(
    sql`
      INSERT INTO staff_cash_disbursements (
        staff_user_id, amount_cents, disbursement_kind, label,
        cash_sent_on, official_payroll_date, pay_period_id,
        external_reference, purpose_note, recorded_by_user_id, status
      ) VALUES (
        ${input.staffUserId},
        ${input.amountCents},
        ${input.disbursementKind},
        ${input.label},
        ${cashSentOn}::date,
        ${officialPayrollDate}::date,
        ${input.payPeriodId ?? null},
        ${ref},
        ${input.purposeNote},
        ${operator.userId},
        'recorded'
      )
      RETURNING id
    `,
  );
  const id = Number((result as { rows?: { id: number }[] }).rows?.[0]?.id);
  if (!id) throw new Error("CASH_DISBURSEMENT_INSERT_FAILED");
  return { id, idempotent: false };
}