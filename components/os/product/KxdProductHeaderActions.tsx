"use client";

import Link from "next/link";
import { openActivityCenter } from "@/lib/activity-engine/events";
import { openQuickCreate, openUniversalSearch } from "@/lib/executive-workspace";
import { NotificationCenter } from "@/components/admin/operations/notifications";
import { StaffSignOutButton } from "@/components/admin/operations/staff/StaffSignOutButton";

export function KxdProductHeaderActions() {
  return (
    <div className="kxd-product-header-actions">
      <div className="kxd-product-header-actions__cluster" role="toolbar" aria-label="Workspace">
        <button
          type="button"
          className="kxd-product-btn kxd-product-btn--text"
          onClick={() => openUniversalSearch()}
        >
          Search
        </button>
        <button
          type="button"
          className="kxd-product-btn kxd-product-btn--text"
          onClick={() => openQuickCreate()}
        >
          Create
        </button>
        <button
          type="button"
          className="kxd-product-btn kxd-product-btn--text"
          onClick={() => openActivityCenter()}
        >
          Activity
        </button>
        <div className="kxd-product-header-actions__inbox">
          <NotificationCenter />
        </div>
      </div>
      <div className="kxd-product-header-actions__account">
        <Link href="/admin/operations/settings" className="kxd-product-btn kxd-product-btn--text">
          Settings
        </Link>
        <StaffSignOutButton />
      </div>
    </div>
  );
}