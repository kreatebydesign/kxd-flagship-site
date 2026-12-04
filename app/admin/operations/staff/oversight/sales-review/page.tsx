import Link from "next/link";
import { redirect } from "next/navigation";
import { requirePayloadAdminPage } from "@/lib/admin/auth";
import { staffActorFromUser } from "@/lib/staff/actor";
import { actorHasStaffCapability } from "@/lib/staff/permissions";
import { StaffSalesReviewLauncher } from "@/components/admin/operations/staff/StaffSalesReviewLauncher";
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
    <div className="kxd-os-page kxd-os-page--ops" style={{ padding: "2rem", maxWidth: 720 }}>
      <p className="kxd-os-meta">
        <Link href="/admin/operations/staff/oversight" className="kxd-os-link-quiet">
          Staff oversight
        </Link>
      </p>
      <h1 style={{ marginTop: "0.5rem" }}>Sales intelligence visual review</h1>
      <p>
        Local review hub for founder sales and staff previews. Uses isolated synthetic users and{" "}
        <code>[DEV]</code> prospects only.
      </p>
      <StaffSalesReviewLauncher manifest={manifest} />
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