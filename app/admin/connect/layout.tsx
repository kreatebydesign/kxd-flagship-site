/**
 * Standalone layout for /admin/connect — staff messaging UI (Batch C2).
 */
import type { Metadata } from "next";
import { AdminProductDocumentLayout } from "@/components/os/product/AdminProductDocumentLayout";
import "../../globals.css";
import "../../../design-system/os/styles/kxd-os.css";
import "../../../design-system/os/product/index.css";
import "./connect.css";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

export const metadata: Metadata = {
  title: "KXD Connect",
  description: "KXD Connect — internal staff messaging.",
  robots: { index: false, follow: false },
};

export default async function ConnectLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { requireStaffAwarePage } = await import("@/lib/staff/guard");
  await requireStaffAwarePage("/admin/connect");

  return (
    <AdminProductDocumentLayout activeId="staff" shell="staff">
      <div className="kxd-product-page">{children}</div>
    </AdminProductDocumentLayout>
  );
}