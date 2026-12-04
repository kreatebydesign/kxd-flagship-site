"use client";

import { OpsEmpty, OpsSectionHead } from "@/components/admin/operations/shared/OpsBriefing";
import { StaffSalesSectionPage } from "@/components/admin/operations/staff/StaffSalesSectionPage";
import { ProductRow } from "@/components/os/product/ProductRow";
import type { StaffSalesListData } from "@/lib/staff/sales/types";

export function StaffSalesFollowUpsScreen({ data }: { data: StaffSalesListData }) {
  const queue = [...data.attention].sort((a, b) =>
    (a.nextFollowUp ?? "").localeCompare(b.nextFollowUp ?? ""),
  );

  return (
    <StaffSalesSectionPage
      title="Follow-ups"
      lead="Daily queue of overdue, due today, and stalled conversations in your scope."
    >
      <OpsSectionHead label="Your follow-up queue" count={queue.length} />
      {queue.length === 0 ? (
        <OpsEmpty message="You are caught up on follow-ups in your assigned prospects." />
      ) : (
        queue.map((row) => (
          <ProductRow
            key={row.id}
            href={row.href}
            title={row.companyName}
            meta={`${row.nextActionLabel}${row.attentionLabel ? ` · ${row.attentionLabel}` : ""}`}
          />
        ))
      )}
    </StaffSalesSectionPage>
  );
}