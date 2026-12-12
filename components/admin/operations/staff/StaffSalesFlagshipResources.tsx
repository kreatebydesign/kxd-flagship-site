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
        <h2 className="kxd-flagship-subtitle" style={{ marginTop: "1.5rem" }}>
          {isCds ? "Conversation guidance (CDS)" : "Qualification guidance (BDS)"}
        </h2>
        {isCds ? (
          <ul className="kxd-flagship-review-hub__links">
            <li>Lead with relationship context: how they heard about KXD, who referred them, and what changed recently.</li>
            <li>Confirm decision makers and timeline before offering founder time.</li>
            <li>Log every meaningful touch in the prospect record so Matt sees verified history.</li>
            <li>Recognition points are milestones, not wages. Earnings and commission stay in My earnings.</li>
          </ul>
        ) : (
          <ul className="kxd-flagship-review-hub__links">
            <li>Qualify fit early: budget realism, timeline, and whether KXD is the right studio.</li>
            <li>Use outreach logging on the prospect record; avoid parallel spreadsheets.</li>
            <li>Book founder meetings only when discovery is credible and contact data is verified.</li>
            <li>Booked meetings award recognition points only after test/live provider confirmation, not simulation.</li>
          </ul>
        )}
        <p className="kxd-flagship-secondary-line" style={{ marginTop: "1.25rem" }}>
          Role: {experience.roleTitle}. Pricing, proposals, and studio-wide revenue stay with Matt.
        </p>
      </section>
    </StaffSalesFlagshipFrame>
  );
}