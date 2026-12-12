import "server-only";

import { getPayload } from "payload";
import config from "@payload-config";
import { queryGoogleCalendarFreeBusy } from "@/lib/google/calendar/availability";
import { getGoogleCalendarConnectionStatus } from "@/lib/google/calendar/validation";
import { resolveTargetCalendarId } from "@/lib/google/calendar/calendars";
import { getGoogleCalendarWorkingHours } from "@/lib/google/calendar/working-hours";
import { ACTIVE_BOOKING_STATUSES } from "./booking-states";
import type { StaffBookingSlot } from "./staff-booking";
import { fixtureFounderAvailabilitySlots } from "./staff-booking";

const HORIZON_DAYS = 14;

function slotBlockedByBusy(start: Date, end: Date, busy: Array<{ start: string; end: string }>): boolean {
  const s = start.getTime();
  const e = end.getTime();
  return busy.some((b) => {
    const bs = new Date(b.start).getTime();
    const be = new Date(b.end).getTime();
    return s < be && e > bs;
  });
}

async function reservedSlotStarts(): Promise<Set<string>> {
  const payload = await getPayload({ config });
  const found = await payload.find({
    collection: "sales-meeting-bookings",
    where: {
      and: [
        { status: { in: [...ACTIVE_BOOKING_STATUSES] } },
      ],
    },
    limit: 200,
    depth: 0,
    overrideAccess: true,
  });
  const set = new Set<string>();
  for (const doc of found.docs) {
    const start = doc.slotStart;
    if (start) set.add(new Date(String(start)).toISOString());
  }
  return set;
}

/**
 * Founder slots for staff booking UI. Returns labels only — never private event bodies.
 */
export async function loadFounderAvailabilityForStaff(opts?: {
  durationMinutes?: number;
}): Promise<{ slots: StaffBookingSlot[]; mode: "google" | "practice" }> {
  const durationMinutes = opts?.durationMinutes === 45 ? 45 : opts?.durationMinutes === 60 ? 60 : 30;
  const reserved = await reservedSlotStarts();
  const liveAuth = process.env.KXD_SALES_BOOKING_LIVE === "1";
  const connection = getGoogleCalendarConnectionStatus();

  if (liveAuth && connection.connected) {
    try {
      const calendarId = await resolveTargetCalendarId();
      const workingHours = await getGoogleCalendarWorkingHours(calendarId);
      const now = new Date();
      const timeMax = new Date(now.getTime() + HORIZON_DAYS * 24 * 60 * 60 * 1000);
      const freeBusy = await queryGoogleCalendarFreeBusy({
        calendarIds: [calendarId],
        timeMin: now.toISOString(),
        timeMax: timeMax.toISOString(),
        timeZone: workingHours.timeZone,
      });
      const busy = freeBusy.calendars.flatMap((c) => c.busy.map((b) => ({ start: b.start, end: b.end })));
      const slots: StaffBookingSlot[] = [];
      for (let day = 0; day < HORIZON_DAYS && slots.length < 12; day += 1) {
        const d = new Date(now);
        d.setDate(d.getDate() + day);
        d.setHours(10, 0, 0, 0);
        for (let block = 0; block < 4 && slots.length < 12; block += 1) {
          const start = new Date(d.getTime() + block * 60 * 60 * 1000);
          const end = new Date(start.getTime() + durationMinutes * 60 * 1000);
          if (start < now) continue;
          if (slotBlockedByBusy(start, end, busy)) continue;
          const iso = start.toISOString();
          if (reserved.has(iso)) continue;
          slots.push({
            start: iso,
            end: end.toISOString(),
            label: start.toLocaleString("en-US", {
              weekday: "short",
              month: "short",
              day: "numeric",
              hour: "numeric",
              minute: "2-digit",
              timeZone: workingHours.timeZone,
            }),
          });
        }
      }
      if (slots.length > 0) {
        return { slots, mode: "google" };
      }
    } catch {
      // Fall through to practice slots.
    }
  }

  const practice = fixtureFounderAvailabilitySlots().filter((s) => !reserved.has(s.start));
  return { slots: practice, mode: "practice" };
}