/**
 * Standalone layout for /admin/sales.
 */
import type { Metadata } from "next";
import { trustedLayoutReturnPath } from "@/lib/admin/trusted-layout-return-path";
import { ThemeBootScript } from "@/components/os/ThemeBootScript";
import { FlagshipPreviewBootScript } from "@/components/os/flagship/FlagshipPreviewBootScript";
import {
  isProductExperienceActive,
  resolveStudioExperienceHtmlClass,
} from "@/lib/design-system/product-experience-active";
import { KxdProductAppShell } from "@/components/os/product/KxdProductAppShell";
import "../../globals.css";
import "../../../design-system/os/styles/kxd-os.css";
import "../../../design-system/os/styles/founder-hybrid.css";
import "../../../design-system/os/flagship/index.css";
import "../../../design-system/os/product/index.css";
import { StudioOperationsChrome } from "@/components/admin/operations/shared/StudioOperationsChrome";
import { WorkspaceReviewDevNotice } from "@/components/admin/workspace-review/WorkspaceReviewDevNotice";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

export const metadata: Metadata = {
  title: "KXD OS · Sales",
  description: "Sales — opportunities, prospects, meetings, and proposals.",
  robots: { index: false, follow: false },
};

const SALES_LAYOUT_FALLBACK = "/admin/sales";

export default async function SalesLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { requireStaffAwarePage } = await import("@/lib/staff/guard");
  const { headers } = await import("next/headers");
  const pathname = (await headers()).get("x-kxd-pathname")?.trim() || "";
  const returnPath = trustedLayoutReturnPath(
    pathname,
    SALES_LAYOUT_FALLBACK,
    SALES_LAYOUT_FALLBACK,
  );
  await requireStaffAwarePage(returnPath);
  const experienceClass = await resolveStudioExperienceHtmlClass();
  const productShell = await isProductExperienceActive();

  return (
    <html lang="en" className={experienceClass} suppressHydrationWarning>
      <head>
        {process.env.KXD_SALES_DEV_ISOLATED === "1" ? (
          <meta name="kxd-isolated-dev" content="1" />
        ) : null}
        <ThemeBootScript />
        <FlagshipPreviewBootScript />
      </head>
      <body className="antialiased">
        {productShell ? (
          <KxdProductAppShell activeId="sales-pipeline">
            {children}
          </KxdProductAppShell>
        ) : (
          <StudioOperationsChrome>
            <WorkspaceReviewDevNotice />
            {children}
          </StudioOperationsChrome>
        )}
      </body>
    </html>
  );
}
