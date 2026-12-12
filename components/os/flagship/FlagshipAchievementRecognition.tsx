"use client";

export type FlagshipAchievement = {
  staffLabel: string;
  eventKind: string;
  points: number;
  awardedAt: string;
  formatDate: (iso: string) => string;
};

function humanKind(kind: string): string {
  return kind.replace(/([A-Z])/g, " $1").trim();
}

export function FlagshipAchievementRecognition({ items }: { items: FlagshipAchievement[] }) {
  if (items.length === 0) {
    return (
      <p className="kxd-flagship-empty">
        Recognition cards surface when verified ledger events exist. This is not a transaction log.
      </p>
    );
  }

  return (
    <div className="kxd-flagship-recognition-grid">
      {items.map((a, i) => (
        <article key={`${a.awardedAt}-${i}`} className="kxd-flagship-recognition">
          <span className="kxd-flagship-recognition__points">+{a.points}</span>
          <p className="kxd-flagship-recognition__kicker">Recognized milestone</p>
          <p className="kxd-flagship-recognition__name">{a.staffLabel}</p>
          <p className="kxd-flagship-recognition__detail">
            {humanKind(a.eventKind)}
            <br />
            {a.formatDate(a.awardedAt)}
          </p>
        </article>
      ))}
    </div>
  );
}