"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import { KxdOsLogo } from "@/components/os";
import { OperationsShell } from "@/components/admin/operations/shared/OperationsShell";
import { KxdPage } from "@/components/os";
import { StaffSalesSubnav } from "@/components/admin/operations/staff/StaffSalesSubnav";
import { useStaffSalesExperience } from "@/components/admin/operations/staff/StaffSalesExperienceContext";
import { FlagshipExperienceAttacher } from "@/components/os/flagship";
import type { StaffSalesListData } from "@/lib/staff/sales/types";
import "@/design-system/os/styles/staff-sales-mobile.css";

export function StaffSalesFlagshipFrame({
  data,
  title,
  lead,
  children,
}: {
  data: StaffSalesListData;
  title?: string;
  lead?: string;
  children: ReactNode;
}) {
  const experience = useStaffSalesExperience();
  const isCds = experience.staffRole === "client_development_specialist";
  const heading = title ?? experience.workspaceTitle;
  const sub = lead ?? experience.heroLead;

  return (
    <OperationsShell activeId="staff-sales" variant="staff">
      <FlagshipExperienceAttacher enabled />
      <KxdPage className="kxd-flagship-canvas kxd-staff-sales-mobile">
        <header className="kxd-flagship-masthead">
          <div>
            <p className="kxd-flagship-eyebrow">{experience.department}</p>
            <KxdOsLogo height={22} />
            <h1 className="kxd-flagship-title">{heading}</h1>
            <p className="kxd-flagship-lead">{sub}</p>
            <p className="kxd-flagship-secondary-line">{experience.welcomeLine}</p>
          </div>
        </header>

        <StaffSalesSubnav items={experience.nav} />

        <div className="kxd-flagship-metrics kxd-flagship-metrics--staff">
          <div className="kxd-flagship-metric">
            <div className="kxd-flagship-metric__value">{data.counts.dueToday}</div>
            <div className="kxd-flagship-metric__label">Due today</div>
          </div>
          <div className="kxd-flagship-metric">
            <div className="kxd-flagship-metric__value">{data.attention.length}</div>
            <div className="kxd-flagship-metric__label">Needs attention</div>
          </div>
          <div className="kxd-flagship-metric">
            <div className="kxd-flagship-metric__value">{data.counts.open}</div>
            <div className="kxd-flagship-metric__label">Open prospects</div>
          </div>
          <div className="kxd-flagship-metric">
            <div className="kxd-flagship-metric__value">{data.counts.total}</div>
            <div className="kxd-flagship-metric__label">Your pipeline</div>
          </div>
        </div>

        <p className="kxd-flagship-secondary-line" style={{ marginBottom: "1rem" }}>
          {isCds
            ? "Relationships, introductions, and qualified meetings in your scope. Founder pricing and closing stay separate."
            : "Discovery, outreach, and qualification in your scope. Proposals and studio-wide revenue stay with Matt."}
        </p>

        <div className="kxd-flagship-action-rail">
          <Link href="/admin/operations/staff/sales/follow-ups" className="kxd-flagship-btn kxd-flagship-btn--primary-cta">
            Follow-ups
          </Link>
          <Link href="/admin/operations/staff/sales/earnings" className="kxd-flagship-btn">
            My earnings
          </Link>
          {isCds ? (
            <Link href="/admin/operations/staff/sales/relationships" className="kxd-flagship-btn">
              My relationships
            </Link>
          ) : null}
        </div>

        {children}
      </KxdPage>
    </OperationsShell>
  );
}