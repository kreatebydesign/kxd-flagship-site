import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { defaultFieldAuthority } from "./authority.ts";
import {
  isPublishBlockedDraftMismatch,
  resolvePublicationState,
} from "./publication-workflow.ts";
import type { CalendarEventRecord } from "./types.ts";

function fixture(partial: Partial<CalendarEventRecord> = {}): CalendarEventRecord {
  return {
    id: 1,
    clientId: 1,
    eventKey: "manual-test",
    titleOverride: null,
    sourceTitle: "Test",
    summary: null,
    description: null,
    eventType: "school",
    sourceEventType: null,
    startsOn: "2027-03-01",
    endsOn: null,
    timezone: "America/New_York",
    allDay: true,
    status: "draft",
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

describe("publication workflow", () => {
  it("detects draft + website flag mismatch", () => {
    assert.equal(isPublishBlockedDraftMismatch(fixture()), true);
    assert.equal(isPublishBlockedDraftMismatch(fixture({ status: "scheduled" })), false);
  });

  it("save preserves draft and listing flags on mismatched rows", () => {
    const row = fixture();
    const next = resolvePublicationState({
      existing: row,
      form: { status: "draft", listedOnWebsite: true },
      intent: "save",
      sourceLocked: false,
    });
    assert.equal(next.status, "draft");
    assert.equal(next.listedOnWebsite, true);
  });

  it("publish sets scheduled + listed explicitly", () => {
    const next = resolvePublicationState({
      existing: fixture(),
      form: {},
      intent: "publish",
      sourceLocked: false,
    });
    assert.equal(next.status, "scheduled");
    assert.equal(next.listedOnWebsite, true);
  });

  it("unpublish clears listing without deleting workflow", () => {
    const next = resolvePublicationState({
      existing: fixture({ status: "scheduled", listedOnWebsite: true }),
      form: {},
      intent: "unpublish",
      sourceLocked: false,
    });
    assert.equal(next.listedOnWebsite, false);
    assert.equal(next.status, "scheduled");
  });

  it("cancelled events stay excluded from publish", () => {
    const next = resolvePublicationState({
      existing: fixture({ status: "cancelled", listedOnWebsite: false }),
      form: {},
      intent: "publish",
      sourceLocked: true,
    });
    assert.equal(next.status, "cancelled");
    assert.equal(next.listedOnWebsite, false);
  });
});