"use client";

import Link from "next/link";
import { OpsEmpty } from "@/components/admin/operations/shared/OpsBriefing";
import { StaffSalesSectionPage } from "@/components/admin/operations/staff/StaffSalesSectionPage";
import type { StaffSalesEarningsView } from "@/lib/staff/sales/earnings-view";

export function StaffSalesEarningsScreen({ initial }: { initial: StaffSalesEarningsView }) {
  return (
    <StaffSalesSectionPage
      title="My earnings"
      lead="Your time, wages, and compensation agreement. Company revenue and other team compensation stay private."
    >
      <div className="kxd-product-actions" style={{ marginTop: 0, marginBottom: "1.5rem" }}>
        <Link href={initial.myTimePayHref} className="kxd-product-btn kxd-product-btn--primary">
          My time and pay
        </Link>
        <Link href="/admin/operations/staff/time" className="kxd-product-btn kxd-product-btn--ghost">
          Time clock
        </Link>
      </div>

      {!initial.payrollConnected ? (
        <OpsEmpty message="Payroll detail requires connected wage records. In isolated dev, use Time clock for hours; settlement views activate with Postgres payroll data." />
      ) : (
        <p className="kxd-product-empty">Payroll is connected. Open my time and pay for settlement history.</p>
      )}

      {initial.compensationDraftLabel ? (
        <section className="kxd-product-section-block">
          <h3 className="kxd-product-subsection-title">Compensation agreement (draft)</h3>
          <p className="kxd-product-table__secondary">
            {initial.compensationDraftLabel} · {initial.compensationStatus}
          </p>
          <p className="kxd-product-empty">Not active until founder onboarding and payroll activation.</p>
        </section>
      ) : null}

      <p className="kxd-product-table__secondary" style={{ marginTop: "1.25rem" }}>
        {initial.commissionDisclosure}
      </p>
    </StaffSalesSectionPage>
  );
}