import "server-only";

import type { SalesBookingProviderMode } from "../booking-states";

export type ProviderBookingOutcome = {
  ok: true;
  calendarEventId: string;
  meetLink: string | null;
  mode: SalesBookingProviderMode;
} | {
  ok: false;
  code: string;
  message: string;
};

/**
 * Isolated test adapter — persists verified provider ids without calling Google.
 */
export function runTestBookingProvider(input: {
  bookingId: number;
  slotStart: string;
}): ProviderBookingOutcome {
  return {
    ok: true,
    mode: "test",
    calendarEventId: `test-booking-${input.bookingId}-${input.slotStart}`,
    meetLink: null,
  };
}