"use client";

import { OpsCard, OpsSectionHead, OpsStatusBadge } from "../shared/OpsBriefing";
import { formatUsdFromCents } from "@/lib/staff-pay/money";
import type { StaffEmployeeAdvanceSummary } from "@/lib/staff-pay/advances/types";
import { STAFF_ADVANCE_DISCLAIMER } from "@/lib/staff-pay/advances/types";
import type { StaffPayrollSettlementView } from "@/lib/staff-pay/staff-payroll-settlement-types";
import { CASH_DISBURSEMENT_KIND_LABELS } from "@/lib/staff-pay/cash-disbursements/types";
import { PAYROLL_SETTLEMENT_CASH_DISCLAIMER } from "@/lib/staff-pay/cash-disbursements/types";
import { maskExternalReference } from "@/lib/staff-pay/wage-payments/reference-display";

function advanceStatusLabel(status: string): string {
  if (status === "outstanding") return "Outstanding";
  if (status === "partially_repaid") return "Partially repaid";
  if (status === "repaid") return "Repaid";
  return status;
}

export function StaffEmployeeAdvanceCard({
  advanceSummary,
  settlementView,
  variant,
}: {
  advanceSummary: StaffEmployeeAdvanceSummary;
  settlementView?: StaffPayrollSettlementView | null;
  variant: "founder" | "employee";
}) {
  const hasCash =
    (settlementView?.cashDisbursements.length ?? 0) > 0;
  const hasAdvances = advanceSummary.ledgerReady && advanceSummary.advances.length > 0;

  if (!advanceSummary.ledgerReady && !hasCash && !settlementView) {
    return null;
  }

  return (
    <OpsCard>
      <OpsSectionHead label="Advances and cash (separate from earned wages)" />
      {settlementView?.allClosedPayPeriodsWagesSettled ? (
        <p className="kxd-os-meta" style={{ marginBottom: "0.75rem" }}>
          <OpsStatusBadge label="Closed pay periods settled" variant="success" />
          <span style={{ marginLeft: "0.5rem" }}>
            Documented wages through each closed pay period are satisfied in the wage ledger.
          </span>
        </p>
      ) : null}

      {settlementView?.wageLedgerExcessIsNotEmployeeDebt ? (
        <p className="kxd-os-meta" style={{ marginBottom: "0.75rem" }}>
          <strong>Unclassified wage payment excess (not employee debt):</strong>{" "}
          {formatUsdFromCents(settlementView.unresolvedWageLedgerExcessCents)}. Commissions and
          advances stay separate from this amount.
        </p>
      ) : null}

      {hasCash ? (
        <div style={{ marginBottom: "0.75rem" }}>
          <p className="kxd-os-meta">
            <strong>Cash disbursement history</strong>
          </p>
          <ul className="kxd-os-meta" style={{ paddingLeft: "1.1rem" }}>
            {settlementView!.cashDisbursements.map((d) => (
              <li key={d.id} style={{ marginBottom: "0.35rem" }}>
                {formatUsdFromCents(d.amountCents)} · {d.label} · cash sent {d.cashSentOn}
                {d.officialPayrollDate ? ` · payday ${d.officialPayrollDate}` : ""}
                <br />
                {CASH_DISBURSEMENT_KIND_LABELS[d.disbursementKind]}. {d.purposeNote}
                {variant === "founder" ? (
                  <>
                    {" "}
                    Ref {maskExternalReference(d.externalReference)}.
                  </>
                ) : null}
              </li>
            ))}
          </ul>
          <p className="kxd-os-meta" style={{ marginTop: "0.35rem" }}>
            {PAYROLL_SETTLEMENT_CASH_DISCLAIMER}
          </p>
        </div>
      ) : null}

      {advanceSummary.advances.length === 0 ? (
        <p className="kxd-os-meta">No employee advances recorded yet.</p>
      ) : (
        <div style={{ marginTop: "0.75rem" }}>
          {advanceSummary.advances.map((adv) => (
            <div key={adv.id} style={{ marginBottom: "1rem" }}>
              <p className="kxd-os-meta">
                <OpsStatusBadge
                  label={advanceStatusLabel(adv.status)}
                  variant={adv.outstandingCents > 0 ? "warning" : "success"}
                />
                <span style={{ marginLeft: "0.5rem" }}>
                  <strong>{adv.purpose}</strong>
                </span>
              </p>
              <ul className="kxd-os-meta" style={{ lineHeight: 1.6, marginTop: "0.35rem" }}>
                <li>
                  <strong>Original advance:</strong> {formatUsdFromCents(adv.originalCents)}
                </li>
                <li>
                  <strong>Outstanding advance:</strong> {formatUsdFromCents(adv.outstandingCents)}
                </li>
                <li>
                  <strong>Date issued:</strong> {adv.issuedOn}
                </li>
                {variant === "founder" ? (
                  <li>
                    <strong>Reference:</strong> {maskExternalReference(adv.externalReference)}
                  </li>
                ) : null}
              </ul>
              {adv.repayments.length > 0 ? (
                <div style={{ marginTop: "0.35rem" }}>
                  <p className="kxd-os-meta">
                    <strong>Repayment history</strong>
                  </p>
                  <ul className="kxd-os-meta" style={{ paddingLeft: "1.1rem" }}>
                    {adv.repayments.map((r) => (
                      <li key={r.id}>
                        {formatUsdFromCents(r.amountCents)} on{" "}
                        {new Date(r.repaidAt).toLocaleDateString()}
                        {r.note ? ` · ${r.note}` : ""}
                      </li>
                    ))}
                  </ul>
                </div>
              ) : (
                <p className="kxd-os-meta" style={{ marginTop: "0.25rem" }}>
                  Repayment history: none recorded yet.
                </p>
              )}
            </div>
          ))}
          {settlementView?.onlyRepaymentObligationIsAdvance ? (
            <p className="kxd-os-meta">
              The only documented repayment obligation is{" "}
              {formatUsdFromCents(settlementView.employeeRepaymentObligationCents)} toward employee
              advance(s). Wage ledger excess is not treated as employee debt.
            </p>
          ) : null}
        </div>
      )}

      <p className="kxd-os-meta" style={{ marginTop: "0.75rem" }}>
        {STAFF_ADVANCE_DISCLAIMER}
      </p>
    </OpsCard>
  );
}