"use client";

import Link from "next/link";
import { StaffSalesFlagshipFrame } from "@/components/admin/operations/staff/StaffSalesFlagshipFrame";
import { useStaffSalesExperience } from "@/components/admin/operations/staff/StaffSalesExperienceContext";
import type { StaffSalesListData } from "@/lib/staff/sales/types";

export function StaffSalesFlagshipResources({ data }: { data: StaffSalesListData }) {
  const experience = useStaffSalesExperience();
  const isCds = experience.staffRole === "client_development_specialist";

  return (
    <StaffSalesFlagshipFrame
      data={data}
      title="Sales resources"
      lead="Authorized reference links for daily work. Founder pricing, proposals, and studio financials are not listed here."
    >
      <section className="kxd-flagship-panel kxd-flagship-span-12">
        <h2 className="kxd-flagship-subtitle">Daily workflows</h2>
        <ul className="kxd-flagship-review-hub__links">
          <li>
            <Link href="/admin/operations/staff/sales">Overview and prospects</Link>
          </li>
          <li>
            <Link href="/admin/operations/staff/sales/follow-ups">Follow-up queue</Link>
          </li>
          <li>
            <Link href="/admin/operations/staff/sales/meetings">Schedule founder meeting</Link>
          </li>
          <li>
            <Link href="/admin/operations/staff/sales/performance">Your performance ledger</Link>
          </li>
          <li>
            <Link href="/admin/operations/staff/sales/earnings">My earnings (authorized view)</Link>
          </li>
          {isCds ? (
            <li>
              <Link href="/admin/operations/staff/sales/relationships">My relationships</Link>
            </li>
          ) : null}
        </ul>
        <h2 className="kxd-flagship-subtitle" style={{ marginTop: "1.5rem" }}>
          Studio systems
        </h2>
        <ul className="kxd-flagship-review-hub__links">
          <li>
            <Link href="/admin/operations/staff/time">Time clock</Link>
          </li>
          <li>
            <Link href="/admin/operations/staff/training">Training</Link>
          </li>
        </ul>
        <p className="kxd-flagship-empty" style={{ marginTop: "1.25rem" }}>
          Role: {experience.roleTitle}. {isCds ? "Focus on relationship development and qualified introductions." : "Focus on discovery, outreach, and qualification."}
        </p>
      </section>
    </StaffSalesFlagshipFrame>
  );
}