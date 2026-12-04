import { redirect } from "next/navigation";
import { FlagshipDesignSystemReview } from "@/components/admin/design-system/FlagshipDesignSystemReview";
import { isFlagshipDevPreviewEnabled } from "@/lib/design-system/flagship-preview";
import { requireStaffAwarePage } from "@/lib/staff/guard";

export const dynamic = "force-dynamic";

export default async function FlagshipDesignSystemReviewPage() {
  if (!isFlagshipDevPreviewEnabled()) {
    redirect("/admin/operations");
  }
  await requireStaffAwarePage("/admin/operations/design-system/flagship-review");
  return <FlagshipDesignSystemReview />;
}