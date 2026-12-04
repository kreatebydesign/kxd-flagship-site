import "server-only";

import { createCalendarEvent } from "@/lib/google/calendar/events";
import { isGoogleCalendarError } from "@/lib/google/calendar/errors";
import { resolveTargetCalendarId } from "@/lib/google/calendar/calendars";
import { resolveGoogleCalendarTimezone } from "@/lib/google/calendar/timezone";
import type { ProviderBookingOutcome } from "./test-booking-provider";

/**
 * Live Google Calendar write path. Requires KXD_SALES_BOOKING_LIVE=1 and valid OAuth.
 * Never sends external invitations unless founder enables sendUpdates separately.
 */
export async function runLiveGoogleBookingProvider(input: {
  title: string;
  description: string;
  slotStart: string;
  slotEnd: string;
  prospectEmail: string;
  createMeet: boolean;
}): Promise<ProviderBookingOutcome> {
  if (process.env.KXD_SALES_BOOKING_LIVE !== "1") {
    return {
      ok: false,
      code: "live_disabled",
      message: "Live calendar booking is disabled in this environment.",
    };
  }

  try {
    const calendarId = await resolveTargetCalendarId();
    const timezone = await resolveGoogleCalendarTimezone(calendarId);
    const created = await createCalendarEvent({
      calendarId,
      title: input.title,
      description: input.description,
      start: input.slotStart,
      end: input.slotEnd,
      timezone,
      attendees: [{ email: input.prospectEmail }],
      createGoogleMeet: input.createMeet,
      sendUpdates: "none",
    });

    return {
      ok: true,
      mode: "live",
      calendarEventId: created.googleEventId,
      meetLink: created.meetLink ?? null,
    };
  } catch (err) {
    if (isGoogleCalendarError(err)) {
      return {
        ok: false,
        code: err.code,
        message: err.message,
      };
    }
    return {
      ok: false,
      code: "provider_error",
      message: err instanceof Error ? err.message : "Calendar provider failed.",
    };
  }
}