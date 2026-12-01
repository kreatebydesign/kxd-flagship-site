import "server-only";

import type { Payload } from "payload";
import { sql } from "@payloadcms/db-postgres";
import { getConnectPostgresExecutor } from "@/lib/connect/db";
import { STAFF_PAYROLL_DEFAULTS } from "./constants";
import { toDateKeyInTimezone } from "@/lib/staff-time/dates";
import {
  nextRegularPeriodBounds,
  paydayAfterPeriodEnd,
  staffPayrollFoundationPeriods,
  type StaffPayPeriodSeed,
} from "./pay-period-calendar-math";
import { addDateKeysInTimezone } from "./workweek";

export {
  STAFF_BIWEEKLY_PERIOD_DAYS,
  STAFF_PAYDAY_OFFSET_DAYS_AFTER_PERIOD_END,
  paydayAfterPeriodEnd,
  nextRegularPeriodBounds,
  staffPayrollFoundationPeriods,
  verifiedNextRegularPeriodAfterNov2026,
} from "./pay-period-calendar-math";

/**
 * Insert foundation + rolling biweekly periods up to `minPeriodEndOn` (inclusive, civil date in payroll TZ).
 * Idempotent via ON CONFLICT (period_start, period_end) DO NOTHING.
 */
export async function ensureStaffPayPeriodsThrough(
  payload: Payload,
  minPeriodEndOn: string,
): Promise<{ ensured: number; paydayIds: number[] }> {
  const db = getConnectPostgresExecutor(payload);
  if (!db) {
    throw new Error("Staff pay period calendar requires Postgres.");
  }

  const configResult = await db.execute(
    sql`SELECT timezone FROM staff_payroll_config WHERE id = 1 LIMIT 1`,
  );
  const configRow = (configResult as { rows?: { timezone?: string }[] }).rows?.[0];
  const timeZone =
    (typeof configRow?.timezone === "string" && configRow.timezone.trim()) ||
    STAFF_PAYROLL_DEFAULTS.timezone;

  const seeds: StaffPayPeriodSeed[] = [...staffPayrollFoundationPeriods()];
  let cursorEnd = seeds[seeds.length - 1]?.periodEnd;
  if (!cursorEnd) {
    throw new Error("Staff pay period foundation is empty.");
  }

  while (cursorEnd < minPeriodEndOn) {
    const next = nextRegularPeriodBounds(cursorEnd, timeZone);
    const payday = paydayAfterPeriodEnd(next.periodEnd, timeZone);
    seeds.push({
      ...next,
      payday,
      periodKind: "regular",
      label: `${next.periodStart} – ${next.periodEnd}`,
    });
    cursorEnd = next.periodEnd;
  }

  let ensured = 0;
  const paydayIds: number[] = [];
  for (const period of seeds) {
    const insert = await db.execute(
      sql`
        INSERT INTO staff_pay_periods (
          period_start, period_end, payday, period_kind, label
        ) VALUES (
          ${period.periodStart}, ${period.periodEnd}, ${period.payday},
          ${period.periodKind}, ${period.label}
        )
        ON CONFLICT (period_start, period_end) DO NOTHING
        RETURNING id
      `,
    );
    const row = (insert as { rows?: { id: number }[] }).rows?.[0];
    if (row?.id) {
      ensured += 1;
      paydayIds.push(Number(row.id));
    }
  }

  return { ensured, paydayIds };
}

/** Ensure periods cover today plus a short forward horizon (prevents Time Clock gaps). */
export async function ensureStaffPayPeriodHorizon(payload: Payload): Promise<void> {
  const db = getConnectPostgresExecutor(payload);
  if (!db) return;

  const configResult = await db.execute(
    sql`SELECT timezone FROM staff_payroll_config WHERE id = 1 LIMIT 1`,
  );
  const timeZone =
    (configResult as { rows?: { timezone?: string }[] }).rows?.[0]?.timezone ||
    STAFF_PAYROLL_DEFAULTS.timezone;

  const today = toDateKeyInTimezone(new Date(), timeZone);
  const horizon = addDateKeysInTimezone(today, 45, timeZone);
  await ensureStaffPayPeriodsThrough(payload, horizon);
}

export async function resolvePayPeriodIdForDateKey(
  payload: Payload,
  dateKey: string,
): Promise<number | null> {
  const db = getConnectPostgresExecutor(payload);
  if (!db) return null;

  const result = await db.execute(
    sql`
      SELECT id FROM staff_pay_periods
      WHERE period_start <= ${dateKey}::date
        AND period_end >= ${dateKey}::date
      ORDER BY period_start ASC
      LIMIT 1
    `,
  );

  const row = (result as { rows?: { id: number }[] }).rows?.[0];
  return row ? Number(row.id) : null;
}