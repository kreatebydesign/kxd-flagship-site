"use client";

import type { TeamPerformanceRow } from "@/lib/sales/signature-v2-context";

export function FlagshipTeamPerformance({ rows }: { rows: TeamPerformanceRow[] }) {
  if (rows.length === 0) {
    return (
      <p className="kxd-flagship-empty">
        Verified achievement events will appear here as milestones are recorded. No rankings are invented.
      </p>
    );
  }

  const maxPts = Math.max(1, ...rows.map((r) => r.totalPoints));

  return (
    <div className="kxd-flagship-team-strip" role="list">
      {rows.map((row) => (
        <div key={row.staffLabel} className="kxd-flagship-team-strip__row" role="listitem">
          <span>{row.staffLabel}</span>
          <div className="kxd-flagship-team-strip__bar" aria-hidden>
            <div
              className="kxd-flagship-team-strip__fill"
              style={{ width: `${Math.round((row.totalPoints / maxPts) * 100)}%` }}
            />
          </div>
          <span className="kxd-flagship-team-strip__pts">
            +{row.totalPoints}
            <span style={{ fontWeight: 400, color: "var(--kxd-flagship-muted)", fontSize: "0.75rem" }}>
              {" "}
              · {row.eventCount} verified
            </span>
          </span>
        </div>
      ))}
    </div>
  );
}