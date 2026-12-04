"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { FLAGSHIP_DESIGN_REVIEW_PATH } from "@/lib/design-system/flagship-preview";
import { FLAGSHIP_EXPERIENCE_CLASS } from "@/components/os/flagship";

export function FlagshipReviewHubControls() {
  const router = useRouter();
  const [busy, setBusy] = useState(false);

  async function setPreview(enabled: boolean) {
    setBusy(true);
    try {
      const res = await fetch("/api/admin/dev/flagship-preview", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ enabled }),
      });
      if (!res.ok) return;
      document.documentElement.classList.toggle(FLAGSHIP_EXPERIENCE_CLASS, enabled);
      router.refresh();
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="kxd-flagship-review-hub" aria-labelledby="flagship-hub-heading">
      <h2 id="flagship-hub-heading" className="kxd-flagship-review-hub__title">
        Flagship visual review
      </h2>
      <p className="kxd-flagship-review-hub__lede">
        Enable persistent preview across supported routes without query parameters. Classic certified UI
        remains available when preview is off.
      </p>
      <div className="kxd-flagship-action-rail kxd-flagship-review-hub__actions">
        <button
          type="button"
          className="kxd-flagship-btn kxd-flagship-btn--primary-cta"
          disabled={busy}
          onClick={() => void setPreview(true)}
        >
          Enable Flagship preview
        </button>
        <button type="button" className="kxd-flagship-btn" disabled={busy} onClick={() => void setPreview(false)}>
          Exit Flagship preview
        </button>
      </div>
      <ul className="kxd-flagship-review-hub__links">
        <li>
          <Link href="/admin/operations/today">Today</Link>
        </li>
        <li>
          <Link href="/admin/sales">Sales command</Link>
        </li>
        <li>
          <Link href="/admin/sales/discover">Opportunity Radar</Link>
        </li>
        <li>
          <Link href="/admin/sales/leads">Lead management</Link>
        </li>
        <li>
          <Link href={FLAGSHIP_DESIGN_REVIEW_PATH}>Design system certification</Link>
        </li>
        <li>
          <Link href="/admin/operations/design-system/flagship-review">Flagship component review</Link>
        </li>
      </ul>
    </section>
  );
}