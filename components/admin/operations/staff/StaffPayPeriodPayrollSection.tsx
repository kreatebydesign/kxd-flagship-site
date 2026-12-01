"use client";

import { useMemo, useState } from "react";
import { OpsCard, OpsSectionHead } from "../shared/OpsBriefing";
import { formatStaffPayMinutesLabel } from "@/lib/staff-pay/format-minutes";
import { formatUsdFromCents } from "@/lib/staff-pay/money";
import type { StaffPayPeriodPayrollPresentation } from "@/lib/staff-pay/pay-period-presentation-types";
import { maskExternalReference } from "@/lib/staff-pay/wage-payments/reference-display";

export function StaffPayPeriodPayrollSection({
  presentation,
  paymentReferencesById,
  selectedPayPeriodId,
  onSelectedPayPeriodIdChange,
}: {
  presentation: StaffPayPeriodPayrollPresentation;
  paymentReferencesById?: Record<number, string>;
  selectedPayPeriodId?: number;
  onSelectedPayPeriodIdChange?: (id: number) => void;
}) {
  const [internalId, setInternalId] = useState(presentation.defaultPayPeriodId);
  const selectedId = selectedPayPeriodId ?? internalId;
  const setSelectedId = (id: number) => {
    onSelectedPayPeriodIdChange?.(id);
    if (selectedPayPeriodId == null) setInternalId(id);
  };

  const card = useMemo(
    () => presentation.periods.find((p) => p.payPeriodId === selectedId) ?? presentation.periods[0],
    [presentation.periods, selectedId],
  );

  if (!presentation.ledgerReady) {
    return (
      <OpsCard>
        <p className="kxd-os-meta">
          Per-pay-period wage settlement appears here after the wage payments migration is available.
        </p>
      </OpsCard>
    );
  }

  if (!card) return null;

  return (
    <OpsCard>
      <OpsSectionHead label="Pay by official payday" />
      <p className="kxd-os-meta">
        Each block is one pay period. Gross earned is time worked between period start and end only.
        Carried-forward balances are unpaid wages from earlier periods, shown separately from this
        period&apos;s paycheck.
      </p>

      <label className="kxd-os-meta" style={{ display: "block", marginTop: "0.75rem" }}>
        Pay period
        <select
          className="kxd-os-input"
          style={{ display: "block", width: "100%", maxWidth: "28rem", marginTop: "0.35rem" }}
          value={selectedId}
          onChange={(e) => setSelectedId(Number(e.target.value))}
        >
          {presentation.periods.map((p) => (
            <option key={p.payPeriodId} value={p.payPeriodId}>
              {p.label} · payday {p.officialScheduledPayday}
              {p.periodOpen ? " (open)" : ""}
            </option>
          ))}
        </select>
      </label>

      <ul className="kxd-os-meta" style={{ lineHeight: 1.65, marginTop: "1rem" }}>
        <li>
          <strong>Official scheduled payday:</strong> {card.officialScheduledPayday}
        </li>
        <li>
          <strong>Hours this period:</strong> {formatStaffPayMinutesLabel(card.earnedMinutes)}
        </li>
        <li>
          <strong>Gross earned this period:</strong> {formatUsdFromCents(card.earnedGrossCents)}
        </li>
        {card.carriedForwardGrossCents > 0 ? (
          <li>
            <strong>Carried forward from earlier pay periods:</strong>{" "}
            {formatUsdFromCents(card.carriedForwardGrossCents)} (separate from this period&apos;s earned
            wages)
          </li>
        ) : null}
        <li>
          <strong>Wages settled to this period:</strong> {formatUsdFromCents(card.settledGrossCents)}
        </li>
        <li>
          <strong>Remaining gross this period:</strong> {formatUsdFromCents(card.outstandingGrossCents)}
        </li>
      </ul>

      {card.payments.length > 0 ? (
        <div style={{ marginTop: "0.75rem" }}>
          <p className="kxd-os-meta">
            <strong>Payments with allocations in this period</strong>
          </p>
          <ul className="kxd-os-meta" style={{ paddingLeft: "1.1rem" }}>
            {card.payments.map((p) => {
              const ref = paymentReferencesById?.[p.paymentId];
              return (
                <li key={p.paymentId}>
                  Payday {p.officialScheduledPayday}
                  {p.cashSentDate !== p.officialScheduledPayday ? ` · cash sent ${p.cashSentDate}` : null}
                  {" · "}
                  {formatUsdFromCents(p.allocatedToPeriodCents)} to this period
                  {p.paymentTotalCents !== p.allocatedToPeriodCents
                    ? ` (of ${formatUsdFromCents(p.paymentTotalCents)} payment)`
                    : null}
                  {ref ? ` · ref ${maskExternalReference(ref)}` : null}
                  {p.unresolvedExcessCents > 0 ? (
                    <span>
                      {" "}
                      · {formatUsdFromCents(p.unresolvedExcessCents)} ledger excess on payment (not wages)
                    </span>
                  ) : null}
                </li>
              );
            })}
          </ul>
        </div>
      ) : null}

      {presentation.unresolvedLedgerExcessCents > 0 ? (
        <p className="kxd-os-meta" style={{ marginTop: "0.75rem" }}>
          <strong>Unclassified ledger excess (all payments):</strong>{" "}
          {formatUsdFromCents(presentation.unresolvedLedgerExcessCents)}. Not deducted from future wages
          until classified.
        </p>
      ) : null}
    </OpsCard>
  );
}