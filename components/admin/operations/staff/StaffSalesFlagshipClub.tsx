"use client";

import { StaffSalesFlagshipFrame } from "@/components/admin/operations/staff/StaffSalesFlagshipFrame";
import type { StaffSalesClubView } from "@/lib/sales-club/load-club-view";
import type { StaffSalesListData } from "@/lib/staff/sales/types";

export function StaffSalesFlagshipClub({
  data,
  view,
}: {
  data: StaffSalesListData;
  view: StaffSalesClubView;
}) {
  const personal = view.personalAllTime;
  const insights = view.personalInsights;
  return (
    <StaffSalesFlagshipFrame
      data={data}
      title="Sales Club"
      lead="Refined recognition for verified meetings and wins. No childish gamification — just clear standings."
    >
      <section className="kxd-flagship-panel kxd-flagship-span-12 kxd-staff-sales-mobile">
        <p className="kxd-flagship-secondary-line">
          {view.scoringPolicyLabel} · {view.campaignDraftLabel} ({view.campaignDraftStatus.replaceAll("_", " ")})
        </p>
        <div className="kxd-flagship-metrics kxd-flagship-metrics--staff">
          <div className="kxd-flagship-metric">
            <div className="kxd-flagship-metric__value">{personal.monthPoints}</div>
            <div className="kxd-flagship-metric__label">Month points</div>
          </div>
          <div className="kxd-flagship-metric">
            <div className="kxd-flagship-metric__value">{personal.weekPoints}</div>
            <div className="kxd-flagship-metric__label">Week</div>
          </div>
          <div className="kxd-flagship-metric">
            <div className="kxd-flagship-metric__value">{personal.totalPoints}</div>
            <div className="kxd-flagship-metric__label">All-time</div>
          </div>
        </div>

        <p className="kxd-flagship-secondary-line">
          {view.monthKey} ·{" "}
          {insights.monthRank ? `#${insights.monthRank} this month` : "No rank yet"}{" "}
          {insights.bestMonthKey
            ? `· Best month ${insights.bestMonthPoints} pts (${insights.bestMonthKey})`
            : ""}
        </p>

        <h2 className="kxd-flagship-subtitle">Monthly standings</h2>
        {view.monthlyStandings.length === 0 ? (
          <p className="kxd-flagship-empty">Standings reset each calendar month. History remains in the ledger.</p>
        ) : (
          view.monthlyStandings.map((row, index) => (
            <article key={row.staffUserId} className="kxd-flagship-record">
              <p className="kxd-flagship-record__title">
                {index + 1}. {row.displayName}
              </p>
              <p className="kxd-flagship-secondary-line">
                {row.meetingsAttended} held · {row.closedWon} won · {row.totalPoints} pts
              </p>
            </article>
          ))
        )}
      </section>
    </StaffSalesFlagshipFrame>
  );
}