/**
 * Standalone layout for /admin/training — internal Training & Enablement.
 */
import type { Metadata } from "next";
import { AdminProductDocumentLayout } from "@/components/os/product/AdminProductDocumentLayout";
import { staffActorFromUser } from "@/lib/staff/actor";
import { requireStaffAwarePage } from "@/lib/staff/guard";
import { isFounderOrAdmin } from "@/lib/staff/permissions";
import "../../globals.css";
import "../../../design-system/os/styles/kxd-os.css";
import "../../../design-system/os/styles/founder-hybrid.css";
import "../../../design-system/os/flagship/index.css";
import "../../../design-system/os/product/index.css";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

export const metadata: Metadata = {
  title: "KXD OS · Operations Experience",
  description: "Learn to operate Kreate by Design through KXD OS.",
  robots: { index: false, follow: false },
};

export default async function TrainingLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = await requireStaffAwarePage("/admin/training");
  const actor = staffActorFromUser(user);
  const shell = actor && isFounderOrAdmin(actor) ? "founder" : "staff";

  return (
    <AdminProductDocumentLayout activeId="training" shell={shell}>
      {children}
    </AdminProductDocumentLayout>
  );
}