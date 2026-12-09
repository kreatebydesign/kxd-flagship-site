import type {
  CalendarEventInput,
  CalendarEventRecord,
  CalendarEventStatus,
  CalendarPublicationIntent,
} from "./types";

export type { CalendarPublicationIntent };

export type CalendarPublicationState = {
  listedOnWebsite: boolean;
  status: CalendarEventStatus;
};

export function isPublishBlockedDraftMismatch(
  event: Pick<CalendarEventRecord, "listedOnWebsite" | "status">,
): boolean {
  return event.listedOnWebsite && event.status === "draft";
}

/**
 * Applies explicit portal publication intent. Ordinary saves preserve listing + workflow status.
 */
export function resolvePublicationState(input: {
  existing: CalendarEventRecord | null;
  form: Pick<CalendarEventInput, "status" | "listedOnWebsite">;
  intent: CalendarPublicationIntent;
  sourceLocked: boolean;
}): CalendarPublicationState {
  const existing = input.existing;
  const existingStatus = existing?.status ?? "draft";
  const existingListed = existing?.listedOnWebsite ?? false;

  if (existingStatus === "cancelled" || existing?.status === "cancelled") {
    return { listedOnWebsite: false, status: "cancelled" };
  }

  if (input.intent === "publish") {
    return { listedOnWebsite: true, status: "scheduled" };
  }

  if (input.intent === "unpublish") {
    return {
      listedOnWebsite: false,
      status: existingStatus === "draft" ? "draft" : existingStatus,
    };
  }

  // save — preserve website visibility; manual events may update workflow status from the form.
  const status = input.sourceLocked
    ? existingStatus
    : (input.form.status ?? existingStatus ?? "draft");

  return {
    listedOnWebsite: existingListed,
    status,
  };
}

export function publicationActivitySummary(
  intent: CalendarPublicationIntent,
  before: CalendarPublicationState,
  after: CalendarPublicationState,
): string | null {
  if (intent === "publish") return "Published to the Primal website calendar.";
  if (intent === "unpublish") return "Removed from the Primal website calendar.";
  if (before.listedOnWebsite !== after.listedOnWebsite) {
    return after.listedOnWebsite ? "Published to website." : "Removed from website.";
  }
  return null;
}