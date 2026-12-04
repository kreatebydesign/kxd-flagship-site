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

function OppRow({ card }: { card: SalesOpportunityCard }) {
  const company = displayCompanyName(card.companyName);
  return (
    <tr>
      <td>
        <Link href={`/admin/sales?focus=${card.id}`}>{company}</Link>
        {card.contactName && card.contactName !== "—" ? (
          <div style={{ fontSize: "0.8125rem", color: "var(--kxd-product-ink-muted)" }}>
            {card.contactName}
          </div>
        ) : null}
      </td>
      <td>
        {card.attentionLabel ? (
          <span className="kxd-product-opp-badge">{card.attentionLabel}</span>
        ) : (
          <span style={{ color: "var(--kxd-product-ink-muted)" }}>{card.sectionLabel}</span>
        )}
      </td>
      <td style={{ color: "var(--kxd-product-ink-muted)" }}>{card.nextActionLabel}</td>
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

  return (
    <div className="kxd-product-sales">
      <h1 className="kxd-product-sales__title">Sales</h1>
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

      <div className="kxd-product-stat-strip" style={{ marginTop: "1.75rem" }}>
        <div>
          <p
            className={
              needsYou > 0
                ? "kxd-product-stat__value"
                : "kxd-product-stat__value kxd-product-stat__value--empty"
            }
          >
            {needsYou > 0 ? String(needsYou) : "—"}
          </p>
          <p className="kxd-product-stat__label">Needs you now</p>
        </div>
        <div>
          <p className="kxd-product-stat__value">
            {data.totalOpen > 0 ? String(data.totalOpen) : "—"}
          </p>
          <p className="kxd-product-stat__label">Open opportunities</p>
        </div>
        <div>
          <p className="kxd-product-stat__value">{openValue}</p>
          <p className="kxd-product-stat__label">Potential value</p>
        </div>
        <div>
          <p className="kxd-product-stat__value">
            {data.recentCount > 0 ? String(data.recentCount) : "—"}
          </p>
          <p className="kxd-product-stat__label">Touched this week</p>
        </div>
      </div>

      <h2 className="kxd-product-section-title" style={{ marginTop: "2rem" }}>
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

      {pipelinePreview.length > data.attention.length ? (
        <>
          <h2 className="kxd-product-section-title" style={{ marginTop: "2.25rem" }}>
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
              {pipelinePreview
                .filter((c) => !data.attention.some((a) => a.id === c.id))
                .slice(0, 8)
                .map((card) => (
                  <OppRow key={`p-${card.id}`} card={card} />
                ))}
            </tbody>
          </table>
        </>
      ) : null}

      <p style={{ marginTop: "2rem" }}>
        <Link href="/admin/sales/proposals/new" className="kxd-product-btn kxd-product-btn--primary">
          New proposal
        </Link>
        <Link
          href="/admin/sales/discover"
          className="kxd-product-btn kxd-product-btn--ghost"
          style={{ marginLeft: "0.5rem" }}
        >
          Discover
        </Link>
      </p>
    </div>
  );
}