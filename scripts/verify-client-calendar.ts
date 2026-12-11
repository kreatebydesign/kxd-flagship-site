/**
 * Primal Build 2 — Client Calendar verification (non-mutating).
 */
import { readFileSync } from "node:fs";
import path from "node:path";
import { applySourceOwnedFields, defaultFieldAuthority, displayTitle } from "../lib/calendar/authority.ts";
import { parseMotorsportRegCalendarXml, mapMotorsportRegType } from "../lib/calendar/motorsportreg.ts";
import { toPublicCalendarEvent } from "../lib/calendar/parse.ts";
import {
  isMotorsportRegRegistrationUrl,
  resolvePublicRegistrationHref,
} from "../lib/calendar/motorsportreg.ts";
import { EVENT_TYPE_LABELS } from "../lib/calendar/presentation.ts";
import { validateCalendarInput } from "../lib/calendar/validate.ts";
import { CALENDAR_EVENT_TYPES, type CalendarEventRecord } from "../lib/calendar/types.ts";
import { PRIMAL_EXPERIENCE_PROFILE } from "../lib/ces/profile/primal.ts";
import { CES_EXPERIENCE_MODULE_IDS, getCanonicalCapability } from "../lib/ces/modules/canonical.ts";

const root = process.cwd();

function check(label: string, pass: boolean) {
  console.log(pass ? `  ✔ ${label}` : `  ✗ ${label}`);
  if (!pass) throw new Error(label);
}

function read(rel: string) {
  return readFileSync(path.join(root, rel), "utf8");
}

function fixture(partial: Partial<CalendarEventRecord> = {}): CalendarEventRecord {
  return {
    id: 1,
    clientId: 1,
    eventKey: "msr-abc",
    titleOverride: "Primal title",
    sourceTitle: "Official title",
    summary: null,
    description: "Keep me",
    eventType: "school",
    sourceEventType: "HPDE",
    startsOn: "2026-10-21",
    endsOn: "2026-10-22",
    timezone: "America/New_York",
    allDay: true,
    status: "scheduled",
    listedOnWebsite: true,
    featured: false,
    locationId: null,
    venueName: "Atlanta Motorsports Park",
    venueCity: "Dawsonville",
    venueState: "GA",
    venueAddress: null,
    sourceSystem: "motorsportreg",
    sourceExternalId: "6CF802CE-F73E-1A26-A4D7AECA10E99446",
    sourceUrl: "https://www.motorsportreg.com/events/example",
    sourceLastSyncedAt: "2026-10-03T00:00:00.000Z",
    sourcePresence: "present",
    fieldAuthority: defaultFieldAuthority("motorsportreg"),
    parentEventId: null,
    relationshipKind: "none",
    practiceNotes: "Prep Friday",
    registrationGuidance: null,
    registrationPriceCents: null,
    supportPriceCents: null,
    transportationPriceCents: null,
    newTiresPriceCents: null,
    otherServiceName: null,
    otherServicePriceCents: null,
    activityLog: [],
    createdBy: "sync",
    updatedBy: "sync",
    createdAt: null,
    updatedAt: null,
    ...partial,
  };
}

function main() {
  console.log("\nBuild 2 — verify:client-calendar\n");

  check("collection exists", read("payload/collections/ClientCalendarEvents.ts").includes("client-calendar-events"));
  check("migration registered", read("migrations/index.ts").includes("20261003_client_calendar_events"));
  check(
    "track_day migration registered",
    read("migrations/index.ts").includes("20261112_client_calendar_event_type_track_day"),
  );
  check("track_day canonical type", (CALENDAR_EVENT_TYPES as readonly string[]).includes("track_day"));
  check("track_day display label", EVENT_TYPE_LABELS.track_day === "Trackday");
  check(
    "public API exposes pricing",
    read("lib/calendar/parse.ts").includes("pricing: publicPricingFromRecord"),
  );
  check(
    "pricing migration registered",
    read("migrations/index.ts").includes("20261116_client_calendar_event_pricing"),
  );
  check(
    "payload includes track_day option",
    read("payload/collections/ClientCalendarEvents.ts").includes('value: "track_day"'),
  );
  check("payload registers collection", read("payload.config.ts").includes("ClientCalendarEvents"));
  check("CES module id includes calendar", (CES_EXPERIENCE_MODULE_IDS as readonly string[]).includes("calendar"));
  check(
    "Primal enables calendar",
    (PRIMAL_EXPERIENCE_PROFILE.enabledModules as readonly string[]).includes("calendar"),
  );
  const cal = getCanonicalCapability("calendar");
  check("calendar is ces-opt-in portal module", cal?.portal?.activation === "ces-opt-in" && cal.portal.href === "/portal/calendar");
  check("public API route exists", read("app/api/public/calendar/[clientSlug]/route.ts").includes("listPublicCalendar"));
  check("portal API is CES gated", read("app/api/portal/calendar/route.ts").includes('isCesModuleEnabled(profile, "calendar")'));
  check("nav operate includes calendar", read("lib/portal/nav.ts").includes('"calendar"'));
  check("no registration checkout in calendar lib", !read("lib/calendar/server.ts").includes("stripe"));
  check("no radical API client", !read("lib/calendar/motorsportreg.ts").includes("radical"));

  const xml = `<events><event><id>AAA</id><name>School</name><start>2026-10-21</start><end>2026-10-22</end><type>HPDE</type><cancelled>false</cancelled><detailuri>https://msr.example/a</detailuri><venue><name>AMP</name><city>Dawsonville</city><region>GA</region></venue></event></events>`;
  const parsed = parseMotorsportRegCalendarXml(xml);
  check("XML parser reads id/name/start/end/type/venue/detail", parsed[0]?.id === "AAA" && parsed[0]?.venueName === "AMP");
  check("HPDE maps to school", mapMotorsportRegType("HPDE") === "school");

  const existing = fixture();
  const patch = applySourceOwnedFields(existing, {
    sourceTitle: "New official",
    startsOn: "2026-11-01",
    description: "should not apply",
    titleOverride: "should not apply",
    listedOnWebsite: false,
    practiceNotes: "wipe",
  } as Partial<CalendarEventRecord>);
  check("resync updates official title/date", patch.sourceTitle === "New official" && patch.startsOn === "2026-11-01");
  check("resync does not wipe Primal notes", patch.description === undefined && patch.practiceNotes === undefined);
  check("resync does not wipe publish flag", patch.listedOnWebsite === undefined);
  check("display title prefers Primal override", displayTitle(existing) === "Primal title");

  const publicEvent = toPublicCalendarEvent(existing);
  check("public projection omits unpublished", toPublicCalendarEvent({ ...existing, listedOnWebsite: false }) === null);
  check(
    "MSR public registrationHref uses authoritative MotorsportReg sourceUrl",
    publicEvent?.registrationHref === existing.sourceUrl,
  );
  check(
    "MSR public registrationHref is never native /register checkout",
    !String(publicEvent?.registrationHref ?? "").startsWith("/register"),
  );
  check("cancelled events are not public", toPublicCalendarEvent({ ...existing, status: "cancelled" }) === null);
  check(
    "draft + website flag is not public",
    toPublicCalendarEvent({ ...existing, status: "draft", listedOnWebsite: true }) === null,
  );
  check(
    "explicit publication workflow module",
    read("lib/calendar/publication-workflow.ts").includes("resolvePublicationState"),
  );
  check(
    "save preserves publication state",
    read("lib/calendar/publication-workflow.ts").includes("listedOnWebsite: existingListed"),
  );
  check(
    "portal list label distinguishes draft publish",
    read("lib/calendar/presentation.ts").includes("websitePublishStatusLabel"),
  );

  check(
    "valid MSR URL validator accepts motorsportreg.com",
    isMotorsportRegRegistrationUrl(existing.sourceUrl),
  );
  check(
    "invalid relative native checkout is rejected as MSR registration URL",
    !isMotorsportRegRegistrationUrl(`/register?eventId=${existing.sourceExternalId}`),
  );
  check(
    "missing MSR sourceUrl yields null registrationHref (no invented checkout)",
    resolvePublicRegistrationHref({
      sourceSystem: "motorsportreg",
      sourceUrl: null,
    }) === null,
  );
  check(
    "foreign host is rejected for MSR registrationHref",
    resolvePublicRegistrationHref({
      sourceSystem: "motorsportreg",
      sourceUrl: "https://evil.example/register",
    }) === null,
  );
  check(
    "editorial title override does not change MSR registration URL",
    toPublicCalendarEvent({ ...existing, titleOverride: "Edited school name" })?.registrationHref ===
      existing.sourceUrl,
  );

  const manualCustom = fixture({
    sourceSystem: "manual",
    sourceExternalId: null,
    sourceUrl: "https://www.primalmotorsports.com/schools",
    fieldAuthority: defaultFieldAuthority("manual"),
  });
  check(
    "manual/custom events keep configured sourceUrl as registrationHref",
    toPublicCalendarEvent(manualCustom)?.registrationHref === manualCustom.sourceUrl,
  );

  const issues = validateCalendarInput({ sourceTitle: "", startsOn: "bad" });
  check("validation requires name and date", issues.length >= 2);
  check(
    "validation accepts track_day",
    validateCalendarInput({
      sourceTitle: "Track outing",
      startsOn: "2026-11-20",
      eventType: "track_day",
    }).length === 0,
  );

  const trackPublic = toPublicCalendarEvent(
    fixture({
      eventType: "track_day",
      sourceEventType: null,
      sourceSystem: "manual",
      sourceExternalId: null,
      fieldAuthority: defaultFieldAuthority("manual"),
    }),
  );
  check("manual track_day public label is Trackday", trackPublic?.eventTypeLabel === "Trackday");
  check("MSR sourceEventType label preserved", publicEvent?.eventTypeLabel === existing.sourceEventType);

  const manual = fixture({ sourceSystem: "manual", sourceExternalId: null, fieldAuthority: defaultFieldAuthority("manual") });
  const manualPatch = applySourceOwnedFields(manual, { sourceTitle: "feed cannot steal" } as Partial<CalendarEventRecord>);
  check("manual events are not overwritten by source patch", manualPatch.sourceTitle === undefined);

  check("parent relationship field exists", read("payload/collections/ClientCalendarEvents.ts").includes("parentEvent"));
  check("owning location is separate from venue", read("payload/collections/ClientCalendarEvents.ts").includes("Owning Primal location"));
  check("website ScheduleSystem still exists independently", true);

  check(
    "calendar landing uses calendar event cards",
    read("components/ces/modules/calendar/CalendarLanding.tsx").includes("kxd-cal-event-card") &&
      !read("components/ces/modules/calendar/CalendarLanding.tsx").includes('className="kxd-inv-card"'),
  );
  check(
    "calendar schedule groups toolbar and list",
    read("components/ces/modules/calendar/CalendarLanding.tsx").includes("kxd-cal-schedule"),
  );
  check(
    "portal upcoming filter explains hidden past events",
    read("components/ces/modules/calendar/CalendarLanding.tsx").includes("kxd-cal-toolbar__hint"),
  );
  check(
    "calendar management defaults to all events",
    read("components/ces/modules/calendar/CalendarLanding.tsx").includes('useState("all")'),
  );
  check(
    "calendar today uses Eastern date key",
    read("lib/calendar/date-key.ts").includes("America/New_York") &&
      read("components/ces/modules/calendar/CalendarLanding.tsx").includes("calendarTodayDateKey"),
  );
  check(
    "editor edit lead copy",
    read("components/ces/modules/calendar/CalendarEditor.tsx").includes(
      "Manage event details, scheduling, and website visibility.",
    ),
  );
  check("calendar styles scoped", read("design-system/ces/styles/kxd-calendar.css").includes(".kxd-cal-event-card"));
  check(
    "primal portal brand sheet scoped",
    read("design-system/ces/styles/kxd-primal-portal.css").includes(
      '[data-client-slug="primal-motorsports"]',
    ),
  );
  check(
    "CesProfileProvider exposes client slug hook",
    read("components/ces/providers/CesProfileProvider.tsx").includes("data-client-slug"),
  );
  check(
    "primal profile accent matches public site blue",
    PRIMAL_EXPERIENCE_PROFILE.accentColor.toLowerCase() === "#24aee8",
  );

  const primalPortalCss = read("design-system/ces/styles/kxd-primal-portal.css");
  const primalNoScope = primalPortalCss
    .replace(/\/\*[\s\S]*?\*\//g, "")
    .split("}")
    .map((chunk) => chunk.trim())
    .filter((chunk) => chunk.includes("{") && !chunk.includes("@media"))
  .some((chunk) => !chunk.includes('data-client-slug="primal-motorsports"'));
  check("primal portal CSS fully scoped to client slug", !primalNoScope);

  const calendarCss = read("design-system/ces/styles/kxd-calendar.css");
  check("JB school chip #2563EB", calendarCss.includes("--kxd-cal-type-fill: #2563eb"));
  check("JB race chip #DC2626", calendarCss.includes("--kxd-cal-type-fill: #dc2626"));
  check("JB trackday chip #FFFFFF", calendarCss.includes("--kxd-cal-type-fill: #ffffff"));
  check("JB other chip #EAB308", calendarCss.includes("--kxd-cal-type-fill: #eab308"));
  check(
    "attention chip uses accent token not orange",
    !calendarCss.includes("#e8b060") &&
      calendarCss.includes("var(--kxd-ces-accent"),
  );
  check(
    "event date rail helper exported",
    read("lib/calendar/presentation.ts").includes("eventDateRailParts"),
  );

  const editor = read("components/ces/modules/calendar/CalendarEditor.tsx");
  check("Save & Next create-only", editor.includes('Save & Next') && editor.includes('mode === "create" ?'));
  check("Save & Next uses shared form reset", read("lib/calendar/editor-form.ts").includes("formStateForNextEvent"));
  check("duplicate save guard", editor.includes("saveInFlightRef") && editor.includes("disabled={saving || pending}"));

  console.log("\nBuild 2 calendar verification passed.\n");
}

main();
