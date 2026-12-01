import "server-only";

import { sql } from "@payloadcms/db-postgres";
import { getPayload } from "payload";
import config from "@payload-config";
import { getConnectPostgresExecutor } from "@/lib/connect/db";
import type { StaffCashDisbursementKind, StaffCashDisbursementView } from "./types";
import { staffCashDisbursementsTableReady } from "./table-ready";

export async function listStaffCashDisbursements(
  staffUserId: number,
): Promise<StaffCashDisbursementView[]> {
  if (!(await staffCashDisbursementsTableReady())) return [];
  const payload = await getPayload({ config });
  const db = getConnectPostgresExecutor(payload);
  if (!db) return [];

  const result = await db.execute(
    sql`
      SELECT id, staff_user_id, amount_cents, disbursement_kind, label,
             cash_sent_on, official_payroll_date, pay_period_id,
             external_reference, purpose_note
      FROM staff_cash_disbursements
      WHERE staff_user_id = ${staffUserId}
        AND status = 'recorded'
      ORDER BY cash_sent_on ASC, id ASC
    `,
  );

  return (
    (result as {
      rows?: {
        id: number;
        staff_user_id: number;
        amount_cents: number;
        disbursement_kind: string;
        label: string;
        cash_sent_on: string;
        official_payroll_date: string | null;
        pay_period_id: number | null;
        external_reference: string;
        purpose_note: string;
      }[];
    }).rows ?? []
  ).map((row) => ({
    id: Number(row.id),
    staffUserId: Number(row.staff_user_id),
    amountCents: Number(row.amount_cents),
    disbursementKind: row.disbursement_kind as StaffCashDisbursementKind,
    label: String(row.label),
    cashSentOn: String(row.cash_sent_on).slice(0, 10),
    officialPayrollDate: row.official_payroll_date
      ? String(row.official_payroll_date).slice(0, 10)
      : null,
    payPeriodId: row.pay_period_id != null ? Number(row.pay_period_id) : null,
    externalReference: String(row.external_reference),
    purposeNote: String(row.purpose_note),
  }));
}