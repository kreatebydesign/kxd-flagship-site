"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import { useStaffSalesExperience } from "@/components/admin/operations/staff/StaffSalesExperienceContext";
import { ProductMetric, ProductRow } from "@/components/os/product/ProductRow";
import type { StaffSalesListData, StaffSalesProspectRow } from "@/lib/staff/sales/types";

function fmtFollowUp(iso: string | null): string {
  if (!iso) return "No follow-up";
  try {
    return new Date(iso).toLocaleString("en-US", {
      month: "short",
      day: "numeric",
    });
  } catch {
    return iso;
  }
}

function badgeClass(kind: StaffSalesProspectRow["attentionKind"]): string {
  if (kind === "overdue" || kind === "overdue-response") {
    return "kxd-product-badge kxd-product-badge--critical";
  }
  if (kind === "respond-today" || kind === "due-today") {
    return "kxd-product-badge kxd-product-badge--warning";
  }
  return "kxd-product-badge kxd-product-badge--status";
}

export function ProductStaffSalesWorkspace({ data }: { data: StaffSalesListData }) {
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

  const needsYou = data.attention.length;
  const lede =
    needsYou > 0
      ? `${needsYou} prospect${needsYou === 1 ? "" : "s"} need attention today.`
      : "Your pipeline is steady. Review open prospects and scheduled follow-ups.";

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
    <div className="kxd-product-page kxd-product-sales kxd-product-staff-sales">
      <header className="kxd-product-page__header kxd-product-sales__header">
        <div className="kxd-product-sales__header-row">
          <div>
            <h1 className="kxd-product-page__title">{experience.workspaceTitle}</h1>
            <p className="kxd-product-page__lede">{lede}</p>
          </div>
          <button
            type="button"
            className="kxd-product-btn kxd-product-btn--primary"
            onClick={() => setShowCreate((v) => !v)}
          >
            {showCreate ? "Cancel" : "New prospect"}
          </button>
        </div>
        <nav className="kxd-product-sales__subnav" aria-label="Commercial workspace">
          {experience.nav
            .filter((item) => item.enabled)
            .map((item) => {
              const active =
                pathname === item.href ||
                (item.href !== "/admin/operations/staff/sales" &&
                  pathname.startsWith(`${item.href}/`)) ||
                (item.href === "/admin/operations/staff/sales" && pathname === item.href);
              return (
                <Link
                  key={item.id}
                  href={item.href}
                  className={active ? "is-active" : undefined}
                >
                  {item.label}
                </Link>
              );
            })}
        </nav>
      </header>

      <div className="kxd-product-metrics">
        <ProductMetric value={String(data.counts.open)} label="Open" />
        <ProductMetric value={String(data.counts.dueToday)} label="Due today" />
        <ProductMetric
          value={String(data.attention.length)}
          label="Needs attention"
        />
        <ProductMetric value={String(data.counts.stalled)} label="Stalled" />
      </div>

      {showCreate ? (
        <section className="kxd-product-card" style={{ marginBottom: "2rem" }}>
          <h2 className="kxd-product-section-title">New prospect</h2>
          <form
            onSubmit={submitCreate}
            className="kxd-product-toolbar__filters"
            style={{ flexDirection: "column", alignItems: "stretch" }}
          >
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
            {error ? (
              <p className="kxd-product-empty" style={{ color: "#8b2e2e" }}>
                {error}
              </p>
            ) : null}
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
              <Link key={row.id} href={row.href} className="kxd-product-row">
                <div>
                  <p className="kxd-product-row__title">{row.companyName}</p>
                  <p className="kxd-product-card__meta">
                    {row.nextActionLabel} · Follow-up {fmtFollowUp(row.nextFollowUp)}
                  </p>
                </div>
                <span className={badgeClass(row.attentionKind)}>
                  {row.attentionLabel || row.statusLabel}
                </span>
              </Link>
            ))}
          </div>
        </section>
      ) : null}

      <section className="kxd-product-section-block" aria-label="Your prospects">
        <h2 className="kxd-product-section-title">Your prospects</h2>
        {data.prospects.length === 0 ? (
          <p className="kxd-product-empty">No prospects in your scope yet.</p>
        ) : (
          <div className="kxd-product-rows">
            {data.prospects.map((row) => (
              <Link key={row.id} href={row.href} className="kxd-product-row">
                <div>
                  <p className="kxd-product-row__title">{row.companyName}</p>
                  <p className="kxd-product-card__meta">
                    {row.contactName}
                    {row.email ? ` · ${row.email}` : ""}
                  </p>
                  <p className="kxd-product-card__meta">
                    {row.nextActionLabel} · Follow-up {fmtFollowUp(row.nextFollowUp)}
                  </p>
                </div>
                <span className="kxd-product-badge kxd-product-badge--status">
                  {row.statusLabel}
                </span>
              </Link>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}