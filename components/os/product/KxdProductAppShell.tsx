"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { FOUNDER_PRIMARY_NAV } from "@/lib/admin/founder-hybrid/nav";
import type { OperationsNavId } from "@/components/admin/operations/shared/operations-nav";
import { KxdProductHeaderActions } from "./KxdProductHeaderActions";
import { KxdProductWorkspaceHost } from "./KxdProductWorkspaceHost";
import { ProductShellProvider } from "./ProductShellContext";

const FOUNDER_HOME = "/admin/operations/today";
const RAIL_ID = "kxd-product-rail";

function navActive(pathname: string, href: string): boolean {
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
  const [navOpen, setNavOpen] = useState(false);
  const mobileToggleRef = useRef<HTMLButtonElement>(null);
  const railRef = useRef<HTMLElement>(null);
  const closeNav = useCallback(() => setNavOpen(false), []);

  useEffect(() => {
    closeNav();
  }, [pathname, closeNav]);

  useEffect(() => {
    if (!navOpen) return;
    const firstLink = railRef.current?.querySelector<HTMLAnchorElement>("nav a");
    firstLink?.focus();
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
          id={RAIL_ID}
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
                      className={
                        active ? "kxd-product-nav__link is-active" : "kxd-product-nav__link"
                      }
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
            <Link href="/admin/operations/integrations" onClick={closeNav}>
              Integrations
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
                aria-controls={RAIL_ID}
                onClick={() => setNavOpen((open) => !open)}
              >
                {navOpen ? "Close" : "Menu"}
              </button>
              {dateDisplay ? (
                <p className="kxd-product-topbar__context">{dateDisplay}</p>
              ) : null}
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