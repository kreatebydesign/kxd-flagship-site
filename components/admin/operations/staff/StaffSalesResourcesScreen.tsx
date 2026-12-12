"use client";

import Link from "next/link";
import { StaffSalesSectionPage } from "@/components/admin/operations/staff/StaffSalesSectionPage";
import { STAFF_KNOWLEDGE_MODULES } from "@/lib/sales-knowledge/staff-library";

export function StaffSalesResourcesScreen() {
  return (
    <StaffSalesSectionPage
      title="Sales resources"
      lead="Approved knowledge and daily work links. No pricing or contract language."
    >
      <h3 className="kxd-os-meta" style={{ marginBottom: "0.5rem" }}>
        KXD knowledge
      </h3>
      <ul className="kxd-os-meta" style={{ marginBottom: "1.5rem" }}>
        {STAFF_KNOWLEDGE_MODULES.map((module) => (
          <li key={module.id}>
            <strong>{module.title}</strong>
            {" — "}
            {module.summary}
          </li>
        ))}
      </ul>
      <ul className="kxd-os-meta">
        <li>
          <Link href="/admin/operations/staff/sales/club">Sales Club</Link>
        </li>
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