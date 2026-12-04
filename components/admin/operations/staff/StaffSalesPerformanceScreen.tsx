"use client";

import { OpsEmpty, OpsSectionHead } from "@/components/admin/operations/shared/OpsBriefing";
import { StaffSalesSectionPage } from "@/components/admin/operations/staff/StaffSalesSectionPage";
import { ProductMetric, ProductRow } from "@/components/os/product/ProductRow";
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
      <div className="kxd-product-metrics" style={{ marginBottom: "2rem" }}>
        <ProductMetric value={String(rollup.totalPoints)} label="All-time points" />
        <ProductMetric value={String(rollup.weekPoints)} label="This week" />
        <ProductMetric value={String(rollup.monthPoints)} label="This month" />
      </div>

      <OpsSectionHead label="Recent recognition" count={rollup.recent.length} />
      {rollup.recent.length === 0 ? (
        <OpsEmpty message="No recognition events yet in your scope." />
      ) : (
        rollup.recent.map((row, i) => (
          <ProductRow
            key={`${row.awardedAt}-${i}`}
            title={`+${row.points} ${humanKind(row.eventKind)}`}
            meta={new Date(row.awardedAt).toLocaleString()}
          />
        ))
      )}
    </StaffSalesSectionPage>
  );
}