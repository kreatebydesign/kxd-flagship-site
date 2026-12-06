"use client";

import { OpsEmpty, OpsSectionHead } from "@/components/admin/operations/shared/OpsBriefing";
import { StaffSalesSectionPage } from "@/components/admin/operations/staff/StaffSalesSectionPage";
import { ProductMetric, ProductRow } from "@/components/os/product/ProductRow";
import type {
  PerformanceRollup,
  TeamSalesScoreboardRow,
} from "@/lib/sales-intelligence/performance/ledger";

function humanKind(kind: string): string {
  return kind.replace(/([A-Z])/g, " $1").trim();
}

function TeamScoreboardTable({ rows }: { rows: TeamSalesScoreboardRow[] }) {
  if (rows.length === 0) {
    return <OpsEmpty message="Team rankings appear when verified meetings and outcomes are recorded." />;
  }
  return (
    <div>
      <h3 className="sr-only" id="team-scoreboard-heading">
        Team scoreboard
      </h3>
      {rows.map((row, index) => (
        <ProductRow
          key={row.staffUserId}
          title={`${index + 1}. ${row.displayName}`}
          meta={`${row.meetingsBooked} booked · ${row.meetingsAttended} held · ${row.closedWon} won · ${row.totalPoints} pts`}
        />
      ))}
    </div>
  );
}

export function StaffSalesPerformanceScreen({
  rollup,
  teamScoreboard,
}: {
  rollup: PerformanceRollup;
  teamScoreboard: TeamSalesScoreboardRow[];
}) {
  return (
    <StaffSalesSectionPage
      title="Your performance"
      lead="Verified achievement events from the studio ledger. Team rankings show meetings and outcomes only. Compensation stays private."
    >
      <div className="kxd-product-metrics" style={{ marginBottom: "2rem" }}>
        <ProductMetric value={String(rollup.totalPoints)} label="All-time points" />
        <ProductMetric value={String(rollup.weekPoints)} label="This week" />
        <ProductMetric value={String(rollup.monthPoints)} label="This month" />
      </div>

      <OpsSectionHead label="Recent recognition" count={rollup.recent.length} />
      {rollup.recent.length === 0 ? (
        <OpsEmpty message="No recognition events yet in your scope." />
      ) : (
        rollup.recent.map((row, i) => (
          <ProductRow
            key={`${row.awardedAt}-${i}`}
            title={`+${row.points} ${humanKind(row.eventKind)}`}
            meta={new Date(row.awardedAt).toLocaleString()}
          />
        ))
      )}

      <OpsSectionHead label="Team scoreboard" count={teamScoreboard.length} />
      <TeamScoreboardTable rows={teamScoreboard} />
    </StaffSalesSectionPage>
  );
}