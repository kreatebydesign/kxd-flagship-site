import "server-only";

import { sql } from "@payloadcms/db-postgres";
import { getPayload } from "payload";
import config from "@payload-config";
import { canUseConnectPostgres, getConnectPostgresExecutor } from "@/lib/connect/db";
import { ensureStaffPayrollFoundation, loadUpcomingPaydaySummary } from "./bootstrap";
import { loadStaffWageSettlementSummary } from "./wage-payments/load-settlement";
import {
  TYLER_RETHWILL_STAFF_USER_ID,
} from "./tyler-october-historical-reference";
import { sumTylerShiftGrossCents } from "./tyler-nov27-payroll-bundle";
import { loadStaffPayPeriodPayrollPresentation } from "./pay-period-payroll-presentation";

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
  /** Gross earned in the default (current) pay period only. */
  currentPayPeriodEarnedGrossCents: number;
  currentPayPeriodSettledGrossCents: number;
  currentPayPeriodOutstandingGrossCents: number;
  currentPayPeriodLabel: string | null;
  currentPayPeriodPayday: string | null;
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

function localSqlitePayrollSummaryPlaceholder(): ExecutivePayrollSummary {
  return {
    generatedAt: new Date().toISOString(),
    nextPayday: null,
    nextPeriodLabel: null,
    accruingPeriodLabel: null,
    overduePayPeriodLabels: [],
    employees: [],
    hasUnresolvedExcess: false,
    hasOverdueWages: false,
    disclaimer:
      "Payroll ledger data is not available on local SQLite. Team oversight and time tools still work. Full payroll requires the Postgres payroll schema (payroll release integration).",
  };
}

export async function loadExecutivePayrollSummary(): Promise<ExecutivePayrollSummary> {
  const payload = await getPayload({ config });
  if (!canUseConnectPostgres(payload)) {
    return localSqlitePayrollSummaryPlaceholder();
  }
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

  const tylerPeriodPayroll = await loadStaffPayPeriodPayrollPresentation(TYLER_RETHWILL_STAFF_USER_ID);
  const currentPeriod =
    tylerPeriodPayroll.periods.find((p) => p.payPeriodId === tylerPeriodPayroll.defaultPayPeriodId) ??
    tylerPeriodPayroll.periods[tylerPeriodPayroll.periods.length - 1];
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
      currentPayPeriodEarnedGrossCents: currentPeriod?.earnedGrossCents ?? 0,
      currentPayPeriodSettledGrossCents: currentPeriod?.settledGrossCents ?? 0,
      currentPayPeriodOutstandingGrossCents: currentPeriod?.outstandingGrossCents ?? 0,
      currentPayPeriodLabel: currentPeriod?.label ?? null,
      currentPayPeriodPayday: currentPeriod?.officialScheduledPayday ?? null,
      unresolvedPaymentExcessCents,
      paymentCount: tylerSettlement.wagePayments.filter((p) => p.status === "recorded").length,
      recordedExternalPaymentsCents,
      pendingOffLedgerPaymentsCents,
      hasActiveClockShift,
      commissionTrackedInLedger: false,
    },
  ];

  const hasOverdueWages = employees.some((e) => e.overdueGrossCents > 0);

  return {
    generatedAt: new Date().toISOString(),
    nextPayday: payday.nextPayday,
    nextPeriodLabel: payday.nextPeriodLabel,
    accruingPeriodLabel: payday.accruingPeriodLabel,
    overduePayPeriodLabels,
    employees,
    hasUnresolvedExcess: unresolvedPaymentExcessCents > 0,
    hasOverdueWages,
    disclaimer:
      "Gross documented wages exclude commission and net pay. Official scheduled payday labels pay period timing; cash settlement date is when money was sent. Unresolved ledger excess is not applied to future wages until you classify it.",
  };
}