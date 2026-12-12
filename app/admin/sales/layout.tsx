/**
 * Standalone layout for /admin/sales.
 */
import type { Metadata } from "next";
import { trustedLayoutReturnPath } from "@/lib/admin/trusted-layout-return-path";
import { AdminProductDocumentLayout } from "@/components/os/product/AdminProductDocumentLayout";
import "../../globals.css";
import "../../../design-system/os/styles/kxd-os.css";
import "../../../design-system/os/styles/founder-hybrid.css";
import "../../../design-system/os/styles/experience-composition.css";
import "../../../design-system/os/flagship/index.css";
import "../../../design-system/os/product/index.css";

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

  return (
    <AdminProductDocumentLayout activeId="sales-pipeline" shell="founder">
      {children}
    </AdminProductDocumentLayout>
  );
}