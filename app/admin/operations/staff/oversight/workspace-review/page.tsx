import { redirect } from "next/navigation";
import { requirePayloadAdminPage } from "@/lib/admin/auth";
import { WorkspaceReviewScreen } from "@/components/admin/workspace-review/WorkspaceReviewScreen";
import { staffActorFromUser } from "@/lib/staff/actor";
import { actorHasStaffCapability } from "@/lib/staff/permissions";
import { loadSalesReviewManifest } from "@/lib/sales-intelligence/dev/review-manifest";

export const dynamic = "force-dynamic";

export default async function WorkspaceReviewPage() {
  if (process.env.KXD_SALES_DEV_ISOLATED !== "1") {
    redirect("/admin/operations/staff/oversight");
  }

  const user = await requirePayloadAdminPage("/admin/operations/staff/oversight/workspace-review");
  const operator = staffActorFromUser(user);
  if (!operator || !actorHasStaffCapability(operator, "admin.preview-staff")) {
    redirect("/admin/operations");
  }

  const manifest = await loadSalesReviewManifest();
  return <WorkspaceReviewScreen manifest={manifest} />;
}