import "server-only";

import { getPayload } from "payload";
import config from "@payload-config";
import { staffActorFromUser } from "@/lib/staff/actor";
import { loadStaffOversight } from "@/lib/staff/oversight";
import { loadExecutivePayrollSummary, type ExecutivePayrollSummary } from "./executive-payroll-summary";
import { loadStaffPayPeriodPayrollPresentation } from "./pay-period-payroll-presentation";
import type { StaffPayPeriodPayrollPresentation } from "./pay-period-presentation-types";
import { loadStaffPayrollSettlementView } from "./staff-payroll-settlement-view";
import type { StaffPayrollSettlementView } from "./staff-payroll-settlement-types";
import { loadStaffWageSettlementSummary } from "./wage-payments/load-settlement";
import { staffRoleTitle } from "@/lib/staff/permissions";
import { formatUsdFromCents } from "./money";
import { TYLER_PERIOD_1_ROUNDING_TRUE_UP_CENTS } from "./tyler-nov27-payroll-bundle";
import { tylerPeriod1RoundingTrueUpIfUnsettled } from "./rounding-true-up";
import { listActiveAllocationsForStaff } from "./wage-payments/queries";
import { canUseConnectPostgres } from "@/lib/connect/db";

export type PayrollFounderEmployeeRow = {
  staffUserId: number;
  label: string;
  roleTitle: string;
  onClock: boolean;
  elapsedMinutes: number | null;
  documentedHoursLabel: string;
  wagesOutstandingCents: number;
  wagesOverdueCents: number;
  wagesAccruingCents: number;
  adjustmentCentsPending: number;
};

export type PayrollFounderWorkspace = {
  summary: ExecutivePayrollSummary;
  payPeriodPayrollByStaffId: Record<number, StaffPayPeriodPayrollPresentation>;
  paymentReferencesByStaffId: Record<number, Record<number, string>>;
  settlementViewByStaffId: Record<number, StaffPayrollSettlementView>;
  employees: PayrollFounderEmployeeRow[];
  activeOnClock: Array<{ staffLabel: string; elapsedMinutes: number; workIntent: string }>;
  issues: string[];
  payrollHref: string;
  moneyLabels: {
    grossWages: string;
    netPay: string;
    commissions: string;
    externalPayments: string;
  };
};

function formatHoursMinutes(totalMinutes: number): string {
  const h = Math.floor(totalMinutes / 60);
  const m = totalMinutes % 60;
  return `${h}h ${m}m`;
}

export async function loadPayrollFounderWorkspace(): Promise<PayrollFounderWorkspace | null> {
  const payload = await getPayload({ config });
  if (!canUseConnectPostgres(payload)) {
    return null;
  }

  const [summary, oversight] = await Promise.all([
    loadExecutivePayrollSummary(),
    loadStaffOversight(),
  ]);
  const staffUsers = await payload.find({
    collection: "users",
    where: { staffRole: { not_equals: "none" } },
    limit: 20,
    depth: 0,
    overrideAccess: true,
  });

  const activeByUser = new Map(
    oversight.activeTimeShifts.map((s) => [s.staffUserId, s]),
  );

  const employees: PayrollFounderEmployeeRow[] = [];
  const payPeriodPayrollByStaffId: Record<number, StaffPayPeriodPayrollPresentation> = {};
  const paymentReferencesByStaffId: Record<number, Record<number, string>> = {};
  const settlementViewByStaffId: Record<number, StaffPayrollSettlementView> = {};

  for (const doc of staffUsers.docs) {
    const actor = staffActorFromUser(doc);
    if (!actor || actor.staffRole === "none" || actor.role === "admin") continue;

    const [settlement, periodPayroll, settlementView] = await Promise.all([
      loadStaffWageSettlementSummary(actor.userId),
      loadStaffPayPeriodPayrollPresentation(actor.userId),
      loadStaffPayrollSettlementView(actor.userId),
    ]);
    settlementViewByStaffId[actor.userId] = settlementView;
    payPeriodPayrollByStaffId[actor.userId] = periodPayroll;
    paymentReferencesByStaffId[actor.userId] = Object.fromEntries(
      settlement.wagePayments.map((p) => [p.id, p.externalReference]),
    );
    const allocations = await listActiveAllocationsForStaff(actor.userId);
    const roundingPending = tylerPeriod1RoundingTrueUpIfUnsettled(actor.userId, allocations);
    const adjustmentCentsPending = roundingPending?.grossCents ?? 0;

    const active = activeByUser.get(actor.userId);
    const summaryRow = summary.employees.find((e) => e.staffUserId === actor.userId);

    employees.push({
      staffUserId: actor.userId,
      label: actor.displayName,
      roleTitle: staffRoleTitle(actor.staffRole),
      onClock: Boolean(active),
      elapsedMinutes: active?.elapsedMinutes ?? null,
      documentedHoursLabel: formatHoursMinutes(settlement.documentedMinutes),
      wagesOutstandingCents: settlement.outstandingGrossCents,
      wagesOverdueCents: summaryRow?.overdueGrossCents ?? settlement.outstandingGrossCents,
      wagesAccruingCents: summaryRow?.accruingGrossCents ?? 0,
      adjustmentCentsPending,
    });
  }

  const issues: string[] = [];
  if (summary.hasOverdueWages) {
    issues.push("Wages are past a scheduled payday and still outstanding in the ledger.");
  }
  if (summary.hasUnresolvedExcess) {
    const excess = summary.employees.reduce((s, e) => s + e.unresolvedPaymentExcessCents, 0);
    issues.push(
      `${formatUsdFromCents(excess)} ledger excess is recorded but not matched to wage lines. It does not reduce accruing wages until you classify it.`,
    );
  }
  for (const emp of employees) {
    if (emp.adjustmentCentsPending > 0) {
      issues.push(
        `${emp.label} has a ${formatUsdFromCents(emp.adjustmentCentsPending)} period rounding adjustment pending (not commission).`,
      );
    }
    if (emp.onClock) {
      issues.push(`${emp.label} is on the clock — time is accruing.`);
    }
  }

  if (employees.some((e) => e.adjustmentCentsPending === TYLER_PERIOD_1_ROUNDING_TRUE_UP_CENTS)) {
    issues.push(
      `Outstanding balance includes ${formatUsdFromCents(
        TYLER_PERIOD_1_ROUNDING_TRUE_UP_CENTS,
      )} from clock rounding on the first pay period — separate from shift 18 accruing wages.`,
    );
  }

  return {
    summary,
    payPeriodPayrollByStaffId,
    paymentReferencesByStaffId,
    settlementViewByStaffId,
    employees,
    activeOnClock: oversight.activeTimeShifts.map((s) => ({
      staffLabel: s.staffLabel,
      elapsedMinutes: s.elapsedMinutes,
      workIntent: s.workIntentCategory,
    })),
    issues,
    payrollHref: "/admin/operations/staff/oversight#payroll-review",
    moneyLabels: {
      grossWages: "Gross documented wages (Time Clock + approved historical time)",
      netPay: "Net pay and tax withholding are handled outside KXD OS",
      commissions: "Commissions are not tracked in the wage ledger",
      externalPayments: "External payments record off-platform cash settled to wages",
    },
  };
}