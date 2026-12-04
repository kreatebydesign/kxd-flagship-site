"use client";

import Link from "next/link";
import { SALES_VISUAL_REVIEW_HUB_PATH } from "@/lib/sales-intelligence/dev/review-hub";

export function StaffSalesReviewChrome({
  previewLabel,
  isPreviewReadOnly,
  devReviewMode,
}: {
  previewLabel: string | null;
  isPreviewReadOnly: boolean;
  devReviewMode: boolean;
}) {
  const showDev = devReviewMode;

  if (!showDev && !isPreviewReadOnly) return null;

  return (
    <div
      className="kxd-os-sales-review-chrome"
      style={{
        marginBottom: "1rem",
        padding: "0.75rem 1rem",
        borderRadius: 8,
        border: "1px solid var(--kxd-os-gold-muted, #c9a227)",
        background: "var(--kxd-os-surface-elevated, rgba(201, 162, 39, 0.08))",
      }}
    >
      {showDev ? (
        <p className="kxd-os-meta" style={{ margin: 0 }}>
          <strong>Synthetic dev data.</strong> Records labeled{" "}
          <code>[DEV]</code> are for local review only. Not real businesses or production
          opportunities.
        </p>
      ) : null}
      {isPreviewReadOnly && previewLabel ? (
        <p className="kxd-os-body" style={{ margin: showDev ? "0.5rem 0 0" : 0 }}>
          Previewing <strong>{previewLabel}</strong> (read-only).{" "}
          <Link href={SALES_VISUAL_REVIEW_HUB_PATH} className="kxd-os-link-quiet">
            Switch experience (Cathy · Tyler · Founder)
          </Link>
        </p>
      ) : null}
    </div>
  );
}