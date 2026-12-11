/**
 * Canonical Primal calendar venues (keep in sync with primal-motorsports-platform
 * lib/public/calendar/venue-registry.ts).
 */

export type CalendarVenueRegistryEntry = {
  id: string;
  trackName: string;
  city: string;
  state: string;
  country: string;
  active: boolean;
};

export const CALENDAR_VENUE_REGISTRY: CalendarVenueRegistryEntry[] = [
  {
    id: "atlanta-motorsports-park-dawsonville-ga",
    trackName: "Atlanta Motorsports Park",
    city: "Dawsonville",
    state: "GA",
    country: "US",
    active: true,
  },
  {
    id: "barber-motorsports-park-birmingham-al",
    trackName: "Barber Motorsports Park",
    city: "Birmingham",
    state: "AL",
    country: "US",
    active: true,
  },
  {
    id: "carolina-motorsports-park-kershaw-sc",
    trackName: "Carolina Motorsports Park",
    city: "Kershaw",
    state: "SC",
    country: "US",
    active: true,
  },
  {
    id: "daytona-international-speedway-daytona-beach-fl",
    trackName: "Daytona International Speedway",
    city: "Daytona Beach",
    state: "FL",
    country: "US",
    active: true,
  },
  {
    id: "homestead-miami-speedway-homestead-fl",
    trackName: "Homestead-Miami Speedway",
    city: "Homestead",
    state: "FL",
    country: "US",
    active: true,
  },
  {
    id: "michelin-raceway-road-atlanta-braselton-ga",
    trackName: "Michelin Raceway Road Atlanta",
    city: "Braselton",
    state: "GA",
    country: "US",
    active: true,
  },
  {
    id: "road-america-plymouth-wi",
    trackName: "Road America",
    city: "Plymouth",
    state: "WI",
    country: "US",
    active: true,
  },
  {
    id: "roebling-road-raceway-bloomingdale-ga",
    trackName: "Roebling Road Raceway",
    city: "Bloomingdale",
    state: "GA",
    country: "US",
    active: true,
  },
  {
    id: "sebring-international-raceway-sebring-fl",
    trackName: "Sebring International Raceway",
    city: "Sebring",
    state: "FL",
    country: "US",
    active: true,
  },
  {
    id: "sonoma-raceway-sonoma-ca",
    trackName: "Sonoma Raceway",
    city: "Sonoma",
    state: "CA",
    country: "US",
    active: true,
  },
  {
    id: "virginia-international-raceway-alton-va",
    trackName: "Virginia International Raceway",
    city: "Alton",
    state: "VA",
    country: "US",
    active: true,
  },
  {
    id: "watkins-glen-international-watkins-glen-ny",
    trackName: "Watkins Glen International",
    city: "Watkins Glen",
    state: "NY",
    country: "US",
    active: true,
  },
];

function compareLabel(a: string, b: string): number {
  return a.localeCompare(b, undefined, { sensitivity: "base" });
}

export function listActiveCalendarVenues(): CalendarVenueRegistryEntry[] {
  return CALENDAR_VENUE_REGISTRY.filter((v) => v.active);
}

export function listCalendarVenueStates(): string[] {
  const states = new Set(listActiveCalendarVenues().map((v) => v.state));
  return [...states].sort(compareLabel);
}

export function listCalendarVenueCities(state: string): string[] {
  const normalized = state.trim().toUpperCase();
  const cities = new Set(
    listActiveCalendarVenues()
      .filter((v) => v.state.toUpperCase() === normalized)
      .map((v) => v.city),
  );
  return [...cities].sort(compareLabel);
}

export function listCalendarVenueTracks(input?: {
  state?: string;
  city?: string;
}): CalendarVenueRegistryEntry[] {
  const state = input?.state?.trim().toUpperCase();
  const city = input?.city?.trim().toLowerCase();
  return listActiveCalendarVenues()
    .filter((v) => {
      if (state && v.state.toUpperCase() !== state) return false;
      if (city && v.city.toLowerCase() !== city) return false;
      return true;
    })
    .sort((a, b) => compareLabel(a.trackName, b.trackName));
}

export function findCalendarVenueById(id: string): CalendarVenueRegistryEntry | undefined {
  const token = id.trim().toLowerCase();
  return listActiveCalendarVenues().find((v) => v.id.toLowerCase() === token);
}

export function matchCalendarVenueFromFields(input: {
  venueName: string;
  venueCity: string;
  venueState: string;
}): CalendarVenueRegistryEntry | undefined {
  const name = input.venueName.trim().toLowerCase();
  const city = input.venueCity.trim().toLowerCase();
  const state = input.venueState.trim().toUpperCase();
  return listActiveCalendarVenues().find(
    (v) =>
      v.trackName.toLowerCase() === name &&
      v.city.toLowerCase() === city &&
      v.state.toUpperCase() === state,
  );
}