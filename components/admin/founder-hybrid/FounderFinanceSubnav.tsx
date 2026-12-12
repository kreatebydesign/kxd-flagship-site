"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { OperatorNavLink } from "@/components/admin/operations/shared/OperatorNavLink";
import { FOUNDER_FINANCE_SUB_NAV } from "@/lib/admin/founder-hybrid/nav";
import type { OperationsNavId } from "@/components/admin/operations/shared/operations-nav";

export function FounderFinanceSubnav({ activeId }: { activeId: OperationsNavId }) {
  const pathname = usePathname() ?? "";
  const [hash, setHash] = useState("");

  useEffect(() => {
    const sync = () => setHash(window.location.hash);
    sync();
    window.addEventListener("hashchange", sync);
    return () => window.removeEventListener("hashchange", sync);
  }, [pathname]);

  return (
    <nav className="kxd-founder-finance-subnav" aria-label="Finance sections">
      <ul className="kxd-founder-finance-subnav__list">
        {FOUNDER_FINANCE_SUB_NAV.map((item) => {
          const subActive =
            activeId === item.id ||
            (item.id === "staff-payroll" &&
              pathname.startsWith("/admin/operations/staff/oversight") &&
              hash === "#payroll-review");
          return (
            <li key={item.id}>
              <OperatorNavLink
                href={item.href}
                className={[
                  "kxd-founder-finance-subnav__link",
                  subActive ? "kxd-founder-finance-subnav__link--active" : "",
                ]
                  .filter(Boolean)
                  .join(" ")}
                aria-current={subActive ? "page" : undefined}
              >
                {item.label}
              </OperatorNavLink>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}