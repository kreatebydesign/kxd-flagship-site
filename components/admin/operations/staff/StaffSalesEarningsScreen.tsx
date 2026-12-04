"use client";

import Link from "next/link";
import { StaffSalesSectionPage } from "@/components/admin/operations/staff/StaffSalesSectionPage";
import type { StaffSalesEarningsView } from "@/lib/staff/sales/earnings-view";

export function StaffSalesEarningsScreen({ initial }: { initial: StaffSalesEarningsView }) {
  return (
    <StaffSalesSectionPage
      title="My earnings"
      lead="Timekeeping, wages, and your compensation agreement. Commission rules are documented separately and require founder approval to activate."
    >
      <p style={{ marginTop: 0 }}>
        Use Time clock for hours worked. Payroll and approved payments appear through studio payroll
        records when your environment is connected to authoritative wage data.
      </p>
      <p>
        <Link href={initial.myTimePayHref} className="kxd-os-link-quiet">
          Open my time and pay
        </Link>
        {" · "}
        <Link href="/admin/operations/staff/time" className="kxd-os-link-quiet">
          Time clock
        </Link>
      </p>
      {!initial.payrollConnected ? (
        <p className="kxd-os-meta">
          Isolated SQLite dev mode: detailed payroll settlement views require local Postgres wage
          tables. Hours you clock still follow the standard timekeeping path.
        </p>
      ) : null}
      {initial.compensationDraftLabel ? (
        <section style={{ marginTop: "1rem" }}>
          <h3 style={{ marginTop: 0 }}>Compensation agreement (draft)</h3>
          <p className="kxd-os-meta">
            {initial.compensationDraftLabel} · status {initial.compensationStatus}
          </p>
          <p className="kxd-os-meta">Not active until founder onboarding and payroll activation.</p>
        </section>
      ) : null}
      <p className="kxd-os-meta" style={{ marginTop: "1rem" }}>
        {initial.commissionDisclosure}
      </p>
    </StaffSalesSectionPage>
  );
}