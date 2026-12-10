import Link from "next/link";
import { FlagshipReviewHubControls } from "@/components/admin/design-system/FlagshipReviewHubControls";
import { CommercialActivationCertificationHub } from "@/components/admin/commercial-activation/CommercialActivationCertificationHub";
import { StaffSalesReviewLauncher } from "@/components/admin/operations/staff/StaffSalesReviewLauncher";
import type { SalesReviewManifest } from "@/lib/sales-intelligence/dev/review-manifest";

export function WorkspaceReviewScreen({ manifest }: { manifest: SalesReviewManifest | null }) {
  return (
    <div className="kxd-os-page kxd-flagship-review-page" style={{ padding: "2rem", maxWidth: 960 }}>
      <p className="kxd-os-meta">
        <Link href="/admin/operations/staff/oversight" className="kxd-os-link-quiet">
          Staff oversight
        </Link>
      </p>
      <div className="kxd-flagship-isolated-strip" role="status" style={{ marginTop: "0.75rem" }}>
        Local isolated environment. Synthetic <code>[DEV]</code> fixtures only. Not production.
      </div>
      <h1 style={{ marginTop: "1.25rem" }}>Workspace Review</h1>
      <p className="kxd-flagship-review-hub__lede">
        Review Today, Sales, Discover, prospects, meetings, and Cathy or Tyler staff workspaces in
        one place. The KXD design system is active by default here.
      </p>
      <StaffSalesReviewLauncher manifest={manifest} />
      <FlagshipReviewHubControls />
      <CommercialActivationCertificationHub meetingPrepLeadId={manifest?.leads.meetingPrepLeadId} />
    </div>
  );
}