"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import { useMemo } from "react";
import type { OperationsNavId } from "@/components/admin/operations/shared/operations-nav";
import { useStaffNavContext } from "@/components/admin/operations/staff/StaffNavContext";
import { buildStaffProductNav } from "@/lib/staff/product-staff-nav";
import { KxdProductWorkspaceHost } from "./KxdProductWorkspaceHost";
import { ProductShellProvider } from "./ProductShellContext";
import { KxdProductShellLayout, type ProductShellNavItem } from "./KxdProductShellLayout";

const STAFF_HOME = "/admin/operations/staff";

export function KxdProductStaffAppShell({
  activeId,
  dateDisplay,
  children,
}: {
  activeId: OperationsNavId;
  dateDisplay?: string;
  children: ReactNode;
}) {
  const { showSalesDevelopmentNav, salesNavLabel } = useStaffNavContext();
  const navItems: ProductShellNavItem[] = useMemo(
    () =>
      buildStaffProductNav({
        showSalesDevelopmentNav,
        salesNavLabel,
      }),
    [showSalesDevelopmentNav, salesNavLabel],
  );

  return (
    <ProductShellProvider>
      <KxdProductWorkspaceHost>
        <KxdProductShellLayout
          homeHref={STAFF_HOME}
          navItems={navItems}
          activeId={activeId}
          dateDisplay={dateDisplay}
          railFoot={<Link href="/admin/operations/settings">Settings</Link>}
        >
          {children}
        </KxdProductShellLayout>
      </KxdProductWorkspaceHost>
    </ProductShellProvider>
  );
}