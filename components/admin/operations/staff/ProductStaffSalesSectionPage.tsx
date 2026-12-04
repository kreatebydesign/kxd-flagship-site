"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useStaffSalesExperience } from "@/components/admin/operations/staff/StaffSalesExperienceContext";

function navActive(pathname: string, href: string, id: string): boolean {
  if (id === "overview" || id === "opportunities") {
    return pathname === "/admin/operations/staff/sales";
  }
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
  const navItems = experience.nav.filter((item) => item.enabled);

  return (
    <div className="kxd-product-page kxd-product-sales kxd-product-staff-sales">
      <header className="kxd-product-page__header kxd-product-sales__header">
        <div className="kxd-product-sales__header-row">
          <div>
            <h1 className="kxd-product-page__title">{title}</h1>
            <p className="kxd-product-page__lede">{lead}</p>
          </div>
        </div>
        <nav className="kxd-product-sales__subnav" aria-label="Commercial workspace">
          {navItems.map((item) => (
            <Link
              key={item.id}
              href={item.href}
              className={navActive(pathname, item.href, item.id) ? "is-active" : undefined}
            >
              {item.label}
            </Link>
          ))}
        </nav>
      </header>
      <div className="kxd-product-sales__main kxd-product-staff-section-body">{children}</div>
    </div>
  );
}