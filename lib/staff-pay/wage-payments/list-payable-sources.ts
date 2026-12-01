import "server-only";

import { sql } from "@payloadcms/db-postgres";
import { getPayload } from "payload";
import config from "@payload-config";
import { getConnectPostgresExecutor } from "@/lib/connect/db";
import { computeCanonicalShiftWage } from "../canonical-shift-wage";
import { listStaffPayHistoricalEntriesForStaff } from "../historical-entries";
import { tylerPeriod1RoundingTrueUpIfUnsettled } from "../rounding-true-up";
import { listActiveAllocationsForStaff } from "./queries";
import { allocationCoversSource, settledGrossForSource } from "./settlement-math";
import type { StaffWagePayableSourceRef } from "./types";

export type UnsettledPayableSourceView = {
  sourceKind: StaffWagePayableSourceRef["sourceKind"];
  localDateKey: string;
  payableMinutes: number;
  grossCents: number;
  settledGrossCents: number;
  outstandingGrossCents: number;
  label: string;
  sortKey: string;
  shiftId?: number;
  historicalEntryId?: number;
  payPeriodId?: number;
};

export async function listUnsettledPayableSourcesForStaff(
  staffUserId: number,
): Promise<UnsettledPayableSourceView[]> {
  const allocations = await listActiveAllocationsForStaff(staffUserId);
  const historical = await listStaffPayHistoricalEntriesForStaff(staffUserId);

  const unsettled: UnsettledPayableSourceView[] = [];

  const rounding = tylerPeriod1RoundingTrueUpIfUnsettled(staffUserId, allocations);
  if (rounding && rounding.grossCents > 0) {
    unsettled.push({
      sourceKind: "rounding_true_up",
      payPeriodId: rounding.payPeriodId,
      localDateKey: rounding.localDateKey,
      payableMinutes: rounding.payableMinutes,
      grossCents: rounding.grossCents,
      settledGrossCents: 0,
      outstandingGrossCents: rounding.grossCents,
      label: `Period adjustment (clock rounding) · ${rounding.localDateKey}`,
      sortKey: `${rounding.localDateKey}:rounding:1`,
    });
  }

  for (const entry of historical) {
    const ref: StaffWagePayableSourceRef = {
      sourceKind: "historical_entry",
      historicalEntryId: entry.id,
    };
    const settledGrossCents = settledGrossForSource(allocations, ref);
    const documented = entry.preliminaryGrossCents;
    if (allocationCoversSource(allocations, ref, documented)) continue;
    const outstandingGrossCents = Math.max(0, documented - settledGrossCents);
    unsettled.push({
      ...ref,
      localDateKey: entry.localDateKey,
      payableMinutes: entry.payableMinutes,
      grossCents: documented,
      settledGrossCents,
      outstandingGrossCents,
      label: `Historical ${entry.localDateKey}`,
      sortKey: `${entry.localDateKey}:hist:${entry.id}`,
    });
  }

  const payload = await getPayload({ config });
  const db = getConnectPostgresExecutor(payload);
  if (!db) return unsettled.sort((a, b) => a.sortKey.localeCompare(b.sortKey));

  const shiftResult = await db.execute(
    sql`
      SELECT id, status, started_at, ended_at, local_date_key, pay_period_id
      FROM staff_time_shifts
      WHERE staff_user_id = ${staffUserId} AND status <> 'voided'
      ORDER BY started_at ASC
    `,
  );

  for (const row of (
    shiftResult as {
      rows?: {
        id: number;
        status: string;
        started_at: string;
        ended_at: string | null;
        local_date_key: string;
        pay_period_id: number | null;
      }[];
    }
  ).rows ?? []) {
    if (row.status !== "completed" || !row.ended_at) continue;
    const shiftId = Number(row.id);
    const ref: StaffWagePayableSourceRef = { sourceKind: "time_shift", shiftId };
    const localDateKey = String(row.local_date_key);
    const rateResult = await db.execute(
      sql`
        SELECT rate_cents FROM staff_hourly_rates
        WHERE staff_user_id = ${staffUserId}
          AND effective_from <= ${localDateKey}::date
          AND (effective_to IS NULL OR effective_to >= ${localDateKey}::date)
        ORDER BY effective_from DESC LIMIT 1
      `,
    );
    const hourlyRateCents = Number(
      (rateResult as { rows?: { rate_cents: number }[] }).rows?.[0]?.rate_cents ?? 0,
    );
    const { payableMinutes: minutes, preliminaryGrossCents: documented } =
      computeCanonicalShiftWage({
        startedAt: row.started_at,
        endedAt: row.ended_at,
        hourlyRateCents,
      });
    if (minutes <= 0 || documented <= 0) continue;
    const settledGrossCents = settledGrossForSource(allocations, ref);
    if (allocationCoversSource(allocations, ref, documented)) continue;
    const outstandingGrossCents = Math.max(0, documented - settledGrossCents);
    if (outstandingGrossCents <= 0) continue;
    unsettled.push({
      ...ref,
      localDateKey,
      payableMinutes: minutes,
      grossCents: documented,
      settledGrossCents,
      outstandingGrossCents,
      label: `${localDateKey} · ${Math.floor(minutes / 60)}h ${minutes % 60}m`,
      sortKey: `${localDateKey}:shift:${shiftId}`,
    });
  }

  return unsettled.sort((a, b) => a.sortKey.localeCompare(b.sortKey));
}