"use client";

import Link from "next/link";
import { StaffSalesFlagshipFrame } from "@/components/admin/operations/staff/StaffSalesFlagshipFrame";
import type { StaffSalesEarningsView } from "@/lib/staff/sales/earnings-view";
import type { StaffSalesListData } from "@/lib/staff/sales/types";

export function StaffSalesFlagshipEarnings({
  data,
  initial,
}: {
  data: StaffSalesListData;
  initial: StaffSalesEarningsView;
}) {
  return (
    <StaffSalesFlagshipFrame
      data={data}
      title="My earnings"
      lead="Timekeeping, wages, and your compensation agreement. Commission rules are documented separately and require founder approval to activate."
    >
      <section className="kxd-flagship-panel kxd-flagship-span-12">
        <p className="kxd-flagship-secondary-line" style={{ marginTop: 0 }}>
          Use Time clock for hours worked. Payroll and approved payments appear through studio payroll records
          when your environment is connected to authoritative wage data.
        </p>
        <p className="kxd-flagship-action-rail">
          <Link href={initial.myTimePayHref} className="kxd-flagship-btn kxd-flagship-btn--primary-cta">
            Open my time and pay
          </Link>
          <Link href="/admin/operations/staff/time" className="kxd-flagship-btn">
            Time clock
          </Link>
        </p>
        {!initial.payrollConnected ? (
          <p className="kxd-flagship-empty">
            Isolated SQLite dev mode: detailed payroll settlement views require local Postgres wage tables. Hours
            you clock still follow the standard timekeeping path.
          </p>
        ) : null}
        {initial.compensationDraftLabel ? (
          <div style={{ marginTop: "1rem" }}>
            <h3 className="kxd-flagship-subtitle">Compensation agreement (draft)</h3>
            <p className="kxd-flagship-secondary-line">
              {initial.compensationDraftLabel} · status {initial.compensationStatus}
            </p>
            <p className="kxd-flagship-empty">Not active until founder onboarding and payroll activation.</p>
          </div>
        ) : null}
        <p className="kxd-flagship-secondary-line" style={{ marginTop: "1rem" }}>
          {initial.commissionDisclosure}
        </p>
      </section>
    </StaffSalesFlagshipFrame>
  );
}