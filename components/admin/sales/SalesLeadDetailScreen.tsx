"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import type { ReactNode } from "react";
import { KxdBadge, KxdSection } from "@/components/os";
import { FounderRecordChrome } from "@/components/admin/operations/shared/FounderRecordChrome";
import { OperationsPageHero } from "@/components/admin/operations/shared/OperationsPageHero";
import { OperationsShell } from "@/components/admin/operations/shared/OperationsShell";
import { PIPELINE_STATUS_OPTIONS, pipelineStatusLabel } from "@/lib/sales/pipeline-status";
import { NEXT_ACTIONS } from "@/lib/sales/next-action";
import { LOST_REASONS, type OutreachKind } from "@/lib/sales/follow-up-policy";
import type { SalesDoc } from "@/lib/sales/types";
import { fmtDate, fmtMoney } from "./shared";

type StoryItem = {
  id: number;
  activityType: string;
  title: string;
  summary: string | null;
  occurredAt: string;
};

const OUTREACH: Array<{ kind: OutreachKind; label: string }> = [
  { kind: "email", label: "Email sent" },
  { kind: "call", label: "Called" },
  { kind: "meeting", label: "Meeting" },
  { kind: "note", label: "Note" },
  { kind: "follow-up", label: "Follow-up" },
];

function toLocalInput(iso: string | null | undefined): string {
  if (!iso) return "";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

export function SalesLeadDetailScreen({ lead }: { lead: SalesDoc }) {
  const router = useRouter();
  const id = Number(lead.id);
  const [busy, setBusy] = useState(false);
  const [story, setStory] = useState<StoryItem[]>([]);
  const [nextAction, setNextAction] = useState(String(lead.nextAction ?? "none"));
  const [nextFollowUp, setNextFollowUp] = useState(toLocalInput(lead.nextFollowUp as string));
  const [status, setStatus] = useState(String(lead.status ?? "new"));
  const [location, setLocation] = useState(String(lead.location ?? ""));
  const [internalPriority, setInternalPriority] = useState(
    String(lead.internalPriority ?? "standard"),
  );
  const [founderMeetingState, setFounderMeetingState] = useState(
    String(lead.founderMeetingState ?? "not-scheduled"),
  );
  const [proposalReadiness, setProposalReadiness] = useState(
    String(lead.proposalReadiness ?? "not-ready"),
  );

  useEffect(() => {
    void fetch(`/api/admin/sales/leads/${id}/activities`)
      .then((r) => r.json())
      .then((data: { activities?: StoryItem[] }) => setStory(data.activities ?? []))
      .catch(() => setStory([]));
  }, [id]);

  async function patch(body: Record<string, unknown>) {
    setBusy(true);
    try {
      const res = await fetch("/api/admin/sales/leads", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, ...body }),
      });
      const data = (await res.json()) as { success?: boolean };
      if (!res.ok || !data.success) return;
      router.refresh();
    } finally {
      setBusy(false);
    }
  }

  async function logOutreach(kind: OutreachKind) {
    setBusy(true);
    try {
      const res = await fetch(`/api/admin/sales/leads/${id}/outreach`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ kind }),
      });
      const data = (await res.json()) as { success?: boolean };
      if (res.ok && data.success) router.refresh();
    } finally {
      setBusy(false);
    }
  }

  const pipelineReturn =
    typeof window !== "undefined" && document.referrer.includes("/admin/sales")
      ? "/admin/sales"
      : "/admin/sales";

  return (
    <OperationsShell activeId="sales-pipeline" showQuickActions={false}>
      <FounderRecordChrome backHref={pipelineReturn} backLabel="← Sales pipeline">
        <OperationsPageHero
          eyebrow="Sales · Opportunity"
          title={String(lead.companyName ?? "Opportunity")}
          lead={[lead.contactName, lead.email].filter(Boolean).join(" · ") || undefined}
          presence
        />

        <div className="kxd-os-record__actions">
          {lead.email ? (
            <a href={`mailto:${lead.email}`} className="kxd-os-btn kxd-os-btn--primary">
              Email
            </a>
          ) : null}
          {lead.phone ? (
            <a
              href={`tel:${String(lead.phone).replace(/[^\d+]/g, "")}`}
              className="kxd-os-btn kxd-os-btn--secondary"
            >
              Call
            </a>
          ) : null}
          <Link href="/admin/sales/leads" className="kxd-os-btn kxd-os-btn--ghost">
            All leads
          </Link>
        </div>

        <KxdSection>
          <div className="kxd-os-ops-kpi-grid">
            <Metric label="Estimated value" value={fmtMoney(lead.estimatedValue as number)} />
            <Metric label="MRR" value={fmtMoney(lead.estimatedMRR as number)} />
            <Metric label="Probability" value={`${Number(lead.probability ?? 25)}%`} />
            <div className="kxd-os-metric">
              <p className="kxd-os-metric__label">Status</p>
              <p className="kxd-os-metric__value">
                <KxdBadge>{pipelineStatusLabel(status)}</KxdBadge>
              </p>
            </div>
          </div>
        </KxdSection>

        <KxdSection>
          <p className="kxd-os-section__label">Next step</p>
          <div className="kxd-os-form-grid" style={{ marginTop: "0.75rem" }}>
            <label className="kxd-os-field">
              <span className="kxd-os-field__label">Next action</span>
              <select
                className="kxd-os-select"
                value={nextAction}
                disabled={busy}
                onChange={(e) => setNextAction(e.target.value)}
              >
                {NEXT_ACTIONS.map((a) => (
                  <option key={a.value} value={a.value}>
                    {a.label}
                  </option>
                ))}
              </select>
            </label>
            <label className="kxd-os-field">
              <span className="kxd-os-field__label">Follow-up</span>
              <input
                type="datetime-local"
                className="kxd-os-input"
                value={nextFollowUp}
                disabled={busy}
                onChange={(e) => setNextFollowUp(e.target.value)}
              />
            </label>
            <label className="kxd-os-field">
              <span className="kxd-os-field__label">Stage</span>
              <select
                className="kxd-os-select"
                value={status}
                disabled={busy}
                onChange={(e) => setStatus(e.target.value)}
              >
                {PIPELINE_STATUS_OPTIONS.map((s) => (
                  <option key={s.value} value={s.value}>
                    {s.label}
                  </option>
                ))}
              </select>
            </label>
            <label className="kxd-os-field">
              <span className="kxd-os-field__label">Location</span>
              <input
                className="kxd-os-input"
                value={location}
                disabled={busy}
                onChange={(e) => setLocation(e.target.value)}
              />
            </label>
            <label className="kxd-os-field">
              <span className="kxd-os-field__label">Internal priority</span>
              <select
                className="kxd-os-select"
                value={internalPriority}
                disabled={busy}
                onChange={(e) => setInternalPriority(e.target.value)}
              >
                <option value="standard">Standard</option>
                <option value="elevated">Elevated</option>
                <option value="founder-review">Founder review</option>
              </select>
            </label>
            <label className="kxd-os-field">
              <span className="kxd-os-field__label">Founder meeting</span>
              <select
                className="kxd-os-select"
                value={founderMeetingState}
                disabled={busy}
                onChange={(e) => setFounderMeetingState(e.target.value)}
              >
                <option value="not-scheduled">Not scheduled</option>
                <option value="requested">Requested</option>
                <option value="scheduled">Scheduled</option>
                <option value="completed">Completed</option>
              </select>
            </label>
            <label className="kxd-os-field">
              <span className="kxd-os-field__label">Proposal readiness</span>
              <select
                className="kxd-os-select"
                value={proposalReadiness}
                disabled={busy}
                onChange={(e) => setProposalReadiness(e.target.value)}
              >
                <option value="not-ready">Not ready</option>
                <option value="discovery-incomplete">Discovery incomplete</option>
                <option value="ready-draft">Ready for draft</option>
                <option value="ready-founder">Ready for founder review</option>
                <option value="sent">Sent</option>
              </select>
            </label>
          </div>
          <div className="kxd-os-record__actions" style={{ marginTop: "0.75rem" }}>
            <button
              type="button"
              className="kxd-os-btn kxd-os-btn--primary"
              disabled={busy}
              onClick={() =>
                void patch({
                  nextAction,
                  status,
                  location: location.trim() || null,
                  internalPriority,
                  founderMeetingState,
                  proposalReadiness,
                  nextFollowUp: nextFollowUp ? new Date(nextFollowUp).toISOString() : null,
                })
              }
            >
              Save
            </button>
          </div>
          <MetricRow>
            {OUTREACH.map((o) => (
              <button
                key={o.kind}
                type="button"
                className="kxd-os-btn kxd-os-btn--ghost"
                disabled={busy}
                onClick={() => void logOutreach(o.kind)}
              >
                {o.label}
              </button>
            ))}
          </MetricRow>
        </KxdSection>

        {lead.notes ? (
          <KxdSection>
            <p className="kxd-os-section__label">Notes</p>
            <p className="kxd-os-body" style={{ marginTop: "0.5rem", whiteSpace: "pre-wrap" }}>
              {String(lead.notes)}
            </p>
          </KxdSection>
        ) : null}

        <KxdSection>
          <p className="kxd-os-section__label">Activity</p>
          {story.length === 0 ? (
            <p className="kxd-os-meta" style={{ marginTop: "0.5rem" }}>
              No activity logged yet.
            </p>
          ) : (
            <ul className="kxd-os-timeline" style={{ marginTop: "0.75rem" }}>
              {story.map((item) => (
                <li key={item.id} className="kxd-os-timeline__item">
                  <p className="kxd-os-body">{item.title}</p>
                  {item.summary ? (
                    <p className="kxd-os-meta">{item.summary}</p>
                  ) : null}
                  <p className="kxd-os-meta">{fmtDate(item.occurredAt)}</p>
                </li>
              ))}
            </ul>
          )}
        </KxdSection>

        <p className="kxd-os-meta" style={{ marginTop: "1.5rem" }}>
          <Link href={`/admin/collections/sales-leads/${id}`} className="kxd-os-link-quiet">
            Open in Payload admin
          </Link>
          {status === "lost" ? null : (
            <>
              {" · "}
              <button
                type="button"
                className="kxd-os-link-quiet"
                style={{ background: "none", border: 0, cursor: "pointer", padding: 0 }}
                disabled={busy}
                onClick={() => {
                  const reason = window.prompt(`Lost reason (${LOST_REASONS.join(", ")})`);
                  if (!reason) return;
                  void patch({ status: "lost", lostReason: reason });
                }}
              >
                Mark lost
              </button>
            </>
          )}
        </p>
      </FounderRecordChrome>
    </OperationsShell>
  );
}

function Metric(props: { label: string; value: string }) {
  return (
    <div className="kxd-os-metric">
      <p className="kxd-os-metric__label">{props.label}</p>
      <p className="kxd-os-metric__value kxd-os-tabular">{props.value}</p>
    </div>
  );
}

function MetricRow({ children }: { children: ReactNode }) {
  return (
    <div style={{ display: "flex", flexWrap: "wrap", gap: "0.5rem", marginTop: "0.75rem" }}>
      {children}
    </div>
  );
}