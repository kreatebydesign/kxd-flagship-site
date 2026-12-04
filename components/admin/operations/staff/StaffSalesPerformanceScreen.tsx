"use client";

import { useEffect, useState } from "react";
import { StaffSalesSectionPage } from "@/components/admin/operations/staff/StaffSalesSectionPage";

type PerformancePayload = {
  personal?: {
    totalPoints: number;
    weekPoints: number;
    monthPoints: number;
    recent: Array<{ eventKind: string; points: number; awardedAt: string }>;
  };
  leaderboard?: Array<{ displayName: string; totalPoints: number }>;
  catalog?: Record<string, number>;
};

export function StaffSalesPerformanceScreen() {
  const [data, setData] = useState<PerformancePayload | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    void fetch("/api/admin/staff/sales/performance")
      .then((r) => r.json())
      .then((j: PerformancePayload & { success?: boolean; error?: string }) => {
        if (j.success === false) {
          setError(j.error ?? "Could not load performance.");
          return;
        }
        setData(j);
      })
      .catch(() => setError("Could not load performance."));
  }, []);

  const personal = data?.personal;
  const catalog = data?.catalog ?? {};

  return (
    <StaffSalesSectionPage
      title="Team performance"
      lead="Shared achievement points for verified outcomes. Points are separate from wages and commissions."
    >
      {error ? <p className="kxd-os-meta">{error}</p> : null}
      {personal ? (
        <dl className="kxd-os-dl" style={{ marginTop: 0 }}>
          <div>
            <dt>Your total points</dt>
            <dd>{personal.totalPoints}</dd>
          </div>
          <div>
            <dt>This week</dt>
            <dd>{personal.weekPoints}</dd>
          </div>
          <div>
            <dt>This month</dt>
            <dd>{personal.monthPoints}</dd>
          </div>
        </dl>
      ) : null}
      {personal?.recent?.length ? (
        <>
          <h3 style={{ marginTop: "1.25rem" }}>Recent achievements</h3>
          <ul>
            {personal.recent.map((row) => (
              <li key={`${row.eventKind}-${row.awardedAt}`}>
                {row.eventKind} · {row.points} pts
              </li>
            ))}
          </ul>
        </>
      ) : (
        <p className="kxd-os-meta" style={{ marginTop: "0.75rem" }}>
          Achievements appear when verified events are recorded (test provider bookings count;
          simulation mode does not award meeting points).
        </p>
      )}
      {data?.leaderboard?.length ? (
        <>
          <h3 style={{ marginTop: "1.5rem" }}>Team leaderboard</h3>
          <ol>
            {data.leaderboard.map((row) => (
              <li key={row.displayName}>
                {row.displayName} · {row.totalPoints} pts
              </li>
            ))}
          </ol>
        </>
      ) : null}
      <h3 style={{ marginTop: "1.5rem" }}>Point framework</h3>
      <table className="kxd-os-table" style={{ width: "100%" }}>
        <thead>
          <tr>
            <th align="left">Achievement</th>
            <th align="right">Points</th>
          </tr>
        </thead>
        <tbody>
          {Object.entries(catalog).map(([key, value]) => (
            <tr key={key}>
              <td>{key.replace(/([A-Z])/g, " $1").trim()}</td>
              <td align="right">{value}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </StaffSalesSectionPage>
  );
}