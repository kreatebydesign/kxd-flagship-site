import Link from "next/link";
import { ProductSalesPageShell } from "@/components/admin/sales/ProductSalesPageShell";
import { fmtDate, fmtMoney, type SalesUiDoc } from "@/components/admin/sales/shared";

function statusBadgeClass(status: string): string {
  switch (status) {
    case "won":
      return "kxd-product-badge kxd-product-badge--success";
    case "lost":
      return "kxd-product-badge kxd-product-badge--critical";
    case "negotiation":
    case "proposal":
      return "kxd-product-badge kxd-product-badge--status";
    case "nurturing":
      return "kxd-product-badge kxd-product-badge--warning";
    default:
      return "kxd-product-badge";
  }
}

export function ProductLeadsScreen({ leads }: { leads: SalesUiDoc[] }) {
  return (
    <ProductSalesPageShell
      title="Prospects"
      pathname="/admin/sales/leads"
      lede="Active relationships in progress. Track source, follow-ups, and qualification before proposals."
    >
      <div className="kxd-product-toolbar">
        <span />
        <Link href="/admin/sales/proposals/new" className="kxd-product-btn kxd-product-btn--primary">
          New proposal
        </Link>
      </div>

      {leads.length === 0 ? (
        <p className="kxd-product-empty">
          No prospects yet. Add one from Discover or start a proposal when you are ready.
        </p>
      ) : (
        <div className="kxd-product-card-list">
          {leads.map((lead) => (
            <article key={lead.id as number} className="kxd-product-card">
              <div className="kxd-product-card__head">
                <div>
                  <p className="kxd-product-card__title">{String(lead.companyName ?? "—")}</p>
                  <p className="kxd-product-card__meta">
                    {String(lead.contactName ?? "—")}
                    {lead.email ? ` · ${String(lead.email)}` : ""}
                  </p>
                  <p className="kxd-product-card__body">
                    {fmtMoney(lead.estimatedValue as number)} · MRR{" "}
                    {fmtMoney(lead.estimatedMRR as number)} · {Number(lead.probability ?? 25)}%
                    close
                  </p>
                  {lead.nextFollowUp ? (
                    <p className="kxd-product-card__meta">
                      Follow-up {fmtDate(lead.nextFollowUp as string)}
                    </p>
                  ) : null}
                </div>
                <span className={statusBadgeClass(String(lead.status ?? "new"))}>
                  {String(lead.status ?? "new")}
                </span>
              </div>
            </article>
          ))}
        </div>
      )}
    </ProductSalesPageShell>
  );
}