"use client";

import Link from "next/link";
import { KxdOsLogo } from "@/components/os";
import { OperationsShell } from "@/components/admin/operations/shared/OperationsShell";
import { KxdPage } from "@/components/os";
import type { SalesWorkspaceData, SalesOpportunityCard } from "@/lib/sales/workspace";
import type { EliteExecutiveContext } from "@/lib/sales/elite-executive-context";
import { SignatureShellAttacher } from "./SignatureShellAttacher";
import { fmtMoney } from "../shared";
import {
  pipelineStageVisuals,
  sectionForReview,
} from "@/lib/sales/signature-visuals";
import {
  executiveAttentionQueue,
  executiveNeedsYouCount,
} from "@/lib/sales/signature-executive-attention";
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

function OpportunityExpandable({ card }: { card: SalesOpportunityCard }) {
  return (
    <details className="kxd-signature-opp">
      <summary className="kxd-signature-opp__summary">
        <div>
          <div className="kxd-signature-opp__name">{card.companyName}</div>
          <div className="kxd-signature-opp__meta">
            {card.contactName !== "—" ? `${card.contactName} · ` : ""}
            {card.nextActionLabel}
            {card.nextFollowUp ? ` · ${fmtDue(card.nextFollowUp)}` : ""}
          </div>
        </div>
        {card.attentionLabel ? (
          <span className="kxd-signature-opp__badge">{card.attentionLabel}</span>
        ) : null}
      </summary>
      <div className="kxd-signature-opp__body">
        {card.email ? (
          <a className="kxd-signature-btn" href={`mailto:${card.email}`}>
            Email
          </a>
        ) : null}
        <Link className="kxd-signature-btn kxd-signature-btn--primary" href={`/admin/sales/meeting-prep/${card.id}`}>
          Meeting brief
        </Link>
        <Link className="kxd-signature-btn" href={`/admin/sales/leads?focus=${card.id}`}>
          Full record
        </Link>
      </div>
    </details>
  );
}

export function FounderSignatureCommandCenter({
  data,
  context,
}: {
  data: SalesWorkspaceData;
  context: EliteExecutiveContext;
}) {
  const attention = executiveAttentionQueue(data, 10);
  const stages = pipelineStageVisuals(data);
  const needsYou = executiveNeedsYouCount(data);

  const boardSections = data.sections
    .filter(
      (s) =>
        s.id === "needs-response" ||
        s.id === "in-conversation" ||
        s.id === "proposal-decision",
    )
    .map(sectionForReview);

  const greeting = context.executiveGreetingName
    ? `${context.executiveGreetingName}, here is your commercial picture.`
    : "Here is your commercial picture.";

  return (
    <OperationsShell activeId="sales-pipeline" showQuickActions={false}>
      <SignatureShellAttacher enabled />
      <KxdPage>
        <div className="kxd-signature-canvas">
          <nav className="kxd-signature-mode-bar" aria-label="Experience mode">
            <span style={{ fontWeight: 600, color: "var(--kxd-sig-platinum)" }}>Sales experience</span>
            <Link href="/admin/sales" aria-current={undefined}>
              Classic (certified)
            </Link>
            <Link href="/admin/sales?experience=signature" aria-current="page">
              Signature V1
            </Link>
            <Link href="/admin/sales?experience=signature-v2" aria-current={undefined}>
              Signature V2 flagship
            </Link>
          </nav>

          <div className="kxd-signature-hero">
            <div className="kxd-signature-hero__identity">
              <KxdOsLogo height={22} />
              <h1 className="kxd-signature-hero__title">Sales command</h1>
              <p className="kxd-signature-hero__lead">{greeting}</p>
            </div>
            <div className="kxd-signature-focal" aria-label="Primary executive priority">
              <div className="kxd-signature-focal__value">{needsYou}</div>
              <div className="kxd-signature-focal__label">Opportunities need you today</div>
              <p className="kxd-signature-empty" style={{ marginTop: "0.75rem", marginBottom: 0 }}>
                {data.totalOpen} open · {fmtMoney(data.totalValueOpen)} potential ·{" "}
                {context.scheduledCount} scheduled
              </p>
            </div>
          </div>

          <div className="kxd-signature-metrics" aria-label="Performance instrumentation">
            <div className="kxd-signature-metric">
              <div className="kxd-signature-metric__value">{data.totalOpen}</div>
              <div className="kxd-signature-metric__label">Open pipeline</div>
            </div>
            <div className="kxd-signature-metric">
              <div className="kxd-signature-metric__value">{fmtMoney(data.totalValueOpen)}</div>
              <div className="kxd-signature-metric__label">Potential value</div>
            </div>
            <div className="kxd-signature-metric">
              <div className="kxd-signature-metric__value">{context.contributors.length}</div>
              <div className="kxd-signature-metric__label">Active sources</div>
            </div>
            <div className="kxd-signature-metric">
              <div className="kxd-signature-metric__value">{context.recentAchievements.length}</div>
              <div className="kxd-signature-metric__label">Ledger events (recent)</div>
            </div>
          </div>

          <div className="kxd-signature-grid">
            <div>
              <section className="kxd-signature-panel" style={{ marginBottom: "1.25rem" }}>
                <h2 className="kxd-signature-panel__heading">Immediate priorities</h2>
                {attention.length === 0 ? (
                  <p className="kxd-signature-empty">No executive attention items in your review set.</p>
                ) : (
                  attention.map((card) => <OpportunityExpandable key={card.id} card={card} />)
                )}
              </section>

              <section className="kxd-signature-panel">
                <h2 className="kxd-signature-panel__heading">Pipeline movement</h2>
                <div className="kxd-signature-bars">
                  {stages.map((stage) => (
                    <div key={stage.id} className="kxd-signature-bar-row">
                      <span>{stage.label}</span>
                      <div className="kxd-signature-bar-row__track">
                        <div
                          className="kxd-signature-bar-row__fill"
                          style={{ width: `${Math.max(stage.pct, stage.count > 0 ? 8 : 0)}%` }}
                        />
                      </div>
                      <span style={{ fontVariantNumeric: "tabular-nums" }}>{stage.count}</span>
                    </div>
                  ))}
                </div>
                <p className="kxd-signature-empty" style={{ marginTop: "1rem", fontSize: "0.8125rem" }}>
                  Distribution from current pipeline stages. Not a revenue forecast.
                </p>
              </section>
            </div>

            <aside style={{ display: "flex", flexDirection: "column", gap: "1.25rem" }}>
              <section className="kxd-signature-panel">
                <h2 className="kxd-signature-panel__heading">Upcoming commitments</h2>
                {context.upcoming.length === 0 ? (
                  <p className="kxd-signature-empty">No follow-ups scheduled in range.</p>
                ) : (
                  context.upcoming.slice(0, 6).map((item) => (
                    <div key={`${item.leadId}-${item.dueAt}`} className="kxd-signature-achievement">
                      <span>{item.companyName}</span>
                      <span style={{ color: "var(--kxd-sig-muted)", fontSize: "0.8125rem" }}>
                        {fmtDue(item.dueAt)}
                      </span>
                    </div>
                  ))
                )}
              </section>

              <section className="kxd-signature-panel">
                <h2 className="kxd-signature-panel__heading">Team momentum</h2>
                {context.contributors.length === 0 ? (
                  <p className="kxd-signature-empty">Attribution appears as leads are sourced.</p>
                ) : (
                  context.contributors.map((c) => (
                    <div key={c.label} className="kxd-signature-achievement">
                      <span>{c.label}</span>
                      <span className="kxd-signature-metric__value" style={{ fontSize: "1.1rem" }}>
                        {c.opportunityCount}
                      </span>
                    </div>
                  ))
                )}
              </section>

              <section className="kxd-signature-panel">
                <h2 className="kxd-signature-panel__heading">Recognition ledger</h2>
                {context.recentAchievements.length === 0 ? (
                  <p className="kxd-signature-empty">
                    Verified achievement events from bookings and milestones appear here.
                  </p>
                ) : (
                  context.recentAchievements.slice(0, 8).map((a, i) => (
                    <div key={`${a.awardedAt}-${i}`} className="kxd-signature-achievement">
                      <span>
                        {a.staffLabel} ·{" "}
                        <span style={{ color: "var(--kxd-sig-muted)" }}>
                          {a.eventKind.replace(/([A-Z])/g, " $1").trim()}
                        </span>
                      </span>
                      <span style={{ color: "var(--kxd-sig-gold)", fontWeight: 600 }}>+{a.points}</span>
                    </div>
                  ))
                )}
              </section>

              <Link href="/admin/sales/discover" className="kxd-signature-btn kxd-signature-btn--primary" style={{ textAlign: "center" }}>
                Opportunity Radar
              </Link>
            </aside>
          </div>

          <section className="kxd-signature-panel" style={{ marginTop: "1.25rem" }}>
            <h2 className="kxd-signature-panel__heading">Active opportunities</h2>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))", gap: "1rem" }}>
              {boardSections.map((section) => (
                <div key={section.id}>
                  <p style={{ fontWeight: 600, marginBottom: "0.5rem", color: "var(--kxd-sig-platinum)" }}>
                    {section.label}{" "}
                    <span style={{ color: "var(--kxd-sig-muted)", fontWeight: 400 }}>({section.count})</span>
                  </p>
                  {section.opportunities.length === 0 ? (
                    <p className="kxd-signature-empty">—</p>
                  ) : (
                    section.opportunities.slice(0, 5).map((card) => (
                      <Link
                        key={card.id}
                        href={`/admin/sales/leads?focus=${card.id}`}
                        className="kxd-signature-btn"
                        style={{ display: "block", marginBottom: "0.35rem" }}
                      >
                        {card.companyName}
                      </Link>
                    ))
                  )}
                </div>
              ))}
            </div>
          </section>
        </div>
      </KxdPage>
    </OperationsShell>
  );
}