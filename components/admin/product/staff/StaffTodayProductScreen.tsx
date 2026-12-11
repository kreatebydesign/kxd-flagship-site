import Link from "next/link";
import { ProductMetric, ProductRow } from "@/components/os/product/ProductRow";
import type { StaffTodayData, StaffPlanItem } from "@/lib/staff/types";

function planMeta(item: StaffPlanItem): string {
  const parts = [item.clientOrCategory, item.dueState].filter(Boolean);
  if (item.estimatedMinutes) parts.push(`~${item.estimatedMinutes} min`);
  return parts.join(" · ");
}

export function StaffTodayProductScreen({ data }: { data: StaffTodayData }) {
  const startHere = data.plan.find((p) => p.bucket === "start-here");
  const attentionDocs = data.documentAttention.map((doc) => ({
    title: doc.title,
    meta: doc.actionLabel,
    href: doc.href,
  }));

  const planAttention = data.plan
    .filter((p) => p.bucket === "start-here" || p.bucket === "then")
    .slice(0, 8)
    .map((p) => ({
      title: p.title,
      meta: planMeta(p),
      href: p.canAct && p.href ? p.href : null,
    }));

  const attentionItems = [...attentionDocs, ...planAttention];

  const comingUp = data.comingNext.slice(0, 6).map((p) => ({
    title: p.title,
    meta: planMeta(p),
    href: p.canAct && p.href ? p.href : null,
  }));

  const waitingOnMatt = data.waitingOnMatt.slice(0, 4).map((w) => ({
    title: w.title,
    meta: w.decisionNeeded || w.preparedSummary,
    href: w.href ?? null,
  }));

  const summary =
    data.todaySummary?.trim() ||
    data.morning.summary?.trim() ||
    (data.morning.caughtUp
      ? "You are caught up for now."
      : data.primaryAction.title || data.primaryAction.label);

  const actionable = data.morning.actionableCount;
  const awaiting = data.morning.waitingOnMattCount;
  const trainingVal =
    data.morning.trainingPercent != null ? `${data.morning.trainingPercent}%` : "—";
  const workload =
    data.morning.estimatedWorkloadMinutes != null
      ? `~${data.morning.estimatedWorkloadMinutes}m`
      : "—";

  return (
    <div className="kxd-product-page kxd-product-today kxd-product-staff-today">
      <header className="kxd-product-page__header">
        <h1 className="kxd-product-page__title">Today</h1>
        <p className="kxd-product-page__lede">{data.morning.dateLabel}</p>
        <p className="kxd-product-page__summary">{summary}</p>
      </header>

      <div className="kxd-product-metrics">
        <ProductMetric
          value={actionable > 0 ? String(actionable) : "—"}
          label="Ready for you"
          href={actionable > 0 ? "/admin/operations/staff/my-work" : undefined}
        />
        <ProductMetric
          value={awaiting > 0 ? String(awaiting) : "—"}
          label="Awaiting approval"
        />
        <ProductMetric
          value={workload !== "—" ? workload : "—"}
          label="Estimated effort"
        />
        <ProductMetric
          value={trainingVal}
          label="Training"
          href="/admin/training"
        />
      </div>

      <div className="kxd-product-today__grid">
        <section aria-labelledby="staff-today-priorities">
          <h2 id="staff-today-priorities" className="kxd-product-section-title">
            Today&apos;s priorities
          </h2>
          {attentionItems.length === 0 ? (
            <p className="kxd-product-empty">
              {data.emptyState?.body ?? "Nothing is assigned for you right now."}
            </p>
          ) : (
            <div className="kxd-product-rows">
              {attentionItems.map((item, i) => (
                <ProductRow key={`${item.title}-${i}`} {...item} />
              ))}
            </div>
          )}

          {data.primaryAction.href && data.primaryAction.label !== "You are caught up" ? (
            <div className="kxd-product-primary-move">
              <p className="kxd-product-primary-move__label">Primary action</p>
              <p className="kxd-product-primary-move__title">
                {data.primaryAction.title ?? data.primaryAction.label}
              </p>
              <div className="kxd-product-primary-move__action">
                <Link
                  href={data.primaryAction.href}
                  className="kxd-product-btn kxd-product-btn--primary"
                >
                  {data.primaryAction.label}
                </Link>
              </div>
            </div>
          ) : null}

        </section>

        <section aria-labelledby="staff-today-schedule">
          <h2 id="staff-today-schedule" className="kxd-product-section-title">
            Coming up
          </h2>
          {comingUp.length === 0 && waitingOnMatt.length === 0 ? (
            <p className="kxd-product-empty">No later items queued for today.</p>
          ) : (
            <div className="kxd-product-rows">
              {comingUp.map((item, i) => (
                <ProductRow key={`next-${i}`} {...item} />
              ))}
            </div>
          )}

          {waitingOnMatt.length > 0 ? (
            <div className="kxd-product-section-block">
              <h2 className="kxd-product-section-title">Awaiting approval</h2>
              <div className="kxd-product-rows">
                {waitingOnMatt.map((item, i) => (
                  <ProductRow key={`wait-${i}`} {...item} />
                ))}
              </div>
            </div>
          ) : null}
        </section>
      </div>
    </div>
  );
}