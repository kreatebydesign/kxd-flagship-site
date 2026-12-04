"use client";

import Link from "next/link";
import { StaffSalesSectionPage } from "@/components/admin/operations/staff/StaffSalesSectionPage";

export function StaffSalesEarningsScreen() {
  return (
    <StaffSalesSectionPage
      title="My earnings"
      lead="Timekeeping, wages, and your compensation agreement. Commission rules are documented separately and require founder approval to activate."
    >
      <p style={{ marginTop: 0 }}>
        Use Time clock for hours worked. Payroll and approved payments appear through studio payroll
        records. Percentage-based commission statements may indirectly reference collected project
        revenue without exposing contract totals to other staff.
      </p>
      <p>
        <Link href="/admin/operations/staff/time" className="kxd-os-link-quiet">
          Open time clock
        </Link>
      </p>
      <p className="kxd-os-meta">
        New compensation agreements are configured in draft until Matt approves onboarding and
        payroll activation.
      </p>
    </StaffSalesSectionPage>
  );
}