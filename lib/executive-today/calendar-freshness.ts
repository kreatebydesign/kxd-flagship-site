/**
 * Founder-facing calendar connection / observation copy for Today.
 * No credentials. Failures stay visible; distinction is config vs provider error.
 */

export interface CalendarFreshnessInput {
  calendarAvailable: boolean;
  calendarFailureMessage: string | null;
  calendarObservedAt: string | null;
}

function normalizedFailure(msg: string | null): string {
  return (msg ?? "").trim().toLowerCase();
}

/** True when OAuth env / refresh token is not connected (not a transient API error). */
export function isCalendarNotConnectedMessage(calendarFailureMessage: string | null): boolean {
  const msg = normalizedFailure(calendarFailureMessage);
  if (!msg) return true;
  return (
    msg.includes("not connected") ||
    msg.includes("missing:") ||
    msg.includes("not fully configured") ||
    msg.includes("invalid_config")
  );
}

export function buildCalendarFreshnessLabel(input: CalendarFreshnessInput): string {
  if (input.calendarAvailable) {
    return input.calendarObservedAt
      ? "Calendar observed for today"
      : "Calendar connected";
  }

  if (isCalendarNotConnectedMessage(input.calendarFailureMessage)) {
    return "Google Calendar is not connected — add studio calendar credentials to see today's schedule. Work intelligence is still active.";
  }

  const msg = normalizedFailure(input.calendarFailureMessage);
  if (
    msg.includes("authorization") ||
    msg.includes("authentication") ||
    msg.includes("invalid_grant")
  ) {
    return "Google Calendar access needs to be renewed — update the refresh token after reconnecting. Work intelligence is still active.";
  }

  return "Today's calendar could not be read — timed commitments may be missing. Work intelligence is still active.";
}

export function buildScheduleEmptyMessage(input: {
  calendarAvailable: boolean;
  calendarFailureMessage: string | null;
}): string {
  if (input.calendarAvailable) {
    return "Spacious — nothing timed is competing for you.";
  }
  if (isCalendarNotConnectedMessage(input.calendarFailureMessage)) {
    return "No Google Calendar connection — connect the studio calendar to surface timed commitments here.";
  }
  return "Calendar could not be loaded — events for today may be missing below.";
}

export function buildDayShapeCalendarLine(input: {
  calendarAvailable: boolean;
  calendarFailureMessage: string | null;
}): string {
  if (input.calendarAvailable !== false) {
    return "Schedule quiet for now — your time is still yours.";
  }
  if (isCalendarNotConnectedMessage(input.calendarFailureMessage)) {
    return "No calendar connection — open hours are unverified until Google Calendar is connected.";
  }
  return "Calendar read failed — treat today's open time as unverified until connection is restored.";
}