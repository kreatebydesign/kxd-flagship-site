"use client";

import { StaffSalesSectionPage } from "@/components/admin/operations/staff/StaffSalesSectionPage";
import { SCOREBOARD_POINT_CATALOG } from "@/lib/sales-intelligence/performance/catalog";

export function StaffSalesPerformanceScreen() {
  return (
    <StaffSalesSectionPage
      title="Team performance"
      lead="Shared achievement points for verified outcomes. Points are separate from wages and commissions."
    >
      <p style={{ marginTop: 0 }}>
        Verified achievement ledger is rolling out. Points below are configured targets, not
        historical awards yet.
      </p>
      <table className="kxd-os-table" style={{ width: "100%", marginTop: "1rem" }}>
        <thead>
          <tr>
            <th align="left">Achievement</th>
            <th align="right">Points</th>
          </tr>
        </thead>
        <tbody>
          {Object.entries(SCOREBOARD_POINT_CATALOG).map(([key, value]) => (
            <tr key={key}>
              <td>{key.replace(/([A-Z])/g, " $1").trim()}</td>
              <td align="right">{value}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </StaffSalesSectionPage>
  );
}