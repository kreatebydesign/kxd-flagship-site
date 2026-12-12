import "server-only";

import { formatUsdFromCents } from "./money";
import { loadPayrollFounderWorkspace } from "./payroll-founder-workspace";

export type TodayPayrollPulse = {
  headline: string;
  detail: string;
  href: string;
  nextPayday: string | null;
  onClockLabels: string[];
  requiresAttention: boolean;
};

export async function loadTodayPayrollPulse(): Promise<TodayPayrollPulse | null> {
  try {
    const workspace = await loadPayrollFounderWorkspace();
    if (!workspace) {
      return null;
    }
    const tyler =
      workspace.employees.find((e) => e.wagesOutstandingCents > 0) ??
      workspace.employees[0];
    const onClockLabels = workspace.activeOnClock.map((s) => s.staffLabel);

    const requiresAttention =
      workspace.summary.hasOverdueWages ||
      workspace.summary.hasUnresolvedExcess ||
      workspace.issues.length > 0;

    const outstanding = tyler?.wagesOutstandingCents ?? 0;
    const headline = requiresAttention
      ? `Payroll needs attention · ${formatUsdFromCents(outstanding)} outstanding gross`
      : outstanding > 0
        ? `${formatUsdFromCents(outstanding)} gross wages outstanding`
        : "Payroll is current";

    const payday = workspace.summary.nextPayday;
    const detailParts = [
      payday ? `Next payday ${payday}` : null,
      onClockLabels.length > 0 ? `${onClockLabels.join(", ")} on the clock` : null,
    ].filter(Boolean);

    return {
      headline,
      detail: detailParts.join(" · ") || "Open Payroll for wages, payments, and review.",
      href: workspace.payrollHref,
      nextPayday: payday,
      onClockLabels,
      requiresAttention,
    };
  } catch {
    return null;
  }
}