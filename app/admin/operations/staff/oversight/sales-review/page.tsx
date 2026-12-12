import { redirect } from "next/navigation";

export const dynamic = "force-dynamic";

/** Legacy URL — Workspace Review is the canonical entry. */
export default function StaffSalesReviewHubPage() {
  if (process.env.KXD_SALES_DEV_ISOLATED === "1") {
    redirect("/admin/operations/staff/oversight/workspace-review");
  }
  redirect("/admin/operations/staff/oversight");
}