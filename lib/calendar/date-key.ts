/** Date-only keys for calendar filters (YYYY-MM-DD in an IANA timezone). */

export const DEFAULT_CLIENT_CALENDAR_TIMEZONE = "America/New_York";

export function calendarDateKeyInTimeZone(date: Date, timeZone: string): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(date);
}

export function calendarTodayDateKey(timeZone: string = DEFAULT_CLIENT_CALENDAR_TIMEZONE): string {
  return calendarDateKeyInTimeZone(new Date(), timeZone);
}