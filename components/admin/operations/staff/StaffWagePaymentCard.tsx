"use client";

import { useCallback, useEffect, useState } from "react";
import { KxdButton } from "@/components/os";
import { OpsCard, OpsSectionHead } from "@/components/admin/operations/shared/OpsBriefing";
import { formatUsdFromCents } from "@/lib/staff-pay/money";
import { formatExternalReferenceDisplay } from "@/lib/staff-pay/wage-payments/reference-display";
import type {
  StaffWagePayableSourceRef,
  StaffWagePaymentMethod,
  StaffWagePaymentView,
} from "@/lib/staff-pay/wage-payments/types";
import { WAGE_PAYMENT_V1_SOURCE_RULE } from "@/lib/staff-pay/wage-payments/types";

const TYLER_USER_ID = 3;

type SettlementPayload = {
  documentedGrossCents: number;
  settledGrossCents: number;
  outstandingGrossCents: number;
  ledgerReady: boolean;
};

type UnsettledSource = StaffWagePayableSourceRef & {
  localDateKey: string;
  payableMinutes: number;
  grossCents: number;
  outstandingGrossCents?: number;
  settledGrossCents?: number;
  label: string;
  payPeriodId?: number;
};

export function StaffWagePaymentCard({
  onMessage,
  onError,
}: {
  onMessage: (text: string) => void;
  onError: (text: string) => void;
}) {
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [settlement, setSettlement] = useState<SettlementPayload | null>(null);
  const [payments, setPayments] = useState<StaffWagePaymentView[]>([]);
  const [unsettled, setUnsettled] = useState<UnsettledSource[]>([]);
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [externalReference, setExternalReference] = useState("");
  const [officialPayrollDate, setOfficialPayrollDate] = useState("");
  const [settledAt, setSettledAt] = useState("");
  const [paymentMethod, setPaymentMethod] = useState<StaffWagePaymentMethod>("zelle");
  const [declaredTotalDollars, setDeclaredTotalDollars] = useState("");
  const [founderConfirmedExcess, setFounderConfirmedExcess] = useState(false);

  const sourceKey = (s: UnsettledSource) =>
    s.sourceKind === "time_shift"
      ? `shift:${s.shiftId}`
      : s.sourceKind === "historical_entry"
        ? `hist:${s.historicalEntryId}`
        : `rounding:${s.payPeriodId}`;

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch(
        `/api/admin/staff/payroll/wage-payments?staffUserId=${TYLER_USER_ID}`,
        { credentials: "same-origin" },
      );
      const data = (await res.json()) as {
        success?: boolean;
        settlement?: SettlementPayload;
        payments?: StaffWagePaymentView[];
        unsettled?: UnsettledSource[];
        error?: string;
      };
      if (!res.ok || !data.success) {
        throw new Error(data.error ?? "Could not load wage settlement.");
      }
      setSettlement(data.settlement ?? null);
      setPayments(data.payments ?? []);
      setUnsettled(data.unsettled ?? []);
    } catch (err) {
      onError(err instanceof Error ? err.message : "Could not load wage settlement.");
    } finally {
      setLoading(false);
    }
  }, [onError]);

  useEffect(() => {
    void load();
  }, [load]);

  const selectedGross = unsettled
    .filter((s) => selected.has(sourceKey(s)))
    .reduce((sum, s) => sum + (s.outstandingGrossCents ?? s.grossCents), 0);

  const declaredTotalCents = declaredTotalDollars.trim()
    ? Math.round(Number(declaredTotalDollars) * 100)
    : selectedGross;
  const projectedExcess = Math.max(0, declaredTotalCents - selectedGross);

  async function recordPayment() {
    setBusy(true);
    try {
      const allocations: StaffWagePayableSourceRef[] = [];
      for (const s of unsettled) {
        if (!selected.has(sourceKey(s))) continue;
        if (s.sourceKind === "time_shift") {
          allocations.push({ sourceKind: "time_shift", shiftId: s.shiftId });
        } else if (s.sourceKind === "historical_entry") {
          allocations.push({ sourceKind: "historical_entry", historicalEntryId: s.historicalEntryId });
        }
      }
      const res = await fetch("/api/admin/staff/payroll/wage-payments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "same-origin",
        body: JSON.stringify({
          staffUserId: TYLER_USER_ID,
          paymentMethod,
          officialPayrollDate,
          settledAt: settledAt || new Date().toISOString(),
          externalReference,
          declaredTotalCents: Number.isFinite(declaredTotalCents) ? declaredTotalCents : undefined,
          founderConfirmedExcessPurpose: founderConfirmedExcess,
          allocations,
        }),
      });
      const data = (await res.json()) as {
        success?: boolean;
        idempotent?: boolean;
        error?: string;
      };
      if (!res.ok || !data.success) {
        throw new Error(data.error ?? "Could not record wage payment.");
      }
      onMessage(
        data.idempotent
          ? "Payment reference already on file (no duplicate created)."
          : "External wage payment recorded with entry-level allocations.",
      );
      setSelected(new Set());
      await load();
    } catch (err) {
      onError(err instanceof Error ? err.message : "Could not record wage payment.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <OpsCard>
      <OpsSectionHead label="External wage settlements" />
      <p className="kxd-os-meta">
        Records off-platform wage payments with allocations to shifts and historical durations. Not
        tax withholding or net pay.
      </p>
      <p className="kxd-os-meta" style={{ marginTop: "0.5rem" }}>
        {WAGE_PAYMENT_V1_SOURCE_RULE}
      </p>
      {loading ? <p className="kxd-os-meta">Loading settlement…</p> : null}
      {settlement ? (
        <ul className="kxd-os-meta" style={{ marginTop: "0.75rem", lineHeight: 1.6 }}>
          <li>
            <strong>Documented gross:</strong> {formatUsdFromCents(settlement.documentedGrossCents)}
          </li>
          <li>
            <strong>Externally settled:</strong> {formatUsdFromCents(settlement.settledGrossCents)}
          </li>
          <li>
            <strong>Outstanding:</strong> {formatUsdFromCents(settlement.outstandingGrossCents)}
          </li>
        </ul>
      ) : null}

      {payments.length > 0 ? (
        <div style={{ marginTop: "1rem" }}>
          <p className="kxd-os-meta">
            <strong>Recorded payments</strong>
          </p>
          <ul className="kxd-os-meta" style={{ paddingLeft: "1.25rem" }}>
            {payments.map((p) => {
              const payday = p.officialPayrollDate.slice(0, 10);
              const cashSent = p.settledAt.slice(0, 10);
              return (
                <li key={p.id}>
                  {formatUsdFromCents(p.totalCents)} · {p.paymentMethod} · scheduled payday {payday}
                  {payday !== cashSent ? ` · cash sent ${cashSent}` : null} ·{" "}
                  {formatExternalReferenceDisplay(p.externalReference)} ·{" "}
                  {p.status}
                  {p.unresolvedExcessCents > 0
                    ? ` · ${formatUsdFromCents(p.unresolvedExcessCents)} ledger excess`
                    : null}
                </li>
              );
            })}
          </ul>
        </div>
      ) : null}

      {unsettled.length > 0 ? (
        <div style={{ marginTop: "1rem" }}>
          <p className="kxd-os-meta">
            <strong>Unsettled sources</strong> (select for next external payment)
          </p>
          <ul className="kxd-os-meta" style={{ paddingLeft: 0, listStyle: "none" }}>
            {unsettled.map((s) => {
              const key = sourceKey(s);
              const checked = selected.has(key);
              return (
                <li key={key} style={{ marginBottom: "0.35rem" }}>
                  <label>
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() => {
                        const next = new Set(selected);
                        if (checked) next.delete(key);
                        else next.add(key);
                        setSelected(next);
                      }}
                    />{" "}
                    {s.label} · outstanding {formatUsdFromCents(s.outstandingGrossCents ?? s.grossCents)}
                  </label>
                </li>
              );
            })}
          </ul>
          <p className="kxd-os-meta">
            Selected wage allocation total: {formatUsdFromCents(selectedGross)}
            {projectedExcess > 0 ? (
              <>
                {" "}
                · unresolved excess if declared total matches: {formatUsdFromCents(projectedExcess)}
              </>
            ) : null}
          </p>
        </div>
      ) : null}

      <div style={{ marginTop: "1rem", display: "grid", gap: "0.5rem" }}>
        <label className="kxd-os-meta">
          Declared payment total (USD, optional)
          <input
            className="kxd-os-input"
            style={{ display: "block", width: "100%", marginTop: "0.25rem" }}
            value={declaredTotalDollars}
            onChange={(e) => setDeclaredTotalDollars(e.target.value)}
            placeholder={String((selectedGross / 100).toFixed(2))}
          />
        </label>
        {projectedExcess > 0 ? (
          <label className="kxd-os-meta">
            <input
              type="checkbox"
              checked={founderConfirmedExcess}
              onChange={(e) => setFounderConfirmedExcess(e.target.checked)}
            />{" "}
            I confirm the excess above allocated wages is not commission, recoverable overpayment, or
            future credit unless noted in the payment reference.
          </label>
        ) : null}
        <label className="kxd-os-meta">
          Bank or Zelle confirmation
          <input
            className="kxd-os-input"
            style={{ display: "block", width: "100%", marginTop: "0.25rem" }}
            value={externalReference}
            onChange={(e) => setExternalReference(e.target.value)}
            placeholder="Not for internal KXD-FOUNDER-HIST ledger IDs"
          />
        </label>
        <label className="kxd-os-meta">
          Official scheduled payday
          <input
            type="date"
            className="kxd-os-input"
            style={{ display: "block", width: "100%", marginTop: "0.25rem" }}
            value={officialPayrollDate}
            onChange={(e) => setOfficialPayrollDate(e.target.value)}
          />
        </label>
        <label className="kxd-os-meta">
          Date and time cash was sent (ISO, optional)
          <input
            className="kxd-os-input"
            style={{ display: "block", width: "100%", marginTop: "0.25rem" }}
            value={settledAt}
            onChange={(e) => setSettledAt(e.target.value)}
            placeholder="2026-11-03T17:00:00.000Z"
          />
        </label>
        <label className="kxd-os-meta">
          Method
          <select
            className="kxd-os-input"
            style={{ display: "block", width: "100%", marginTop: "0.25rem" }}
            value={paymentMethod}
            onChange={(e) => setPaymentMethod(e.target.value as StaffWagePaymentMethod)}
          >
            <option value="zelle">Zelle</option>
            <option value="ach">ACH</option>
            <option value="check">Check</option>
            <option value="cash">Cash</option>
            <option value="wire">Wire</option>
            <option value="cash-app">Cash App</option>
            <option value="other">Other</option>
          </select>
        </label>
        <KxdButton
          type="button"
          disabled={busy || selected.size === 0 || !externalReference.trim() || !officialPayrollDate}
          loading={busy}
          onClick={() => void recordPayment()}
        >
          Record external wage payment
        </KxdButton>
      </div>
    </OpsCard>
  );
}
