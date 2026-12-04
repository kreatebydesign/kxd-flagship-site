/**
 * Standalone layout for /admin/sales.
 */
import type { Metadata } from "next";
import { trustedLayoutReturnPath } from "@/lib/admin/trusted-layout-return-path";
import { ThemeBootScript } from "@/components/os/ThemeBootScript";
import { FlagshipPreviewBootScript } from "@/components/os/flagship/FlagshipPreviewBootScript";
import "../../globals.css";
import "../../../design-system/os/styles/kxd-os.css";
import "../../../design-system/os/styles/founder-hybrid.css";
import "../../../design-system/os/styles/kxd-signature-experience.css";
import "../../../design-system/os/flagship/index.css";
import "../../../design-system/os/styles/kxd-signature-v2.css";
import { StudioOperationsChrome } from "@/components/admin/operations/shared/StudioOperationsChrome";
import { SalesVisualReviewDevSwitcher } from "@/components/admin/sales/SalesVisualReviewDevSwitcher";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

export const metadata: Metadata = {
  title: "KXD OS · Sales",
  description: "KXD Sales Engine — pipeline, proposals, and forecast.",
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

  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <ThemeBootScript />
        <FlagshipPreviewBootScript />
      </head>
      <body className="antialiased">
        <StudioOperationsChrome>
          <SalesVisualReviewDevSwitcher />
          {children}
        </StudioOperationsChrome>
      </body>
    </html>
  );
}
