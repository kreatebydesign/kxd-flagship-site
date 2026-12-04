"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const ITEMS = [
  { href: "/admin/sales", label: "Overview", match: (p: string) => p === "/admin/sales" },
  {
    href: "/admin/sales/discover",
    label: "Discover",
    match: (p: string) => p.startsWith("/admin/sales/discover"),
  },
  {
    href: "/admin/sales/leads",
    label: "Prospects",
    match: (p: string) => p.startsWith("/admin/sales/leads"),
  },
  {
    href: "/admin/sales/proposals",
    label: "Proposals",
    match: (p: string) => p.startsWith("/admin/sales/proposals"),
  },
] as const;

export function SalesWorkspaceSubnav() {
  const pathname = usePathname() ?? "";

  return (
    <nav className="kxd-sales-subnav" aria-label="Sales">
      <ul className="kxd-sales-subnav__list">
        {ITEMS.map((item) => {
          const active = item.match(pathname);
          return (
            <li key={item.href}>
              <Link
                href={item.href}
                className={active ? "kxd-sales-subnav__link is-active" : "kxd-sales-subnav__link"}
                aria-current={active ? "page" : undefined}
              >
                {item.label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}