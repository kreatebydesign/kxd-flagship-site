"use client";

import { StaffSalesSectionPage } from "@/components/admin/operations/staff/StaffSalesSectionPage";
import type { PerformanceRollup } from "@/lib/sales-intelligence/performance/ledger";

function humanKind(kind: string): string {
  return kind.replace(/([A-Z])/g, " $1").trim();
}

export function StaffSalesPerformanceScreen({ rollup }: { rollup: PerformanceRollup }) {
  return (
    <StaffSalesSectionPage
      title="Your performance"
      lead="Verified achievement events from the studio ledger. Other team compensation stays private."
    >
      <p>
        All-time: <strong>{rollup.totalPoints}</strong> pts · This week: {rollup.weekPoints} · This month:{" "}
        {rollup.monthPoints}
      </p>
      {rollup.recent.length === 0 ? (
        <p className="kxd-os-meta">No recognition events yet in your scope.</p>
      ) : (
        <ul>
          {rollup.recent.map((row, i) => (
            <li key={`${row.awardedAt}-${i}`} className="kxd-os-meta">
              +{row.points} {humanKind(row.eventKind)} · {new Date(row.awardedAt).toLocaleString()}
            </li>
          ))}
        </ul>
      )}
    </StaffSalesSectionPage>
  );
}