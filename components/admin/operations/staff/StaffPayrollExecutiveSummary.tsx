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
            label: "Nov 27 payday bundle",
            value: employee ? formatUsdFromCents(employee.throughOverduePaydayGrossCents) : "—",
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
              Ledger excess {formatUsdFromCents(employee?.unresolvedPaymentExcessCents ?? 0)}.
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
        <p className="kxd-os-meta" style={{ marginTop: "0.5rem" }}>
          <strong>Last payday wage bundle</strong> includes documented shift time plus any pending
          period rounding adjustment (for example $0.43). That adjustment is separate from wages
          accruing toward the next payday (for example shift time after Nov 22).
        </p>
        <p className="kxd-os-meta" style={{ marginTop: "0.75rem" }}>
          {summary.disclaimer}
        </p>
      </OpsCard>
    </section>
  );
}