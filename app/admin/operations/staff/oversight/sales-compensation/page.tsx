import Link from "next/link";
import { redirect } from "next/navigation";
import { requirePayloadAdminPage } from "@/lib/admin/auth";
import { staffActorFromUser } from "@/lib/staff/actor";
import { isFounderOrAdmin } from "@/lib/staff/permissions";
import { COMPENSATION_TEMPLATE_CATHY_LUNGER_DRAFT } from "@/lib/staff/compensation/templates";

export const dynamic = "force-dynamic";

function formatUsd(cents: number): string {
  return new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(
    cents / 100,
  );
}

export default async function SalesCompensationOversightPage() {
  const user = await requirePayloadAdminPage("/admin/operations/staff/oversight/sales-compensation");
  const actor = staffActorFromUser(user);
  if (!actor || !isFounderOrAdmin(actor)) {
    redirect("/admin/operations");
  }

  const draft = COMPENSATION_TEMPLATE_CATHY_LUNGER_DRAFT;

  return (
    <div className="kxd-os-page kxd-os-page--ops" style={{ padding: "2rem", maxWidth: 720 }}>
      <p className="kxd-os-meta">
        <Link href="/admin/operations" className="kxd-os-link-quiet">
          Operations
        </Link>
      </p>
      <h1 style={{ marginTop: "0.5rem" }}>Sales compensation onboarding</h1>
      <p>Founder-controlled draft agreements. Nothing here activates payroll or creates accounts.</p>
      <section style={{ marginTop: "1.5rem", padding: "1rem", border: "1px solid var(--kxd-os-border-subtle, #333)", borderRadius: 8 }}>
        <h2 style={{ marginTop: 0 }}>{draft.label}</h2>
        <p className="kxd-os-meta">Status: {draft.status}</p>
        <ul>
          <li>Hourly rate: {formatUsd(draft.hourlyRateCents)}</li>
          <li>Planned monthly hours: {draft.plannedMonthlyHours}</li>
          <li>Monthly base target: {formatUsd(draft.hourlyRateCents * draft.plannedMonthlyHours)}</li>
          <li>Payroll cadence: {draft.payrollCadence}</li>
          <li>Commission: {draft.commissionPercentEligibleCollected}% of eligible attributed collected project revenue</li>
          <li>Qualified attended meeting bonus: {formatUsd(draft.qualifiedMeetingBonusCents)}</li>
          <li>Initial performance review: {draft.initialReviewDays} days</li>
        </ul>
        <h3>Performance bonus tiers (highest month only)</h3>
        <ul>
          {draft.performanceBonusTiers.map((tier) => (
            <li key={tier.eligibleCollectedSalesCents}>
              {formatUsd(tier.eligibleCollectedSalesCents)} eligible collected sales →{" "}
              {formatUsd(tier.bonusCents)} bonus
            </li>
          ))}
        </ul>
        <p className="kxd-os-meta">
          Activation requires explicit founder approval, employee email, start date, and payroll
          setup. Cathy&apos;s production account is not created in this release candidate.
        </p>
      </section>
    </div>
  );
}