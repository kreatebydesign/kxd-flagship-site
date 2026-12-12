"use client";

import type { TeamPerformanceRow } from "@/lib/sales/signature-v2-context";
import type { FlagshipAchievement } from "./FlagshipAchievementRecognition";

type KindRollup = { label: string; count: number; points: number };

function humanKind(kind: string): string {
  const k = kind.replace(/([A-Z])/g, " $1").trim().toLowerCase();
  if (k.includes("meeting") && k.includes("book")) return "Qualified meetings booked";
  if (k.includes("meeting")) return "Meetings attended";
  if (k.includes("conversation")) return "Qualified conversations";
  if (k.includes("follow")) return "Follow-ups completed";
  return kind.replace(/([A-Z])/g, " $1").trim();
}

function rollupsFromAchievements(items: FlagshipAchievement[]): KindRollup[] {
  const map = new Map<string, KindRollup>();
  for (const a of items) {
    const label = humanKind(a.eventKind);
    const row = map.get(label) ?? { label, count: 0, points: 0 };
    row.count += 1;
    row.points += a.points;
    map.set(label, row);
  }
  return [...map.values()].sort((a, b) => b.points - a.points);
}

function topHighlight(items: FlagshipAchievement[]): FlagshipAchievement | null {
  if (items.length === 0) return null;
  return [...items].sort((a, b) => b.points - a.points)[0] ?? null;
}

export function FlagshipPerformanceMomentum({
  teamRows,
  achievements,
  formatDate,
}: {
  teamRows: TeamPerformanceRow[];
  achievements: FlagshipAchievement[];
  formatDate: (iso: string) => string;
}) {
  const rollups = rollupsFromAchievements(achievements);
  const highlight = topHighlight(achievements);

  return (
    <div className="kxd-flagship-momentum">
      <div className="kxd-flagship-momentum__grid">
        <div className="kxd-flagship-panel kxd-flagship-panel--compact">
          <h3 className="kxd-flagship-subtitle" style={{ marginBottom: "0.5rem" }}>
            Team momentum
          </h3>
          {teamRows.length === 0 ? (
            <p className="kxd-flagship-empty">Verified ledger events will populate rankings.</p>
          ) : (
            teamRows.slice(0, 4).map((row) => (
              <div key={row.staffLabel} className="kxd-flagship-team-strip__row">
                <span>{row.staffLabel}</span>
                <div className="kxd-flagship-team-strip__bar" aria-hidden>
                  <div
                    className="kxd-flagship-team-strip__fill"
                    style={{
                      width: `${Math.round(
                        (row.totalPoints / Math.max(1, teamRows[0]?.totalPoints ?? 1)) * 100,
                      )}%`,
                    }}
                  />
                </div>
                <span className="kxd-flagship-team-strip__pts">+{row.totalPoints}</span>
              </div>
            ))
          )}
        </div>

        <div className="kxd-flagship-panel kxd-flagship-panel--compact">
          <h3 className="kxd-flagship-subtitle" style={{ marginBottom: "0.5rem" }}>
            Verified activity mix
          </h3>
          {rollups.length === 0 ? (
            <p className="kxd-flagship-empty">Activity categories appear from recorded milestone types.</p>
          ) : (
            <ul className="kxd-flagship-momentum__rollup">
              {rollups.map((r) => (
                <li key={r.label}>
                  <span>{r.label}</span>
                  <span style={{ color: "var(--kxd-flagship-muted)", fontSize: "0.85rem" }}>
                    {r.count} · +{r.points} pts
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>

        <HighlightPanel highlight={highlight} formatDate={formatDate} achievements={achievements} />
      </div>
    </div>
  );
}

function HighlightPanel({
  highlight,
  formatDate,
  achievements,
}: {
  highlight: FlagshipAchievement | null;
  formatDate: (iso: string) => string;
  achievements: FlagshipAchievement[];
}) {
  return (
    <div className="kxd-flagship-panel kxd-flagship-panel--compact kxd-flagship-panel--elevated">
      <h3 className="kxd-flagship-subtitle" style={{ marginBottom: "0.5rem" }}>
        Milestone spotlight
      </h3>
      {!highlight ? (
        <p className="kxd-flagship-empty">Exceptional milestones are highlighted when ledger data exists.</p>
      ) : (
        <>
          <p className="kxd-flagship-recognition__kicker">Latest standout</p>
          <p className="kxd-flagship-recognition__name" style={{ marginTop: "0.25rem" }}>
            {highlight.staffLabel}
          </p>
          <p className="kxd-flagship-recognition__detail">
            {humanKind(highlight.eventKind)} · +{highlight.points} pts · {formatDate(highlight.awardedAt)}
          </p>
        </>
      )}
      {achievements.length > 3 ? (
        <details style={{ marginTop: "0.65rem" }}>
          <summary className="kxd-flagship-btn" style={{ display: "inline-block", cursor: "pointer" }}>
            Full recognition history ({achievements.length})
          </summary>
          <div className="kxd-flagship-recognition-grid" style={{ marginTop: "0.65rem" }}>
            {achievements.map((a, i) => (
              <article key={`${a.awardedAt}-${i}`} className="kxd-flagship-recognition">
                <span className="kxd-flagship-recognition__points">+{a.points}</span>
                <p className="kxd-flagship-recognition__name">{a.staffLabel}</p>
                <p className="kxd-flagship-recognition__detail">
                  {humanKind(a.eventKind)} · {formatDate(a.awardedAt)}
                </p>
              </article>
            ))}
          </div>
        </details>
      ) : null}
    </div>
  );
}