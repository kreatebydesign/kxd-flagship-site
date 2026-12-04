"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ProductPageHeader } from "@/components/os/product/compositions/ProductWorkspacePage";
import { useStaffSalesExperience } from "@/components/admin/operations/staff/StaffSalesExperienceContext";

export function ProductStaffSalesSectionPage({
  title,
  lead,
  children,
}: {
  title: string;
  lead: string;
  children: React.ReactNode;
}) {
  const experience = useStaffSalesExperience();
  const pathname = usePathname() ?? "";

  return (
    <div className="kxd-product-page kxd-product-sales">
      <ProductPageHeader
        eyebrow={experience.workspaceTitle}
        title={title}
        lede={lead}
      />
      <nav className="kxd-product-staff-subnav" aria-label="Sales workspace">
        {experience.nav
          .filter((item) => item.enabled)
          .map((item) => {
            const active =
              pathname === item.href ||
              (item.href !== "/admin/operations/staff/sales" && pathname.startsWith(`${item.href}/`));
            return (
              <Link
                key={item.id}
                href={item.href}
                className={active ? "is-active" : undefined}
              >
                {item.label}
              </Link>
            );
          })}
      </nav>
      <p className="kxd-product-page__summary" style={{ marginBottom: "1.25rem" }}>
        <Link href="/admin/operations/staff/sales">Overview</Link>
        {" · "}
        <Link href="/admin/operations/staff">Staff home</Link>
      </p>
      <div className="kxd-product-card">{children}</div>
    </div>
  );
}