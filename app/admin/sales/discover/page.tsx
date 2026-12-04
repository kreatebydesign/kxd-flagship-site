import Link from "next/link";
import { requirePayloadAdminPage } from "@/lib/admin/auth";
import { RADAR_PIPELINE_STAGES } from "@/lib/sales-intelligence/radar/pipeline";

export const dynamic = "force-dynamic";

export default async function SalesDiscoverPage() {
  await requirePayloadAdminPage("/admin/sales/discover");

  return (
    <div className="kxd-os-page kxd-os-page--ops" style={{ padding: "2rem", maxWidth: 880 }}>
      <p className="kxd-os-meta">
        <Link href="/admin/sales" className="kxd-os-link-quiet">
          Sales pipeline
        </Link>
      </p>
      <h1 style={{ marginTop: "0.5rem" }}>Opportunity Radar</h1>
      <p>
        Progressive discovery and qualification. Review queue ingestion is wired; external provider
        research is not activated until Matt approves budget and providers.
      </p>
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