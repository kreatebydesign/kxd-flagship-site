"use client";

import { useState } from "react";
import type { PayrollFounderWorkspace } from "@/lib/staff-pay/payroll-founder-workspace";
import { StaffPayrollExecutiveSummary } from "./StaffPayrollExecutiveSummary";
import { StaffSimpleRecordPaymentCard } from "./StaffSimpleRecordPaymentCard";
import { StaffPayPeriodReviewCard } from "./StaffPayPeriodReviewCard";
import { StaffTylerHistoricalReviewCard } from "./StaffTylerHistoricalReviewCard";
import { StaffTimePayRequestsCard } from "./StaffTimePayRequestsCard";
import { OpsCard, OpsSectionHead, OpsStatusBadge } from "../shared/OpsBriefing";
import { formatUsdFromCents } from "@/lib/staff-pay/money";

export function StaffPayrollFounderWorkspace({
  workspace,
  onMessage,
  onError,
}: {
  workspace: PayrollFounderWorkspace;
  onMessage: (text: string) => void;
  onError: (text: string) => void;
}) {
  const [advancedOpen, setAdvancedOpen] = useState(false);

  return (
    <div id="payroll-review" style={{ scrollMarginTop: "5.5rem" }}>
      <OpsSectionHead label="Payroll" />
      <StaffPayrollExecutiveSummary summary={workspace.summary} />

      <section style={{ marginTop: "1rem" }} aria-label="Team wages">
        <OpsCard>
          <OpsSectionHead label="Who is working" />
          {workspace.activeOnClock.length === 0 ? (
            <p className="kxd-os-meta">No one is on the clock.</p>
          ) : (
            <ul className="kxd-os-meta" style={{ listStyle: "none", padding: 0 }}>
              {workspace.activeOnClock.map((row) => (
                <li key={row.staffLabel} style={{ marginBottom: "0.5rem" }}>
                  <OpsStatusBadge label="On clock" variant="warning" />
                  <span style={{ marginLeft: "0.5rem" }}>
                    {row.staffLabel} · {Math.floor(row.elapsedMinutes / 60)}h {row.elapsedMinutes % 60}
                    m · {row.workIntent}
                  </span>
                </li>
              ))}
            </ul>
          )}

          <OpsSectionHead label="Wages by employee" />
          <div style={{ overflowX: "auto" }}>
            <table className="kxd-os-meta" style={{ width: "100%", borderCollapse: "collapse" }}>
              <thead>
                <tr>
                  <th align="left" style={{ padding: "0.35rem 0" }}>
                    Employee
                  </th>
                  <th align="left">Recorded time</th>
                  <th align="left">Outstanding gross</th>
                  <th align="left">Past payday</th>
                  <th align="left">Accruing</th>
                </tr>
              </thead>
              <tbody>
                {workspace.employees.map((emp) => (
                  <tr key={emp.staffUserId}>
                    <td style={{ padding: "0.35rem 0" }}>
                      {emp.label}
                      {emp.onClock ? " · on clock" : ""}
                    </td>
                    <td>{emp.documentedHoursLabel}</td>
                    <td>{formatUsdFromCents(emp.wagesOutstandingCents)}</td>
                    <td>{formatUsdFromCents(emp.wagesOverdueCents)}</td>
                    <td>{formatUsdFromCents(emp.wagesAccruingCents)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <p className="kxd-os-meta" style={{ marginTop: "0.75rem" }}>
            <strong>Gross wages</strong> ({workspace.moneyLabels.grossWages}).{" "}
            <strong>Net pay</strong> ({workspace.moneyLabels.netPay}).{" "}
            <strong>Commissions</strong> ({workspace.moneyLabels.commissions}).
          </p>
        </OpsCard>
      </section>

      {workspace.issues.length > 0 ? (
        <div style={{ marginTop: "1rem" }}>
        <OpsCard>
          <OpsSectionHead label="Outstanding payroll issues" />
          <ul className="kxd-os-meta" style={{ paddingLeft: "1.25rem" }}>
            {workspace.issues.map((issue, i) => (
              <li key={i}>{issue}</li>
            ))}
          </ul>
        </OpsCard>
        </div>
      ) : null}

      <div style={{ marginTop: "1rem" }}>
        <StaffSimpleRecordPaymentCard
          employees={workspace.employees}
          onMessage={onMessage}
          onError={onError}
        />
      </div>

      <div style={{ marginTop: "1rem" }}>
        <button
          type="button"
          className="kxd-os-link-quiet kxd-os-meta"
          onClick={() => setAdvancedOpen((v) => !v)}
        >
          {advancedOpen ? "Hide pay period review and reconciliation" : "Pay period review and reconciliation"}
        </button>
        {advancedOpen ? (
          <div style={{ marginTop: "0.75rem" }}>
            <StaffTylerHistoricalReviewCard onError={onError} />
            <StaffTimePayRequestsCard onMessage={onMessage} onError={onError} />
            <StaffPayPeriodReviewCard onMessage={onMessage} onError={onError} />
          </div>
        ) : null}
      </div>
    </div>
  );
}