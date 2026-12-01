"use client";

import { useCallback, useState } from "react";
import { KxdButton } from "@/components/os";
import { OpsCard, OpsSectionHead } from "@/components/admin/operations/shared/OpsBriefing";
import { formatUsdFromCents } from "@/lib/staff-pay/money";
import type { PayrollFounderEmployeeRow } from "@/lib/staff-pay/payroll-founder-workspace";
import type { StaffPayrollSettlementView } from "@/lib/staff-pay/staff-payroll-settlement-types";

export function StaffPayrollAdvancesAdminCard({
  employees,
  settlementViewByStaffId,
  onMessage,
  onError,
  onRefresh,
}: {
  employees: PayrollFounderEmployeeRow[];
  settlementViewByStaffId: Record<number, StaffPayrollSettlementView>;
  onMessage: (text: string) => void;
  onError: (text: string) => void;
  onRefresh: () => void;
}) {
  const [staffUserId, setStaffUserId] = useState(String(employees[0]?.staffUserId ?? ""));
  const [amountDollars, setAmountDollars] = useState("");
  const [issuedOn, setIssuedOn] = useState("");
  const [purpose, setPurpose] = useState("");
  const [reference, setReference] = useState("");
  const [note, setNote] = useState("");
  const [repayAdvanceId, setRepayAdvanceId] = useState("");
  const [repayDollars, setRepayDollars] = useState("");
  const [repayNote, setRepayNote] = useState("");
  const [busy, setBusy] = useState(false);

  const view = settlementViewByStaffId[Number(staffUserId)];

  const issueAdvance = useCallback(async () => {
    setBusy(true);
    try {
      const cents = Math.round(Number(amountDollars) * 100);
      const res = await fetch("/api/admin/staff/payroll/advances", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "same-origin",
        body: JSON.stringify({
          staffUserId: Number(staffUserId),
          originalCents: cents,
          issuedOn,
          purpose: purpose.trim(),
          externalReference: reference.trim(),
          ownerNote: note.trim() || null,
        }),
      });
      const data = (await res.json()) as { success?: boolean; idempotent?: boolean; error?: string };
      if (!res.ok || !data.success) {
        throw new Error(data.error ?? "Could not record advance.");
      }
      onMessage(data.idempotent ? "Advance already recorded (same reference)." : "Advance recorded.");
      setAmountDollars("");
      setPurpose("");
      setReference("");
      setNote("");
      onRefresh();
    } catch (err) {
      onError(err instanceof Error ? err.message : "Could not record advance.");
    } finally {
      setBusy(false);
    }
  }, [amountDollars, issuedOn, note, onError, onMessage, onRefresh, purpose, reference, staffUserId]);

  const recordRepayment = useCallback(async () => {
    setBusy(true);
    try {
      const advanceId = Number(repayAdvanceId);
      const cents = Math.round(Number(repayDollars) * 100);
      const res = await fetch(`/api/admin/staff/payroll/advances/${advanceId}/repayments`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "same-origin",
        body: JSON.stringify({
          amountCents: cents,
          repaidAt: new Date().toISOString(),
          note: repayNote.trim() || null,
        }),
      });
      const data = (await res.json()) as {
        success?: boolean;
        outstandingCents?: number;
        error?: string;
      };
      if (!res.ok || !data.success) {
        throw new Error(data.error ?? "Could not record repayment.");
      }
      onMessage(
        `Repayment recorded. Outstanding: ${formatUsdFromCents(data.outstandingCents ?? 0)}.`,
      );
      setRepayDollars("");
      setRepayNote("");
      onRefresh();
    } catch (err) {
      onError(err instanceof Error ? err.message : "Could not record repayment.");
    } finally {
      setBusy(false);
    }
  }, [onError, onMessage, onRefresh, repayAdvanceId, repayDollars, repayNote]);

  return (
    <OpsCard>
      <OpsSectionHead label="Issue advance and record repayments" />
      <p className="kxd-os-meta">
        Advances are tracked separately from wages. KXD OS will not deduct these from payroll
        automatically.
      </p>

      <label className="kxd-os-meta" style={{ display: "block", marginTop: "0.75rem" }}>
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

      {view ? (
        <p className="kxd-os-meta" style={{ marginTop: "0.5rem" }}>
          Outstanding advances total: {formatUsdFromCents(view.employeeRepaymentObligationCents)}
        </p>
      ) : null}

      <div style={{ marginTop: "1rem" }}>
        <OpsSectionHead label="Issue advance" />
        <div style={{ display: "grid", gap: "0.5rem" }}>
          <input
            className="kxd-os-input"
            placeholder="Amount (USD)"
            type="number"
            step="0.01"
            value={amountDollars}
            onChange={(e) => setAmountDollars(e.target.value)}
          />
          <input
            className="kxd-os-input"
            type="date"
            value={issuedOn}
            onChange={(e) => setIssuedOn(e.target.value)}
          />
          <input
            className="kxd-os-input"
            placeholder="Purpose"
            value={purpose}
            onChange={(e) => setPurpose(e.target.value)}
          />
          <input
            className="kxd-os-input"
            placeholder="External reference (idempotency)"
            value={reference}
            onChange={(e) => setReference(e.target.value)}
          />
          <textarea
            className="kxd-os-input"
            rows={2}
            placeholder="Owner note (optional)"
            value={note}
            onChange={(e) => setNote(e.target.value)}
          />
          <KxdButton
            type="button"
            loading={busy}
            disabled={!amountDollars || !issuedOn || !purpose.trim() || !reference.trim()}
            onClick={() => void issueAdvance()}
          >
            Record advance
          </KxdButton>
        </div>
      </div>

      {view && view.advanceSummary.advances.length > 0 ? (
        <div style={{ marginTop: "1rem" }}>
          <OpsSectionHead label="Record repayment" />
          <div style={{ display: "grid", gap: "0.5rem" }}>
            <select
              className="kxd-os-input"
              value={repayAdvanceId}
              onChange={(e) => setRepayAdvanceId(e.target.value)}
            >
              <option value="">Select advance</option>
              {view.advanceSummary.advances.map((a) => (
                <option key={a.id} value={a.id}>
                  #{a.id} · {formatUsdFromCents(a.outstandingCents)} outstanding · {a.issuedOn}
                </option>
              ))}
            </select>
            <input
              className="kxd-os-input"
              type="number"
              step="0.01"
              placeholder="Repayment amount (USD)"
              value={repayDollars}
              onChange={(e) => setRepayDollars(e.target.value)}
            />
            <input
              className="kxd-os-input"
              placeholder="Note (optional)"
              value={repayNote}
              onChange={(e) => setRepayNote(e.target.value)}
            />
            <KxdButton
              type="button"
              loading={busy}
              disabled={!repayAdvanceId || !repayDollars}
              onClick={() => void recordRepayment()}
            >
              Record repayment
            </KxdButton>
          </div>
        </div>
      ) : null}
    </OpsCard>
  );
}