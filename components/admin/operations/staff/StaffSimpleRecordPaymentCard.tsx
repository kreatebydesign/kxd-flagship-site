"use client";

import { useCallback, useEffect, useState } from "react";
import { KxdButton } from "@/components/os";
import { OpsCard, OpsSectionHead } from "@/components/admin/operations/shared/OpsBriefing";
import { formatUsdFromCents } from "@/lib/staff-pay/money";
import { maskExternalReference } from "@/lib/staff-pay/wage-payments/reference-display";
import type { StaffWagePaymentMethod, StaffWagePaymentView } from "@/lib/staff-pay/wage-payments/types";
import type { PayrollFounderEmployeeRow } from "@/lib/staff-pay/payroll-founder-workspace";

type PreviewAllocation = {
  label: string;
  grossCents: number;
};

export function StaffSimpleRecordPaymentCard({
  employees,
  onMessage,
  onError,
}: {
  employees: PayrollFounderEmployeeRow[];
  onMessage: (text: string) => void;
  onError: (text: string) => void;
}) {
  const [staffUserId, setStaffUserId] = useState(String(employees[0]?.staffUserId ?? ""));
  const [amountDollars, setAmountDollars] = useState("");
  const [cashSentDate, setCashSentDate] = useState("");
  const [officialPayday, setOfficialPayday] = useState("");
  const [paymentMethod, setPaymentMethod] = useState<StaffWagePaymentMethod>("zelle");
  const [reference, setReference] = useState("");
  const [confirmExcess, setConfirmExcess] = useState(false);
  const [busy, setBusy] = useState(false);
  const [preview, setPreview] = useState<{
    allocatedCents: number;
    unresolvedExcessCents: number;
    allocations: PreviewAllocation[];
  } | null>(null);
  const [showMechanics, setShowMechanics] = useState(false);
  const [payments, setPayments] = useState<StaffWagePaymentView[]>([]);

  const loadPayments = useCallback(async () => {
    const id = Number(staffUserId);
    if (!Number.isFinite(id) || id <= 0) return;
    try {
      const res = await fetch(`/api/admin/staff/payroll/wage-payments?staffUserId=${id}`, {
        credentials: "same-origin",
      });
      const data = (await res.json()) as {
        success?: boolean;
        payments?: StaffWagePaymentView[];
      };
      if (data.success && data.payments) setPayments(data.payments);
    } catch {
      /* non-blocking */
    }
  }, [staffUserId]);

  useEffect(() => {
    void loadPayments();
  }, [loadPayments]);

  async function runPreview() {
    const id = Number(staffUserId);
    const cents = Math.round(Number(amountDollars) * 100);
    if (!Number.isFinite(cents) || cents <= 0) {
      setPreview(null);
      return;
    }
    try {
      const res = await fetch("/api/admin/staff/payroll/wage-payments/preview", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "same-origin",
        body: JSON.stringify({ staffUserId: id, declaredTotalCents: cents }),
      });
      const data = (await res.json()) as {
        success?: boolean;
        plan?: {
          allocatedCents: number;
          unresolvedExcessCents: number;
          allocationLabels: PreviewAllocation[];
        };
        error?: string;
      };
      if (!res.ok || !data.success || !data.plan) {
        throw new Error(data.error ?? "Could not preview payment.");
      }
      setPreview({
        allocatedCents: data.plan.allocatedCents,
        unresolvedExcessCents: data.plan.unresolvedExcessCents,
        allocations: data.plan.allocationLabels,
      });
    } catch (err) {
      setPreview(null);
      onError(err instanceof Error ? err.message : "Could not preview payment.");
    }
  }

  async function recordPayment() {
    setBusy(true);
    try {
      const id = Number(staffUserId);
      const declaredTotalCents = Math.round(Number(amountDollars) * 100);
      const cashDate = cashSentDate || new Date().toISOString().slice(0, 10);
      const payrollDate = officialPayday.trim() || cashDate;
      const settledAt = `${cashDate}T20:00:00.000Z`;
      const ref =
        reference.trim() ||
        `${paymentMethod.toUpperCase()}-${cashDate}`;
      const res = await fetch("/api/admin/staff/payroll/wage-payments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "same-origin",
        body: JSON.stringify({
          staffUserId: id,
          paymentMethod,
          officialPayrollDate: payrollDate,
          settledAt,
          externalReference: ref,
          declaredTotalCents,
          autoAllocate: true,
          founderConfirmedExcessPurpose: confirmExcess,
        }),
      });
      const data = (await res.json()) as {
        success?: boolean;
        idempotent?: boolean;
        plan?: { unresolvedExcessCents: number };
        error?: string;
      };
      if (!res.ok || !data.success) {
        throw new Error(data.error ?? "Could not record payment.");
      }
      onMessage(
        data.idempotent
          ? "That reference is already recorded."
          : data.plan && data.plan.unresolvedExcessCents > 0
            ? `Payment recorded. ${formatUsdFromCents(data.plan.unresolvedExcessCents)} remains unresolved until you confirm its purpose.`
            : "Payment recorded and wages allocated.",
      );
      setAmountDollars("");
      setReference("");
      setPreview(null);
      setConfirmExcess(false);
      await loadPayments();
    } catch (err) {
      onError(err instanceof Error ? err.message : "Could not record payment.");
    } finally {
      setBusy(false);
    }
  }

  const needsExcessConfirm = (preview?.unresolvedExcessCents ?? 0) > 0;

  return (
    <OpsCard className="kxd-os-ops-card-padding">
      <OpsSectionHead label="Record payment" />
      <p className="kxd-os-meta">
        Off-platform gross wage payment. KXD OS allocates to oldest unpaid time automatically. This
        is not net pay or commission.
      </p>

      <div style={{ display: "grid", gap: "0.75rem", marginTop: "1rem" }}>
        <label className="kxd-os-meta">
          Employee
          <select
            className="kxd-os-input"
            style={{ display: "block", width: "100%", marginTop: "0.35rem" }}
            value={staffUserId}
            onChange={(e) => setStaffUserId(e.target.value)}
          >
            {employees.map((e) => (
              <option key={e.staffUserId} value={e.staffUserId}>
                {e.label}
              </option>
            ))}
          </select>
        </label>
        <label className="kxd-os-meta">
          Amount (USD)
          <input
            type="number"
            step="0.01"
            min="0"
            className="kxd-os-input"
            style={{ display: "block", width: "100%", marginTop: "0.35rem" }}
            value={amountDollars}
            onChange={(e) => setAmountDollars(e.target.value)}
            onBlur={() => void runPreview()}
          />
        </label>
        <label className="kxd-os-meta">
          Date cash was sent
          <input
            type="date"
            className="kxd-os-input"
            style={{ display: "block", width: "100%", marginTop: "0.35rem" }}
            value={cashSentDate}
            onChange={(e) => setCashSentDate(e.target.value)}
          />
        </label>
        <label className="kxd-os-meta">
          Official scheduled payday (when it differs from cash sent)
          <input
            type="date"
            className="kxd-os-input"
            style={{ display: "block", width: "100%", marginTop: "0.35rem" }}
            value={officialPayday}
            onChange={(e) => setOfficialPayday(e.target.value)}
            placeholder="Defaults to cash sent date"
          />
        </label>
        <label className="kxd-os-meta">
          Method
          <select
            className="kxd-os-input"
            style={{ display: "block", width: "100%", marginTop: "0.35rem" }}
            value={paymentMethod}
            onChange={(e) => setPaymentMethod(e.target.value as StaffWagePaymentMethod)}
          >
            <option value="zelle">Zelle</option>
            <option value="ach">ACH</option>
            <option value="check">Check</option>
            <option value="cash">Cash</option>
            <option value="wire">Wire</option>
            <option value="other">Other</option>
          </select>
        </label>
        <label className="kxd-os-meta">
          Reference (when applicable)
          <input
            className="kxd-os-input"
            style={{ display: "block", width: "100%", marginTop: "0.35rem" }}
            placeholder="Bank or Zelle confirmation (not internal KXD ledger IDs)"
            value={reference}
            onChange={(e) => setReference(e.target.value)}
          />
        </label>

        {preview ? (
          <div className="kxd-os-meta" style={{ padding: "0.75rem", background: "var(--kxd-os-surface-muted)" }}>
            <p>
              <strong>Wages this payment covers:</strong> {formatUsdFromCents(preview.allocatedCents)}
            </p>
            {preview.unresolvedExcessCents > 0 ? (
              <p style={{ marginTop: "0.35rem" }}>
                <strong>Unresolved amount:</strong>{" "}
                {formatUsdFromCents(preview.unresolvedExcessCents)} — confirm below before recording.
              </p>
            ) : null}
            {showMechanics && preview.allocations.length > 0 ? (
              <ul style={{ marginTop: "0.5rem", paddingLeft: "1.1rem" }}>
                {preview.allocations.map((a, i) => (
                  <li key={i}>
                    {a.label} · {formatUsdFromCents(a.grossCents)}
                  </li>
                ))}
              </ul>
            ) : null}
          </div>
        ) : null}

        {needsExcessConfirm ? (
          <label className="kxd-os-meta" style={{ display: "flex", gap: "0.5rem", alignItems: "flex-start" }}>
            <input
              type="checkbox"
              checked={confirmExcess}
              onChange={(e) => setConfirmExcess(e.target.checked)}
            />
            <span>
              I acknowledge part of this payment is not yet matched to wage lines. KXD OS will record
              that remainder as unresolved until I classify it later. I am not required to choose
              commission, credit, or overpayment now.
            </span>
          </label>
        ) : null}

        <div style={{ display: "flex", flexWrap: "wrap", gap: "0.65rem" }}>
          <KxdButton
            type="button"
            loading={busy}
            disabled={
              !amountDollars ||
              !cashSentDate ||
              !staffUserId ||
              (needsExcessConfirm && !confirmExcess)
            }
            onClick={() => void recordPayment()}
          >
            Confirm and record
          </KxdButton>
          <KxdButton type="button" variant="ghost" size="sm" onClick={() => void runPreview()}>
            Refresh allocation preview
          </KxdButton>
          <KxdButton
            type="button"
            variant="ghost"
            size="sm"
            onClick={() => setShowMechanics((v) => !v)}
          >
            {showMechanics ? "Hide allocation detail" : "Show allocation detail"}
          </KxdButton>
        </div>
      </div>

      {payments.length > 0 ? (
        <div style={{ marginTop: "1.25rem" }}>
          <p className="kxd-os-meta">
            <strong>Previous external payments</strong>
          </p>
          <ul className="kxd-os-meta" style={{ paddingLeft: "1.25rem" }}>
            {payments.map((p) => {
              const payday = p.officialPayrollDate.slice(0, 10);
              const cashSent = p.settledAt.slice(0, 10);
              const dateLine =
                payday !== cashSent
                  ? `Payday ${payday} · cash sent ${cashSent}`
                  : `Cash sent ${cashSent}`;
              return (
                <li key={p.id}>
                  {dateLine} · {formatUsdFromCents(p.totalCents)} · {p.paymentMethod} · ref{" "}
                  {maskExternalReference(p.externalReference)}
                  {p.unresolvedExcessCents > 0
                    ? ` · ${formatUsdFromCents(p.unresolvedExcessCents)} ledger excess (not wages)`
                    : ""}
                </li>
              );
            })}
          </ul>
        </div>
      ) : null}
    </OpsCard>
  );
}