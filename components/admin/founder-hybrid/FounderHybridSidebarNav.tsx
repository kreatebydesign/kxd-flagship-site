"use client";

import type { ReactNode } from "react";
import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { OperatorNavLink } from "@/components/admin/operations/shared/OperatorNavLink";
import type { OperationsNavId } from "@/components/admin/operations/shared/operations-nav";
import {
  FOUNDER_FINANCE_SUB_NAV,
  FOUNDER_PRIMARY_NAV,
  FOUNDER_SETTINGS_HREFS,
  getFounderAdvancedNavGroups,
  isFounderPrimaryNavActive,
} from "@/lib/admin/founder-hybrid/nav";
import { FounderNavIcon, useFlagshipExperienceActive } from "@/components/os/flagship";
import {
  isFounderPayrollReviewHash,
  shouldExpandFounderFinanceSubnav,
} from "@/lib/admin/founder-hybrid/navigation";

export interface FounderHybridSidebarNavProps {
  activeId: OperationsNavId;
}

export function FounderHybridSidebarNav({ activeId }: FounderHybridSidebarNavProps) {
  const [toolsOpen, setToolsOpen] = useState(false);
  const pathname = usePathname() ?? "";
  const [locationHash, setLocationHash] = useState("");
  const advancedGroups = getFounderAdvancedNavGroups();
  const flagshipIcons = useFlagshipExperienceActive();

  useEffect(() => {
    const sync = () => setLocationHash(window.location.hash);
    sync();
    window.addEventListener("hashchange", sync);
    return () => window.removeEventListener("hashchange", sync);
  }, [pathname]);

  return (
    <div className="kxd-founder-sidebar">
      <p className="kxd-founder-sidebar__mark" aria-hidden>
        KXD OS
      </p>
      <nav className="kxd-founder-sidebar__primary" aria-label="Founder">
        <ul className="kxd-founder-sidebar__list">
          {FOUNDER_PRIMARY_NAV.map((item) => {
            const isActive = isFounderPrimaryNavActive(activeId, item);
            const showFinanceSub = item.id === "accounts";
            const financeOpen = showFinanceSub && shouldExpandFounderFinanceSubnav(activeId);
            return (
              <li key={item.id} className={showFinanceSub ? "kxd-founder-sidebar__item--finance" : undefined}>
                <OperatorNavLink
                  href={item.href}
                  className={[
                    "kxd-founder-sidebar__link",
                    isActive ? "kxd-founder-sidebar__link--active" : "",
                  ]
                    .filter(Boolean)
                    .join(" ")}
                  aria-current={isActive && !financeOpen ? "page" : undefined}
                >
                  {flagshipIcons ? <FounderNavIcon navId={item.id} /> : null}
                  {item.label}
                </OperatorNavLink>
                {showFinanceSub && financeOpen ? (
                  <ul
                    className={[
                      "kxd-founder-sidebar__sub",
                      financeOpen ? "kxd-founder-sidebar__sub--open" : "",
                    ]
                      .filter(Boolean)
                      .join(" ")}
                    aria-label="Finance"
                  >
                    {FOUNDER_FINANCE_SUB_NAV.map((sub) => {
                      const subActive =
                        activeId === sub.id ||
                        (sub.id === "staff-payroll" &&
                          pathname.startsWith("/admin/operations/staff/oversight") &&
                          isFounderPayrollReviewHash(locationHash));
                      return (
                        <li key={sub.id}>
                          <OperatorNavLink
                            href={sub.href}
                            className={[
                              "kxd-founder-sidebar__sub-link",
                              subActive ? "kxd-founder-sidebar__sub-link--active" : "",
                            ]
                              .filter(Boolean)
                              .join(" ")}
                            aria-current={subActive ? "page" : undefined}
                          >
                            {sub.label}
                          </OperatorNavLink>
                        </li>
                      );
                    })}
                  </ul>
                ) : null}
              </li>
            );
          })}
        </ul>
      </nav>

      <div className="kxd-founder-sidebar__foot">
        <nav className="kxd-founder-sidebar__settings" aria-label="Settings">
          {FOUNDER_SETTINGS_HREFS.map((item) => (
            <OperatorNavLink
              key={item.id}
              href={item.href}
              className={[
                "kxd-founder-sidebar__settings-link",
                activeId === item.id ? "kxd-founder-sidebar__link--active" : "",
              ]
                .filter(Boolean)
                .join(" ")}
            >
              {item.label}
            </OperatorNavLink>
          ))}
        </nav>

        <button
          type="button"
          className="kxd-founder-sidebar__tools-toggle"
          aria-expanded={toolsOpen}
          onClick={() => setToolsOpen((open) => !open)}
        >
          {toolsOpen ? "Hide platform tools" : "Platform tools"}
        </button>

        {toolsOpen ? (
          <MotionSafe className="kxd-founder-sidebar__tools">
            {advancedGroups.map((group) => (
              <div key={group.label} className="kxd-founder-sidebar__tools-group">
                <p className="kxd-founder-sidebar__tools-label">{group.label}</p>
                <ul className="kxd-founder-sidebar__tools-list">
                  {group.items.map((item) => (
                    <li key={item.id}>
                      <OperatorNavLink
                        href={item.href}
                        className={[
                          "kxd-founder-sidebar__tools-link",
                          item.id === activeId ? "kxd-founder-sidebar__link--active" : "",
                        ]
                          .filter(Boolean)
                          .join(" ")}
                      >
                        {item.label}
                      </OperatorNavLink>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </MotionSafe>
        ) : null}
      </div>
    </div>
  );
}

/** Semantic wrapper only — avoids animation dependency. */
function MotionSafe({ className, children }: { className?: string; children: ReactNode }) {
  return <div className={className}>{children}</div>;
}