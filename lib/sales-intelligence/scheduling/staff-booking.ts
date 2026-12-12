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