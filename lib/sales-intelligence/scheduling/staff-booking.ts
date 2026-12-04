import "server-only";

export type StaffBookingSlot = {
  start: string;
  end: string;
  label: string;
};

export type StaffBookingRequest = {
  leadId: number;
  prospectEmail: string;
  prospectName: string;
  companyName: string;
  slotStart: string;
  slotEnd: string;
  meetingType: "discovery";
  durationMinutes: 30 | 45 | 60;
  notes?: string | null;
};

export type StaffBookingResult =
  | {
      ok: true;
      mode: "simulated" | "live";
      calendarEventId: string | null;
      meetLink: string | null;
      message: string;
    }
  | { ok: false; code: string; message: string };

/**
 * Founder meeting booking from staff prospects.
 * Live Google writes require KXD_SALES_BOOKING_LIVE=1 and verified calendar credentials.
 */
export async function bookFounderMeetingFromStaff(
  request: StaffBookingRequest,
): Promise<StaffBookingResult> {
  if (!request.prospectEmail?.trim() || !request.slotStart?.trim()) {
    return {
      ok: false,
      code: "invalid_input",
      message: "Prospect email and time slot are required.",
    };
  }

  const live = process.env.KXD_SALES_BOOKING_LIVE === "1";
  if (!live) {
    return {
      ok: true,
      mode: "simulated",
      calendarEventId: null,
      meetLink: null,
      message:
        "Booking recorded in simulation mode. No calendar event was created. Matt will confirm when live calendar booking is enabled.",
    };
  }

  return {
    ok: false,
    code: "live_not_wired",
    message:
      "Live calendar booking is authorized but not yet wired in this release candidate. Use simulation mode or operator scheduling.",
  };
}

/** Fixture availability for UI development and offline verification. */
export function fixtureFounderAvailabilitySlots(
  baseDate = new Date(),
): StaffBookingSlot[] {
  const d = new Date(baseDate);
  d.setHours(10, 0, 0, 0);
  const slots: StaffBookingSlot[] = [];
  for (let i = 0; i < 3; i += 1) {
    const start = new Date(d.getTime() + i * 24 * 60 * 60 * 1000);
    const end = new Date(start.getTime() + 30 * 60 * 1000);
    slots.push({
      start: start.toISOString(),
      end: end.toISOString(),
      label: start.toLocaleString("en-US", {
        weekday: "short",
        month: "short",
        day: "numeric",
        hour: "numeric",
        minute: "2-digit",
      }),
    });
  }
  return slots;
}