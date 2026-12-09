import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { defaultFieldAuthority } from "./authority.ts";
import { toPublicCalendarEvent } from "./parse.ts";
import {
  eventAttention,
  isEligibleForPublicCalendar,
  websitePublishStatusLabel,
} from "./presentation.ts";
import type { CalendarEventRecord } from "./types.ts";

function fixture(partial: Partial<CalendarEventRecord> = {}): CalendarEventRecord {
  return {
    id: 44,
    clientId: 1,
    eventKey: "manual-test",
    titleOverride: "Test",
    sourceTitle: "Test",
    summary: null,
    description: "Body",
    eventType: "school",
    sourceEventType: null,
    startsOn: "2027-03-01",
    endsOn: "2027-03-01",
    timezone: "America/New_York",
    allDay: true,
    status: "scheduled",
    listedOnWebsite: true,
    featured: false,
    locationId: null,
    venueName: "AMP",
    venueCity: null,
    venueState: null,
    venueAddress: null,
    sourceSystem: "manual",
    sourceExternalId: null,
    sourceUrl: null,
    sourceLastSyncedAt: null,
    sourcePresence: "present",
    fieldAuthority: defaultFieldAuthority("manual"),
    parentEventId: null,
    relationshipKind: "none",
    practiceNotes: null,
    registrationGuidance: null,
    registrationPriceCents: null,
    supportPriceCents: null,
    transportationPriceCents: null,
    newTiresPriceCents: null,
    otherServiceName: null,
    otherServicePriceCents: null,
    activityLog: [],
    createdBy: null,
    updatedBy: null,
    createdAt: null,
    updatedAt: null,
    ...partial,
  };
}

describe("public calendar publish projection", () => {
  it("excludes draft rows even when website visibility is enabled until explicit publish", () => {
    const row = fixture({ status: "draft", listedOnWebsite: true });
    assert.equal(isEligibleForPublicCalendar(row), false);
    assert.equal(toPublicCalendarEvent(row), null);
    assert.equal(eventAttention(row), "publish_blocked_draft");
    assert.equal(websitePublishStatusLabel(row), "Draft · not on website yet");
  });

  it("includes scheduled rows with website visibility", () => {
    const row = fixture({ status: "scheduled", listedOnWebsite: true });
    assert.equal(isEligibleForPublicCalendar(row), true);
    assert.ok(toPublicCalendarEvent(row));
    assert.equal(websitePublishStatusLabel(row), "On website");
  });
});