"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import type { SalesWorkspaceData, SalesOpportunityCard } from "@/lib/sales/workspace";
import { fmtMoney } from "@/components/admin/sales/shared";
import {
  deriveSalesProductContext,
  filterOpportunitiesByQuery,
  findOpportunityCard,
} from "@/lib/sales/product-derivations";
import { ProductOpportunityPanel } from "./ProductOpportunityPanel";

const SUBNAV = [
  { href: "/admin/sales", label: "Overview", exact: true },
  { href: "/admin/sales/discover", label: "Discover" },
  { href: "/admin/sales/leads", label: "Prospects" },
  { href: "/admin/sales/proposals", label: "Proposals" },
] as const;

function displayCompanyName(name: string): string {
  return name.replace(/^\[(?:DEV|SYNTH|QA)\]\s*/i, "").trim() || name;
}

function metricValueClass(hasValue: boolean): string {
  return hasValue
    ? "kxd-product-stat__value"
    : "kxd-product-stat__value kxd-product-stat__value--empty";
}

function OppRow({ card }: { card: SalesOpportunityCard }) {
  const company = displayCompanyName(card.companyName);
  const valueKnown = card.estimatedValue != null && !Number.isNaN(card.estimatedValue);
  return (
    <tr>
      <td>
        <Link href={`/admin/sales?focus=${card.id}`}>{company}</Link>
        {card.contactName && card.contactName !== "—" ? (
          <div className="kxd-product-table__secondary">{card.contactName}</div>
        ) : null}
      </td>
      <td className="kxd-product-table__secondary">{card.assignedTo ?? "—"}</td>
      <td>
        {card.attentionLabel ? (
          <span className="kxd-product-opp-badge kxd-product-opp-badge--attention">
            {card.attentionLabel}
          </span>
        ) : (
          <span className="kxd-product-table__secondary">{card.sectionLabel}</span>
        )}
      </td>
      <td className="kxd-product-table__secondary">{card.nextActionLabel}</td>
      <td className="kxd-product-table__secondary">
        {card.nextFollowUp
          ? new Date(card.nextFollowUp).toLocaleDateString("en-US", {
              month: "short",
              day: "numeric",
            })
          : "—"}
      </td>
      <td style={{ fontVariantNumeric: "tabular-nums" }}>
        {valueKnown ? fmtMoney(card.estimatedValue!) : "—"}
      </td>
    </tr>
  );
}

export function SalesProductExperience({
  data,
  focusId,
  pathname = "/admin/sales",
}: {
  data: SalesWorkspaceData;
  focusId?: number | null;
  pathname?: string;
}) {
  const [query, setQuery] = useState("");
  const [stageFilter, setStageFilter] = useState<string>("all");
  const derived = useMemo(() => deriveSalesProductContext(data), [data]);
  const focusCard = focusId ? findOpportunityCard(data, focusId) : null;

  const needsYou = data.attention.length;
  const valueAvailable = data.totalValueOpen > 0;

  const pipelineMax = Math.max(1, ...derived.pipelineStages.map((s) => s.count));

  const pipelineRows = useMemo(() => {
    let cards = [...derived.allOpenCards];
    if (stageFilter !== "all") {
      cards = cards.filter((c) => c.sectionId === stageFilter);
    }
    cards = filterOpportunitiesByQuery(cards, query);
    return cards.sort((a, b) => a.companyName.localeCompare(b.companyName)).slice(0, 24);
  }, [derived.allOpenCards, query, stageFilter]);

  const attentionRows = useMemo(
    () => filterOpportunitiesByQuery(data.attention, query),
    [data.attention, query],
  );

  return (
    <>
      <div className="kxd-product-page kxd-product-sales">
        <header className="kxd-product-page__header kxd-product-sales__header">
          <div className="kxd-product-sales__header-row">
            <div>
              <h1 className="kxd-product-page__title">Sales</h1>
              <p className="kxd-product-page__lede">
                {needsYou > 0
                  ? `${needsYou} opportunit${needsYou === 1 ? "y" : "ies"} need your judgment.`
                  : "Pipeline is steady. Review open work and upcoming follow-ups."}
              </p>
            </div>
            <Link
              href="/admin/sales/proposals/new"
              className="kxd-product-btn kxd-product-btn--primary"
            >
              New proposal
            </Link>
          </div>
          <nav className="kxd-product-sales__subnav" aria-label="Sales sections">
            {SUBNAV.map((item) => {
              const active =
                "exact" in item && item.exact
                  ? pathname === item.href
                  : pathname.startsWith(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={active ? "is-active" : undefined}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>
        </header>

        <div className="kxd-product-metrics kxd-product-metrics--4">
          <div className="kxd-product-metric">
            <p className={metricValueClass(needsYou > 0)}>{needsYou > 0 ? String(needsYou) : "—"}</p>
            <p className="kxd-product-stat__label">Needs you now</p>
          </div>
          <div className="kxd-product-metric">
            <p className={metricValueClass(data.totalOpen > 0)}>
              {data.totalOpen > 0 ? String(data.totalOpen) : "—"}
            </p>
            <p className="kxd-product-stat__label">Open opportunities</p>
          </div>
          <div className="kxd-product-metric">
            <p className={metricValueClass(valueAvailable)}>
              {valueAvailable ? fmtMoney(data.totalValueOpen) : "—"}
            </p>
            <p className="kxd-product-stat__label">Potential value</p>
          </div>
          <div className="kxd-product-metric">
            <p className={metricValueClass(data.recentCount > 0)}>
              {data.recentCount > 0 ? String(data.recentCount) : "—"}
            </p>
            <p className="kxd-product-stat__label">Touched this week</p>
          </div>
        </div>

        <div className="kxd-product-sales__layout">
          <div className="kxd-product-sales__aside">
            <section aria-labelledby="sales-pipeline-viz">
              <h2 id="sales-pipeline-viz" className="kxd-product-section-title">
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
                      onClick={() =>
                        setStageFilter((cur) => (cur === stage.id ? "all" : stage.id))
                      }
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

            <section className="kxd-product-section-block" aria-labelledby="sales-followups">
              <h2 id="sales-followups" className="kxd-product-section-title">
                Follow-ups
              </h2>
              {derived.followUps.length === 0 ? (
                <p className="kxd-product-empty">No follow-ups scheduled on open opportunities.</p>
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

            {derived.teamStats.length > 0 ? (
              <section className="kxd-product-section-block" aria-labelledby="sales-team">
                <h2 id="sales-team" className="kxd-product-section-title">
                  Team
                </h2>
                <ul className="kxd-product-team-stats">
                  {derived.teamStats.map((row) => (
                    <li key={row.name}>
                      <span>{row.name}</span>
                      <span className="kxd-product-team-stats__val">{row.openCount} open</span>
                    </li>
                  ))}
                </ul>
              </section>
            ) : null}
          </div>

          <section aria-labelledby="sales-opportunities" className="kxd-product-sales__main">
            <div className="kxd-product-sales__toolbar">
              <h2 id="sales-opportunities" className="kxd-product-section-title kxd-product-section-title--inline">
                {needsYou > 0 ? "Priority opportunities" : "Opportunities"}
              </h2>
              <label className="kxd-product-search">
                <span className="kxd-product-sr-only">Search opportunities</span>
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
                    <th scope="col">Owner</th>
                    <th scope="col">Stage</th>
                    <th scope="col">Next action</th>
                    <th scope="col">Follow-up</th>
                    <th scope="col">Value</th>
                  </tr>
                </thead>
                <tbody>
                  {attentionRows.map((card) => (
                    <OppRow key={card.id} card={card} />
                  ))}
                </tbody>
              </table>
            ) : (
              <p className="kxd-product-empty">No opportunities need immediate action.</p>
            )}

            <h3 className="kxd-product-subsection-title">Open pipeline</h3>
            {pipelineRows.length === 0 ? (
              <p className="kxd-product-empty">No opportunities match this view.</p>
            ) : (
              <table className="kxd-product-opp-table">
                <thead>
                  <tr>
                    <th scope="col">Business</th>
                    <th scope="col">Owner</th>
                    <th scope="col">Stage</th>
                    <th scope="col">Next action</th>
                    <th scope="col">Follow-up</th>
                    <th scope="col">Value</th>
                  </tr>
                </thead>
                <tbody>
                  {pipelineRows.map((card) => (
                    <OppRow key={`p-${card.id}`} card={card} />
                  ))}
                </tbody>
              </table>
            )}

            <div className="kxd-product-actions">
              <Link href="/admin/sales/discover" className="kxd-product-btn kxd-product-btn--ghost">
                Discover
              </Link>
              <Link href="/admin/sales/leads" className="kxd-product-btn kxd-product-btn--ghost">
                Prospects
              </Link>
            </div>
          </section>
        </div>
      </div>

      {focusCard ? <ProductOpportunityPanel card={focusCard} /> : null}
    </>
  );
}