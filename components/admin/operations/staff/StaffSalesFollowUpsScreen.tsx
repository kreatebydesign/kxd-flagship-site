"use client";

import { StaffSalesSectionPage } from "@/components/admin/operations/staff/StaffSalesSectionPage";
import { OpsListRow, OpsSectionHead } from "@/components/admin/operations/shared/OpsBriefing";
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
        <p>You are caught up on follow-ups in your assigned prospects.</p>
      ) : (
        queue.map((row) => (
          <OpsListRow key={row.id} href={row.href}>
            <p className="kxd-os-ops-list-row__title">{row.companyName}</p>
            <p className="kxd-os-meta">
              {row.nextActionLabel}
              {row.attentionLabel ? ` · ${row.attentionLabel}` : ""}
            </p>
          </OpsListRow>
        ))
      )}
    </StaffSalesSectionPage>
  );
}