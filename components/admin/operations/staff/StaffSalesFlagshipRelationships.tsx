"use client";

import Link from "next/link";
import { StaffSalesFlagshipFrame } from "@/components/admin/operations/staff/StaffSalesFlagshipFrame";
import type { StaffSalesListData } from "@/lib/staff/sales/types";

export function StaffSalesFlagshipRelationships({ data }: { data: StaffSalesListData }) {
  return (
    <StaffSalesFlagshipFrame
      data={data}
      title="My relationships"
      lead="Businesses and contacts you are developing. Detailed relationship CRM expansion will connect here without duplicating prospect records."
    >
      <section className="kxd-flagship-panel kxd-flagship-span-12">
        <h2 className="kxd-flagship-subtitle">Active relationships in your scope ({data.prospects.length})</h2>
        {data.prospects.map((row) => (
          <article key={row.id} className="kxd-flagship-record">
            <Link href={row.href} className="kxd-flagship-record__title">
              {row.companyName}
            </Link>
            <p className="kxd-flagship-secondary-line">{row.contactName}</p>
          </article>
        ))}
      </section>
    </StaffSalesFlagshipFrame>
  );
}