"use client";

import Link from "next/link";
import { KxdOsLogo } from "@/components/os";
import { OperationsShell } from "@/components/admin/operations/shared/OperationsShell";
import { KxdPage } from "@/components/os";
import type { SalesWorkspaceData, SalesOpportunityCard } from "@/lib/sales/workspace";
import type { SignatureV2Context } from "@/lib/sales/signature-v2-context";
import { partitionExecutiveQueue, isScheduledExecutiveItem } from "@/lib/sales/signature-executive-attention";
import { SignatureV2ShellAttacher } from "./SignatureV2ShellAttacher";
import { FlagshipActivitySeries, FlagshipPerformanceMomentum, FlagshipPipelineDonut } from "@/components/os/flagship";
import { fmtMoney } from "../shared";
import { KXD_BUSINESS_TIMEZONE } from "@/lib/platform/timezone";

function fmtDue(iso: string): string {
  try {
    return new Date(iso).toLocaleString("en-US", {
      timeZone: KXD_BUSINESS_TIMEZONE,
      month: "short",
      day: "numeric",
      hour: "numeric",
      minute: "2-digit",
    });
  } catch {
    return "";
  }
}

function OpportunityRow({ card }: { card: SalesOpportunityCard }) {
  const scheduled = isScheduledExecutiveItem(card);
  const rowClass = scheduled ? "kxd-flagship-priority--scheduled" : "kxd-flagship-priority--overdue";

  return (
    <details className={`kxd-flagship-record ${rowClass}`} open={!scheduled}>
      <summary style={{ display: "flex", justifyContent: "space-between", gap: "0.75rem", cursor: "pointer" }}>
        <div>
          <span style={{ fontSize: "1.05rem", fontWeight: 600 }}>{card.companyName}</span>
          <div className="kxd-flagship-empty" style={{ marginTop: "0.2rem" }}>
            {card.contactName !== "—" ? `${card.contactName} · ` : ""}
            {card.nextActionLabel}
            {card.nextFollowUp ? ` · ${fmtDue(card.nextFollowUp)}` : ""}
          </div>
        </div>
        {card.attentionLabel ? <span className="kxd-flagship-tag">{card.attentionLabel}</span> : null}
      </summary>
      <div style={{ display: "flex", flexWrap: "wrap", gap: "0.4rem", marginTop: "0.55rem" }}>
        {card.email ? (
          <a className="kxd-flagship-btn" href={`mailto:${card.email}`}>
            Email
          </a>
        ) : null}
        <Link className="kxd-flagship-btn" href={`/admin/sales/meeting-prep/${card.id}`}>
          Meeting brief
        </Link>
        <Link className="kxd-flagship-btn" href={`/admin/sales/leads?focus=${card.id}`}>
          Open record
        </Link>
        <Link className="kxd-flagship-btn" href={`/admin/sales?focus=${card.id}`}>
          Pipeline view
        </Link>
      </div>
    </details>
  );
}

export function FounderSignatureV2CommandCenter({
  data,
  v2,
}: {
  data: SalesWorkspaceData;
  v2: SignatureV2Context;
}) {
  const { executive, needsYouCount, attentionQueue, pipelineStages, teamPerformance, activitySparkline } = v2;
  const { immediate, scheduled } = partitionExecutiveQueue(attentionQueue);
  const greeting = executive.executiveGreetingName
    ? `${executive.executiveGreetingName}, here is where commercial judgment matters today.`
    : "Here is where commercial judgment matters today.";

  const activityTotal = activitySparkline.reduce((n, p) => n + p.count, 0);
  const achievements = executive.recentAchievements.map((a) => ({
    ...a,
    formatDate: fmtDue,
  }));

  return (
    <OperationsShell activeId="sales-pipeline" showQuickActions={false}>
      <SignatureV2ShellAttacher enabled />
      <KxdPage>
        <div className="kxd-flagship-canvas">
          <div className="kxd-flagship-action-rail" role="navigation" aria-label="Sales workflows">
            <Link href="/admin/sales/discover" className="kxd-flagship-btn kxd-flagship-btn--primary-cta">
              Opportunity Radar
            </Link>
            <Link href="/admin/sales/leads" className="kxd-flagship-btn">
              Lead management
            </Link>
            <Link href="/admin/sales" className="kxd-flagship-btn">
              Certified pipeline
            </Link>
          </div>

          <header className="kxd-flagship-masthead">
            <div>
              <p className="kxd-flagship-eyebrow">Sales command</p>
              <KxdOsLogo height={24} />
              <h1 className="kxd-flagship-title kxd-flagship-title--lg">Commercial command</h1>
              <p className="kxd-flagship-lead">{greeting}</p>
            </div>
            <div className="kxd-flagship-hero-metric" aria-label="Immediate executive judgments">
              <div className="kxd-flagship-hero-value">{needsYouCount}</div>
              <p className="kxd-flagship-hero-label">Immediate judgments</p>
              <p className="kxd-flagship-empty" style={{ margin: "0.4rem 0 0", fontSize: "0.875rem" }}>
                {immediate.length} actionable now · {scheduled.length} scheduled in queue · {executive.scheduledCount}{" "}
                on calendar
              </p>
            </div>
          </header>

          <div className="kxd-flagship-metrics" style={{ marginBottom: "1rem" }}>
            <div className="kxd-flagship-metric">
              <div className="kxd-flagship-metric__value" style={{ fontSize: "1.65rem" }}>
                {data.totalOpen}
              </div>
              <div className="kxd-flagship-metric__label">Open opportunities</div>
            </div>
            <div className="kxd-flagship-metric">
              <div className="kxd-flagship-metric__value" style={{ fontSize: "1.65rem" }}>
                {fmtMoney(data.totalValueOpen)}
              </div>
              <div className="kxd-flagship-metric__label">Potential value</div>
            </div>
            <div className="kxd-flagship-metric">
              <div className="kxd-flagship-metric__value" style={{ fontSize: "1.65rem" }}>
                {activityTotal}
              </div>
              <div className="kxd-flagship-metric__label">Logged activities (14d)</div>
            </div>
            <div className="kxd-flagship-metric">
              <div className="kxd-flagship-metric__value" style={{ fontSize: "1.65rem" }}>
                {executive.contributors.length}
              </div>
              <div className="kxd-flagship-metric__label">Active sources</div>
            </div>
          </div>

          <div className="kxd-flagship-grid">
            <section className="kxd-flagship-panel kxd-flagship-span-8" aria-labelledby="sig-immediate">
              <h2 id="sig-immediate" className="kxd-flagship-subtitle">
                Immediate priorities
              </h2>
              {immediate.length === 0 ? (
                <p className="kxd-flagship-empty">No immediate judgments in your review set.</p>
              ) : (
                immediate.map((card) => <OpportunityRow key={card.id} card={card} />)
              )}
              {scheduled.length > 0 ? (
                <>
                  <h3 className="kxd-flagship-subtitle" style={{ marginTop: "1rem", fontSize: "1rem" }}>
                    Scheduled follow-ups in queue
                  </h3>
                  {scheduled.map((card) => (
                    <OpportunityRow key={`sched-${card.id}`} card={card} />
                  ))}
                </>
              ) : null}
            </section>

            <section className="kxd-flagship-panel kxd-flagship-span-4" aria-labelledby="sig-commitments">
              <h2 id="sig-commitments" className="kxd-flagship-subtitle">
                Calendar commitments
              </h2>
              {executive.upcoming.length === 0 ? (
                <p className="kxd-flagship-empty">No follow-ups scheduled in range.</p>
              ) : (
                executive.upcoming.slice(0, 8).map((item) => (
                  <div
                    key={`${item.leadId}-${item.dueAt}`}
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      gap: "0.5rem",
                      padding: "0.45rem 0",
                      borderBottom: "1px solid var(--kxd-flagship-line-soft)",
                      fontSize: "0.9rem",
                    }}
                  >
                    <span>{item.companyName}</span>
                    <span style={{ color: "var(--kxd-flagship-muted)", fontSize: "0.85rem" }}>{fmtDue(item.dueAt)}</span>
                  </div>
                ))
              )}
            </section>

            <section className="kxd-flagship-panel kxd-flagship-span-12" aria-labelledby="sig-instrumentation">
              <h2 id="sig-instrumentation" className="kxd-flagship-subtitle">
                Pipeline and activity
              </h2>
              <div className="kxd-flagship-instrumentation-row">
                <FlagshipPipelineDonut stages={pipelineStages} />
                <div className="kxd-flagship-chart-responsive">
                  <FlagshipActivitySeries points={activitySparkline} />
                </div>
              </div>
            </section>

            <section className="kxd-flagship-span-12" aria-labelledby="sig-momentum">
              <h2 id="sig-momentum" className="kxd-flagship-subtitle">
                Performance and recognition
              </h2>
              <FlagshipPerformanceMomentum
                teamRows={teamPerformance}
                achievements={achievements}
                formatDate={fmtDue}
              />
            </section>
          </div>
        </div>
      </KxdPage>
    </OperationsShell>
  );
}