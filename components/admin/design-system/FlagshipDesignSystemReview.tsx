"use client";

import Link from "next/link";
import {
  KxdBadge,
  KxdButton,
  KxdCard,
  KxdEmptyState,
  KxdInput,
  KxdMetric,
  KxdOsLogo,
  KxdTable,
  KxdTableBody,
  KxdTableCell,
  KxdTableHead,
  KxdTableHeaderCell,
  KxdTableRow,
} from "@/components/os";
import {
  FlagshipAchievementRecognition,
  FlagshipActivitySeries,
  FlagshipExperienceAttacher,
  FlagshipPipelineDonut,
  FlagshipTeamPerformance,
} from "@/components/os/flagship";
import { OperationsShell } from "@/components/admin/operations/shared/OperationsShell";
import { KxdPage } from "@/components/os";
import type { ActivitySparkPoint } from "@/lib/sales/signature-v2-context";
import type { PipelineStageVisual } from "@/lib/sales/signature-visuals";

const DEMO_STAGES: PipelineStageVisual[] = [
  { id: "new", label: "New Leads", count: 3, pct: 20 },
  { id: "needs", label: "Needs Response", count: 5, pct: 35 },
  { id: "conv", label: "In Conversation", count: 6, pct: 40 },
  { id: "prop", label: "Proposal", count: 1, pct: 5 },
];

const DEMO_SPARK: ActivitySparkPoint[] = Array.from({ length: 14 }, (_, i) => {
  const d = new Date();
  d.setDate(d.getDate() - (13 - i));
  return {
    dayKey: d.toISOString().slice(0, 10),
    label: d.toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric" }),
    count: i % 4 === 0 ? 2 : i % 3 === 0 ? 1 : 0,
  };
});

export function FlagshipDesignSystemReview() {
  return (
    <OperationsShell activeId="today" showQuickActions={false}>
      <FlagshipExperienceAttacher enabled />
      <KxdPage>
        <div className="kxd-flagship-canvas">
          <header className="kxd-flagship-masthead">
            <div>
              <p className="kxd-flagship-eyebrow">KXD OS design system</p>
              <KxdOsLogo height={22} />
              <h1 className="kxd-flagship-title kxd-flagship-title--lg">Flagship review</h1>
              <p className="kxd-flagship-lead">
                Living reference built from reusable OS primitives and flagship components. Dev isolated preview only.
              </p>
            </div>
            <span className="kxd-flagship-badge">Not certified</span>
          </header>

          <nav className="kxd-flagship-mode" aria-label="Preview links">
            <Link href="/admin/sales?experience=signature-v2">Founder sales flagship</Link>
            <Link href="/admin/operations/staff/sales?experience=flagship">Staff sales (current user)</Link>
            <Link href="/admin/operations/staff/oversight/sales-review">Review hub (Cathy · Tyler)</Link>
          </nav>

          <section className="kxd-flagship-ds-section" aria-labelledby="ds-shell">
            <h2 id="ds-shell" className="kxd-flagship-ds-section__heading">
              Shell and navigation
            </h2>
            <div className="kxd-flagship-panel kxd-flagship-panel--elevated">
              <p className="kxd-flagship-empty">
                Founder hybrid sidebar with stroke icons, executive header metallic rule, and graphite surface stack
                activate when <code>kxd-flagship-experience</code> is on the document root.
              </p>
            </div>
          </section>

          <section className="kxd-flagship-ds-section" aria-labelledby="ds-metrics">
            <h2 id="ds-metrics" className="kxd-flagship-ds-section__heading">
              Executive metrics
            </h2>
            <div className="kxd-flagship-metrics">
              <div className="kxd-flagship-metric">
                <div className="kxd-flagship-metric__value">12</div>
                <div className="kxd-flagship-metric__label">Open opportunities</div>
              </div>
              <div className="kxd-flagship-metric">
                <div className="kxd-flagship-metric__value">$48k</div>
                <div className="kxd-flagship-metric__label">Illustrative potential</div>
              </div>
            </div>
            <DsSpacer />
            <KxdMetric label="OS primitive metric" value="42" sub="KxdMetric from @/components/os" />
          </section>

          <section className="kxd-flagship-ds-section" aria-labelledby="ds-charts">
            <h2 id="ds-charts" className="kxd-flagship-ds-section__heading">
              Charts and analytics
            </h2>
            <div className="kxd-flagship-panel">
              <div className="kxd-flagship-instrumentation-row">
                <FlagshipPipelineDonut stages={DEMO_STAGES} />
                <FlagshipActivitySeries points={DEMO_SPARK} />
              </div>
              <p className="kxd-flagship-empty" style={{ marginTop: "0.75rem" }}>
                Demo values above are illustrative for layout only.
              </p>
            </div>
          </section>

          <section className="kxd-flagship-ds-section" aria-labelledby="ds-performance">
            <h2 id="ds-performance" className="kxd-flagship-ds-section__heading">
              Performance and achievement
            </h2>
            <DsSpacer />
            <FlagshipTeamPerformance
              rows={[
                { staffLabel: "Illustrative A", totalPoints: 120, eventCount: 4, latestKind: "demo" },
                { staffLabel: "Illustrative B", totalPoints: 80, eventCount: 3, latestKind: "demo" },
              ]}
            />
            <DsSpacer />
            <FlagshipAchievementRecognition
              items={[
                {
                  staffLabel: "Illustrative contributor",
                  eventKind: "qualifiedMeeting",
                  points: 25,
                  awardedAt: new Date().toISOString(),
                  formatDate: () => "Dec 3 · demo",
                },
              ]}
            />
          </section>

          <section className="kxd-flagship-ds-section" aria-labelledby="ds-controls">
            <h2 id="ds-controls" className="kxd-flagship-ds-section__heading">
              Controls, tables, forms
            </h2>
            <DsSpacer />
            <DsRow>
              <KxdButton variant="primary">Primary</KxdButton>
              <KxdButton variant="secondary">Secondary</KxdButton>
              <KxdButton variant="ghost">Ghost</KxdButton>
              <span className="kxd-flagship-tag">Status</span>
              <KxdBadge variant="warning">Pending</KxdBadge>
            </DsRow>
            <DsSpacer />
            <KxdCard className="kxd-os-ops-card-padding">
              <label className="kxd-os-field">
                <span className="kxd-os-field__label">Sample field</span>
                <KxdInput placeholder="Text input primitive" />
              </label>
            </KxdCard>
            <DsSpacer />
            <KxdTable>
              <KxdTableHead>
                <KxdTableRow>
                  <KxdTableHeaderCell>Organization</KxdTableHeaderCell>
                  <KxdTableHeaderCell>Stage</KxdTableHeaderCell>
                  <KxdTableHeaderCell>Next step</KxdTableHeaderCell>
                </KxdTableRow>
              </KxdTableHead>
              <KxdTableBody>
                <KxdTableRow>
                  <KxdTableCell>[DEV] Example Co</KxdTableCell>
                  <KxdTableCell>Conversation</KxdTableCell>
                  <KxdTableCell>Follow up</KxdTableCell>
                </KxdTableRow>
              </KxdTableBody>
            </KxdTable>
            <DsSpacer />
            <KxdEmptyState title="Empty state primitive" description="Used when no records exist." />
          </section>

          <section className="kxd-flagship-ds-section" aria-labelledby="ds-mobile">
            <h2 id="ds-mobile" className="kxd-flagship-ds-section__heading">
              Responsive behavior
            </h2>
            <p className="kxd-flagship-empty">
              Twelve-column grids collapse to single column below 1100px. Metric tiles become two columns below 800px.
              Validate at 390px, 768px, 1440px, and 1920px widths.
            </p>
          </section>
        </div>
      </KxdPage>
    </OperationsShell>
  );
}

function DsSpacer() {
  return <div style={{ height: "1rem" }} />;
}

function DsRow({ children }: { children: React.ReactNode }) {
  return <div style={{ display: "flex", flexWrap: "wrap", gap: "0.5rem", alignItems: "center" }}>{children}</div>;
}