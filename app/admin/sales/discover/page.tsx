import { SalesPageShell } from "@/components/admin/sales/SalesPageShell";
import { RADAR_PIPELINE_STAGE_LABELS, RADAR_PIPELINE_STAGES } from "@/lib/sales-intelligence/radar/pipeline";
import { listRadarReviewQueue } from "@/lib/sales-intelligence/radar/intake";
import { requirePayloadAdminPage } from "@/lib/admin/auth";

export const dynamic = "force-dynamic";

export default async function SalesDiscoverPage() {
  await requirePayloadAdminPage("/admin/sales/discover");
  const queue = await listRadarReviewQueue(25);

  return (
    <SalesPageShell
      title="Discover"
      lead="Review opportunities with credible evidence before outreach. Manual intake from the team appears here. Automated research stays off until you approve budget."
    >
      <h2 className="kxd-flagship-subtitle">Awaiting review</h2>
      {queue.length === 0 ? (
        <p className="kxd-flagship-secondary-line">No opportunities awaiting review yet.</p>
      ) : (
        <div className="kxd-commercial-cert-table-wrap">
          <table className="kxd-commercial-cert-table">
            <thead>
              <tr>
                <th scope="col">Business</th>
                <th scope="col">Fit</th>
                <th scope="col">Priority</th>
                <th scope="col">Evidence</th>
              </tr>
            </thead>
            <tbody>
              {queue.map((row) => (
                <tr key={String(row.id)}>
                  <td>{String(row.businessName)}</td>
                  <td>{row.intentClass ? String(row.intentClass) : "—"}</td>
                  <td>{row.priority ? String(row.priority) : "—"}</td>
                  <td>{String(row.evidenceSummary ?? "").slice(0, 120)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      <h2 className="kxd-flagship-subtitle" style={{ marginTop: "1.75rem" }}>
        How records move forward
      </h2>
      <ol className="kxd-flagship-secondary-line">
        {RADAR_PIPELINE_STAGES.map((stage) => (
          <li key={stage}>{RADAR_PIPELINE_STAGE_LABELS[stage]}</li>
        ))}
      </ol>
      <p className="kxd-flagship-secondary-line" style={{ marginTop: "1.25rem" }}>
        No fabricated leads. Strong fit requires verified signals, not an outdated website alone.
      </p>
    </SalesPageShell>
  );
}