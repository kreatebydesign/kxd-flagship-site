import type { ReactNode } from "react";
import { ThemeBootScript } from "@/components/os/ThemeBootScript";
import { FlagshipPreviewBootScript } from "@/components/os/flagship/FlagshipPreviewBootScript";
import { StudioOperationsChrome } from "@/components/admin/operations/shared/StudioOperationsChrome";
import { WorkspaceReviewDevNotice } from "@/components/admin/workspace-review/WorkspaceReviewDevNotice";
import {
  isProductExperienceActive,
  resolveStudioExperienceHtmlClass,
} from "@/lib/design-system/product-experience-active";
import type { OperationsNavId } from "@/components/admin/operations/shared/operations-nav";
import { KxdProductAppShell } from "./KxdProductAppShell";
import { KxdProductStaffAppShell } from "./KxdProductStaffAppShell";

type ShellVariant = "founder" | "staff" | "none";

/**
 * Canonical authenticated admin document root for KXD OS routes with their own html/body.
 * Isolated dev uses the approved signature product shell by default.
 */
export async function AdminProductDocumentLayout({
  activeId,
  shell = "founder",
  children,
}: {
  activeId: OperationsNavId;
  shell?: ShellVariant;
  children: ReactNode;
}) {
  const experienceClass = await resolveStudioExperienceHtmlClass();
  const product = await isProductExperienceActive();

  const inner =
    shell === "none" ? (
      children
    ) : product ? (
      shell === "staff" ? (
        <KxdProductStaffAppShell activeId={activeId}>{children}</KxdProductStaffAppShell>
      ) : (
        <KxdProductAppShell activeId={activeId}>{children}</KxdProductAppShell>
      )
    ) : (
      <StudioOperationsChrome>
        <WorkspaceReviewDevNotice />
        {children}
      </StudioOperationsChrome>
    );

  return (
    <html lang="en" className={experienceClass} suppressHydrationWarning>
      <head>
        {process.env.KXD_SALES_DEV_ISOLATED === "1" ? (
          <meta name="kxd-isolated-dev" content="1" />
        ) : null}
        <ThemeBootScript />
        <FlagshipPreviewBootScript />
      </head>
      <body className="antialiased">{inner}</body>
    </html>
  );
}