"use client";

import { useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import type { StaffSalesDetailData } from "@/lib/staff/sales/types";
import {
  ProductStaffProspectWorkSurface,
  staffProspectPanelTitle,
} from "./ProductStaffProspectWorkSurface";

const CLOSE_HREF = "/admin/operations/staff/sales";

export function ProductStaffProspectPanel({ data }: { data: StaffSalesDetailData }) {
  const router = useRouter();
  const closeRef = useRef<HTMLButtonElement>(null);
  const title = staffProspectPanelTitle(data.prospect.companyName);

  useEffect(() => {
    closeRef.current?.focus();
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, [data.prospect.id]);

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") {
        e.preventDefault();
        router.push(CLOSE_HREF, { scroll: false });
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [router]);

  function close() {
    router.push(CLOSE_HREF, { scroll: false });
  }

  return (
    <div className="kxd-product-opp-panel-root" role="presentation">
      <button
        type="button"
        className="kxd-product-opp-panel-backdrop"
        aria-label="Close prospect details"
        onClick={close}
      />
      <aside
        className="kxd-product-opp-panel"
        role="dialog"
        aria-modal="true"
        aria-labelledby="kxd-product-staff-opp-title"
      >
        <header className="kxd-product-opp-panel__head">
          <div>
            <p className="kxd-product-opp-panel__eyebrow">Prospect</p>
            <h2 id="kxd-product-staff-opp-title" className="kxd-product-opp-panel__title">
              {title}
            </h2>
          </div>
          <button ref={closeRef} type="button" className="kxd-product-btn kxd-product-btn--ghost" onClick={close}>
            Close
          </button>
        </header>
        <div className="kxd-product-opp-panel__body">
          <ProductStaffProspectWorkSurface data={data} compact />
        </div>
      </aside>
    </div>
  );
}