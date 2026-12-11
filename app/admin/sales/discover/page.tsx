import { ProductSalesPageShell } from "@/components/admin/sales/ProductSalesPageShell";
import { isProductExperienceActive } from "@/lib/design-system/product-experience-active";
import { RADAR_PIPELINE_STAGE_LABELS, RADAR_PIPELINE_STAGES } from "@/lib/sales-intelligence/radar/pipeline";
import { listRadarReviewQueue } from "@/lib/sales-intelligence/radar/intake";
import { requirePayloadAdminPage } from "@/lib/admin/auth";
import { SalesPageShell } from "@/components/admin/sales/SalesPageShell";

export const dynamic = "force-dynamic";

function stripFixturePrefix(summary: string): string {
  return summary
    .replace(/^OPERATIONAL_CERT:\s*/i, "")
    .replace(/^VISUAL_REVIEW:\s*/i, "")
    .trim();
}

export default async function SalesDiscoverPage() {
  await requirePayloadAdminPage("/admin/sales/discover");
  const queue = await listRadarReviewQueue(25);
  const product = await isProductExperienceActive();

  const body = (
    <>
      <h2 className="kxd-product-section-title">Awaiting review</h2>
      {queue.length === 0 ? (
        <p className="kxd-product-empty">No opportunities awaiting review yet.</p>
      ) : (
        <table className="kxd-product-opp-table">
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
                <td className="kxd-product-table__secondary">
                  {stripFixturePrefix(String(row.evidenceSummary ?? "")).slice(0, 120)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
      <h2 className="kxd-product-section-title" style={{ marginTop: "2rem" }}>
        How records move forward
      </h2>
      <ol className="kxd-product-empty" style={{ paddingLeft: "1.25rem", marginTop: "0.5rem" }}>
        {RADAR_PIPELINE_STAGES.map((stage) => (
          <li key={stage} style={{ marginBottom: "0.35rem" }}>
            {RADAR_PIPELINE_STAGE_LABELS[stage]}
          </li>
        ))}
      </ol>
      <p className="kxd-product-page__summary" style={{ marginTop: "1rem" }}>
        Strong fit requires verified signals, not an outdated website alone. Paid research stays off
        until you approve budget.
      </p>
    </>
  );

  if (product) {
    return (
      <ProductSalesPageShell
        title="Discover"
        pathname="/admin/sales/discover"
        lede="Review opportunities with credible evidence before outreach."
      >
        {body}
      </ProductSalesPageShell>
    );
  }

  return (
    <SalesPageShell
      title="Discover"
      lead="Review opportunities with credible evidence before outreach. Manual intake from the team appears here. Automated research stays off until you approve budget."
    >
      {body}
    </SalesPageShell>
  );
}