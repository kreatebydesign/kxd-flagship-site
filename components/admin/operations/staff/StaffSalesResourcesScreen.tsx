"use client";

import Link from "next/link";
import { StaffSalesSectionPage } from "@/components/admin/operations/staff/StaffSalesSectionPage";

const RESOURCES = [
  {
    title: "KXD services",
    body: "Websites, brand systems, SEO, content, and custom software connected to KXD OS.",
  },
  {
    title: "Qualification guidance",
    body: "Pursue genuine fit, credible buying signals, and verified contact paths. Do not chase volume.",
  },
  {
    title: "Conversation guidance",
    body: "Listen first. Use verified context. Keep outreach natural, concise, and human.",
  },
  {
    title: "Portfolio",
    body: "Reference client work that matches the prospect industry and goals. Ask Matt before sharing confidential case details.",
  },
];

export function StaffSalesResourcesScreen() {
  return (
    <StaffSalesSectionPage
      title="Sales resources"
      lead="Approved positioning, qualification, and conversation guidance for the sales team."
    >
      <ul style={{ margin: 0, paddingLeft: "1.1rem" }}>
        {RESOURCES.map((item) => (
          <li key={item.title} style={{ marginBottom: "1rem" }}>
            <strong>{item.title}</strong>
            <p style={{ margin: "0.35rem 0 0" }}>{item.body}</p>
          </li>
        ))}
      </ul>
      <p className="kxd-os-meta" style={{ marginTop: "1.25rem" }}>
        Partner referral program remains separate.{" "}
        <Link href="/admin/training" className="kxd-os-link-quiet">
          Training modules
        </Link>
      </p>
    </StaffSalesSectionPage>
  );
}