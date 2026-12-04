"use client";

import Link from "next/link";
import { StaffSalesSectionPage } from "@/components/admin/operations/staff/StaffSalesSectionPage";

export function StaffSalesResourcesScreen() {
  return (
    <StaffSalesSectionPage
      title="Sales resources"
      lead="Authorized reference links for daily work."
    >
      <ul className="kxd-os-meta">
        <li>
          <Link href="/admin/operations/staff/sales/follow-ups">Follow-up queue</Link>
        </li>
        <li>
          <Link href="/admin/operations/staff/sales/meetings">Meetings</Link>
        </li>
        <li>
          <Link href="/admin/operations/staff/sales/performance">Performance</Link>
        </li>
        <li>
          <Link href="/admin/operations/staff/sales/earnings">My earnings</Link>
        </li>
        <li>
          <Link href="/admin/operations/staff/time">Time clock</Link>
        </li>
      </ul>
    </StaffSalesSectionPage>
  );
}