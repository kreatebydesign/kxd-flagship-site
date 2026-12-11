"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import type { SalesOpportunityCard } from "@/lib/sales/workspace";
import { OpportunityCard } from "@/components/admin/sales/OpportunityCard";

function displayCompanyName(name: string): string {
  return name.replace(/^\[(?:DEV|SYNTH|QA)\]\s*/i, "").trim() || name;
}

export function ProductOpportunityPanel({
  card,
}: {
  card: SalesOpportunityCard;
}) {
  const router = useRouter();
  const closeRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    closeRef.current?.focus();
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, [card.id]);

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") {
        e.preventDefault();
        router.push("/admin/sales", { scroll: false });
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [router]);

  return (
    <div className="kxd-product-opp-panel-root" role="presentation">
      <button
        type="button"
        className="kxd-product-opp-panel-backdrop"
        aria-label="Close opportunity details"
        onClick={() => router.push("/admin/sales", { scroll: false })}
      />
      <aside
        className="kxd-product-opp-panel"
        role="dialog"
        aria-modal="true"
        aria-labelledby="kxd-product-opp-panel-title"
      >
        <header className="kxd-product-opp-panel__head">
          <div>
            <p className="kxd-product-opp-panel__eyebrow">Opportunity</p>
            <h2 id="kxd-product-opp-panel-title" className="kxd-product-opp-panel__title">
              {displayCompanyName(card.companyName)}
            </h2>
          </div>
          <button
            ref={closeRef}
            type="button"
            className="kxd-product-btn kxd-product-btn--ghost"
            onClick={() => router.push("/admin/sales", { scroll: false })}
          >
            Close
          </button>
        </header>
        <div className="kxd-product-opp-panel__body">
          <OpportunityCard card={card} focused variant="product-detail" />
        </div>
        <footer className="kxd-product-opp-panel__foot">
          <Link href={`/admin/sales/leads`} className="kxd-product-btn kxd-product-btn--ghost">
            All prospects
          </Link>
        </footer>
      </aside>
    </div>
  );
}