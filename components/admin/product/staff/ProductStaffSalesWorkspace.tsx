"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { useStaffSalesExperience } from "@/components/admin/operations/staff/StaffSalesExperienceContext";
import {
  deriveStaffSalesProductContext,
  filterStaffProspectsByQuery,
  stageMatchesFilter,
} from "@/lib/staff/sales/product-derivations";
import type { StaffSalesDetailData, StaffSalesListData, StaffSalesProspectRow } from "@/lib/staff/sales/types";
import { ProductStaffProspectPanel } from "./ProductStaffProspectPanel";

function displayCompanyName(name: string): string {
  return name.replace(/^\[(?:DEV|SYNTH|QA)\]\s*/i, "").trim() || name;
}

function metricValueClass(hasValue: boolean): string {
  return hasValue
    ? "kxd-product-stat__value"
    : "kxd-product-stat__value kxd-product-stat__value--empty";
}

function fmtFollowUpCell(iso: string | null): string {
  if (!iso) return "—";
  try {
    return new Date(iso).toLocaleDateString("en-US", { month: "short", day: "numeric" });
  } catch {
    return "—";
  }
}

function ProspectRow({ row }: { row: StaffSalesProspectRow }) {
  const company = displayCompanyName(row.companyName);
  const focusHref = `/admin/operations/staff/sales?focus=${row.id}`;
  return (
    <tr>
      <td>
        <Link href={focusHref}>{company}</Link>
        {row.contactName && row.contactName !== "—" ? (
          <div className="kxd-product-table__secondary">{row.contactName}</div>
        ) : null}
      </td>
      <td>
        {row.attentionLabel ? (
          <span className="kxd-product-opp-badge kxd-product-opp-badge--attention">
            {row.attentionLabel}
          </span>
        ) : (
          <span className="kxd-product-table__secondary">{row.statusLabel}</span>
        )}
      </td>
      <td className="kxd-product-table__secondary">{row.nextActionLabel}</td>
      <td className="kxd-product-table__secondary">{fmtFollowUpCell(row.nextFollowUp)}</td>
      <td className="kxd-product-table__secondary">
        {row.email ?? "—"}
      </td>
    </tr>
  );
}

function navActive(pathname: string, href: string, id: string): boolean {
  if (id === "overview" || id === "opportunities") {
    return pathname === "/admin/operations/staff/sales";
  }
  if (pathname === href) return true;
  if (href !== "/admin/operations/staff/sales" && pathname.startsWith(`${href}/`)) {
    return true;
  }
  return false;
}

export function ProductStaffSalesWorkspace({
  data,
  focusDetail,
}: {
  data: StaffSalesListData;
  focusDetail?: StaffSalesDetailData | null;
}) {
  const experience = useStaffSalesExperience();
  const pathname = usePathname() ?? "";
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [stageFilter, setStageFilter] = useState<string>("all");
  const [showCreate, setShowCreate] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [form, setForm] = useState({
    companyName: "",
    contactName: "",
    email: "",
  });

  const derived = useMemo(() => deriveStaffSalesProductContext(data), [data]);
  const needsYou = data.attention.length;
  const createLabel =
    experience.staffRole === "client_development_specialist" ? "New relationship" : "New prospect";

  const pipelineMax = Math.max(1, ...derived.pipelineStages.map((s) => s.count));

  const pipelineRows = useMemo(() => {
    let rows = [...derived.openProspects];
    rows = rows.filter((r) => stageMatchesFilter(r, stageFilter));
    rows = filterStaffProspectsByQuery(rows, query);
    return rows.sort((a, b) => a.companyName.localeCompare(b.companyName)).slice(0, 24);
  }, [derived.openProspects, query, stageFilter]);

  const attentionRows = useMemo(
    () => filterStaffProspectsByQuery(data.attention, query),
    [data.attention, query],
  );

  const lede =
    needsYou > 0
      ? `${needsYou} prospect${needsYou === 1 ? "" : "s"} need your attention.`
      : "Pipeline is steady. Review open work and upcoming follow-ups.";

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
        }),
      });
      const payload = (await res.json()) as {
        success?: boolean;
        error?: string;
        id?: number;
      };
      if (!res.ok || !payload.success || !payload.id) {
        setError(payload.error ?? "Could not save.");
        return;
      }
      router.push(`/admin/operations/staff/sales?focus=${payload.id}`);
      router.refresh();
    } catch {
      setError("Could not save.");
    } finally {
      setBusy(false);
    }
  }

  const navItems = experience.nav.filter((item) => item.enabled);

  return (
    <>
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
              {showCreate ? "Cancel" : createLabel}
            </button>
          </div>
          <nav className="kxd-product-sales__subnav" aria-label="Commercial workspace">
            {navItems.map((item) => (
              <Link
                key={item.id}
                href={item.href}
                className={navActive(pathname, item.href, item.id) ? "is-active" : undefined}
              >
                {item.label}
              </Link>
            ))}
          </nav>
        </header>

        {showCreate ? (
          <form
            onSubmit={submitCreate}
            className="kxd-product-staff-create-bar"
            aria-label={createLabel}
          >
            <label className="kxd-product-field kxd-product-staff-create-bar__field">
              <span className="kxd-product-sr-only">Organization</span>
              <input
                className="kxd-product-input"
                required
                placeholder="Organization"
                value={form.companyName}
                onChange={(e) => setForm((f) => ({ ...f, companyName: e.target.value }))}
              />
            </label>
            <label className="kxd-product-field kxd-product-staff-create-bar__field">
              <span className="kxd-product-sr-only">Contact</span>
              <input
                className="kxd-product-input"
                required
                placeholder="Primary contact"
                value={form.contactName}
                onChange={(e) => setForm((f) => ({ ...f, contactName: e.target.value }))}
              />
            </label>
            <label className="kxd-product-field kxd-product-staff-create-bar__field">
              <span className="kxd-product-sr-only">Email</span>
              <input
                className="kxd-product-input"
                type="email"
                placeholder="Email (optional)"
                value={form.email}
                onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))}
              />
            </label>
            <button type="submit" className="kxd-product-btn kxd-product-btn--primary" disabled={busy}>
              {busy ? "Saving…" : "Save"}
            </button>
            {error ? <p className="kxd-product-empty kxd-product-staff-create-bar__error">{error}</p> : null}
          </form>
        ) : null}

        <div className="kxd-product-metrics kxd-product-metrics--4">
          <div className="kxd-product-metric">
            <p className={metricValueClass(needsYou > 0)}>{needsYou > 0 ? String(needsYou) : "—"}</p>
            <p className="kxd-product-stat__label">Needs you now</p>
          </div>
          <div className="kxd-product-metric">
            <p className={metricValueClass(data.counts.open > 0)}>
              {data.counts.open > 0 ? String(data.counts.open) : "—"}
            </p>
            <p className="kxd-product-stat__label">Active prospects</p>
          </div>
          <div className="kxd-product-metric">
            <p className={metricValueClass(data.counts.dueToday > 0)}>
              {data.counts.dueToday > 0 ? String(data.counts.dueToday) : "—"}
            </p>
            <p className="kxd-product-stat__label">Follow-ups due</p>
          </div>
          <div className="kxd-product-metric">
            <p className={metricValueClass(derived.touchedThisWeek > 0)}>
              {derived.touchedThisWeek > 0 ? String(derived.touchedThisWeek) : "—"}
            </p>
            <p className="kxd-product-stat__label">Touched this week</p>
          </div>
        </div>

        <div className="kxd-product-sales__layout">
          <div className="kxd-product-sales__aside">
            <section aria-labelledby="staff-sales-pipeline">
              <h2 id="staff-sales-pipeline" className="kxd-product-section-title">
                Pipeline
              </h2>
              <ul className="kxd-product-pipeline-viz">
                {derived.pipelineStages.map((stage) => (
                  <li key={stage.id}>
                    <button
                      type="button"
                      className={
                        stageFilter === stage.id
                          ? "kxd-product-pipeline-viz__row is-active"
                          : "kxd-product-pipeline-viz__row"
                      }
                      onClick={() => setStageFilter((cur) => (cur === stage.id ? "all" : stage.id))}
                    >
                      <span className="kxd-product-pipeline-viz__label">{stage.label}</span>
                      <span className="kxd-product-pipeline-viz__bar-wrap" aria-hidden>
                        <span
                          className="kxd-product-pipeline-viz__bar"
                          style={{ width: `${(stage.count / pipelineMax) * 100}%` }}
                        />
                      </span>
                      <span className="kxd-product-pipeline-viz__count">{stage.count}</span>
                    </button>
                  </li>
                ))}
              </ul>
            </section>

            <section className="kxd-product-section-block" aria-labelledby="staff-sales-followups">
              <h2 id="staff-sales-followups" className="kxd-product-section-title">
                Follow-ups
              </h2>
              {derived.followUps.length === 0 ? (
                <p className="kxd-product-empty">No follow-ups on your open prospects.</p>
              ) : (
                <ul className="kxd-product-compact-list">
                  {derived.followUps.map((row) => (
                    <li key={row.id}>
                      <Link href={row.href} className="kxd-product-compact-list__link">
                        <span>{row.companyName}</span>
                        <span className="kxd-product-compact-list__meta">{row.followUpLabel}</span>
                      </Link>
                    </li>
                  ))}
                </ul>
              )}
            </section>

            {needsYou > 0 ? (
              <section className="kxd-product-section-block" aria-labelledby="staff-sales-priority-aside">
                <h2 id="staff-sales-priority-aside" className="kxd-product-section-title">
                  Needs attention
                </h2>
                <ul className="kxd-product-compact-list">
                  {data.attention.slice(0, 6).map((row) => (
                    <li key={row.id}>
                      <Link
                        href={`/admin/operations/staff/sales?focus=${row.id}`}
                        className="kxd-product-compact-list__link"
                      >
                        <span>{displayCompanyName(row.companyName)}</span>
                        <span className="kxd-product-compact-list__meta">
                          {row.attentionLabel ?? row.nextActionLabel}
                        </span>
                      </Link>
                    </li>
                  ))}
                </ul>
              </section>
            ) : null}
          </div>

          <section aria-labelledby="staff-sales-main" className="kxd-product-sales__main">
            <div className="kxd-product-sales__toolbar">
              <h2
                id="staff-sales-main"
                className="kxd-product-section-title kxd-product-section-title--inline"
              >
                {needsYou > 0 ? "Priority prospects" : "Your prospects"}
              </h2>
              <label className="kxd-product-search">
                <span className="kxd-product-sr-only">Search prospects</span>
                <input
                  type="search"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search"
                  className="kxd-product-search__input"
                />
              </label>
            </div>

            {needsYou > 0 && attentionRows.length > 0 ? (
              <table className="kxd-product-opp-table">
                <thead>
                  <tr>
                    <th scope="col">Business</th>
                    <th scope="col">Status</th>
                    <th scope="col">Next action</th>
                    <th scope="col">Follow-up</th>
                    <th scope="col">Contact</th>
                  </tr>
                </thead>
                <tbody>
                  {attentionRows.map((row) => (
                    <ProspectRow key={row.id} row={row} />
                  ))}
                </tbody>
              </table>
            ) : (
              <p className="kxd-product-empty">No prospects need immediate action.</p>
            )}

            <h3 className="kxd-product-subsection-title">Open pipeline</h3>
            {pipelineRows.length === 0 ? (
              <p className="kxd-product-empty">
                No prospects match this view.{" "}
                <button
                  type="button"
                  className="kxd-product-btn kxd-product-btn--text"
                  onClick={() => setShowCreate(true)}
                >
                  {createLabel}
                </button>
              </p>
            ) : (
              <table className="kxd-product-opp-table">
                <thead>
                  <tr>
                    <th scope="col">Business</th>
                    <th scope="col">Status</th>
                    <th scope="col">Next action</th>
                    <th scope="col">Follow-up</th>
                    <th scope="col">Contact</th>
                  </tr>
                </thead>
                <tbody>
                  {pipelineRows.map((row) => (
                    <ProspectRow key={`p-${row.id}`} row={row} />
                  ))}
                </tbody>
              </table>
            )}

            <div className="kxd-product-actions">
              <Link href="/admin/operations/staff/sales/follow-ups" className="kxd-product-btn kxd-product-btn--ghost">
                Follow-ups
              </Link>
              <Link href="/admin/operations/staff/sales/meetings" className="kxd-product-btn kxd-product-btn--ghost">
                Meetings
              </Link>
            </div>
          </section>
        </div>
      </div>

      {focusDetail ? <ProductStaffProspectPanel data={focusDetail} /> : null}
    </>
  );
}