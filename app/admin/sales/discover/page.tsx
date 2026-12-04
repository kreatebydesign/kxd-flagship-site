import Link from "next/link";
import { requirePayloadAdminPage } from "@/lib/admin/auth";
import { RADAR_PIPELINE_STAGES } from "@/lib/sales-intelligence/radar/pipeline";
import { listRadarReviewQueue } from "@/lib/sales-intelligence/radar/intake";

export const dynamic = "force-dynamic";

export default async function SalesDiscoverPage() {
  await requirePayloadAdminPage("/admin/sales/discover");
  const queue = await listRadarReviewQueue(25);

  return (
    <div className="kxd-os-page kxd-os-page--ops" style={{ padding: "2rem", maxWidth: 880 }}>
      <p className="kxd-os-meta">
        <Link href="/admin/sales" className="kxd-os-link-quiet">
          Sales pipeline
        </Link>
      </p>
      <h1 style={{ marginTop: "0.5rem" }}>Opportunity Radar</h1>
      <p>
        Progressive discovery and qualification. Staff can submit manual intake records; external
        provider research stays off until Matt approves budget and providers.
      </p>
      <h2 style={{ marginTop: "1.5rem" }}>Review queue</h2>
      {queue.length === 0 ? (
        <p className="kxd-os-meta">No radar reviews yet. Staff manual intake feeds this queue.</p>
      ) : (
        <table className="kxd-os-table" style={{ width: "100%", marginTop: "0.75rem" }}>
          <thead>
            <tr>
              <th align="left">Business</th>
              <th align="left">Class</th>
              <th align="left">Priority</th>
              <th align="left">Evidence</th>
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
      )}
      <h2 style={{ marginTop: "1.5rem" }}>Pipeline stages</h2>
      <ol>
        {RADAR_PIPELINE_STAGES.map((stage) => (
          <li key={stage}>
            <code>{stage}</code>
          </li>
        ))}
      </ol>
      <p className="kxd-os-meta" style={{ marginTop: "1.25rem" }}>
        No fabricated leads. HOT classification requires verified buying signals, not outdated
        websites alone.
      </p>
    </div>
  );
}