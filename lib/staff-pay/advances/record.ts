import "server-only";

import { randomUUID } from "node:crypto";
import { sql } from "@payloadcms/db-postgres";
import { getPayload } from "payload";
import config from "@payload-config";
import type { StaffActor } from "@/lib/staff/types";
import { assertStaffCapability } from "@/lib/staff/permissions";
import { getConnectPostgresExecutor } from "@/lib/connect/db";
import { staffEmployeeAdvancesTableReady } from "./table-ready";

export type RecordStaffEmployeeAdvanceInput = {
  staffUserId: number;
  originalCents: number;
  issuedOn: string;
  purpose: string;
  externalReference: string;
  ownerNote?: string | null;
  settledAt?: string;
};

export async function recordStaffEmployeeAdvance(
  operator: StaffActor,
  input: RecordStaffEmployeeAdvanceInput,
): Promise<{ id: number; idempotent: boolean }> {
  assertStaffCapability(operator, "admin.payroll.review");
  if (!(await staffEmployeeAdvancesTableReady())) {
    throw new Error("STAFF_EMPLOYEE_ADVANCES_MIGRATION_REQUIRED");
  }
  const ref = input.externalReference.trim();
  if (!ref) throw new Error("STAFF_ADVANCE_REFERENCE_REQUIRED");
  if (input.originalCents <= 0) throw new Error("STAFF_ADVANCE_AMOUNT_INVALID");

  const payload = await getPayload({ config });
  const db = getConnectPostgresExecutor(payload);
  if (!db) throw new Error("STAFF_ADVANCE_REQUIRES_POSTGRES");

  const existing = await db.execute(
    sql`
      SELECT id FROM staff_employee_advances
      WHERE staff_user_id = ${input.staffUserId}
        AND external_reference = ${ref}
      LIMIT 1
    `,
  );
  const existingId = (existing as { rows?: { id: number }[] }).rows?.[0]?.id;
  if (existingId != null) {
    return { id: Number(existingId), idempotent: true };
  }

  const issuedOn = input.issuedOn.slice(0, 10);
  const result = await db.execute(
    sql`
      INSERT INTO staff_employee_advances (
        staff_user_id, original_cents, outstanding_cents, issued_on,
        purpose, status, external_reference, owner_note, recorded_by_user_id, audit_events
      ) VALUES (
        ${input.staffUserId},
        ${input.originalCents},
        ${input.originalCents},
        ${issuedOn}::date,
        ${input.purpose},
        'outstanding',
        ${ref},
        ${input.ownerNote ?? null},
        ${operator.userId},
        ${JSON.stringify([
          {
            id: randomUUID(),
            at: new Date().toISOString(),
            actorUserId: operator.userId,
            action: "advance_recorded",
            note: input.ownerNote ?? null,
          },
        ])}::jsonb
      )
      RETURNING id
    `,
  );
  const id = Number((result as { rows?: { id: number }[] }).rows?.[0]?.id);
  if (!id) throw new Error("STAFF_ADVANCE_INSERT_FAILED");
  return { id, idempotent: false };
}