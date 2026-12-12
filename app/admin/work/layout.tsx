/**
 * Standalone layout for /admin/work.
 */
import type { Metadata } from "next";
import { requireStaffAwarePage } from "@/lib/staff/guard";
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
  title: "KXD OS · Work Engine",
  description: "KXD Work Engine — execution workspace for the studio.",
  robots: { index: false, follow: false },
};

export default async function WorkEngineLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  await requireStaffAwarePage("/admin/work");

  return (
    <AdminProductDocumentLayout activeId="work" shell="founder">
      {children}
    </AdminProductDocumentLayout>
  );
}