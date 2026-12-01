import "server-only";

import { sql } from "@payloadcms/db-postgres";
import type { ConnectPgExecutable } from "@/lib/connect/db";
import { computeCanonicalShiftWage } from "../canonical-shift-wage";
import { preliminaryGrossCentsForMinutes } from "../money";
import { allocationExceedsDocumentedGross, assertGrossMatchesMinutes } from "./settlement-math";
import type { StaffWageAllocationSourceKind, StaffWagePayableSourceRef } from "./types";

export type ResolvedAllocationLine = {
  staffUserId: number;
  sourceKind: StaffWageAllocationSourceKind;
  shiftId: number | null;
  historicalEntryId: number | null;
  payPeriodId: number | null;
  localDateKey: string;
  payableMinutes: number;
  hourlyRateCents: number;
  grossCents: number;
};

async function resolveHourlyRateCents(
  db: ConnectPgExecutable,
  staffUserId: number,
  localDateKey: string,
): Promise<number> {
  const result = await db.execute(
    sql`
      SELECT rate_cents FROM staff_hourly_rates
      WHERE staff_user_id = ${staffUserId}
        AND effective_from <= ${localDateKey}::date
        AND (effective_to IS NULL OR effective_to >= ${localDateKey}::date)
      ORDER BY effective_from DESC
      LIMIT 1
    `,
  );
  const row = (result as { rows?: { rate_cents: string | number }[] }).rows?.[0];
  return row ? Number(row.rate_cents) : 0;
}

async function loadPriorSettledGross(
  db: ConnectPgExecutable,
  staffUserId: number,
  source: StaffWagePayableSourceRef,
): Promise<number> {
  if (source.sourceKind === "rounding_true_up") return 0;
  if (source.sourceKind === "time_shift") {
    const prior = await db.execute(
      sql`
        SELECT COALESCE(SUM(gross_cents), 0)::int AS settled_cents
        FROM staff_wage_payment_allocations
        WHERE staff_user_id = ${staffUserId}
          AND shift_id = ${source.shiftId}
          AND status = 'active'
      `,
    );
    return Number(
      (prior as { rows?: { settled_cents: number }[] }).rows?.[0]?.settled_cents ?? 0,
    );
  }
  if (source.sourceKind === "historical_entry") {
    const prior = await db.execute(
      sql`
        SELECT COALESCE(SUM(gross_cents), 0)::int AS settled_cents
        FROM staff_wage_payment_allocations
        WHERE staff_user_id = ${staffUserId}
          AND historical_entry_id = ${source.historicalEntryId}
          AND status = 'active'
      `,
    );
    return Number(
      (prior as { rows?: { settled_cents: number }[] }).rows?.[0]?.settled_cents ?? 0,
    );
  }
  return 0;
}

async function assertSourceAllowsAllocation(
  db: ConnectPgExecutable,
  staffUserId: number,
  documentedGrossCents: number,
  newGrossCents: number,
  source: StaffWagePayableSourceRef,
): Promise<void> {
  const already = await loadPriorSettledGross(db, staffUserId, source);
  if (allocationExceedsDocumentedGross(documentedGrossCents, already, newGrossCents)) {
    throw new Error("WAGE_PAYMENT_ALLOCATION_EXCEEDS_DOCUMENTED");
  }
  if (source.sourceKind !== "rounding_true_up" && already > 0 && already >= documentedGrossCents) {
    throw new Error("WAGE_PAYMENT_SOURCE_ALREADY_SETTLED");
  }
}

export async function resolvePayableAllocationLines(
  db: ConnectPgExecutable,
  staffUserId: number,
  sources: StaffWagePayableSourceRef[],
): Promise<ResolvedAllocationLine[]> {
  if (sources.length === 0) {
    throw new Error("WAGE_PAYMENT_NO_ALLOCATIONS");
  }

  const uniqueKeys = new Set<string>();
  for (const source of sources) {
    const key =
      source.sourceKind === "time_shift"
        ? `shift:${source.shiftId}`
        : source.sourceKind === "historical_entry"
          ? `hist:${source.historicalEntryId}`
          : `rounding:${source.payPeriodId}:${source.localDateKey}`;
    if (uniqueKeys.has(key)) {
      throw new Error("WAGE_PAYMENT_DUPLICATE_ALLOCATION_REQUEST");
    }
    uniqueKeys.add(key);
  }

  const lines: ResolvedAllocationLine[] = [];

  for (const source of sources) {
    if (source.sourceKind === "rounding_true_up") {
      if (source.allocatedGrossCents <= 0 || source.allocatedMinutes <= 0) {
        throw new Error("WAGE_PAYMENT_ROUNDING_INVALID");
      }
      lines.push({
        staffUserId,
        sourceKind: "rounding_true_up",
        shiftId: null,
        historicalEntryId: null,
        payPeriodId: source.payPeriodId,
        localDateKey: source.localDateKey,
        payableMinutes: source.allocatedMinutes,
        hourlyRateCents: Math.round((source.allocatedGrossCents * 60) / source.allocatedMinutes),
        grossCents: source.allocatedGrossCents,
      });
      continue;
    }

    if (source.sourceKind === "time_shift") {
      const result = await db.execute(
        sql`
          SELECT id, staff_user_id, status, started_at, ended_at, local_date_key, pay_period_id
          FROM staff_time_shifts
          WHERE id = ${source.shiftId} AND status <> 'voided'
          LIMIT 1
        `,
      );
      const row = (
        result as {
          rows?: {
            id: number;
            staff_user_id: number;
            status: string;
            started_at: string;
            ended_at: string | null;
            local_date_key: string;
            pay_period_id: number | null;
          }[];
        }
      ).rows?.[0];
      if (!row) {
        throw new Error("WAGE_PAYMENT_SHIFT_NOT_FOUND");
      }
      if (Number(row.staff_user_id) !== staffUserId) {
        throw new Error("WAGE_PAYMENT_STAFF_MISMATCH");
      }
      if (row.status !== "completed" || !row.ended_at) {
        throw new Error("WAGE_PAYMENT_SHIFT_NOT_PAYABLE");
      }
      const localDateKey = String(row.local_date_key);
      const hourlyRateCents = await resolveHourlyRateCents(db, staffUserId, localDateKey);
      if (hourlyRateCents <= 0) {
        throw new Error("WAGE_PAYMENT_RATE_MISSING");
      }
      const { payableMinutes: minutes, preliminaryGrossCents: documentedGrossCents } =
        computeCanonicalShiftWage({
          startedAt: row.started_at,
          endedAt: row.ended_at,
          hourlyRateCents,
        });
      if (minutes <= 0) {
        throw new Error("WAGE_PAYMENT_SHIFT_NOT_PAYABLE");
      }
      const requestedGross = source.allocatedGrossCents ?? documentedGrossCents;
      if (requestedGross <= 0) {
        throw new Error("WAGE_PAYMENT_SHIFT_NOT_PAYABLE");
      }
      await assertSourceAllowsAllocation(
        db,
        staffUserId,
        documentedGrossCents,
        requestedGross,
        source,
      );

      const allocMinutes =
        source.allocatedGrossCents != null
          ? Math.min(
              minutes,
              Math.max(1, Math.round((source.allocatedGrossCents * 60) / hourlyRateCents)),
            )
          : minutes;

      const grossCents =
        source.allocatedGrossCents != null
          ? source.allocatedGrossCents
          : preliminaryGrossCentsForMinutes(allocMinutes, hourlyRateCents);

      if (source.allocatedGrossCents == null) {
        assertGrossMatchesMinutes(allocMinutes, hourlyRateCents, grossCents);
      }

      lines.push({
        staffUserId,
        sourceKind: "time_shift",
        shiftId: Number(row.id),
        historicalEntryId: null,
        payPeriodId: row.pay_period_id != null ? Number(row.pay_period_id) : null,
        localDateKey,
        payableMinutes: allocMinutes,
        hourlyRateCents,
        grossCents,
      });
      continue;
    }

    const histResult = await db.execute(
      sql`
        SELECT id, staff_user_id, local_date_key, payable_minutes, hourly_rate_cents, pay_period_id, status
        FROM staff_pay_historical_entries
        WHERE id = ${source.historicalEntryId} AND status <> 'voided'
        LIMIT 1
      `,
    );
    const hist = (
      histResult as {
        rows?: {
          id: number;
          staff_user_id: number;
          local_date_key: string;
          payable_minutes: number;
          hourly_rate_cents: number;
          pay_period_id: number | null;
          status: string;
        }[];
      }
    ).rows?.[0];
    if (!hist) {
      throw new Error("WAGE_PAYMENT_HISTORICAL_NOT_FOUND");
    }
    if (Number(hist.staff_user_id) !== staffUserId) {
      throw new Error("WAGE_PAYMENT_STAFF_MISMATCH");
    }
    const minutes = Number(hist.payable_minutes);
    const hourlyRateCents = Number(hist.hourly_rate_cents);
    if (minutes <= 0 || hourlyRateCents <= 0) {
      throw new Error("WAGE_PAYMENT_HISTORICAL_NOT_PAYABLE");
    }
    const documentedGrossCents = preliminaryGrossCentsForMinutes(minutes, hourlyRateCents);
    const requestedGross = source.allocatedGrossCents ?? documentedGrossCents;
    await assertSourceAllowsAllocation(
      db,
      staffUserId,
      documentedGrossCents,
      requestedGross,
      source,
    );
    const grossCents = requestedGross;
    const allocMinutes =
      source.allocatedGrossCents != null
        ? Math.min(minutes, Math.max(1, Math.round((grossCents * 60) / hourlyRateCents)))
        : minutes;
    if (source.allocatedGrossCents == null) {
      assertGrossMatchesMinutes(allocMinutes, hourlyRateCents, grossCents);
    }
    lines.push({
      staffUserId,
      sourceKind: "historical_entry",
      shiftId: null,
      historicalEntryId: Number(hist.id),
      payPeriodId: hist.pay_period_id != null ? Number(hist.pay_period_id) : null,
      localDateKey: String(hist.local_date_key),
      payableMinutes: allocMinutes,
      hourlyRateCents,
      grossCents,
    });
  }

  return lines;
}

/** Preview-only helper for dry-run scripts (no DB writes). */
export function planPartialAllocationLine(input: {
  documentedGrossCents: number;
  alreadySettledGrossCents: number;
  requestedGrossCents: number;
}): { allowedGrossCents: number; reason?: string } {
  const remaining = Math.max(0, input.documentedGrossCents - input.alreadySettledGrossCents);
  if (remaining <= 0) {
    return { allowedGrossCents: 0, reason: "source_already_settled" };
  }
  const allowed = Math.min(remaining, input.requestedGrossCents);
  return { allowedGrossCents: allowed };
}