import Link from "next/link";
import { KxdBadge, KxdEmptyState, KxdPage, KxdSection } from "@/components/os";
import { OperationsShell } from "@/components/admin/operations/shared/OperationsShell";
import { SalesWorkspaceSubnav } from "@/components/admin/sales/SalesWorkspaceSubnav";
import { fmtDate, fmtMoney, type SalesUiDoc } from "./shared";

function statusVariant(status: string): "default" | "status" | "success" | "critical" | "warning" {
  switch (status) {
    case "won":
      return "success";
    case "lost":
      return "critical";
    case "negotiation":
    case "proposal":
      return "status";
    case "nurturing":
      return "warning";
    default:
      return "default";
  }
}

export function LeadsScreen({ leads }: { leads: SalesUiDoc[] }) {
  return (
    <OperationsShell activeId="sales-leads">
      <KxdPage>
        <header style={{ marginBottom: "1.25rem" }}>
          <p className="kxd-os-meta" style={{ margin: 0 }}>
            Sales
          </p>
          <h1 className="kxd-exec-header__title" style={{ marginTop: "0.35rem" }}>
            Prospects
          </h1>
          <p className="kxd-os-meta" style={{ marginTop: "0.5rem", maxWidth: "40rem" }}>
            Active relationships in progress. Track source, follow-ups, and qualification before proposals.
          </p>
          <SalesWorkspaceSubnav />
        </header>

        <KxdSection>
          <div style={{ display: "flex", justifyContent: "flex-end", marginBottom: "1rem" }}>
            <Link href="/admin/sales/proposals/new" className="kxd-os-btn">
              New proposal
            </Link>
          </div>

          {leads.length === 0 ? (
            <KxdEmptyState
              title="No prospects yet"
              description="Add a prospect from Discover or start a proposal when you are ready."
            />
          ) : (
            <div className="kxd-os-card-list">
              {leads.map((lead) => (
                <div key={lead.id as number} className="kxd-os-card" style={{ marginBottom: "0.65rem" }}>
                  <div style={{ display: "flex", justifyContent: "space-between", gap: "1rem", flexWrap: "wrap" }}>
                    <div>
                      <p className="kxd-os-card__title">{String(lead.companyName ?? "—")}</p>
                      <p className="kxd-os-meta" style={{ marginTop: "0.3rem" }}>
                        {String(lead.contactName ?? "—")}
                        {lead.email ? ` · ${String(lead.email)}` : ""}
                      </p>
                      <p className="kxd-os-body" style={{ marginTop: "0.45rem" }}>
                        {fmtMoney(lead.estimatedValue as number)} · MRR {fmtMoney(lead.estimatedMRR as number)} ·{" "}
                        {Number(lead.probability ?? 25)}% close
                      </p>
                      {lead.nextFollowUp ? (
                        <p className="kxd-os-meta" style={{ marginTop: "0.35rem" }}>
                          Follow-up {fmtDate(lead.nextFollowUp as string)}
                        </p>
                      ) : null}
                    </div>
                    <KxdBadge variant={statusVariant(String(lead.status ?? "new"))}>
                      {String(lead.status ?? "new")}
                    </KxdBadge>
                  </div>
                </div>
              ))}
            </div>
          )}
        </KxdSection>
      </KxdPage>
    </OperationsShell>
  );
}
