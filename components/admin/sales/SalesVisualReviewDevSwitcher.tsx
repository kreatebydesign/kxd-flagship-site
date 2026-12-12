import Link from "next/link";
import { SALES_VISUAL_REVIEW_HUB_PATH } from "@/lib/sales-intelligence/dev/review-hub";

/**
 * Local isolated dev only. One link to switch Cathy / Tyler preview and founder sales.
 */
export function SalesVisualReviewDevSwitcher() {
  if (process.env.KXD_SALES_DEV_ISOLATED !== "1") return null;

  return (
    <div
      style={{
        marginBottom: "1rem",
        padding: "0.65rem 1rem",
        borderRadius: 8,
        border: "1px solid rgba(201, 162, 39, 0.45)",
        background: "rgba(201, 162, 39, 0.08)",
      }}
    >
      <p className="kxd-os-meta" style={{ margin: 0 }}>
        <strong>Local development.</strong> Synthetic <code>[DEV]</code> data only.{" "}
        <Link href={SALES_VISUAL_REVIEW_HUB_PATH} className="kxd-os-link-quiet">
          Switch experience (Cathy · Tyler · Founder)
        </Link>
        {" · "}
        <Link href="/admin/sales?experience=signature-v2" className="kxd-os-link-quiet">
          Founder sales flagship
        </Link>
        {" · "}
        <Link href="/admin/operations/design-system/flagship-review" className="kxd-os-link-quiet">
          Design system review
        </Link>
        {" · "}
        <Link href="/admin/sales?experience=signature" className="kxd-os-link-quiet">
          Signature V1
        </Link>
      </p>
    </div>
  );
}