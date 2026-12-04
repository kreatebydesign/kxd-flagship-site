"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import type { OutreachKind } from "@/lib/sales/follow-up-policy";
import type { StaffSalesDetailData } from "@/lib/staff/sales/types";

const OUTREACH_ACTIONS: Array<{ kind: OutreachKind; label: string }> = [
  { kind: "email", label: "Email" },
  { kind: "call", label: "Call" },
  { kind: "meeting", label: "Log meeting" },
  { kind: "note", label: "Note" },
  { kind: "follow-up", label: "Follow-up" },
];

function toLocalInput(iso: string | null): string {
  if (!iso) return "";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

function displayCompany(name: string): string {
  return name.replace(/^\[(?:DEV|SYNTH|QA)\]\s*/i, "").trim() || name;
}

export function ProductStaffProspectWorkSurface({
  data,
  compact = false,
}: {
  data: StaffSalesDetailData;
  compact?: boolean;
}) {
  const router = useRouter();
  const p = data.prospect;
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notes, setNotes] = useState(p.notes ?? "");
  const [status, setStatus] = useState(p.status);
  const [nextAction, setNextAction] = useState(p.nextAction);
  const [nextFollowUp, setNextFollowUp] = useState(toLocalInput(p.nextFollowUp));
  const [nextActionNote, setNextActionNote] = useState(p.nextActionNote ?? "");

  const readOnly = p.isOperatorControlled;

  async function patch(body: Record<string, unknown>) {
    setBusy(true);
    setError(null);
    try {
      const res = await fetch(`/api/admin/staff/sales/leads/${p.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      const payload = (await res.json()) as { success?: boolean; error?: string };
      if (!res.ok || !payload.success) {
        setError(payload.error ?? "Update failed.");
        return;
      }
      router.refresh();
    } finally {
      setBusy(false);
    }
  }

  async function saveQualification(e: React.FormEvent) {
    e.preventDefault();
    await patch({
      notes,
      status,
      nextAction,
      nextActionNote,
      nextFollowUp: nextFollowUp ? new Date(nextFollowUp).toISOString() : null,
    });
  }

  async function logOutreach(kind: OutreachKind) {
    const summary =
      kind === "note" || kind === "follow-up"
        ? window.prompt("Brief summary (optional)") ?? ""
        : "";
    setBusy(true);
    setError(null);
    try {
      const res = await fetch(`/api/admin/staff/sales/leads/${p.id}/outreach`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          kind,
          summary: summary || undefined,
          nextAction,
          nextFollowUp: nextFollowUp ? new Date(nextFollowUp).toISOString() : undefined,
        }),
      });
      const payload = (await res.json()) as { success?: boolean; error?: string };
      if (!res.ok || !payload.success) {
        setError(payload.error ?? "Could not log outreach.");
        return;
      }
      router.refresh();
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className={compact ? "kxd-product-staff-prospect kxd-product-staff-prospect--compact" : "kxd-product-staff-prospect"}>
      <div className="kxd-product-staff-prospect__meta">
        <p>
          {p.contactName}
          {p.email ? ` · ${p.email}` : ""}
        </p>
        {p.attentionLabel ? (
          <p>
            <span className="kxd-product-opp-badge kxd-product-opp-badge--attention">
              {p.attentionLabel}
            </span>
            {" · "}
            {p.nextActionLabel}
            {p.nextFollowUp
              ? ` · ${new Date(p.nextFollowUp).toLocaleString("en-US", {
                  month: "short",
                  day: "numeric",
                  hour: "numeric",
                  minute: "2-digit",
                })}`
              : ""}
          </p>
        ) : (
          <p>
            {p.statusLabel} · {p.nextActionLabel}
          </p>
        )}
      </div>

      {!compact ? (
        <div className="kxd-product-actions" style={{ marginTop: 0, marginBottom: "1.25rem" }}>
          <Link
            href={`/admin/operations/staff/sales/meetings?prospect=${p.id}`}
            className="kxd-product-btn kxd-product-btn--ghost"
          >
            Schedule meeting
          </Link>
          <Link
            href={`/admin/operations/staff/sales/${p.id}`}
            className="kxd-product-btn kxd-product-btn--ghost"
          >
            Full record
          </Link>
        </div>
      ) : null}

      {readOnly ? (
        <p className="kxd-product-empty">
          This record is in a stage your operator owns. Review activity below; edits resume when scope
          returns to you.
        </p>
      ) : (
        <>
          <section className="kxd-product-section-block">
            <h3 className="kxd-product-subsection-title">Outreach</h3>
            <div className="kxd-product-actions">
              {OUTREACH_ACTIONS.map((action) => (
                <button
                  key={action.kind}
                  type="button"
                  className="kxd-product-btn kxd-product-btn--ghost"
                  disabled={busy}
                  onClick={() => logOutreach(action.kind)}
                >
                  {action.label}
                </button>
              ))}
            </div>
          </section>

          <section className="kxd-product-section-block">
            <h3 className="kxd-product-subsection-title">Follow-up</h3>
            <form onSubmit={saveQualification} className="kxd-product-staff-prospect__form">
              <label className="kxd-product-field">
                <span className="kxd-product-field__label">Stage</span>
                <select
                  className="kxd-product-input"
                  value={status}
                  onChange={(e) => setStatus(e.target.value)}
                >
                  {data.allowedStatuses.map((s) => (
                    <option key={s.value} value={s.value}>
                      {s.label}
                    </option>
                  ))}
                </select>
              </label>
              <label className="kxd-product-field">
                <span className="kxd-product-field__label">Next action</span>
                <select
                  className="kxd-product-input"
                  value={nextAction}
                  onChange={(e) => setNextAction(e.target.value as typeof nextAction)}
                >
                  {data.allowedNextActions.map((a) => (
                    <option key={a.value} value={a.value}>
                      {a.label}
                    </option>
                  ))}
                </select>
              </label>
              <label className="kxd-product-field">
                <span className="kxd-product-field__label">Follow-up</span>
                <input
                  className="kxd-product-input"
                  type="datetime-local"
                  value={nextFollowUp}
                  onChange={(e) => setNextFollowUp(e.target.value)}
                />
              </label>
              {!compact ? (
                <label className="kxd-product-field">
                  <span className="kxd-product-field__label">Notes</span>
                  <textarea
                    className="kxd-product-input"
                    rows={3}
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                  />
                </label>
              ) : null}
              {error ? <p className="kxd-product-empty">{error}</p> : null}
              <button type="submit" className="kxd-product-btn kxd-product-btn--primary" disabled={busy}>
                {busy ? "Saving…" : "Save"}
              </button>
            </form>
          </section>
        </>
      )}

      <section className="kxd-product-section-block" aria-label="Activity">
        <h3 className="kxd-product-subsection-title">Activity</h3>
        {data.activities.length === 0 ? (
          <p className="kxd-product-empty">No activity logged yet.</p>
        ) : (
          <ul className="kxd-product-compact-list">
            {data.activities.slice(0, compact ? 6 : 20).map((a) => (
              <li key={a.id}>
                <div className="kxd-product-compact-list__link" style={{ cursor: "default" }}>
                  <span>{a.title}</span>
                  <span className="kxd-product-compact-list__meta">
                    {new Date(a.occurredAt).toLocaleString("en-US", {
                      month: "short",
                      day: "numeric",
                    })}
                  </span>
                </div>
                {a.summary ? (
                  <p className="kxd-product-table__secondary" style={{ margin: "0.25rem 0 0.5rem" }}>
                    {a.summary}
                  </p>
                ) : null}
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}

export function staffProspectPanelTitle(companyName: string): string {
  return displayCompany(companyName);
}