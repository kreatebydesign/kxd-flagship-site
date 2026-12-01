import "server-only";

import { randomUUID } from "node:crypto";
import { sql } from "@payloadcms/db-postgres";
import { getPayload } from "payload";
import config from "@payload-config";
import type { StaffActor } from "@/lib/staff/types";
import { assertStaffCapability } from "@/lib/staff/permissions";
import { getConnectPostgresExecutor } from "@/lib/connect/db";
import { staffEmployeeAdvancesTableReady } from "./table-ready";

export type RecordStaffEmployeeAdvanceRepaymentInput = {
  advanceId: number;
  amountCents: number;
  repaidAt: string;
  note?: string | null;
};

export async function recordStaffEmployeeAdvanceRepayment(
  operator: StaffActor,
  input: RecordStaffEmployeeAdvanceRepaymentInput,
): Promise<{ repaymentId: number; outstandingCents: number }> {
  assertStaffCapability(operator, "admin.payroll.review");
  if (!(await staffEmployeeAdvancesTableReady())) {
    throw new Error("STAFF_EMPLOYEE_ADVANCES_MIGRATION_REQUIRED");
  }
  if (input.amountCents <= 0) throw new Error("STAFF_ADVANCE_REPAYMENT_AMOUNT_INVALID");

  const payload = await getPayload({ config });
  const db = getConnectPostgresExecutor(payload);
  if (!db) throw new Error("STAFF_ADVANCE_REQUIRES_POSTGRES");

  const advanceRow = await db.execute(
    sql`
      SELECT id, staff_user_id, outstanding_cents, original_cents, status
      FROM staff_employee_advances
      WHERE id = ${input.advanceId}
      LIMIT 1
    `,
  );
  const advance = (advanceRow as {
    rows?: {
      id: number;
      staff_user_id: number;
      outstanding_cents: number;
      original_cents: number;
      status: string;
    }[];
  }).rows?.[0];
  if (!advance || advance.status === "voided") {
    throw new Error("STAFF_ADVANCE_NOT_FOUND");
  }

  const outstanding = Number(advance.outstanding_cents);
  if (input.amountCents > outstanding) {
    throw new Error("STAFF_ADVANCE_REPAYMENT_EXCEEDS_OUTSTANDING");
  }

  const repaidAt = input.repaidAt;
  const repaymentResult = await db.execute(
    sql`
      INSERT INTO staff_employee_advance_repayments (
        advance_id, amount_cents, repaid_at, note, recorded_by_user_id
      ) VALUES (
        ${input.advanceId},
        ${input.amountCents},
        ${repaidAt}::timestamptz,
        ${input.note ?? null},
        ${operator.userId}
      )
      RETURNING id
    `,
  );
  const repaymentId = Number(
    (repaymentResult as { rows?: { id: number }[] }).rows?.[0]?.id,
  );
  if (!repaymentId) throw new Error("STAFF_ADVANCE_REPAYMENT_INSERT_FAILED");

  const newOutstanding = outstanding - input.amountCents;
  const newStatus =
    newOutstanding <= 0 ? "repaid" : newOutstanding < Number(advance.original_cents) ? "partially_repaid" : "outstanding";

  await db.execute(
    sql`
      UPDATE staff_employee_advances
      SET outstanding_cents = ${newOutstanding},
          status = ${newStatus},
          updated_at = now(),
          audit_events = audit_events || ${JSON.stringify([
            {
              id: randomUUID(),
              at: new Date().toISOString(),
              actorUserId: operator.userId,
              action: "advance_repayment_recorded",
              note: input.note ?? null,
              detail: { amountCents: input.amountCents, repaymentId },
            },
          ])}::jsonb
      WHERE id = ${input.advanceId}
    `,
  );

  return { repaymentId, outstandingCents: newOutstanding };
}