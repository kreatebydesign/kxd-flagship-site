import { formatUsdFromCents } from "@/lib/staff-pay/money";
import type { ExecutivePayrollSummary } from "@/lib/staff-pay/executive-payroll-summary";
import { OpsCard, OpsKpiStrip, OpsSectionHead, OpsStatusBadge } from "../shared/OpsBriefing";

export function StaffPayrollExecutiveSummary({ summary }: { summary: ExecutivePayrollSummary }) {
  const employee = summary.employees[0];

  return (
    <section aria-label="Payroll and wages" style={{ marginBottom: "1.5rem" }}>
      <OpsSectionHead label="Payroll and wages" />
      <OpsKpiStrip
        items={[
          {
            label: "Outstanding gross wages",
            value: employee ? formatUsdFromCents(employee.outstandingGrossCents) : "—",
          },
          {
            label: "Overdue (past payday)",
            value: employee ? formatUsdFromCents(employee.overdueGrossCents) : "—",
          },
          {
            label: employee?.currentPayPeriodLabel
              ? `Earned (${employee.currentPayPeriodLabel})`
              : "Earned this pay period",
            value: employee ? formatUsdFromCents(employee.currentPayPeriodEarnedGrossCents) : "—",
          },
          {
            label: "Next payday",
            value: summary.nextPayday ?? "See accruing period",
          },
        ]}
      />
      <OpsCard>
        {summary.hasOverdueWages ? (
          <p style={{ marginBottom: "0.75rem" }}>
            <OpsStatusBadge label="Overdue payroll" variant="warning" />
            <span className="kxd-os-meta" style={{ marginLeft: "0.5rem" }}>
              Pay periods past payday with wages still outstanding in the ledger.
            </span>
          </p>
        ) : null}
        {employee?.hasActiveClockShift ? (
          <p style={{ marginBottom: "0.75rem" }}>
            <OpsStatusBadge label="Clocked in" variant="warning" />
            <span className="kxd-os-meta" style={{ marginLeft: "0.5rem" }}>
              Tyler has an active shift. Accrued time is preliminary until the shift ends.
            </span>
          </p>
        ) : null}
        {summary.hasUnresolvedExcess ? (
          <p style={{ marginBottom: "0.75rem" }}>
            <OpsStatusBadge label="Unresolved payment discrepancy" variant="warning" />
            <span className="kxd-os-meta" style={{ marginLeft: "0.5rem" }}>
              Ledger excess {formatUsdFromCents(employee?.unresolvedPaymentExcessCents ?? 0)} is held
              outside wage allocations and is not deducted from future shifts until you classify it.
              {employee && employee.pendingOffLedgerPaymentsCents > 0 ? (
                <>
                  {" "}
                  Reported off-ledger cash not recorded:{" "}
                  {formatUsdFromCents(employee.pendingOffLedgerPaymentsCents)}.
                </>
              ) : null}
            </span>
          </p>
        ) : null}
        <p className="kxd-os-meta">
          <strong>Accruing this period:</strong>{" "}
          {employee ? formatUsdFromCents(employee.accruingGrossCents) : "—"}
          {summary.accruingPeriodLabel ? (
            <>
              {" "}
              ({summary.accruingPeriodLabel})
            </>
          ) : null}
          {summary.nextPeriodLabel ? (
            <>
              {" "}
              · <strong>Next run:</strong> {summary.nextPeriodLabel} (payday {summary.nextPayday})
            </>
          ) : null}
        </p>
        <p className="kxd-os-meta" style={{ marginTop: "0.5rem" }}>
          <strong>Documented gross:</strong>{" "}
          {employee ? formatUsdFromCents(employee.documentedGrossCents) : "—"} ·{" "}
          <strong>Settled in ledger (gross allocations):</strong>{" "}
          {employee ? formatUsdFromCents(employee.settledGrossCents) : "—"} ·{" "}
          <strong>Recorded external payments:</strong>{" "}
          {employee ? formatUsdFromCents(employee.recordedExternalPaymentsCents) : "—"} ·{" "}
          <strong>Commissions:</strong> not in wage ledger
        </p>
        {employee?.currentPayPeriodPayday ? (
          <p className="kxd-os-meta" style={{ marginTop: "0.5rem" }}>
            <strong>Current pay period</strong> ({employee.currentPayPeriodLabel}): earned{" "}
            {formatUsdFromCents(employee.currentPayPeriodEarnedGrossCents)}, settled{" "}
            {formatUsdFromCents(employee.currentPayPeriodSettledGrossCents)}, remaining{" "}
            {formatUsdFromCents(employee.currentPayPeriodOutstandingGrossCents)} · payday{" "}
            {employee.currentPayPeriodPayday}.
          </p>
        ) : null}
        <p className="kxd-os-meta" style={{ marginTop: "0.5rem" }}>
          Each official payday shows only wages earned in that pay period. Earlier unpaid amounts appear
          as carried-forward balance on later periods, not combined into a single paycheck total.
        </p>
        <p className="kxd-os-meta" style={{ marginTop: "0.75rem" }}>
          {summary.disclaimer}
        </p>
      </OpsCard>
    </section>
  );
}