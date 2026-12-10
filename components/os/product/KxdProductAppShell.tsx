"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import { FOUNDER_PRIMARY_NAV } from "@/lib/admin/founder-hybrid/nav";
import type { OperationsNavId } from "@/components/admin/operations/shared/operations-nav";
import { KxdProductWorkspaceHost } from "./KxdProductWorkspaceHost";
import { ProductShellProvider } from "./ProductShellContext";
import { KxdProductShellLayout, type ProductShellNavItem } from "./KxdProductShellLayout";

const FOUNDER_HOME = "/admin/operations/today";

const FOUNDER_NAV: ProductShellNavItem[] = FOUNDER_PRIMARY_NAV.map((item) => ({
  id: item.id,
  label: item.label,
  href: item.href,
  alsoActiveFor: item.alsoActiveFor,
}));

export function KxdProductAppShell({
  activeId,
  dateDisplay,
  children,
}: {
  activeId: OperationsNavId;
  dateDisplay?: string;
  children: ReactNode;
}) {
  return (
    <ProductShellProvider>
      <KxdProductWorkspaceHost>
        <KxdProductShellLayout
          homeHref={FOUNDER_HOME}
          navItems={FOUNDER_NAV}
          activeId={activeId}
          dateDisplay={dateDisplay}
          railFoot={
            <>
              <Link href="/admin/operations/settings">Settings</Link>
              <Link href="/admin/operations/integrations">Integrations</Link>
            </>
          }
        >
          {children}
        </KxdProductShellLayout>
      </KxdProductWorkspaceHost>
    </ProductShellProvider>
  );
}