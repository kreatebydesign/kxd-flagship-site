import "server-only";

import { sql } from "@payloadcms/db-postgres";
import { getPayload } from "payload";
import config from "@payload-config";
import { getConnectPostgresExecutor } from "@/lib/connect/db";
import type {
  StaffEmployeeAdvanceRepaymentView,
  StaffEmployeeAdvanceSummary,
  StaffEmployeeAdvanceView,
  StaffEmployeeAdvanceStatus,
} from "./types";
import { staffEmployeeAdvancesTableReady } from "./table-ready";

function mapStatus(
  outstandingCents: number,
  originalCents: number,
  stored: string,
): StaffEmployeeAdvanceStatus {
  if (stored === "voided") return "voided";
  if (outstandingCents <= 0) return "repaid";
  if (outstandingCents < originalCents) return "partially_repaid";
  return "outstanding";
}

export async function loadStaffEmployeeAdvanceSummary(
  staffUserId: number,
): Promise<StaffEmployeeAdvanceSummary> {
  const ledgerReady = await staffEmployeeAdvancesTableReady();
  if (!ledgerReady) {
    return {
      ledgerReady: false,
      advances: [],
      totalOriginalCents: 0,
      totalOutstandingCents: 0,
      onlyRepaymentIsAdvance: false,
    };
  }

  const payload = await getPayload({ config });
  const db = getConnectPostgresExecutor(payload);
  if (!db) {
    return {
      ledgerReady: false,
      advances: [],
      totalOriginalCents: 0,
      totalOutstandingCents: 0,
      onlyRepaymentIsAdvance: false,
    };
  }

  const advancesResult = await db.execute(
    sql`
      SELECT id, staff_user_id, original_cents, outstanding_cents, issued_on,
             purpose, status, external_reference, owner_note
      FROM staff_employee_advances
      WHERE staff_user_id = ${staffUserId}
        AND status <> 'voided'
      ORDER BY issued_on ASC, id ASC
    `,
  );
  const rows =
    (advancesResult as {
      rows?: {
        id: number;
        staff_user_id: number;
        original_cents: number;
        outstanding_cents: number;
        issued_on: string;
        purpose: string;
        status: string;
        external_reference: string;
        owner_note: string | null;
      }[];
    }).rows ?? [];

  const advances: StaffEmployeeAdvanceView[] = [];

  for (const row of rows) {
    const advanceId = Number(row.id);
    const repayResult = await db.execute(
      sql`
        SELECT id, advance_id, amount_cents, repaid_at, note, recorded_by_user_id
        FROM staff_employee_advance_repayments
        WHERE advance_id = ${advanceId}
        ORDER BY repaid_at ASC, id ASC
      `,
    );
    const repayments: StaffEmployeeAdvanceRepaymentView[] = (
      (repayResult as {
        rows?: {
          id: number;
          advance_id: number;
          amount_cents: number;
          repaid_at: string;
          note: string | null;
          recorded_by_user_id: number;
        }[];
      }).rows ?? []
    ).map((r) => ({
      id: Number(r.id),
      advanceId: Number(r.advance_id),
      amountCents: Number(r.amount_cents),
      repaidAt: String(r.repaid_at),
      note: r.note,
      recordedByUserId: Number(r.recorded_by_user_id),
    }));

    const originalCents = Number(row.original_cents);
    const outstandingCents = Number(row.outstanding_cents);
    advances.push({
      id: advanceId,
      staffUserId: Number(row.staff_user_id),
      originalCents,
      outstandingCents,
      issuedOn: String(row.issued_on).slice(0, 10),
      purpose: String(row.purpose),
      status: mapStatus(outstandingCents, originalCents, String(row.status)),
      externalReference: String(row.external_reference),
      ownerNote: row.owner_note,
      repayments,
    });
  }

  const totalOriginalCents = advances.reduce((s, a) => s + a.originalCents, 0);
  const totalOutstandingCents = advances.reduce((s, a) => s + a.outstandingCents, 0);

  return {
    ledgerReady: true,
    advances,
    totalOriginalCents,
    totalOutstandingCents,
    onlyRepaymentIsAdvance: false,
  };
}