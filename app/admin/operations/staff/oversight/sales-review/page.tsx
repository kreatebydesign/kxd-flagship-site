import Link from "next/link";
import { redirect } from "next/navigation";
import { requirePayloadAdminPage } from "@/lib/admin/auth";
import { staffActorFromUser } from "@/lib/staff/actor";
import { actorHasStaffCapability } from "@/lib/staff/permissions";
import { StaffSalesReviewLauncher } from "@/components/admin/operations/staff/StaffSalesReviewLauncher";
import { FlagshipReviewHubControls } from "@/components/admin/design-system/FlagshipReviewHubControls";
import { CommercialActivationCertificationHub } from "@/components/admin/commercial-activation/CommercialActivationCertificationHub";
import { loadSalesReviewManifest } from "@/lib/sales-intelligence/dev/review-manifest";

export const dynamic = "force-dynamic";

export default async function StaffSalesReviewHubPage() {
  const user = await requirePayloadAdminPage("/admin/operations/staff/oversight/sales-review");
  const operator = staffActorFromUser(user);
  if (!operator || !actorHasStaffCapability(operator, "admin.preview-staff")) {
    redirect("/admin/operations");
  }

  const manifest = await loadSalesReviewManifest();

  return (
    <div className="kxd-os-page kxd-os-page--ops kxd-flagship-review-page" style={{ padding: "2rem", maxWidth: 960 }}>
      <p className="kxd-os-meta">
        <Link href="/admin/operations/staff/oversight" className="kxd-os-link-quiet">
          Staff oversight
        </Link>
      </p>
      <div
        style={{
          marginTop: "0.75rem",
          padding: "0.75rem 1rem",
          borderRadius: 8,
          border: "1px solid rgba(201, 162, 39, 0.45)",
          background: "rgba(201, 162, 39, 0.08)",
        }}
      >
        <strong>Local development only.</strong> Isolated SQLite. Production sign-in will not work
        on this port.
      </div>
      <h1 style={{ marginTop: "1rem" }}>KXD commercial activation review</h1>
      <p>
        Unified hub for Flagship visual review, founder commercial command, and Cathy/Tyler staff
        workspaces. Isolated SQLite with synthetic <code>[DEV]</code> data only.
      </p>
      <StaffSalesReviewLauncher manifest={manifest} />
      {process.env.KXD_SALES_DEV_ISOLATED === "1" ? <FlagshipReviewHubControls /> : null}
      {process.env.KXD_SALES_DEV_ISOLATED === "1" ? (
        <CommercialActivationCertificationHub meetingPrepLeadId={manifest?.leads.meetingPrepLeadId} />
      ) : null}
      {process.env.KXD_SALES_DEV_ISOLATED === "1" ? (
        <section style={{ marginTop: "2rem" }}>
          <h2>Signature experiences</h2>
          <p className="kxd-os-meta">
            Classic certified pipeline remains default. V1 and V2 are dev-only shells.
          </p>
          <ul className="kxd-os-meta">
            <li>
              <a href="/admin/sales">Classic Sales Command Center</a>
            </li>
            <li>
              <a href="/admin/sales?experience=signature-v2">Founder sales flagship preview</a>
            </li>
            <li>
              <a href="/admin/operations/design-system/flagship-review">KXD flagship design system review</a>
            </li>
            <li>
              <a href="/admin/sales?experience=signature">Signature V1</a>
            </li>
          </ul>
        </section>
      ) : null}
      <section style={{ marginTop: "2rem" }}>
        <h2>Login (alternative)</h2>
        <p className="kxd-os-meta">
          Credentials: <code>npm run seed:sales-intelligence-dev</code> then read{" "}
          <code>/tmp/kxd-sales-intelligence-dev-credentials.json</code> (not committed).
        </p>
        <p className="kxd-os-meta">
          Founder: <code>{manifest?.users.founderEmail ?? "sales-dev+founder@kxd-sales-intelligence-verify.local"}</code>
        </p>
      </section>
    </div>
  );
}