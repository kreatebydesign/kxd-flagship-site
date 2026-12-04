import Link from "next/link";
import type { ExecutiveTodayData } from "@/lib/executive-today";
import type { TodayPayrollPulse } from "@/lib/staff-pay/today-payroll-pulse";
import {
  filterPrioritiesNotInWaiting,
  isUrgentCommercial,
  partitionWaitingForAttention,
  selectNotableClientActivity,
} from "@/lib/executive-today/founder-today-sections";
import { formatClock } from "@/lib/executive-today/brief/time-model";

function isInternalScheduleCopy(text: string): boolean {
  const blob = text.toLowerCase();
  return (
    blob.includes("work intelligence") ||
    blob.includes("calendar unavailable") ||
    blob.includes("day flow")
  );
}

function isPlaceholderScheduleItem(item: { title?: string; detail?: string | null }): boolean {
  return isInternalScheduleCopy(`${item.title ?? ""} ${item.detail ?? ""}`);
}

function isPlaceholderUpcoming(item: { label?: string; detail?: string }): boolean {
  return isInternalScheduleCopy(`${item.label ?? ""} ${item.detail ?? ""}`);
}

function Row({
  title,
  meta,
  href,
}: {
  title: string;
  meta: string;
  href?: string | null;
}) {
  if (href) {
    return (
      <Link href={href} className="kxd-product-row">
        <span className="kxd-product-row__title">{title}</span>
        <span className="kxd-product-row__meta">{meta}</span>
      </Link>
    );
  }
  return (
    <div className="kxd-product-row">
      <span className="kxd-product-row__title">{title}</span>
      <span className="kxd-product-row__meta">{meta}</span>
    </div>
  );
}

export function FounderTodayProductScreen({
  data,
  payrollPulse = null,
}: {
  data: ExecutiveTodayData;
  payrollPulse?: TodayPayrollPulse | null;
}) {
  const xp = data.experience;
  const brief = data.brief;
  const calendarUnavailable = brief ? !brief.freshness.calendarAvailable : true;
  const upcomingItems = data.upcoming.filter((item) => !isPlaceholderUpcoming(item));
  const tz = brief?.bounds.timeZone ?? "America/Los_Angeles";
  const { attention: waitingAttention, team: teamWaiting } = partitionWaitingForAttention(
    xp.waitingForYou,
  );
  const urgentCommercial = data.commercial.items.filter((item) => isUrgentCommercial(item.kind));
  const clientSignals = selectNotableClientActivity(data.activity, 4);
  const priorityRows = filterPrioritiesNotInWaiting(waitingAttention, xp.priorities);

  const attentionItems = [
    ...waitingAttention.map((item) => ({ title: item.title, meta: item.meta, href: item.href })),
    ...priorityRows.map((item) => ({
      title: item.title,
      meta: item.meta,
      href: item.href,
    })),
    ...(payrollPulse?.requiresAttention
      ? [
          {
            title: payrollPulse.headline,
            meta: payrollPulse.detail,
            href: payrollPulse.href,
          },
        ]
      : []),
    ...urgentCommercial.map((item) => ({
      title: item.title,
      meta: item.meta,
      href: item.href,
    })),
    ...clientSignals.map((item) => ({
      title: item.title,
      meta: item.meta,
      href: item.href,
    })),
  ];

  const scheduleItems = calendarUnavailable
    ? []
    : xp.flowPeriods.flatMap((group) =>
        group.items
          .map((item) => ({ ...item, period: group.period }))
          .filter((item) => !isPlaceholderScheduleItem(item)),
      );

  const workOpen = data.focus.length;
  const salesFlags = data.commercial.items.length;
  const waitingCount = xp.waitingForYou.length;

  return (
    <div className="kxd-product-page kxd-product-today">
      <header className="kxd-product-page__header">
        <h1 className="kxd-product-page__title">Today</h1>
        <p className="kxd-product-page__lede">{data.dateDisplay}</p>
        {xp.daySentence ? (
          <p className="kxd-product-page__summary">{xp.daySentence}</p>
        ) : null}
      </header>

      <div className="kxd-product-metrics">
        <Stat
          value={workOpen > 0 ? String(workOpen) : "—"}
          label="Open work"
          href={workOpen > 0 ? "/admin/work" : undefined}
        />
        <Stat
          value={waitingCount > 0 ? String(waitingCount) : "—"}
          label="Waiting on you"
          href={waitingCount > 0 ? "/admin/operations/review-inbox" : undefined}
        />
        <Stat
          value={salesFlags > 0 ? String(salesFlags) : "—"}
          label="Sales signals"
          href={salesFlags > 0 ? data.commercial.href : "/admin/sales"}
        />
      </div>

      <div className="kxd-product-today__grid">
        <section aria-labelledby="today-attention">
          <h2 id="today-attention" className="kxd-product-section-title">
            Needs your attention
          </h2>
          {attentionItems.length === 0 ? (
            <p className="kxd-product-empty">Nothing is waiting on you right now.</p>
          ) : (
            <div className="kxd-product-rows">
              {attentionItems.slice(0, 10).map((item, i) => (
                <Row key={`${item.title}-${i}`} {...item} />
              ))}
            </div>
          )}
          {xp.primary.title ? (
            <div className="kxd-product-primary-move">
              <p className="kxd-product-primary-move__label">Suggested next</p>
              <p className="kxd-product-primary-move__title">{xp.primary.title}</p>
              {xp.primary.href ? (
                <div className="kxd-product-primary-move__action">
                  <Link href={xp.primary.href} className="kxd-product-btn kxd-product-btn--primary">
                    {xp.primary.hrefLabel ?? "Continue"}
                  </Link>
                </div>
              ) : null}
            </div>
          ) : null}
        </section>

        <section aria-labelledby="today-schedule">
          <h2 id="today-schedule" className="kxd-product-section-title">
            Coming up
          </h2>
          {scheduleItems.length === 0 && upcomingItems.length === 0 ? (
            <p className="kxd-product-empty">
              {calendarUnavailable
                ? "Calendar is not connected. Scheduled commitments will appear here when available."
                : "No upcoming items on your calendar today."}
            </p>
          ) : (
            <div className="kxd-product-rows">
              {scheduleItems.slice(0, 6).map((item) => {
                const timeLabel = item.allDay
                  ? "All day"
                  : item.startIso
                    ? formatClock(item.startIso, tz)
                    : "—";
                const href = item.workHref ?? item.calendarHtmlLink;
                const title = item.title;
                const meta = timeLabel;
                return href ? (
                  <Row key={item.id} title={title} meta={meta} href={href} />
                ) : (
                  <Row key={item.id} title={title} meta={meta} />
                );
              })}
              {upcomingItems.slice(0, 4).map((item) => (
                <Row
                  key={item.id}
                  title={item.label}
                  meta={item.detail}
                  href={item.href}
                />
              ))}
            </div>
          )}
          {teamWaiting.length > 0 ? (
            <>
              <div className="kxd-product-section-block">
              <h2 className="kxd-product-section-title">Team</h2>
              <div className="kxd-product-rows">
                {teamWaiting.slice(0, 4).map((item) => (
                  <Row
                    key={item.id}
                    title={item.title}
                    meta={item.meta}
                    href={item.href}
                  />
                ))}
              </div>
              </div>
            </>
          ) : null}
        </section>
      </div>
    </div>
  );
}

function Stat({
  value,
  label,
  href,
}: {
  value: string;
  label: string;
  href?: string;
}) {
  const body = (
    <>
      <p
        className={
          value === "—"
            ? "kxd-product-stat__value kxd-product-stat__value--empty"
            : "kxd-product-stat__value"
        }
      >
        {value}
      </p>
      <p className="kxd-product-stat__label">{label}</p>
    </>
  );
  if (href) {
    return (
      <Link href={href} className="kxd-product-metric kxd-product-metric--link">
        {body}
      </Link>
    );
  }
  return <div className="kxd-product-metric">{body}</div>;
}