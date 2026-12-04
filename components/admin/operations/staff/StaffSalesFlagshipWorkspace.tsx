"use client";

import Link from "next/link";
import { StaffSalesFlagshipFrame } from "@/components/admin/operations/staff/StaffSalesFlagshipFrame";
import { useStaffSalesExperience } from "@/components/admin/operations/staff/StaffSalesExperienceContext";
import { FlagshipAchievementRecognition } from "@/components/os/flagship";
import type { StaffSalesListData, StaffSalesProspectRow } from "@/lib/staff/sales/types";

function fmtFollowUp(iso: string | null): string {
  if (!iso) return "No follow-up set";
  try {
    return new Date(iso).toLocaleString("en-US", {
      month: "short",
      day: "numeric",
      hour: "numeric",
      minute: "2-digit",
    });
  } catch {
    return iso;
  }
}

function ProspectCard({ row }: { row: StaffSalesProspectRow }) {
  return (
    <article className="kxd-flagship-record">
      <Link href={row.href} className="kxd-flagship-record__title">
        {row.companyName}
      </Link>
      <p className="kxd-flagship-secondary-line">
        {row.contactName}
        {row.email ? ` · ${row.email}` : ""}
      </p>
      <p className="kxd-flagship-secondary-line" style={{ fontSize: "0.85rem" }}>
        {row.nextActionLabel} · Follow-up {fmtFollowUp(row.nextFollowUp)}
      </p>
      {row.attentionLabel ? <span className="kxd-flagship-tag">{row.attentionLabel}</span> : null}
    </article>
  );
}

export function StaffSalesFlagshipWorkspace({ data }: { data: StaffSalesListData }) {
  const experience = useStaffSalesExperience();
  const isCds = experience.staffRole === "client_development_specialist";
  const dueToday = data.attention.filter((row) => row.attentionLabel?.toLowerCase().includes("today"));

  return (
    <StaffSalesFlagshipFrame data={data}>
      <div className="kxd-flagship-grid">
        <section className="kxd-flagship-panel kxd-flagship-span-12" aria-label="Daily priorities">
          <h2 className="kxd-flagship-subtitle">Today&apos;s priorities</h2>
          {dueToday.length === 0 && data.counts.dueToday === 0 ? (
            <p className="kxd-flagship-empty">
              No follow-ups due today in your scope. Review the queue or add outreach when fit is credible.
            </p>
          ) : (
            (dueToday.length ? dueToday : data.attention.slice(0, Math.min(3, data.attention.length))).map(
              (row) => <ProspectCard key={`pri-${row.id}`} row={row} />,
            )
          )}
          <p style={{ marginTop: "0.75rem" }}>
            <Link href="/admin/operations/staff/sales/follow-ups" className="kxd-flagship-btn">
              Open follow-up queue
            </Link>
            {" · "}
            <Link href="/admin/operations/staff/sales/meetings" className="kxd-flagship-btn">
              Meetings
            </Link>
          </p>
        </section>

        {data.attention.length > 0 ? (
          <section className="kxd-flagship-panel kxd-flagship-span-12" aria-label="Needs attention">
            <h2 className="kxd-flagship-subtitle">Needs your attention</h2>
            {data.attention.map((row) => (
              <ProspectCard key={`attn-${row.id}`} row={row} />
            ))}
          </section>
        ) : null}

        <section className="kxd-flagship-panel kxd-flagship-span-12" aria-label="Your prospects">
          <h2 className="kxd-flagship-subtitle">Your prospects ({data.prospects.length})</h2>
          {data.prospects.length === 0 ? (
            <p className="kxd-flagship-empty">
              Add qualified prospects when you have credible fit. Log outreach so handoffs stay visible.
            </p>
          ) : (
            data.prospects.map((row) => <ProspectCard key={row.id} row={row} />)
          )}
        </section>

        <section className="kxd-flagship-panel kxd-flagship-span-6" aria-label="Resources">
          <h2 className="kxd-flagship-subtitle">Resources</h2>
          <ul className="kxd-flagship-review-hub__links" style={{ margin: 0, paddingLeft: "1rem" }}>
            <li>
              <Link href="/admin/operations/staff/time">Time clock</Link>
            </li>
            <li>
              <Link href="/admin/operations/staff/sales/earnings">My earnings (authorized view)</Link>
            </li>
            {isCds ? (
              <li>
                <Link href="/admin/operations/staff/sales/relationships">My relationships</Link>
              </li>
            ) : null}
          </ul>
        </section>

        <section className="kxd-flagship-panel kxd-flagship-span-6" aria-label="Recognition">
          <h2 className="kxd-flagship-subtitle">Your progress</h2>
          <FlagshipAchievementRecognition items={[]} />
        </section>
      </div>
    </StaffSalesFlagshipFrame>
  );
}