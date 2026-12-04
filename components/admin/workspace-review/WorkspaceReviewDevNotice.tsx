import Link from "next/link";
import { FLAGSHIP_REVIEW_HUB_PATH } from "@/lib/design-system/flagship-routes";

/** Subtle isolated-dev notice on sales surfaces. */
export function WorkspaceReviewDevNotice() {
  if (process.env.KXD_SALES_DEV_ISOLATED !== "1") return null;

  return (
    <div className="kxd-flagship-isolated-strip" role="status">
      Isolated development environment. Synthetic <code>[DEV]</code> data only.{" "}
      <Link href={FLAGSHIP_REVIEW_HUB_PATH} className="kxd-flagship-isolated-strip__link">
        Workspace Review
      </Link>
    </div>
  );
}