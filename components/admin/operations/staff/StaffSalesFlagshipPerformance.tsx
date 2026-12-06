"use client";

import { StaffSalesFlagshipFrame } from "@/components/admin/operations/staff/StaffSalesFlagshipFrame";
import type {
  PerformanceRollup,
  TeamSalesScoreboardRow,
} from "@/lib/sales-intelligence/performance/ledger";
import type { StaffSalesListData } from "@/lib/staff/sales/types";

function humanKind(kind: string): string {
  return kind.replace(/([A-Z])/g, " $1").trim();
}

export function StaffSalesFlagshipPerformance({
  data,
  rollup,
  teamScoreboard,
}: {
  data: StaffSalesListData;
  rollup: PerformanceRollup;
  teamScoreboard: TeamSalesScoreboardRow[];
}) {
  return (
    <StaffSalesFlagshipFrame
      data={data}
      title="Your performance"
      lead="Verified achievement events from the studio ledger. Team rankings show meetings and outcomes only."
    >
      <section className="kxd-flagship-panel kxd-flagship-span-12">
        <div className="kxd-flagship-metrics kxd-flagship-metrics--staff">
          <div className="kxd-flagship-metric">
            <div className="kxd-flagship-metric__value">{rollup.totalPoints}</div>
            <div className="kxd-flagship-metric__label">All-time points</div>
          </div>
          <div className="kxd-flagship-metric">
            <div className="kxd-flagship-metric__value">{rollup.weekPoints}</div>
            <div className="kxd-flagship-metric__label">This week</div>
          </div>
          <div className="kxd-flagship-metric">
            <div className="kxd-flagship-metric__value">{rollup.monthPoints}</div>
            <div className="kxd-flagship-metric__label">This month</div>
          </div>
        </div>
        <h2 className="kxd-flagship-subtitle" style={{ marginTop: "1.25rem" }}>
          Recent recognition
        </h2>
        {rollup.recent.length === 0 ? (
          <p className="kxd-flagship-empty">
            Points appear when verified meetings, conversations, or follow-ups are recorded. Simulated practice bookings
            do not award meeting points.
          </p>
        ) : (
          rollup.recent.map((row, i) => (
            <article key={`${row.awardedAt}-${i}`} className="kxd-flagship-record">
              <p className="kxd-flagship-record__title">+{row.points} pts · {humanKind(row.eventKind)}</p>
              <p className="kxd-flagship-secondary-line">{new Date(row.awardedAt).toLocaleString()}</p>
            </article>
          ))
        )}
      </section>

      <section className="kxd-flagship-panel kxd-flagship-span-12" style={{ marginTop: "1.5rem" }}>
        <h2 className="kxd-flagship-subtitle">Team scoreboard</h2>
        <p className="kxd-flagship-secondary-line" style={{ marginBottom: "1rem" }}>
          Meetings booked, qualified meetings held, and signed clients. No deal values or pay rates.
        </p>
        {teamScoreboard.length === 0 ? (
          <p className="kxd-flagship-empty">Rankings appear when verified team outcomes are recorded.</p>
        ) : (
          teamScoreboard.map((row, index) => (
            <article key={row.staffUserId} className="kxd-flagship-record">
              <p className="kxd-flagship-record__title">
                {index + 1}. {row.displayName}
              </p>
              <p className="kxd-flagship-secondary-line">
                {row.meetingsBooked} booked · {row.meetingsAttended} held · {row.closedWon} won ·{" "}
                {row.totalPoints} pts
              </p>
            </article>
          ))
        )}
      </section>
    </StaffSalesFlagshipFrame>
  );
}