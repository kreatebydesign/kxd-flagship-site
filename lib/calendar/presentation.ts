import type { CalendarAttention, CalendarEventRecord, CalendarEventType } from "./types";
import { displayTitle } from "./authority";
import { isPublishBlockedDraftMismatch } from "./publication-workflow";

export { isPublishBlockedDraftMismatch };
import { calendarEventTypeColorKey } from "./event-type-colors";

export const EVENT_TYPE_LABELS: Record<CalendarEventType, string> = {
  main_event: "Main event",
  practice: "Practice",
  test_day: "Test day",
  track_day: "Trackday",
  prep: "Prep",
  school: "School",
  race: "Race",
  radical_cup: "Radical Cup",
  briefing: "Briefing",
  private: "Private",
  support: "Support",
  other: "Other",
};

export const STATUS_LABELS = {
  draft: "Draft",
  scheduled: "Scheduled",
  cancelled: "Cancelled",
  postponed: "Postponed",
  completed: "Completed",
} as const;

export const SOURCE_LABELS = {
  manual: "Primal",
  motorsportreg: "MotorsportReg",
  radical: "Radical",
  external: "External",
} as const;

export function formatEventDate(startsOn: string, endsOn: string | null): string {
  const start = new Date(`${startsOn}T12:00:00`);
  if (Number.isNaN(start.getTime())) return startsOn;
  const startLabel = start.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
  if (!endsOn || endsOn === startsOn) return startLabel;
  const end = new Date(`${endsOn}T12:00:00`);
  if (Number.isNaN(end.getTime())) return startLabel;
  return `${startLabel} – ${end.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  })}`;
}

export function formatVenue(event: {
  venueName: string | null;
  venueCity: string | null;
  venueState: string | null;
}): string {
  return [event.venueName, event.venueCity, event.venueState].filter(Boolean).join(" · ");
}

/** Matches KXD public calendar projection (listed, not draft, not cancelled). */
export function isEligibleForPublicCalendar(event: Pick<CalendarEventRecord, "listedOnWebsite" | "status">): boolean {
  return (
    event.listedOnWebsite && event.status !== "draft" && event.status !== "cancelled"
  );
}

export function websitePublishStatusLabel(event: CalendarEventRecord): string {
  if (isEligibleForPublicCalendar(event)) return "On website";
  if (event.listedOnWebsite && event.status === "draft") return "Draft · not on website yet";
  return STATUS_LABELS[event.status];
}

export function eventAttention(event: CalendarEventRecord): CalendarAttention {
  if (event.status === "cancelled") return "cancelled";
  if (event.listedOnWebsite && event.status === "draft") return "publish_blocked_draft";
  if (event.sourcePresence === "missing_from_feed") return "missing_from_feed";
  if (!event.listedOnWebsite && event.status === "scheduled") return "unpublished";
  if (!event.venueName) return "needs_venue";
  return "none";
}

export function attentionLabel(attention: CalendarAttention): string | null {
  switch (attention) {
    case "cancelled":
      return "Cancelled";
    case "missing_from_feed":
      return "Official listing missing";
    case "unpublished":
      return "Not on website";
    case "needs_venue":
      return "Venue needed";
    case "publish_blocked_draft":
      return "Publish blocked (draft)";
    default:
      return null;
  }
}

export function eventHeadline(event: CalendarEventRecord): string {
  return displayTitle(event);
}

export function eventTypeChipClassName(eventType: CalendarEventType): string {
  const key = calendarEventTypeColorKey(eventType);
  return `kxd-cal-chip--type kxd-cal-chip--type-${key.replace(/_/g, "-")}`;
}

export type EventDateRailParts = {
  monthLabel: string;
  dayLabel: string;
  yearLabel: string;
  endDayLabel: string | null;
  multiDay: boolean;
};

/** Month/day stack for calendar list cards (portal presentation only). */
export function eventDateRailParts(startsOn: string, endsOn: string | null): EventDateRailParts {
  const start = new Date(`${startsOn}T12:00:00`);
  if (Number.isNaN(start.getTime())) {
    return {
      monthLabel: "—",
      dayLabel: startsOn.slice(8, 10) || "—",
      yearLabel: startsOn.slice(0, 4) || "",
      endDayLabel: null,
      multiDay: false,
    };
  }
  const multiDay = Boolean(endsOn && endsOn !== startsOn);
  let endDayLabel: string | null = null;
  if (multiDay && endsOn) {
    const end = new Date(`${endsOn}T12:00:00`);
    if (!Number.isNaN(end.getTime())) {
      endDayLabel = String(end.getDate());
    }
  }
  return {
    monthLabel: start.toLocaleDateString("en-US", { month: "short" }).toUpperCase(),
    dayLabel: String(start.getDate()),
    yearLabel: String(start.getFullYear()),
    endDayLabel,
    multiDay,
  };
}
