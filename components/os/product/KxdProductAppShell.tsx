"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useCallback, useEffect, useState, type ReactNode } from "react";
import { FOUNDER_PRIMARY_NAV } from "@/lib/admin/founder-hybrid/nav";
import type { OperationsNavId } from "@/components/admin/operations/shared/operations-nav";
import { StaffSignOutButton } from "@/components/admin/operations/staff/StaffSignOutButton";

const FOUNDER_HOME = "/admin/operations/today";

function navActive(pathname: string, href: string): boolean {
  if (pathname === href || pathname.startsWith(`${href}/`) || pathname.startsWith(`${href}?`)) {
    return true;
  }
  return false;
}

function contextLabel(pathname: string): string | null {
  if (pathname.includes("/today")) return "Today";
  if (pathname.startsWith("/admin/sales")) return "Sales";
  return null;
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
  const [navOpen, setNavOpen] = useState(false);
  const closeNav = useCallback(() => setNavOpen(false), []);

  useEffect(() => {
    closeNav();
  }, [pathname, closeNav]);

  useEffect(() => {
    if (!navOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeNav();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [navOpen, closeNav]);

  const topContext = dateDisplay ?? contextLabel(pathname);

  return (
    <div className="kxd-product-app">
      <button
        type="button"
        className="kxd-product-rail-backdrop"
        hidden={!navOpen}
        aria-label="Close menu"
        onClick={closeNav}
      />
      <aside
        className={navOpen ? "kxd-product-rail is-open" : "kxd-product-rail"}
        aria-label="KXD"
      >
        <Link href={FOUNDER_HOME} className="kxd-product-brand" onClick={closeNav}>
          <span className="kxd-product-brand__logo">
            <Image
              src="/migrated-assets/brand/kxd-logo-transparent.png"
              alt=""
              width={36}
              height={26}
              priority
            />
          </span>
          <span className="kxd-product-brand__text">
            <span className="kxd-product-brand__name">Kreate</span>
            <span className="kxd-product-brand__product">KXD OS</span>
          </span>
        </Link>
        <nav aria-label="Main">
          <ul className="kxd-product-nav">
            {FOUNDER_PRIMARY_NAV.map((item) => {
              const active =
                item.id === activeId ||
                item.alsoActiveFor?.includes(activeId) ||
                navActive(pathname, item.href);
              return (
                <li key={item.id}>
                  <Link
                    href={item.href}
                    className={active ? "kxd-product-nav__link is-active" : "kxd-product-nav__link"}
                    aria-current={active ? "page" : undefined}
                    onClick={closeNav}
                  >
                    {item.label}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>
        <div className="kxd-product-rail__foot">
          <Link href="/admin/operations/settings" onClick={closeNav}>
            Settings
          </Link>
        </div>
      </aside>
      <div className="kxd-product-main">
        <header className="kxd-product-topbar">
          <div className="kxd-product-topbar__start">
            <button
              type="button"
              className="kxd-product-btn kxd-product-btn--ghost kxd-product-mobile-toggle"
              aria-expanded={navOpen}
              aria-controls="kxd-product-rail"
              onClick={() => setNavOpen((open) => !open)}
            >
              Menu
            </button>
            {topContext ? (
              <p className="kxd-product-topbar__context">{topContext}</p>
            ) : null}
          </div>
          <div className="kxd-product-topbar__actions">
            <StaffSignOutButton />
          </div>
        </header>
        <main className="kxd-product-content">{children}</main>
      </div>
    </div>
  );
}