import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { calendarDateKeyInTimeZone, calendarTodayDateKey } from "./date-key.ts";

describe("calendar date keys", () => {
  it("uses America/New_York for Eastern calendar today boundaries", () => {
    const utcEvening = new Date("2026-12-10T04:00:00Z");
    assert.equal(calendarDateKeyInTimeZone(utcEvening, "America/New_York"), "2026-12-09");
    const easternMorning = new Date("2026-12-10T15:00:00Z");
    assert.equal(calendarDateKeyInTimeZone(easternMorning, "America/New_York"), "2026-12-10");
  });

  it("calendarTodayDateKey returns a YYYY-MM-DD string", () => {
    assert.match(calendarTodayDateKey("America/New_York"), /^\d{4}-\d{2}-\d{2}$/);
  });
});