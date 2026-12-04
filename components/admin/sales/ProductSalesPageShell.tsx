import type { ReactNode } from "react";
import Link from "next/link";

const SUBNAV = [
  { href: "/admin/sales", label: "Overview", exact: true },
  { href: "/admin/sales/discover", label: "Discover" },
  { href: "/admin/sales/leads", label: "Prospects" },
  { href: "/admin/sales/proposals", label: "Proposals" },
] as const;

export function ProductSalesPageShell({
  title,
  lede,
  pathname = "/admin/sales",
  children,
}: {
  title: string;
  lede?: string;
  pathname?: string;
  children: ReactNode;
}) {
  return (
    <div className="kxd-product-page kxd-product-sales">
      <header className="kxd-product-page__header">
        <h1 className="kxd-product-page__title">{title}</h1>
        {lede ? <p className="kxd-product-page__lede">{lede}</p> : null}
        <nav className="kxd-product-sales__subnav" aria-label="Sales sections">
          {SUBNAV.map((item) => {
            const active =
              "exact" in item && item.exact
                ? pathname === item.href
                : pathname.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={active ? "is-active" : undefined}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>
      </header>
      {children}
    </div>
  );
}