import Link from "next/link";
import { KxdBadge, KxdEmptyState, KxdPage, KxdSection } from "@/components/os";
import { OperationsPageHero } from "@/components/admin/operations/shared/OperationsPageHero";
import { OperationsShell } from "@/components/admin/operations/shared/OperationsShell";
import { pipelineStatusLabel } from "@/lib/sales/pipeline-status";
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
      <KxdPage className="kxd-founder-page kxd-founder-sales">
        <OperationsPageHero
          eyebrow="Sales"
          title="Leads"
          lead="Every opportunity enters here. Track source, forecast, and follow-ups before proposals go out."
        />

        <KxdSection>
          <div className="kxd-founder-sales__toolbar">
            <Link href="/admin/collections/sales-leads/create" className="kxd-founder-btn kxd-founder-btn--primary">
              Add lead
            </Link>
            <Link href="/admin/sales" className="kxd-founder-btn">
              Pipeline
            </Link>
            <Link href="/admin/sales/proposals/new" className="kxd-founder-btn kxd-founder-btn--quiet">
              New proposal
            </Link>
          </div>

          {leads.length === 0 ? (
            <KxdEmptyState
              title="No leads yet"
              description="Create leads in Payload or start a proposal from a new lead."
            />
          ) : (
            <ul className="kxd-founder-sales__roster">
              {leads.map((lead) => (
                <li key={lead.id as number} className="kxd-founder-sales__row">
                  <Link href={`/admin/sales/leads/${lead.id}`} className="kxd-founder-sales__row-main">
                    <p className="kxd-founder-sales__company">{String(lead.companyName ?? "—")}</p>
                    <p className="kxd-founder-sales__contact">
                      {String(lead.contactName ?? "—")}
                      {lead.email ? ` · ${String(lead.email)}` : ""}
                    </p>
                    <p className="kxd-founder-sales__forecast">
                      {fmtMoney(lead.estimatedValue as number)}
                      {lead.nextFollowUp ? ` · Follow-up ${fmtDate(lead.nextFollowUp as string)}` : ""}
                    </p>
                  </Link>
                  <div className="kxd-founder-sales__aside">
                    <KxdBadge variant={statusVariant(String(lead.status ?? "new"))}>
                      {pipelineStatusLabel(String(lead.status ?? "new"))}
                    </KxdBadge>
                    <Link href={`/admin/sales/leads/${lead.id}`} className="kxd-founder-btn kxd-founder-btn--quiet">
                      Open
                    </Link>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </KxdSection>
      </KxdPage>
    </OperationsShell>
  );
}
