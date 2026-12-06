"use client";

import { OpsSectionHead } from "@/components/admin/operations/shared/OpsBriefing";
import { StaffSalesSectionPage } from "@/components/admin/operations/staff/StaffSalesSectionPage";
import { ProductMetric, ProductRow } from "@/components/os/product/ProductRow";
import type { StaffSalesClubView } from "@/lib/sales-club/load-club-view";

export function StaffSalesClubScreen({ view }: { view: StaffSalesClubView }) {
  const personal = view.personalAllTime;
  return (
    <StaffSalesSectionPage
      title="Sales Club"
      lead="Recognition for verified outcomes. Standings use points only — not compensation rates or deal values."
    >
      <p className="kxd-product-secondary" style={{ marginBottom: "1.5rem" }}>
        Active scoring: {view.scoringPolicyLabel} ({view.scoringPolicyVersion}). Campaign draft:{" "}
        {view.campaignDraftLabel} ({view.campaignDraftStatus.replaceAll("_", " ")}).
      </p>

      <div className="kxd-product-metrics" style={{ marginBottom: "2rem" }}>
        <ProductMetric value={String(personal.monthPoints)} label="Your points this month" />
        <ProductMetric value={String(personal.weekPoints)} label="This week" />
        <ProductMetric value={String(personal.totalPoints)} label="All-time" />
      </div>

      <OpsSectionHead label="Monthly standings" count={view.monthlyStandings.length} />
      {view.monthlyStandings.length === 0 ? (
        <p className="kxd-product-empty">No verified club events this month yet.</p>
      ) : (
        view.monthlyStandings.map((row, index) => (
          <ProductRow
            key={row.staffUserId}
            title={`${index + 1}. ${row.displayName}`}
            meta={`${row.meetingsAttended} meetings held · ${row.closedWon} won · ${row.totalPoints} pts`}
          />
        ))
      )}

      <OpsSectionHead label="How points work" />
      <p className="kxd-product-secondary">
        Qualified attended meetings earn 25 points. Verified closed-won opportunities earn 100 points.
        Simulated practice bookings do not count. Founder may correct or reverse events with audit notes.
      </p>
    </StaffSalesSectionPage>
  );
}