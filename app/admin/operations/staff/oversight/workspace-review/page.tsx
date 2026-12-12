import { redirect } from "next/navigation";
import { requirePayloadAdminPage } from "@/lib/admin/auth";
import { WorkspaceReviewScreen } from "@/components/admin/workspace-review/WorkspaceReviewScreen";
import { WorkspaceReviewProductScreen } from "@/components/admin/product/WorkspaceReviewProductScreen";
import { staffActorFromUser } from "@/lib/staff/actor";
import { actorHasStaffCapability } from "@/lib/staff/permissions";
import { loadSalesReviewManifest } from "@/lib/sales-intelligence/dev/review-manifest";
import { loadWorkspaceReviewProfiles } from "@/lib/sales-intelligence/dev/workspace-review-profiles";
import { isProductExperienceActive } from "@/lib/design-system/product-experience-active";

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
  const profiles = await loadWorkspaceReviewProfiles(manifest);

  if (await isProductExperienceActive()) {
    return <WorkspaceReviewProductScreen manifest={manifest} profiles={profiles} />;
  }

  return <WorkspaceReviewScreen manifest={manifest} />;
}