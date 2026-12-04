"use client";

import { OpsEmpty, OpsSectionHead } from "@/components/admin/operations/shared/OpsBriefing";
import { StaffSalesSectionPage } from "@/components/admin/operations/staff/StaffSalesSectionPage";
import { ProductRow } from "@/components/os/product/ProductRow";
import type { StaffSalesListData } from "@/lib/staff/sales/types";

function displayCompany(name: string): string {
  return name.replace(/^\[(?:DEV|SYNTH|QA)\]\s*/i, "").trim() || name;
}

export function StaffSalesRelationshipsScreen({ data }: { data: StaffSalesListData }) {
  return (
    <StaffSalesSectionPage
      title="Relationships"
      lead="Contacts and organizations in your scope."
    >
      <OpsSectionHead label="Your relationships" count={data.prospects.length} />
      {data.prospects.length === 0 ? (
        <OpsEmpty message="No relationships in your scope yet." />
      ) : (
        data.prospects.map((row) => (
          <ProductRow
            key={row.id}
            href={`/admin/operations/staff/sales?focus=${row.id}`}
            title={displayCompany(row.companyName)}
            meta={`${row.contactName} · ${row.statusLabel}`}
          />
        ))
      )}
    </StaffSalesSectionPage>
  );
}