"use client";

import Link from "next/link";
import { OperationsPageHero } from "@/components/admin/operations/shared/OperationsPageHero";
import { OperationsShell } from "@/components/admin/operations/shared/OperationsShell";
import { OpsCard } from "@/components/admin/operations/shared/OpsBriefing";
import { KxdPage } from "@/components/os";
import { StaffSalesSubnav } from "@/components/admin/operations/staff/StaffSalesSubnav";
import { ProductStaffSalesSectionPage } from "@/components/admin/operations/staff/ProductStaffSalesSectionPage";
import { useStaffSalesExperience } from "@/components/admin/operations/staff/StaffSalesExperienceContext";
import { useProductShellActive } from "@/components/os/product/ProductShellContext";

export function StaffSalesSectionPage({
  title,
  lead,
  children,
}: {
  title: string;
  lead: string;
  children: React.ReactNode;
}) {
  const experience = useStaffSalesExperience();
  const product = useProductShellActive();

  if (product) {
    return (
      <OperationsShell activeId="staff-sales" variant="staff">
        <ProductStaffSalesSectionPage title={title} lead={lead}>
          {children}
        </ProductStaffSalesSectionPage>
      </OperationsShell>
    );
  }

  return (
    <OperationsShell activeId="staff-sales" variant="staff">
      <KxdPage className="kxd-os-page--ops kxd-os-page--staff">
        <OperationsPageHero
          eyebrow={experience.workspaceTitle}
          title={title}
          lead={lead}
        />
        <StaffSalesSubnav items={experience.nav} />
        <p className="kxd-os-meta" style={{ marginBottom: "1.25rem" }}>
          <Link href="/admin/operations/staff/sales" className="kxd-os-link-quiet">
            Overview
          </Link>
          {" · "}
          <Link href="/admin/operations/staff" className="kxd-os-link-quiet">
            Staff home
          </Link>
        </p>
        <OpsCard className="kxd-os-ops-card-padding">{children}</OpsCard>
      </KxdPage>
    </OperationsShell>
  );
}