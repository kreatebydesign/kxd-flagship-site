"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { ProductSalesPageShell } from "@/components/admin/sales/ProductSalesPageShell";
import { fmtDate, fmtMoney, resolveName, type SalesUiDoc } from "@/components/admin/sales/shared";

function proposalBadgeClass(status: string): string {
  switch (status) {
    case "accepted-contract-pending":
    case "approved":
      return "kxd-product-badge kxd-product-badge--success";
    case "rejected":
    case "declined":
    case "expired":
      return "kxd-product-badge kxd-product-badge--critical";
    case "sent":
    case "viewed":
    case "approved-for-sharing":
      return "kxd-product-badge kxd-product-badge--status";
    case "revision-requested":
      return "kxd-product-badge kxd-product-badge--warning";
    default:
      return "kxd-product-badge";
  }
}

function orgsFromDoc(p: SalesUiDoc): string {
  const doc = p.builderDocument as { organizations?: Array<{ name?: string }> } | undefined;
  if (doc?.organizations?.length) {
    return doc.organizations.map((o) => o.name).filter(Boolean).join(" · ");
  }
  return "";
}

function primaryContact(p: SalesUiDoc): string {
  const doc = p.builderDocument as {
    contacts?: Array<{ name?: string; isPrimary?: boolean }>;
  } | undefined;
  const c = doc?.contacts?.find((x) => x.isPrimary) ?? doc?.contacts?.[0];
  return c?.name || "—";
}

function contractStatus(p: SalesUiDoc): string {
  if (p.relatedContract && typeof p.relatedContract === "object") {
    return String(p.relatedContract.status ?? "draft");
  }
  if (p.status === "accepted-contract-pending") return "draft pending";
  return "—";
}

export function ProductProposalsScreen({ proposals }: { proposals: SalesUiDoc[] }) {
  const [q, setQ] = useState("");
  const [status, setStatus] = useState("");
  const [party, setParty] = useState("");

  const filtered = useMemo(() => {
    return proposals.filter((p) => {
      if (status && String(p.status) !== status) return false;
      const hay = [
        p.proposalNumber,
        p.title,
        resolveName(p.lead),
        resolveName(p.client),
        orgsFromDoc(p),
        primaryContact(p),
      ]
        .join(" ")
        .toLowerCase();
      if (q && !hay.includes(q.toLowerCase())) return false;
      if (party) {
        const partyHay = `${resolveName(p.lead)} ${resolveName(p.client)} ${orgsFromDoc(p)}`.toLowerCase();
        if (!partyHay.includes(party.toLowerCase())) return false;
      }
      return true;
    });
  }, [proposals, q, status, party]);

  const statuses = Array.from(new Set(proposals.map((p) => String(p.status ?? "draft")))).sort();

  return (
    <ProductSalesPageShell
      title="Proposals"
      pathname="/admin/sales/proposals"
      lede="Draft, preview, share, and accept proposals. Acceptance prepares a contract draft for internal review. It never auto-signs or charges."
    >
      <div className="kxd-product-toolbar">
        <div className="kxd-product-toolbar__filters">
          <label className="kxd-product-field">
            <span className="kxd-product-field__label">Search</span>
            <input
              className="kxd-product-input"
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Number, title, contact…"
            />
          </label>
          <label className="kxd-product-field">
            <span className="kxd-product-field__label">Status</span>
            <select
              className="kxd-product-select"
              value={status}
              onChange={(e) => setStatus(e.target.value)}
            >
              <option value="">All</option>
              {statuses.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </label>
          <label className="kxd-product-field">
            <span className="kxd-product-field__label">Prospect / client</span>
            <input
              className="kxd-product-input"
              value={party}
              onChange={(e) => setParty(e.target.value)}
              placeholder="Filter by party"
            />
          </label>
        </div>
        <Link href="/admin/sales/proposals/new" className="kxd-product-btn kxd-product-btn--primary">
          New proposal
        </Link>
      </div>

      {filtered.length === 0 ? (
        <p className="kxd-product-empty">
          {proposals.length === 0
            ? "No proposals yet. Create one with scope groups, pricing, and acceptance that proceeds to contract review."
            : "No proposals match your filters."}
        </p>
      ) : (
        <div className="kxd-product-table-scroll">
          <table className="kxd-product-opp-table">
            <thead>
              <tr>
                <th scope="col">Number</th>
                <th scope="col">Title</th>
                <th scope="col">Party</th>
                <th scope="col">One-time</th>
                <th scope="col">Monthly</th>
                <th scope="col">Status</th>
                <th scope="col">Contract</th>
                <th scope="col">Updated</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((p) => (
                <tr key={p.id as number}>
                  <td>{String(p.proposalNumber ?? "—")}</td>
                  <td>
                    <Link href={`/admin/sales/proposals/${p.id}`}>{String(p.title ?? "Proposal")}</Link>
                  </td>
                  <td className="kxd-product-table__secondary">
                    {resolveName(p.client) !== "—" ? resolveName(p.client) : resolveName(p.lead)}
                  </td>
                  <td>{fmtMoney(p.investment as number)}</td>
                  <td>{p.recurringAmount ? fmtMoney(p.recurringAmount as number) : "—"}</td>
                  <td>
                    <span className={proposalBadgeClass(String(p.status ?? "draft"))}>
                      {String(p.status ?? "draft")}
                    </span>
                  </td>
                  <td className="kxd-product-table__secondary">{contractStatus(p)}</td>
                  <td className="kxd-product-table__secondary">
                    {fmtDate(p.updatedAt as string)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </ProductSalesPageShell>
  );
}