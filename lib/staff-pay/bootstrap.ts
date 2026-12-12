import "server-only";

import type { Payload } from "payload";
import { sql } from "@payloadcms/db-postgres";
import { canUseConnectPostgres, getConnectPostgresExecutor } from "@/lib/connect/db";
import { STAFF_PAYROLL_DEFAULTS } from "./constants";
import {
  ensureStaffPayPeriodHorizon,
  staffPayrollFoundationPeriods,
  resolvePayPeriodIdForDateKey as resolvePayPeriodIdForDateKeyImpl,
} from "./pay-period-calendar";
import { syncStaffShiftPayPeriodAssociations } from "./sync-shift-pay-periods";
import { staffActorFromUser } from "@/lib/staff/actor";
import { toDateKeyInTimezone } from "@/lib/staff-time/dates";

type PayPeriodRow = {
  id: number;
  period_start: string;
  period_end: string;
  payday: string;
  period_kind: string;
  label: string;
};

let bootstrapPromise: Promise<void> | null = null;

async function dbExecute(payload: Payload, query: ReturnType<typeof sql>): Promise<void> {
  const db = getConnectPostgresExecutor(payload);
  if (!db) {
    throw new Error("Staff payroll bootstrap requires Postgres.");
  }
  await db.execute(query);
}

export async function ensureStaffPayrollFoundation(payload: Payload): Promise<void> {
  if (!canUseConnectPostgres(payload)) {
    return;
  }
  if (!bootstrapPromise) {
    bootstrapPromise = runBootstrap(payload).catch((error) => {
      bootstrapPromise = null;
      throw error;
    });
  }
  await bootstrapPromise;
}

async function runBootstrap(payload: Payload): Promise<void> {
  try {
    await runBootstrapBody(payload);
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    if (message.includes("Staff payroll bootstrap requires Postgres")) {
      throw error;
    }
    throw new Error(`STAFF_PAYROLL_BOOTSTRAP_FAILED:${message}`);
  }
}

async function runBootstrapBody(payload: Payload): Promise<void> {
  await dbExecute(
    payload,
    sql`
      INSERT INTO staff_payroll_config (
        id, frequency, weekly_hours_limit, workweek_starts_on,
        pay_period_ends_on, timezone, first_payday
      ) VALUES (
        1, 'biweekly', ${STAFF_PAYROLL_DEFAULTS.weeklyHoursLimit},
        'monday', 'sunday', ${STAFF_PAYROLL_DEFAULTS.timezone},
        ${STAFF_PAYROLL_DEFAULTS.firstShortPeriod.payday}
      )
      ON CONFLICT (id) DO NOTHING
    `,
  );

  for (const period of staffPayrollFoundationPeriods()) {
    await dbExecute(
      payload,
      sql`
        INSERT INTO staff_pay_periods (
          period_start, period_end, payday, period_kind, label
        ) VALUES (
          ${period.periodStart}, ${period.periodEnd}, ${period.payday},
          ${period.periodKind}, ${period.label}
        )
        ON CONFLICT (period_start, period_end) DO NOTHING
      `,
    );
  }

  await ensureStaffPayPeriodHorizon(payload);
  await syncStaffShiftPayPeriodAssociations(payload);

  const users = await payload.find({
    collection: "users",
    where: {
      staffRole: { equals: "business_development_specialist" },
    },
    limit: 20,
    depth: 0,
    overrideAccess: true,
  });

  for (const doc of users.docs) {
    const actor = staffActorFromUser(doc);
    if (!actor) continue;

    await dbExecute(
      payload,
      sql`
        INSERT INTO staff_employment_profiles (
          staff_user_id, employment_start, work_jurisdiction, weekly_hours_limit
        ) VALUES (
          ${actor.userId},
          ${STAFF_PAYROLL_DEFAULTS.tylerEmploymentStartDate},
          'oregon',
          ${STAFF_PAYROLL_DEFAULTS.weeklyHoursLimit}
        )
        ON CONFLICT (staff_user_id) DO NOTHING
      `,
    );

    await dbExecute(
      payload,
      sql`
        INSERT INTO staff_hourly_rates (
          staff_user_id, rate_cents, effective_from
        )
        SELECT
          ${actor.userId},
          ${STAFF_PAYROLL_DEFAULTS.tylerHourlyRateCents},
          ${STAFF_PAYROLL_DEFAULTS.tylerEmploymentStartDate}
        WHERE NOT EXISTS (
          SELECT 1 FROM staff_hourly_rates
          WHERE staff_user_id = ${actor.userId}
            AND effective_from = ${STAFF_PAYROLL_DEFAULTS.tylerEmploymentStartDate}::date
        )
      `,
    );
  }
}

export async function resolvePayPeriodIdForDateKey(
  payload: Payload,
  dateKey: string,
): Promise<number | null> {
  await ensureStaffPayrollFoundation(payload);
  return resolvePayPeriodIdForDateKeyImpl(payload, dateKey);
}

export type StaffPayrollPaydaySummary = {
  nextPayday: string | null;
  nextPeriodLabel: string | null;
  weeklyHoursLimit: number;
  /** When no future payday exists, the open period still accruing wages. */
  accruingPeriodLabel: string | null;
  /** Paydays strictly before today with documented wages still outstanding (global). */
  overduePayPeriodCount: number;
};

export async function loadUpcomingPaydaySummary(payload: Payload): Promise<StaffPayrollPaydaySummary> {
  const db = getConnectPostgresExecutor(payload);
  if (!db) {
    return {
      nextPayday: null,
      nextPeriodLabel: null,
      weeklyHoursLimit: 40,
      accruingPeriodLabel: null,
      overduePayPeriodCount: 0,
    };
  }

  await ensureStaffPayrollFoundation(payload);

  const configResult = await db.execute(
    sql`SELECT weekly_hours_limit, timezone FROM staff_payroll_config WHERE id = 1 LIMIT 1`,
  );
  const configRow = (configResult as { rows?: { weekly_hours_limit?: number; timezone?: string }[] })
    .rows?.[0];
  const weeklyHoursLimit = Number(configRow?.weekly_hours_limit ?? 40);
  const timeZone = configRow?.timezone ?? STAFF_PAYROLL_DEFAULTS.timezone;
  const today = toDateKeyInTimezone(new Date(), timeZone);

  const periodResult = await db.execute(
    sql`
      SELECT payday, label, period_start, period_end FROM staff_pay_periods
      WHERE payday >= ${today}::date
      ORDER BY payday ASC
      LIMIT 1
    `,
  );
  const periodRow = (periodResult as { rows?: PayPeriodRow[] }).rows?.[0];

  const accruingResult = await db.execute(
    sql`
      SELECT label FROM staff_pay_periods
      WHERE period_start <= ${today}::date AND period_end >= ${today}::date
      ORDER BY period_start ASC
      LIMIT 1
    `,
  );
  const accruingRow = (accruingResult as { rows?: { label?: string }[] }).rows?.[0];

  return {
    nextPayday: periodRow?.payday ? String(periodRow.payday).slice(0, 10) : null,
    nextPeriodLabel: periodRow?.label ? String(periodRow.label) : null,
    weeklyHoursLimit,
    accruingPeriodLabel: accruingRow?.label ? String(accruingRow.label) : null,
    overduePayPeriodCount: 0,
  };
}