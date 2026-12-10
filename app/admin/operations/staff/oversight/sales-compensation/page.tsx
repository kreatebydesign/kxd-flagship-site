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
    <div className="kxd-os-page kxd-flagship-review-page" style={{ padding: "2rem", maxWidth: 720 }}>
      <p className="kxd-os-meta">
        <Link href="/admin/operations/staff/oversight" className="kxd-os-link-quiet">
          Staff oversight
        </Link>
      </p>
      <h1 style={{ marginTop: "0.5rem" }}>Team compensation</h1>
      <p className="kxd-flagship-review-hub__lede">
        Draft agreements for review. Nothing here activates payroll or creates production accounts.
        Scoreboard points remain separate from wages.
      </p>
      <section className="kxd-flagship-panel" style={{ marginTop: "1.5rem" }}>
        <h2 className="kxd-flagship-subtitle">{draft.label}</h2>
        <p className="kxd-flagship-secondary-line">Status: {draft.status}</p>
        <ul className="kxd-flagship-review-hub__links">
          <li>Hourly rate: {formatUsd(draft.hourlyRateCents)}</li>
          <li>Planned monthly hours: {draft.plannedMonthlyHours}</li>
          <li>Monthly base target: {formatUsd(draft.hourlyRateCents * draft.plannedMonthlyHours)}</li>
          <li>Payroll cadence: {draft.payrollCadence}</li>
          <li>
            Commission: {draft.commissionPercentEligibleCollected}% of eligible attributed collected
            project revenue
          </li>
          <li>
            Qualified attended meeting bonus: {formatUsd(draft.qualifiedMeetingBonusCents)} (payroll,
            not scoreboard points)
          </li>
          <li>Initial performance review: {draft.initialReviewDays} days</li>
        </ul>
        <h3 className="kxd-flagship-subtitle" style={{ marginTop: "1.25rem" }}>
          Performance bonus tiers
        </h3>
        <p className="kxd-flagship-secondary-line">Highest eligible tier per month only.</p>
        <ul className="kxd-flagship-review-hub__links">
          {draft.performanceBonusTiers.map((tier) => (
            <li key={tier.eligibleCollectedSalesCents}>
              {formatUsd(tier.eligibleCollectedSalesCents)} eligible collected sales →{" "}
              {formatUsd(tier.bonusCents)} bonus
            </li>
          ))}
        </ul>
        <p className="kxd-flagship-secondary-line" style={{ marginTop: "1.25rem" }}>
          Tyler: preserve existing production agreement. Cathy: activation requires your approval,
          employee email, start date, and payroll setup.
        </p>
      </section>
    </div>
  );
}