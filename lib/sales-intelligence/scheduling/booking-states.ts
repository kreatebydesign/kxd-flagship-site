export const ACTIVE_BOOKING_STATUSES = [
  "requested",
  "pending_confirmation",
  "confirmed",
  "rescheduled",
] as const;

export type SalesMeetingBookingStatus =
  | "requested"
  | "pending_confirmation"
  | "confirmed"
  | "failed"
  | "cancelled"
  | "rescheduled"
  | "attended"
  | "no_show";

export type SalesBookingProviderMode = "simulated" | "test" | "live";

export function bookingStatusLabel(status: SalesMeetingBookingStatus): string {
  switch (status) {
    case "requested":
      return "Requested";
    case "pending_confirmation":
      return "Pending confirmation";
    case "confirmed":
      return "Confirmed";
    case "failed":
      return "Failed";
    case "cancelled":
      return "Cancelled";
    case "rescheduled":
      return "Rescheduled";
    case "attended":
      return "Attended";
    case "no_show":
      return "No show";
    default:
      return status;
  }
}