/**
 * Run: npx tsx --test lib/calendar/venue-registry.test.ts
 */
import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  findCalendarVenueById,
  listCalendarVenueStates,
  listCalendarVenueTracks,
  matchCalendarVenueFromFields,
} from "./venue-registry.ts";

describe("calendar venue registry", () => {
  it("lists US states from curated venues", () => {
    const states = listCalendarVenueStates();
    assert.ok(states.includes("GA"));
    assert.ok(states.includes("FL"));
  });

  it("filters tracks by state and city", () => {
    const tracks = listCalendarVenueTracks({ state: "GA", city: "Dawsonville" });
    assert.equal(tracks.length, 1);
    assert.equal(tracks[0]?.trackName, "Atlanta Motorsports Park");
  });

  it("matches persisted fields to registry id", () => {
    const venue = findCalendarVenueById("sebring-international-raceway-sebring-fl");
    assert.ok(venue);
    const matched = matchCalendarVenueFromFields({
      venueName: venue!.trackName,
      venueCity: venue!.city,
      venueState: venue!.state,
    });
    assert.equal(matched?.id, venue!.id);
  });
});