"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { StaffSalesNavItem } from "@/lib/staff/sales/experience";

function isActive(pathname: string, href: string): boolean {
  if (href === "/admin/operations/staff/sales") {
    return pathname === href || pathname === `${href}/`;
  }
  return pathname === href || pathname.startsWith(`${href}/`);
}

export function StaffSalesSubnav({ items }: { items: StaffSalesNavItem[] }) {
  const pathname = usePathname() ?? "";
  const visible = items.filter((item) => item.enabled);

  return (
    <nav
      className="kxd-os-staff-sales-subnav"
      aria-label="Sales workspace"
      style={{
        display: "flex",
        flexWrap: "wrap",
        gap: "0.35rem",
        marginBottom: "1.25rem",
      }}
    >
      {visible.map((item) => {
        const active = isActive(pathname, item.href);
        return (
          <Link
            key={item.id}
            href={item.href}
            className={
              active
                ? "kxd-os-btn kxd-os-btn--primary kxd-os-btn--sm"
                : "kxd-os-btn kxd-os-btn--secondary kxd-os-btn--sm"
            }
          >
            {item.label}
          </Link>
        );
      })}
    </nav>
  );
}