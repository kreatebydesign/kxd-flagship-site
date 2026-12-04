"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { FLAGSHIP_DESIGN_REVIEW_PATH } from "@/lib/design-system/flagship-preview";
import {
  FLAGSHIP_CLASSIC_PREVIEW_COOKIE,
  FLAGSHIP_PREVIEW_COOKIE,
} from "@/lib/design-system/flagship-routes";
import { FLAGSHIP_EXPERIENCE_CLASS } from "@/components/os/flagship";

function setClientCookie(name: string, value: string | null) {
  if (value === null) {
    document.cookie = `${name}=; path=/; max-age=0`;
    return;
  }
  document.cookie = `${name}=${value}; path=/; max-age=${60 * 60 * 12}; SameSite=Lax`;
}

export function FlagshipReviewHubControls() {
  const router = useRouter();
  const [busy, setBusy] = useState(false);

  async function useClassicComparison() {
    setBusy(true);
    try {
      setClientCookie(FLAGSHIP_PREVIEW_COOKIE, "0");
      setClientCookie(FLAGSHIP_CLASSIC_PREVIEW_COOKIE, "1");
      document.documentElement.classList.remove(FLAGSHIP_EXPERIENCE_CLASS);
      router.refresh();
    } finally {
      setBusy(false);
    }
  }

  async function restoreDefaultExperience() {
    setBusy(true);
    try {
      setClientCookie(FLAGSHIP_CLASSIC_PREVIEW_COOKIE, null);
      setClientCookie(FLAGSHIP_PREVIEW_COOKIE, null);
      document.documentElement.classList.add(FLAGSHIP_EXPERIENCE_CLASS);
      router.refresh();
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="kxd-flagship-review-hub" aria-labelledby="workspace-nav-heading">
      <h2 id="workspace-nav-heading" className="kxd-flagship-review-hub__title">
        Navigate
      </h2>
      <p className="kxd-flagship-review-hub__lede">
        The KXD design system is active by default in this environment. Use classic comparison only
        when you need to contrast with the previous light surfaces.
      </p>
      <div className="kxd-flagship-action-rail kxd-flagship-review-hub__actions">
        <button
          type="button"
          className="kxd-flagship-btn"
          disabled={busy}
          onClick={() => void useClassicComparison()}
        >
          Compare classic surfaces
        </button>
        <button
          type="button"
          className="kxd-flagship-btn kxd-flagship-btn--primary-cta"
          disabled={busy}
          onClick={() => void restoreDefaultExperience()}
        >
          Restore default KXD experience
        </button>
      </div>
      <ul className="kxd-flagship-review-hub__links">
        <li>
          <Link href="/admin/operations/today">Today</Link>
        </li>
        <li>
          <Link href="/admin/sales">Sales</Link>
        </li>
        <li>
          <Link href="/admin/sales/discover">Discover</Link>
        </li>
        <li>
          <Link href="/admin/sales/leads">Prospects</Link>
        </li>
        <li>
          <Link href="/admin/operations/staff/sales">Cathy or Tyler workspace</Link>
        </li>
        <li>
          <Link href={FLAGSHIP_DESIGN_REVIEW_PATH}>Components</Link>
        </li>
      </ul>
    </section>
  );
}