"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import { useStaffSalesExperience } from "@/components/admin/operations/staff/StaffSalesExperienceContext";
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

function badgeClass(kind: StaffSalesProspectRow["attentionKind"]): string {
  if (kind === "overdue" || kind === "overdue-response") return "kxd-product-badge kxd-product-badge--critical";
  if (kind === "respond-today" || kind === "due-today") return "kxd-product-badge kxd-product-badge--warning";
  return "kxd-product-badge kxd-product-badge--status";
}

function ProspectLink({ row }: { row: StaffSalesProspectRow }) {
  return (
    <Link href={row.href} className="kxd-product-row">
      <div>
        <p className="kxd-product-row__title">{row.companyName}</p>
        <p className="kxd-product-card__meta" style={{ marginTop: "0.25rem" }}>
          {row.contactName}
          {row.email ? ` · ${row.email}` : ""}
        </p>
        <p className="kxd-product-card__meta">
          {row.nextActionLabel} · Follow-up {fmtFollowUp(row.nextFollowUp)}
        </p>
      </div>
      <span className={row.attentionLabel ? badgeClass(row.attentionKind) : "kxd-product-badge"}>
        {row.attentionLabel || row.statusLabel}
      </span>
    </Link>
  );
}

export function ProductStaffSalesScreen({ data }: { data: StaffSalesListData }) {
  const experience = useStaffSalesExperience();
  const pathname = usePathname() ?? "";
  const router = useRouter();
  const [showCreate, setShowCreate] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [form, setForm] = useState({
    companyName: "",
    contactName: "",
    email: "",
    website: "",
    notes: "",
  });

  async function submitCreate(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    try {
      const res = await fetch("/api/admin/staff/sales/leads", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          companyName: form.companyName,
          contactName: form.contactName,
          email: form.email || undefined,
          website: form.website || undefined,
          notes: form.notes || undefined,
        }),
      });
      const payload = (await res.json()) as {
        success?: boolean;
        error?: string;
        id?: number;
        href?: string;
      };
      if (!res.ok || !payload.success || !payload.id) {
        setError(payload.error ?? "Could not create prospect.");
        return;
      }
      router.push(payload.href ?? `/admin/operations/staff/sales/${payload.id}`);
      router.refresh();
    } catch {
      setError("Could not create prospect.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="kxd-product-page kxd-product-sales">
      <header className="kxd-product-page__header">
        <p className="kxd-product-page__summary">{experience.workspaceTitle}</p>
        <h1 className="kxd-product-page__title">{experience.welcomeLine}</h1>
        <p className="kxd-product-page__lede">{experience.heroLead}</p>
        <nav className="kxd-product-staff-subnav" aria-label="Sales workspace">
          {experience.nav
            .filter((item) => item.enabled)
            .map((item) => {
              const active =
                pathname === item.href ||
                (item.href !== "/admin/operations/staff/sales" &&
                  pathname.startsWith(`${item.href}/`)) ||
                (item.href === "/admin/operations/staff/sales" && pathname === item.href);
              return (
                <Link key={`${item.id}-${item.href}`} href={item.href} className={active ? "is-active" : undefined}>
                  {item.label}
                </Link>
              );
            })}
        </nav>
      </header>

      <StaffSalesMetrics data={data} />

      <div className="kxd-product-toolbar" style={{ marginTop: "0.5rem" }}>
        <button
          type="button"
          className="kxd-product-btn kxd-product-btn--ghost"
          onClick={() => setShowCreate((v) => !v)}
        >
          {showCreate ? "Cancel" : "New prospect"}
        </button>
      </div>

      {showCreate ? (
        <section className="kxd-product-card" style={{ marginBottom: "2rem" }}>
          <h2 className="kxd-product-section-title">Create prospect</h2>
          <form onSubmit={submitCreate} className="kxd-product-toolbar__filters" style={{ flexDirection: "column", alignItems: "stretch" }}>
            <label className="kxd-product-field">
              <span className="kxd-product-field__label">Organization</span>
              <input
                className="kxd-product-input"
                required
                value={form.companyName}
                onChange={(e) => setForm((f) => ({ ...f, companyName: e.target.value }))}
              />
            </label>
            <label className="kxd-product-field">
              <span className="kxd-product-field__label">Primary contact</span>
              <input
                className="kxd-product-input"
                required
                value={form.contactName}
                onChange={(e) => setForm((f) => ({ ...f, contactName: e.target.value }))}
              />
            </label>
            <label className="kxd-product-field">
              <span className="kxd-product-field__label">Email</span>
              <input
                className="kxd-product-input"
                type="email"
                value={form.email}
                onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))}
              />
            </label>
            <label className="kxd-product-field">
              <span className="kxd-product-field__label">Website</span>
              <input
                className="kxd-product-input"
                value={form.website}
                onChange={(e) => setForm((f) => ({ ...f, website: e.target.value }))}
              />
            </label>
            <label className="kxd-product-field">
              <span className="kxd-product-field__label">Qualification notes</span>
              <textarea
                className="kxd-product-input"
                rows={3}
                value={form.notes}
                onChange={(e) => setForm((f) => ({ ...f, notes: e.target.value }))}
                style={{ minHeight: "5rem", paddingTop: "0.5rem" }}
              />
            </label>
            {error ? <p className="kxd-product-empty" style={{ color: "#8b2e2e" }}>{error}</p> : null}
            <button type="submit" className="kxd-product-btn kxd-product-btn--primary" disabled={busy}>
              {busy ? "Saving…" : "Save prospect"}
            </button>
          </form>
        </section>
      ) : null}

      {data.attention.length > 0 ? (
        <section className="kxd-product-section-block" aria-label="Needs attention">
          <h2 className="kxd-product-section-title">Needs attention</h2>
          <div className="kxd-product-rows">
            {data.attention.map((row) => (
              <ProspectLink key={`attn-${row.id}`} row={row} />
            ))}
          </div>
        </section>
      ) : null}

      <section className="kxd-product-section-block" aria-label="All prospects">
        <h2 className="kxd-product-section-title">Your prospects</h2>
        {data.prospects.length === 0 ? (
          <p className="kxd-product-empty">
            No prospects yet. Add a qualified prospect when you have genuine fit and credible
            opportunity signals.
          </p>
        ) : (
          <div className="kxd-product-rows">
            {data.prospects.map((row) => (
              <ProspectLink key={row.id} row={row} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

function StaffSalesMetrics({ data }: { data: StaffSalesListData }) {
  return (
    <div className="kxd-product-metrics kxd-product-metrics--compact">
      <div className="kxd-product-metric kxd-product-metric--compact">
        <p className="kxd-product-metric__label">Your prospects</p>
        <p className="kxd-product-metric__value">{data.counts.total}</p>
      </div>
      <div className="kxd-product-metric kxd-product-metric--compact">
        <p className="kxd-product-metric__label">Open</p>
        <p className="kxd-product-metric__value">{data.counts.open}</p>
      </div>
      <div className="kxd-product-metric kxd-product-metric--compact">
        <p className="kxd-product-metric__label">Needs attention</p>
        <p className="kxd-product-metric__value">{data.attention.length}</p>
      </div>
      <div className="kxd-product-metric kxd-product-metric--compact">
        <p className="kxd-product-metric__label">Due today</p>
        <p className="kxd-product-metric__value">{data.counts.dueToday}</p>
      </div>
    </div>
  );
}