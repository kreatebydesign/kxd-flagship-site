import Link from "next/link";
import { FLAGSHIP_REVIEW_HUB_PATH } from "@/lib/design-system/flagship-routes";
import { isProductExperienceActive } from "@/lib/design-system/product-experience-active";

/** Subtle isolated-dev notice on sales surfaces. */
export async function WorkspaceReviewDevNotice() {
  if (process.env.KXD_SALES_DEV_ISOLATED !== "1") return null;

  const product = await isProductExperienceActive();
  if (product) {
    return (
      <p className="kxd-product-page__summary kxd-product-isolated-notice" role="status">
        Isolated development. Synthetic fixtures only.{" "}
        <Link href={FLAGSHIP_REVIEW_HUB_PATH}>Workspace review</Link>
      </p>
    );
  }

  return (
    <div className="kxd-flagship-isolated-strip" role="status">
      Isolated development environment. Synthetic <code>[DEV]</code> data only.{" "}
      <Link href={FLAGSHIP_REVIEW_HUB_PATH} className="kxd-flagship-isolated-strip__link">
        Workspace Review
      </Link>
    </div>
  );
}