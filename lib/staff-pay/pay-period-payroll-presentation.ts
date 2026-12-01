import "server-only";

import { sql } from "@payloadcms/db-postgres";
import { getPayload } from "payload";
import config from "@payload-config";
import { getConnectPostgresExecutor } from "@/lib/connect/db";
import { STAFF_PAYROLL_DEFAULTS } from "./constants";
import { toDateKeyInTimezone } from "@/lib/staff-time/dates";
import type {
  PayPeriodPayrollCard,
  PayPeriodPaymentLedgerSlice,
  StaffPayPeriodPayrollPresentation,
} from "./pay-period-presentation-types";
import { loadStaffWagePeriodSettlement } from "./wage-payments/load-settlement";
import {
  listActiveAllocationsForStaff,
  listStaffWagePaymentsForStaff,
} from "./wage-payments/queries";
import { staffWagePaymentsTableReady } from "./wage-payments/table-ready";

type PeriodRow = {
  id: number;
  period_start: string;
  period_end: string;
  payday: string;
  label: string;
};

function allocationInPeriodScope(
  alloc: {
    payPeriodId: number | null;
    localDateKey: string;
    wagePaymentId: number;
    grossCents: number;
    status: string;
  },
  payPeriodId: number,
  periodStart: string,
  periodEnd: string,
): boolean {
  if (alloc.status !== "active") return false;
  return (
    alloc.payPeriodId === payPeriodId ||
    (alloc.localDateKey >= periodStart && alloc.localDateKey <= periodEnd)
  );
}

export async function loadStaffPayPeriodPayrollPresentation(
  staffUserId: number,
): Promise<StaffPayPeriodPayrollPresentation> {
  const ledgerReady = await staffWagePaymentsTableReady();
  const payload = await getPayload({ config });
  const db = getConnectPostgresExecutor(payload);

  const empty: StaffPayPeriodPayrollPresentation = {
    staffUserId,
    ledgerReady,
    defaultPayPeriodId: 0,
    unresolvedLedgerExcessCents: 0,
    periods: [],
  };

  if (!db) return empty;

  const periodsResult = await db.execute(
    sql`
      SELECT id, period_start, period_end, payday, label
      FROM staff_pay_periods
      ORDER BY period_start ASC
    `,
  );
  const periodRows = (periodsResult as { rows?: PeriodRow[] }).rows ?? [];
  if (periodRows.length === 0) return empty;

  const timeZone = STAFF_PAYROLL_DEFAULTS.timezone;
  const todayKey = toDateKeyInTimezone(new Date(), timeZone);

  let defaultPayPeriodId = periodRows[periodRows.length - 1].id;
  for (const row of periodRows) {
    const start = String(row.period_start).slice(0, 10);
    const end = String(row.period_end).slice(0, 10);
    if (todayKey >= start && todayKey <= end) {
      defaultPayPeriodId = Number(row.id);
      break;
    }
  }

  const wagePayments = ledgerReady ? await listStaffWagePaymentsForStaff(staffUserId) : [];
  const allAllocations = ledgerReady ? await listActiveAllocationsForStaff(staffUserId) : [];

  const unresolvedLedgerExcessCents = wagePayments
    .filter((p) => p.status === "recorded")
    .reduce((sum, p) => sum + (p.unresolvedExcessCents ?? 0), 0);

  const cards: PayPeriodPayrollCard[] = [];
  let carriedForwardRunning = 0;

  for (const row of periodRows) {
    const payPeriodId = Number(row.id);
    const periodStart = String(row.period_start).slice(0, 10);
    const periodEnd = String(row.period_end).slice(0, 10);
    const officialScheduledPayday = String(row.payday).slice(0, 10);
    const periodOpen = periodEnd >= todayKey;

    const settlement = ledgerReady
      ? await loadStaffWagePeriodSettlement({
          staffUserId,
          payPeriodId,
          periodStart,
          periodEnd,
        })
      : {
          documentedGrossCents: 0,
          documentedMinutes: 0,
          settledGrossCents: 0,
          outstandingGrossCents: 0,
        };

    const payments: PayPeriodPaymentLedgerSlice[] = [];
    for (const payment of wagePayments.filter((p) => p.status === "recorded")) {
      const inPeriod = allAllocations.filter((a) =>
        allocationInPeriodScope(a, payPeriodId, periodStart, periodEnd),
      );
      const forThisPayment = inPeriod.filter((a) => a.wagePaymentId === payment.id);
      if (forThisPayment.length === 0) continue;
      const allocatedToPeriodCents = forThisPayment.reduce((s, a) => s + a.grossCents, 0);
      payments.push({
        paymentId: payment.id,
        officialScheduledPayday: payment.officialPayrollDate,
        cashSentDate: payment.settledAt.slice(0, 10),
        allocatedToPeriodCents,
        paymentTotalCents: payment.totalCents,
        unresolvedExcessCents: payment.unresolvedExcessCents,
      });
    }

    payments.sort((a, b) => a.cashSentDate.localeCompare(b.cashSentDate));

    cards.push({
      payPeriodId,
      label: String(row.label),
      periodStart,
      periodEnd,
      officialScheduledPayday,
      periodOpen,
      earnedMinutes: settlement.documentedMinutes,
      earnedGrossCents: settlement.documentedGrossCents,
      settledGrossCents: settlement.settledGrossCents,
      outstandingGrossCents: settlement.outstandingGrossCents,
      carriedForwardGrossCents: carriedForwardRunning,
      payments,
    });

    carriedForwardRunning += settlement.outstandingGrossCents;
  }

  return {
    staffUserId,
    ledgerReady,
    defaultPayPeriodId,
    unresolvedLedgerExcessCents,
    periods: cards,
  };
}
