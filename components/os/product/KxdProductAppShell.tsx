"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import { FOUNDER_PRIMARY_NAV } from "@/lib/admin/founder-hybrid/nav";
import type { OperationsNavId } from "@/components/admin/operations/shared/operations-nav";
import { StaffSignOutButton } from "@/components/admin/operations/staff/StaffSignOutButton";

function navActive(pathname: string, href: string, alsoActiveFor?: OperationsNavId[]): boolean {
  if (pathname === href || pathname.startsWith(`${href}/`) || pathname.startsWith(`${href}?`)) {
    return true;
  }
  return false;
}

export function KxdProductAppShell({
  activeId,
  dateDisplay,
  children,
}: {
  activeId: OperationsNavId;
  dateDisplay?: string;
  children: ReactNode;
}) {
  const pathname = usePathname() ?? "";

  return (
    <div className="kxd-product-app">
      <aside className="kxd-product-rail" aria-label="KXD">
        <div className="kxd-product-brand">
          <span className="kxd-product-brand__mark">Kreate</span>
          <span className="kxd-product-brand__sub">KXD OS</span>
        </div>
        <nav aria-label="Main">
          <ul className="kxd-product-nav">
            {FOUNDER_PRIMARY_NAV.map((item) => {
              const active =
                item.id === activeId ||
                item.alsoActiveFor?.includes(activeId) ||
                navActive(pathname, item.href, item.alsoActiveFor);
              return (
                <li key={item.id}>
                  <Link
                    href={item.href}
                    className={active ? "kxd-product-nav__link is-active" : "kxd-product-nav__link"}
                    aria-current={active ? "page" : undefined}
                  >
                    {item.label}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>
        <div className="kxd-product-rail__foot">
          <Link href="/admin/operations/settings">Settings</Link>
        </div>
      </aside>
      <div className="kxd-product-main">
        <header className="kxd-product-topbar">
          <button type="button" className="kxd-product-btn kxd-product-mobile-toggle">
            Menu
          </button>
          {dateDisplay ? (
            <p className="kxd-product-topbar__date">{dateDisplay}</p>
          ) : (
            <span />
          )}
          <div className="kxd-product-topbar__actions">
            <StaffSignOutButton />
          </div>
        </header>
        <main className="kxd-product-content">{children}</main>
      </div>
    </div>
  );
}