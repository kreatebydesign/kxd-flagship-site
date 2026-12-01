import "server-only";

import { sql } from "@payloadcms/db-postgres";
import { getPayload } from "payload";
import config from "@payload-config";
import { getConnectPostgresExecutor } from "@/lib/connect/db";
import { ensureStaffPayrollFoundation, loadUpcomingPaydaySummary } from "./bootstrap";
import { loadStaffWageSettlementSummary } from "./wage-payments/load-settlement";
import {
  TYLER_RETHWILL_STAFF_USER_ID,
} from "./tyler-october-historical-reference";
import {
  sumTylerShiftGrossCents,
  tylerNov27PaydayBundleGrossCents,
} from "./tyler-nov27-payroll-bundle";

export type ExecutivePayrollEmployeeSummary = {
  staffUserId: number;
  label: string;
  documentedGrossCents: number;
  settledGrossCents: number;
  outstandingGrossCents: number;
  /** Wages overdue by calendar payday (past paydays, not yet settled). */
  overdueGrossCents: number;
  /** Wages in the open pay period (not yet due on a future payday). */
  accruingGrossCents: number;
  /** Documented gross through the most recent overdue payday (Tyler Nov 27 bundle). */
  throughOverduePaydayGrossCents: number;
  unresolvedPaymentExcessCents: number;
  paymentCount: number;
  recordedExternalPaymentsCents: number;
  /** Reported off-ledger cash not yet recorded in KXD OS. */
  pendingOffLedgerPaymentsCents: number;
  hasActiveClockShift: boolean;
  commissionTrackedInLedger: false;
};

export type ExecutivePayrollSummary = {
  generatedAt: string;
  nextPayday: string | null;
  nextPeriodLabel: string | null;
  accruingPeriodLabel: string | null;
  overduePayPeriodLabels: string[];
  employees: ExecutivePayrollEmployeeSummary[];
  hasUnresolvedExcess: boolean;
  hasOverdueWages: boolean;
  disclaimer: string;
};

export async function loadExecutivePayrollSummary(): Promise<ExecutivePayrollSummary> {
  const payload = await getPayload({ config });
  await ensureStaffPayrollFoundation(payload);

  const payday = await loadUpcomingPaydaySummary(payload);
  const db = getConnectPostgresExecutor(payload);

  const overduePayPeriodLabels: string[] = [];
  if (db) {
    const today = new Date().toISOString().slice(0, 10);
    const overdue = await db.execute(
      sql`
        SELECT label, payday
        FROM staff_pay_periods
        WHERE payday < ${today}::date
        ORDER BY payday DESC
      `,
    );
    const rows = (overdue as { rows?: { label: string; payday: string }[] }).rows ?? [];
    for (const row of rows) {
      overduePayPeriodLabels.push(String(row.label));
    }
  }

  const tylerSettlement = await loadStaffWageSettlementSummary(TYLER_RETHWILL_STAFF_USER_ID);

  const unresolvedPaymentExcessCents = tylerSettlement.wagePayments
    .filter((p) => p.status === "recorded")
    .reduce((sum, p) => sum + (p.unresolvedExcessCents ?? 0), 0);

  const recordedExternalPaymentsCents = tylerSettlement.wagePayments
    .filter((p) => p.status === "recorded")
    .reduce((sum, p) => sum + p.totalCents, 0);

  const reportedNovemberOffLedgerCents = 40_000 + 15_700;
  const hasNov21OrNov30Recorded = tylerSettlement.wagePayments.some((p) => {
    if (p.status !== "recorded") return false;
    const d = p.officialPayrollDate;
    return d === "2026-11-21" || d === "2026-11-30";
  });
  const pendingOffLedgerPaymentsCents = hasNov21OrNov30Recorded ? 0 : reportedNovemberOffLedgerCents;

  const accruedShiftGrossCents = sumTylerShiftGrossCents([18]);

  let hasActiveClockShift = false;
  if (db) {
    const active = await db.execute(
      sql`
        SELECT id FROM staff_time_shifts
        WHERE staff_user_id = ${TYLER_RETHWILL_STAFF_USER_ID}
          AND status = 'active'
        LIMIT 1
      `,
    );
    hasActiveClockShift = Boolean((active as { rows?: unknown[] }).rows?.[0]);
  }

  const throughOverduePaydayGrossCents = tylerNov27PaydayBundleGrossCents();
  const overdueGrossCents = Math.max(0, tylerSettlement.outstandingGrossCents - accruedShiftGrossCents);
  const accruingGrossCents = Math.min(accruedShiftGrossCents, tylerSettlement.outstandingGrossCents);

  const employees: ExecutivePayrollEmployeeSummary[] = [
    {
      staffUserId: TYLER_RETHWILL_STAFF_USER_ID,
      label: "Tyler Rethwill",
      documentedGrossCents: tylerSettlement.documentedGrossCents,
      settledGrossCents: tylerSettlement.settledGrossCents,
      outstandingGrossCents: tylerSettlement.outstandingGrossCents,
      overdueGrossCents,
      accruingGrossCents,
      throughOverduePaydayGrossCents,
      unresolvedPaymentExcessCents,
      paymentCount: tylerSettlement.wagePayments.filter((p) => p.status === "recorded").length,
      recordedExternalPaymentsCents,
      pendingOffLedgerPaymentsCents,
      hasActiveClockShift,
      commissionTrackedInLedger: false,
    },
  ];

  const hasOverdueWages =
    tylerSettlement.outstandingGrossCents > 0 && overduePayPeriodLabels.length > 0;

  return {
    generatedAt: new Date().toISOString(),
    nextPayday: payday.nextPayday,
    nextPeriodLabel: payday.nextPeriodLabel,
    accruingPeriodLabel: payday.accruingPeriodLabel,
    overduePayPeriodLabels,
    employees,
    hasUnresolvedExcess: unresolvedPaymentExcessCents > 0 || pendingOffLedgerPaymentsCents > 0,
    hasOverdueWages,
    disclaimer:
      "Gross documented wages exclude commission and net pay. External payments record cash settled off-platform. Unresolved excess requires founder purpose confirmation.",
  };
}