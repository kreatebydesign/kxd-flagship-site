"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import type { OperationsNavId } from "@/components/admin/operations/shared/operations-nav";
import { useStaffNavContext } from "@/components/admin/operations/staff/StaffNavContext";
import { KxdProductHeaderActions } from "./KxdProductHeaderActions";
import { KxdProductWorkspaceHost } from "./KxdProductWorkspaceHost";
import { ProductShellProvider } from "./ProductShellContext";

const STAFF_HOME = "/admin/operations/staff";

function staffNavItems(
  showSales: boolean,
  salesLabel: string,
): { id: OperationsNavId; label: string; href: string }[] {
  const items: { id: OperationsNavId; label: string; href: string }[] = [
    { id: "staff", label: "Home", href: STAFF_HOME },
    { id: "staff-my-work", label: "My work", href: "/admin/operations/staff/my-work" },
    { id: "staff-my-clients", label: "My clients", href: "/admin/operations/staff/my-clients" },
  ];
  if (showSales) {
    items.push({
      id: "staff-sales",
      label: salesLabel,
      href: "/admin/operations/staff/sales",
    });
  }
  items.push(
    { id: "staff-time", label: "Time", href: "/admin/operations/staff/time" },
    { id: "staff-documents", label: "Documents", href: "/admin/operations/staff/documents" },
    { id: "training", label: "Training", href: "/admin/training" },
  );
  return items;
}

export function KxdProductStaffAppShell({
  activeId,
  children,
}: {
  activeId: OperationsNavId;
  children: ReactNode;
}) {
  const pathname = usePathname() ?? "";
  const { showSalesDevelopmentNav, salesNavLabel } = useStaffNavContext();
  const nav = staffNavItems(showSalesDevelopmentNav, salesNavLabel);
  const [navOpen, setNavOpen] = useState(false);
  const mobileToggleRef = useRef<HTMLButtonElement>(null);
  const railRef = useRef<HTMLElement>(null);
  const closeNav = useCallback(() => setNavOpen(false), []);

  useEffect(() => {
    closeNav();
  }, [pathname, closeNav]);

  useEffect(() => {
    if (!navOpen) return;
    railRef.current?.querySelector<HTMLAnchorElement>("nav a")?.focus();
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        closeNav();
        mobileToggleRef.current?.focus();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener("keydown", onKey);
    };
  }, [navOpen, closeNav]);

  return (
    <ProductShellProvider>
      <KxdProductWorkspaceHost>
      <div className="kxd-product-app">
        <button
          type="button"
          className="kxd-product-rail-backdrop"
          hidden={!navOpen}
          aria-label="Close menu"
          onClick={closeNav}
        />
        <aside
          ref={railRef}
          className={navOpen ? "kxd-product-rail is-open" : "kxd-product-rail"}
          aria-label="KXD Staff"
        >
          <Link href={STAFF_HOME} className="kxd-product-brand" onClick={closeNav}>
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
              <span className="kxd-product-brand__product">Staff</span>
            </span>
          </Link>
          <nav aria-label="Staff">
            <ul className="kxd-product-nav">
              {nav.map((item) => {
                const active =
                  item.id === activeId ||
                  pathname === item.href ||
                  pathname.startsWith(`${item.href}/`);
                return (
                  <li key={item.href}>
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
                ref={mobileToggleRef}
                type="button"
                className="kxd-product-btn kxd-product-btn--ghost kxd-product-mobile-toggle"
                aria-expanded={navOpen}
                onClick={() => setNavOpen((o) => !o)}
              >
                {navOpen ? "Close" : "Menu"}
              </button>
            </div>
            <KxdProductHeaderActions />
          </header>
          <main className="kxd-product-content">{children}</main>
        </div>
      </div>
    </KxdProductWorkspaceHost>
    </ProductShellProvider>
  );
}