"use client";

import { StaffSalesSectionPage } from "@/components/admin/operations/staff/StaffSalesSectionPage";
import { OpsListRow, OpsSectionHead } from "@/components/admin/operations/shared/OpsBriefing";
import type { StaffSalesListData } from "@/lib/staff/sales/types";

export function StaffSalesRelationshipsScreen({ data }: { data: StaffSalesListData }) {
  return (
    <StaffSalesSectionPage
      title="My relationships"
      lead="Businesses and contacts you are developing. Detailed relationship CRM expansion will connect here without duplicating prospect records."
    >
      <OpsSectionHead label="Active relationships in your scope" count={data.prospects.length} />
      {data.prospects.map((row) => (
        <OpsListRow key={row.id} href={row.href}>
          <p className="kxd-os-ops-list-row__title">{row.companyName}</p>
          <p className="kxd-os-meta">{row.contactName}</p>
        </OpsListRow>
      ))}
    </StaffSalesSectionPage>
  );
}