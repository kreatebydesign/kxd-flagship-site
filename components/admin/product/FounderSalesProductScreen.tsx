import Link from "next/link";
import type { SalesWorkspaceData, SalesOpportunityCard } from "@/lib/sales/workspace";
import { fmtMoney } from "@/components/admin/sales/shared";

const SUBNAV = [
  { href: "/admin/sales", label: "Overview", exact: true },
  { href: "/admin/sales/discover", label: "Discover" },
  { href: "/admin/sales/leads", label: "Prospects" },
  { href: "/admin/sales/proposals", label: "Proposals" },
] as const;

function displayCompanyName(name: string): string {
  return name.replace(/^\[(?:DEV|SYNTH|QA)\]\s*/i, "").trim() || name;
}

function metricValueClass(numeric: number): string {
  return numeric > 0
    ? "kxd-product-stat__value"
    : "kxd-product-stat__value kxd-product-stat__value--empty";
}

function OppRow({ card }: { card: SalesOpportunityCard }) {
  const company = displayCompanyName(card.companyName);
  return (
    <tr>
      <td>
        <Link href={`/admin/sales?focus=${card.id}`}>{company}</Link>
        {card.contactName && card.contactName !== "—" ? (
          <div className="kxd-product-table__secondary">{card.contactName}</div>
        ) : null}
      </td>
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
      <td style={{ fontVariantNumeric: "tabular-nums" }}>
        {card.estimatedValue != null ? fmtMoney(card.estimatedValue) : "—"}
      </td>
    </tr>
  );
}

export function FounderSalesProductScreen({
  data,
  pathname = "/admin/sales",
}: {
  data: SalesWorkspaceData;
  pathname?: string;
}) {
  const needsYou = data.attention.length;
  const openValue =
    data.totalValueOpen > 0 ? fmtMoney(data.totalValueOpen) : "—";

  const pipelinePreview = [...data.attention, ...data.sections.flatMap((s) => s.opportunities)]
    .filter((card, index, arr) => arr.findIndex((c) => c.id === card.id) === index)
    .slice(0, 12);

  const pipelineRest = pipelinePreview
    .filter((c) => !data.attention.some((a) => a.id === c.id))
    .slice(0, 8);

  return (
    <div className="kxd-product-page kxd-product-sales">
      <header className="kxd-product-page__header">
        <h1 className="kxd-product-page__title">Sales</h1>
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
          <p className={metricValueClass(needsYou)}>
            {needsYou > 0 ? String(needsYou) : "—"}
          </p>
          <p className="kxd-product-stat__label">Needs you now</p>
        </div>
        <div className="kxd-product-metric">
          <p className={metricValueClass(data.totalOpen)}>
            {data.totalOpen > 0 ? String(data.totalOpen) : "—"}
          </p>
          <p className="kxd-product-stat__label">Open opportunities</p>
        </div>
        <div className="kxd-product-metric">
          <p
            className={
              openValue === "—"
                ? "kxd-product-stat__value kxd-product-stat__value--empty"
                : "kxd-product-stat__value"
            }
          >
            {openValue}
          </p>
          <p className="kxd-product-stat__label">Potential value</p>
        </div>
        <div className="kxd-product-metric">
          <p className={metricValueClass(data.recentCount)}>
            {data.recentCount > 0 ? String(data.recentCount) : "—"}
          </p>
          <p className="kxd-product-stat__label">Touched this week</p>
        </div>
      </div>

      <section aria-labelledby="sales-priority">
        <h2 id="sales-priority" className="kxd-product-section-title">
          Priority opportunities
        </h2>
        {needsYou === 0 ? (
          <p className="kxd-product-empty">No opportunities need immediate action.</p>
        ) : (
          <table className="kxd-product-opp-table">
            <thead>
              <tr>
                <th scope="col">Company</th>
                <th scope="col">Status</th>
                <th scope="col">Next step</th>
                <th scope="col">Value</th>
              </tr>
            </thead>
            <tbody>
              {data.attention.map((card) => (
                <OppRow key={card.id} card={card} />
              ))}
            </tbody>
          </table>
        )}
      </section>

      {pipelineRest.length > 0 ? (
        <section className="kxd-product-section-block" aria-labelledby="sales-pipeline">
          <h2 id="sales-pipeline" className="kxd-product-section-title">
            Pipeline
          </h2>
          <table className="kxd-product-opp-table">
            <thead>
              <tr>
                <th scope="col">Company</th>
                <th scope="col">Stage</th>
                <th scope="col">Next step</th>
                <th scope="col">Value</th>
              </tr>
            </thead>
            <tbody>
              {pipelineRest.map((card) => (
                <OppRow key={`p-${card.id}`} card={card} />
              ))}
            </tbody>
          </table>
        </section>
      ) : null}

      <div className="kxd-product-actions">
        <Link href="/admin/sales/proposals/new" className="kxd-product-btn kxd-product-btn--primary">
          New proposal
        </Link>
        <Link href="/admin/sales/discover" className="kxd-product-btn kxd-product-btn--ghost">
          Discover
        </Link>
      </div>
    </div>
  );
}