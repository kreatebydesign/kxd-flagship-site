import "server-only";

import type { Payload } from "payload";
import { sql } from "@payloadcms/db-postgres";
import { getConnectPostgresExecutor } from "@/lib/connect/db";
import { resolvePayPeriodIdForDateKey } from "./pay-period-calendar";

/**
 * Backfill pay_period_id from local_date_key only. Does not mutate punch timestamps.
 */
export async function syncStaffShiftPayPeriodAssociations(
  payload: Payload,
): Promise<{ updated: number }> {
  const db = getConnectPostgresExecutor(payload);
  if (!db) return { updated: 0 };

  const rows = (
    await db.execute(
      sql`
        SELECT id, local_date_key
        FROM staff_time_shifts
        WHERE pay_period_id IS NULL
          AND local_date_key IS NOT NULL
          AND status <> 'voided'
      `,
    )
  ) as { rows?: { id: number; local_date_key: string }[] };

  let updated = 0;
  for (const row of rows.rows ?? []) {
    const payPeriodId = await resolvePayPeriodIdForDateKey(
      payload,
      String(row.local_date_key),
    );
    if (!payPeriodId) continue;
    await db.execute(
      sql`
        UPDATE staff_time_shifts
        SET pay_period_id = ${payPeriodId}, updated_at = now()
        WHERE id = ${Number(row.id)}
          AND pay_period_id IS NULL
      `,
    );
    updated += 1;
  }

  return { updated };
}