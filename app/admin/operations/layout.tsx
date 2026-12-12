/**
 * Standalone layout for /admin/operations.
 * Loads KXD global CSS + fonts outside any route group so CSS variables
 * and typography are available without Payload admin CSS interference.
 *
 * Auth only here — route groups enforce staff vs founder access:
 * - `(studio)/layout.tsx` — founder / full operations
 * - `staff/layout.tsx` — restricted staff shell
 */
import type { Metadata } from "next";
import { headers } from "next/headers";
import { trustedLayoutReturnPath } from "@/lib/admin/trusted-layout-return-path";
import { ThemeBootScript } from "@/components/os/ThemeBootScript";
import { FlagshipPreviewBootScript } from "@/components/os/flagship/FlagshipPreviewBootScript";
import { resolveStudioExperienceHtmlClass } from "@/lib/design-system/product-experience-active";
import "../../globals.css";
import "../../../design-system/os/styles/kxd-os.css";
import "../../../design-system/os/styles/founder-hybrid.css";
import "../../../design-system/os/styles/experience-composition.css";
import "../../../design-system/os/flagship/index.css";
import "../../../design-system/os/product/index.css";
import "../../../design-system/agreement/kxd-agreement-document.css";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

export const metadata: Metadata = {
  title: "KXD OS · Creative Operations",
  description: "KXD OS — Creative Operations Platform for studio delivery and growth.",
  robots: { index: false, follow: false },
};

const OPERATIONS_LAYOUT_FALLBACK = "/admin/operations";

export default async function OperationsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const headerList = await headers();
  const pathname = headerList.get("x-kxd-pathname")?.trim() ?? "";
  const returnPath = trustedLayoutReturnPath(
    pathname,
    OPERATIONS_LAYOUT_FALLBACK,
    "/admin/operations",
  );
  const { requirePayloadAdminPage } = await import("@/lib/admin/auth");
  await requirePayloadAdminPage(returnPath);
  const experienceClass = await resolveStudioExperienceHtmlClass();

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
        {children}
      </body>
    </html>
  );
}