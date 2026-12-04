"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useStaffSalesExperience } from "@/components/admin/operations/staff/StaffSalesExperienceContext";

function navActive(pathname: string, href: string): boolean {
  if (pathname === href) return true;
  if (href !== "/admin/operations/staff/sales" && pathname.startsWith(`${href}/`)) {
    return true;
  }
  return false;
}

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
    <div className="kxd-product-page kxd-product-sales kxd-product-staff-sales">
      <header className="kxd-product-page__header kxd-product-sales__header">
        <div className="kxd-product-sales__header-row">
          <div>
            <p className="kxd-product-page__summary">{experience.workspaceTitle}</p>
            <h1 className="kxd-product-page__title">{title}</h1>
            <p className="kxd-product-page__lede">{lead}</p>
          </div>
          <Link href="/admin/operations/staff/sales" className="kxd-product-btn kxd-product-btn--text">
            Back to overview
          </Link>
        </div>
        <nav className="kxd-product-sales__subnav" aria-label="Commercial workspace">
          {experience.nav
            .filter((item) => item.enabled)
            .map((item) => (
              <Link
                key={item.id}
                href={item.href}
                className={navActive(pathname, item.href) ? "is-active" : undefined}
              >
                {item.label}
              </Link>
            ))}
        </nav>
      </header>

      <div className="kxd-product-staff-section-body">{children}</div>
    </div>
  );
}