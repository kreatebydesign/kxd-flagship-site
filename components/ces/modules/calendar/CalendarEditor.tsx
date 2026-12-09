"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import type { ReactNode } from "react";
import { useRef, useState, useTransition } from "react";
import { CesPage } from "@/components/ces/primitives";
import {
  calendarPricingFromFormState,
  formStateForNextEvent,
  formStateFromRecord,
  type CalendarEditorFormState,
} from "@/lib/calendar/editor-form";
import {
  CALENDAR_CREATABLE_EVENT_TYPES,
  EVENT_TYPE_COLORS,
  isCreatableCalendarEventType,
} from "@/lib/calendar/event-type-colors";
import type { CalendarEventInput, CalendarEventRecord, CalendarEventType } from "@/lib/calendar/types";
import {
  EVENT_TYPE_LABELS,
  SOURCE_LABELS,
  STATUS_LABELS,
  formatEventDate,
  isEligibleForPublicCalendar,
  isPublishBlockedDraftMismatch,
  websitePublishStatusLabel,
} from "@/lib/calendar/presentation";
import { sourceOwnedLockedMessage } from "@/lib/calendar/authority";

type Props = {
  mode: "create" | "edit";
  initial?: CalendarEventRecord | null;
};

type FormState = CalendarEditorFormState;

type SaveIntent = "save" | "saveNext" | "publish" | "unpublish";

function SectionNum({ n }: { n: string }) {
  return (
    <span className="kxd-cal-section-num" aria-hidden>
      {n}
    </span>
  );
}

function Field({
  label,
  required,
  hint,
  wide,
  children,
}: {
  label: string;
  required?: boolean;
  hint?: string;
  wide?: boolean;
  children: ReactNode;
}) {
  return (
    <label className={`kxd-inv-field${wide ? " kxd-inv-field--wide" : ""}`}>
      <span className="kxd-inv-field__label">
        {label}
        {required ? <span className="kxd-inv-req">*</span> : null}
      </span>
      {hint ? <span className="kxd-inv-field__hint">{hint}</span> : null}
      {children}
    </label>
  );
}

export function CalendarEditor({ mode, initial }: Props) {
  const router = useRouter();
  const sourceLocked = Boolean(initial && initial.sourceSystem !== "manual");
  const [form, setForm] = useState<FormState>(formStateFromRecord(initial));
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [pending, startTransition] = useTransition();
  const formRef = useRef<HTMLFormElement>(null);
  const eventNameRef = useRef<HTMLInputElement>(null);
  const saveInFlightRef = useRef(false);

  function patch<K extends keyof FormState>(key: K, value: FormState[K]) {
    setForm((prev) => ({ ...prev, [key]: value }));
  }

  function toPayload(intent: SaveIntent): CalendarEventInput {
    const publicationIntent =
      intent === "publish" ? "publish" : intent === "unpublish" ? "unpublish" : "save";
    return {
      publicationIntent,
      titleOverride: form.titleOverride,
      sourceTitle: form.sourceTitle,
      startsOn: form.startsOn,
      endsOn: form.endsOn || null,
      eventType: form.eventType,
      status: form.status,
      featured: form.featured,
      venueName: form.venueName,
      venueCity: form.venueCity,
      venueState: form.venueState,
      venueAddress: form.venueAddress,
      summary: form.summary,
      description: form.description,
      practiceNotes: form.practiceNotes,
      registrationGuidance: form.registrationGuidance,
      timezone: form.timezone,
      allDay: true,
      ...calendarPricingFromFormState(form),
    };
  }

  const typeOptions: { value: CalendarEventType; label: string; legacy?: boolean }[] =
    CALENDAR_CREATABLE_EVENT_TYPES.map((value) => ({
      value,
      label: EVENT_TYPE_LABELS[value],
    }));
  if (
    initial?.eventType &&
    !isCreatableCalendarEventType(initial.eventType) &&
    !typeOptions.some((o) => o.value === initial.eventType)
  ) {
    typeOptions.push({
      value: initial.eventType,
      label: `${EVENT_TYPE_LABELS[initial.eventType]} (legacy)`,
      legacy: true,
    });
  }

  function persist(intent: SaveIntent) {
    if (saveInFlightRef.current || saving) return;
    if (formRef.current && !formRef.current.reportValidity()) return;

    saveInFlightRef.current = true;
    setSaving(true);
    setError(null);
    if (intent === "save") setSuccess(null);

    startTransition(async () => {
      try {
        const url =
          mode === "create" ? "/api/portal/calendar" : `/api/portal/calendar/${initial!.eventKey}`;
        const response = await fetch(url, {
          method: mode === "create" ? "POST" : "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(toPayload(intent)),
        });
        const data = await response.json();
        if (!response.ok || !data.ok) {
          setError(data.message || "Could not save this event.");
          return;
        }

        router.refresh();

        if (intent === "saveNext" && mode === "create") {
          const savedName =
            (data.event?.sourceTitle as string | undefined)?.trim() ||
            form.sourceTitle.trim() ||
            "Event";
          setSuccess(`"${savedName}" saved. Add the next event below.`);
          setForm((prev) => formStateForNextEvent(prev));
          queueMicrotask(() => eventNameRef.current?.focus());
          return;
        }

        router.push(`/portal/calendar/${data.event.eventKey}`);
      } finally {
        saveInFlightRef.current = false;
        setSaving(false);
      }
    });
  }

  const pageTitle = mode === "create" ? "Add event" : "Edit event";

  const pageLead =
    mode === "create"
      ? "Add a Primal event. It stays independent of the official MotorsportReg feed."
      : sourceLocked
        ? `Official date and venue come from ${SOURCE_LABELS[initial!.sourceSystem]}. Primal notes and website publishing stay with you.`
        : "Manage event details, scheduling, and website visibility.";

  const publishBlocked =
    initial != null && isPublishBlockedDraftMismatch(initial);
  const onWebsite = initial != null && isEligibleForPublicCalendar(initial);
  const showUnpublish = initial?.listedOnWebsite && initial.status !== "cancelled";

  return (
    <CesPage className="kxd-cal-editor kxd-inv-editor">
      <header className="kxd-inv-pagehead">
        <div className="kxd-inv-pagehead__copy">
          <p className="kxd-inv-pagehead__crumb">
            Calendar <span>/</span> {mode === "create" ? "New" : "Manage"}
          </p>
          <h1 className="kxd-inv-pagehead__title">{pageTitle}</h1>
          <p className="kxd-inv-pagehead__lead">{pageLead}</p>
          {sourceLocked ? (
            <span className="kxd-cal-source-badge kxd-cal-source-badge--official">
              Official · {SOURCE_LABELS[initial!.sourceSystem]}
            </span>
          ) : (
            <span className="kxd-cal-source-badge">Primal event</span>
          )}
        </div>
        <Link href="/portal/calendar" className="kxd-ces-btn kxd-ces-btn--ghost kxd-inv-pagehead__back">
          ← Back to calendar
        </Link>
      </header>

      {sourceLocked ? (
        <p className="kxd-inv-notice" role="note">
          {sourceOwnedLockedMessage("Date and venue")}
        </p>
      ) : null}

      {error ? (
        <p className="kxd-inv-error" role="alert">
          {error}
        </p>
      ) : null}

      {success ? (
        <p className="kxd-inv-notice" role="status" aria-live="polite">
          {success}
        </p>
      ) : null}

      <form
        ref={formRef}
        onSubmit={(e) => {
          e.preventDefault();
          persist("save");
        }}
      >
        <div className="kxd-inv-editor__layout">
          <div className="kxd-inv-editor__main">
            <section className="kxd-inv-panel kxd-inv-panel--primary" aria-labelledby="cal-details">
              <header className="kxd-inv-panel__head">
                <SectionNum n="01" />
                <div>
                  <h2 id="cal-details">Event details</h2>
                  <p>Name, type, and workflow status for this date.</p>
                </div>
              </header>
              <div className="kxd-inv-form__stack">
                <Field label="Event name" required={!sourceLocked} wide>
                  <input
                    ref={sourceLocked ? undefined : eventNameRef}
                    className="kxd-inv-input"
                    value={sourceLocked ? form.titleOverride : form.sourceTitle}
                    onChange={(e) =>
                      sourceLocked ? patch("titleOverride", e.target.value) : patch("sourceTitle", e.target.value)
                    }
                    placeholder={sourceLocked ? initial?.sourceTitle ?? "" : "Event name"}
                    required={!sourceLocked}
                  />
                </Field>
                {sourceLocked ? (
                  <p className="kxd-inv-field__hint kxd-cal-official-name">
                    Official name: {initial?.sourceTitle}
                  </p>
                ) : null}
                <div className="kxd-inv-form__grid">
                  <Field label="Type" hint="School, Race, Trackday, and Other appear on the public website.">
                    <div className="kxd-cal-type-picker">
                      <span
                        className="kxd-cal-type-swatch"
                        style={{
                          background: isCreatableCalendarEventType(form.eventType)
                            ? EVENT_TYPE_COLORS[form.eventType].fill
                            : "#71717A",
                          color: isCreatableCalendarEventType(form.eventType)
                            ? EVENT_TYPE_COLORS[form.eventType].text
                            : "#fff",
                          borderColor: isCreatableCalendarEventType(form.eventType)
                            ? EVENT_TYPE_COLORS[form.eventType].border
                            : "#52525B",
                        }}
                        aria-hidden
                      />
                      <select
                        className="kxd-inv-input"
                        value={form.eventType}
                        onChange={(e) => patch("eventType", e.target.value as CalendarEventType)}
                      >
                        {typeOptions.map((type) => (
                          <option key={type.value} value={type.value}>
                            {type.label}
                          </option>
                        ))}
                      </select>
                    </div>
                  </Field>
                  <Field label="Status">
                    <select
                      className="kxd-inv-input"
                      value={form.status}
                      onChange={(e) => patch("status", e.target.value as FormState["status"])}
                      disabled={sourceLocked && initial?.status === "cancelled"}
                    >
                      {Object.entries(STATUS_LABELS).map(([value, label]) => (
                        <option key={value} value={value}>
                          {label}
                        </option>
                      ))}
                    </select>
                  </Field>
                </div>
              </div>
            </section>

            <section className="kxd-inv-panel kxd-inv-panel--secondary" aria-labelledby="cal-schedule">
              <header className="kxd-inv-panel__head">
                <SectionNum n="02" />
                <div>
                  <h2 id="cal-schedule">Schedule and venue</h2>
                  <p>When and where this event runs.</p>
                </div>
              </header>
              <div className="kxd-inv-form__stack">
                <div className="kxd-inv-form__grid">
                  <Field label="Start date">
                    <input
                      className="kxd-inv-input"
                      type="date"
                      value={form.startsOn}
                      onChange={(e) => patch("startsOn", e.target.value)}
                      disabled={sourceLocked}
                      required
                    />
                  </Field>
                  <Field label="End date">
                    <input
                      className="kxd-inv-input"
                      type="date"
                      value={form.endsOn}
                      onChange={(e) => patch("endsOn", e.target.value)}
                      disabled={sourceLocked}
                    />
                  </Field>
                </div>
                <Field label="Venue" wide>
                  <input
                    className="kxd-inv-input"
                    value={form.venueName}
                    onChange={(e) => patch("venueName", e.target.value)}
                    disabled={sourceLocked}
                  />
                </Field>
                <div className="kxd-inv-form__grid">
                  <Field label="City">
                    <input
                      className="kxd-inv-input"
                      value={form.venueCity}
                      onChange={(e) => patch("venueCity", e.target.value)}
                      disabled={sourceLocked}
                    />
                  </Field>
                  <Field label="State">
                    <input
                      className="kxd-inv-input"
                      value={form.venueState}
                      onChange={(e) => patch("venueState", e.target.value)}
                      disabled={sourceLocked}
                    />
                  </Field>
                </div>
              </div>
            </section>

            <section className="kxd-inv-panel kxd-inv-panel--editorial" aria-labelledby="cal-public-copy">
              <header className="kxd-inv-panel__head">
                <SectionNum n="03" />
                <div>
                  <h2 id="cal-public-copy">Public website copy</h2>
                  <p>Guest-facing description for the marketing calendar.</p>
                </div>
              </header>
              <Field
                label="Event description"
                wide
                hint="Shown on the public calendar when this event is published to the website."
              >
                <textarea
                  className="kxd-inv-input kxd-inv-input--textarea"
                  rows={4}
                  value={form.description}
                  onChange={(e) => patch("description", e.target.value)}
                />
              </Field>
            </section>

            <section className="kxd-inv-panel kxd-inv-panel--editorial" aria-labelledby="cal-notes">
              <header className="kxd-inv-panel__head">
                <SectionNum n="04" />
                <div>
                  <h2 id="cal-notes">Team notes</h2>
                  <p>Internal context for Primal operators. Not shown on the public website.</p>
                </div>
              </header>
              <Field
                label="Team prep notes"
                wide
                hint="Private to the portal. Never published to the website."
              >
                <textarea
                  className="kxd-inv-input kxd-inv-input--textarea"
                  rows={3}
                  value={form.practiceNotes}
                  onChange={(e) => patch("practiceNotes", e.target.value)}
                />
              </Field>
            </section>

            <section className="kxd-inv-panel kxd-inv-panel--secondary" aria-labelledby="cal-pricing">
              <header className="kxd-inv-panel__head">
                <SectionNum n="05" />
                <div>
                  <h2 id="cal-pricing">Registration and services</h2>
                  <p>Optional USD prices. Published events expose these on the public calendar API.</p>
                </div>
              </header>
              {initial?.sourceSystem === "motorsportreg" ? (
                <p className="kxd-inv-field__hint" role="note">
                  MotorsportReg checkout uses the official listing. Prices here are for the website display only.
                </p>
              ) : null}
              <div className="kxd-inv-form__stack">
                <Field label="Registration price (USD)" hint="Leave blank if not applicable.">
                  <input
                    className="kxd-inv-input"
                    inputMode="decimal"
                    value={form.registrationPrice}
                    onChange={(e) => patch("registrationPrice", e.target.value)}
                    placeholder="e.g. 6295.00"
                  />
                </Field>
                <div className="kxd-inv-form__grid">
                  <Field label="Support">
                    <input
                      className="kxd-inv-input"
                      inputMode="decimal"
                      value={form.supportPrice}
                      onChange={(e) => patch("supportPrice", e.target.value)}
                      placeholder="USD"
                    />
                  </Field>
                  <Field label="Transportation">
                    <input
                      className="kxd-inv-input"
                      inputMode="decimal"
                      value={form.transportationPrice}
                      onChange={(e) => patch("transportationPrice", e.target.value)}
                      placeholder="USD"
                    />
                  </Field>
                </div>
                <div className="kxd-inv-form__grid">
                  <Field label="New tires">
                    <input
                      className="kxd-inv-input"
                      inputMode="decimal"
                      value={form.newTiresPrice}
                      onChange={(e) => patch("newTiresPrice", e.target.value)}
                      placeholder="USD"
                    />
                  </Field>
                  <Field label="Other service price">
                    <input
                      className="kxd-inv-input"
                      inputMode="decimal"
                      value={form.otherServicePrice}
                      onChange={(e) => patch("otherServicePrice", e.target.value)}
                      placeholder="USD"
                    />
                  </Field>
                </div>
                <Field label="Other service name" wide>
                  <input
                    className="kxd-inv-input"
                    value={form.otherServiceName}
                    onChange={(e) => patch("otherServiceName", e.target.value)}
                    placeholder="Name customers see for the other service"
                  />
                </Field>
              </div>
            </section>

            <section className="kxd-inv-panel kxd-inv-panel--secondary" aria-labelledby="cal-registration">
              <header className="kxd-inv-panel__head">
                <SectionNum n="06" />
                <div>
                  <h2 id="cal-registration">Registration guidance</h2>
                  <p>Portal reference for operators. Not published to the website.</p>
                </div>
              </header>
              <Field
                label="Registration guidance"
                wide
                hint="Portal only. This field is not sent to the public calendar API."
              >
                <textarea
                  className="kxd-inv-input kxd-inv-input--textarea"
                  rows={3}
                  value={form.registrationGuidance}
                  onChange={(e) => patch("registrationGuidance", e.target.value)}
                  placeholder="Informational only. This does not open checkout."
                />
              </Field>
            </section>

            <div className="kxd-ces-empty-guide__actions">
              <button
                type="submit"
                className="kxd-ces-btn kxd-ces-btn--primary"
                disabled={saving || pending}
              >
                {saving ? "Saving…" : "Save event"}
              </button>
              {mode === "create" ? (
                <button
                  type="button"
                  className="kxd-ces-btn kxd-ces-btn--ghost"
                  disabled={saving || pending}
                  onClick={() => persist("saveNext")}
                >
                  {saving ? "Saving…" : "Save & Next"}
                </button>
              ) : null}
              <Link href="/portal/calendar" className="kxd-ces-btn kxd-ces-btn--ghost">
                Cancel
              </Link>
            </div>
          </div>

          <aside className="kxd-inv-editor__aside">
            <div className="kxd-inv-railcard">
              <header className="kxd-inv-railcard__head">
                <h2>Website publishing</h2>
              </header>
              <p className={`kxd-ces-status kxd-ces-status--${onWebsite ? "won" : "new"}`}>
                {initial ? websitePublishStatusLabel(initial) : "Draft · not published"}
              </p>
              {publishBlocked ? (
                <p className="kxd-inv-error" role="alert">
                  Website visibility was enabled but this event is still a draft. Use{" "}
                  <strong>Publish to website</strong> when you are ready to go live.
                </p>
              ) : null}
              <p className="kxd-inv-field__hint kxd-cal-publish-warning" role="note">
                Saving keeps the current publication state. Publishing sets status to Scheduled and
                shows the event on primalmotorsports.com. Removing from the website does not delete
                the event.
              </p>
              <div className="kxd-ces-hero__action-row">
                <button
                  type="button"
                  className="kxd-ces-btn kxd-ces-btn--primary"
                  disabled={saving || pending || initial?.status === "cancelled" || onWebsite}
                  onClick={() => persist("publish")}
                >
                  {saving ? "Working…" : "Publish to website"}
                </button>
                {showUnpublish ? (
                  <button
                    type="button"
                    className="kxd-ces-btn kxd-ces-btn--ghost"
                    disabled={saving || pending}
                    onClick={() => persist("unpublish")}
                  >
                    Remove from website
                  </button>
                ) : null}
              </div>
            </div>

            {initial ? (
              <div className="kxd-inv-railcard">
                <header className="kxd-inv-railcard__head">
                  <h2>Source</h2>
                </header>
                <div className="kxd-cal-sidebar-block">
                  <p>
                    <strong>{SOURCE_LABELS[initial.sourceSystem]}</strong>
                    {initial.sourceLastSyncedAt
                      ? ` · Official schedule checked ${initial.sourceLastSyncedAt.slice(0, 10)}`
                      : ""}
                  </p>
                  <p>{formatEventDate(initial.startsOn, initial.endsOn)}</p>
                  {initial.sourceUrl ? (
                    <p>
                      Registration:{" "}
                      <a href={initial.sourceUrl} target="_blank" rel="noopener noreferrer">
                        Open official listing
                      </a>
                    </p>
                  ) : null}
                </div>
              </div>
            ) : null}

            {initial?.activityLog?.length ? (
              <div className="kxd-inv-railcard">
                <header className="kxd-inv-railcard__head">
                  <h2>Recent changes</h2>
                </header>
                <ul className="kxd-cal-activity">
                  {initial.activityLog.slice(0, 8).map((entry) => (
                    <li key={`${entry.at}-${entry.summary}`}>
                      {entry.at.slice(0, 16).replace("T", " ")} · {entry.summary}
                    </li>
                  ))}
                </ul>
              </div>
            ) : null}
          </aside>
        </div>
      </form>
    </CesPage>
  );
}
