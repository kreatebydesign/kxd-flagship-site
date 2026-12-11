"use client";

import { useMemo, useState } from "react";
import {
  findCalendarVenueById,
  listCalendarVenueCities,
  listCalendarVenueStates,
  listCalendarVenueTracks,
  matchCalendarVenueFromFields,
} from "@/lib/calendar/venue-registry";

type VenuePatch = {
  venueName: string;
  venueCity: string;
  venueState: string;
};

type Props = {
  venueName: string;
  venueCity: string;
  venueState: string;
  disabled?: boolean;
  onPatch: (patch: Partial<VenuePatch>) => void;
};

const CUSTOM_REGISTRY_ID = "__custom__";

export function CalendarVenueSelector({
  venueName,
  venueCity,
  venueState,
  disabled,
  onPatch,
}: Props) {
  const matched = useMemo(
    () => matchCalendarVenueFromFields({ venueName, venueCity, venueState }),
    [venueName, venueCity, venueState],
  );
  const initialMode: "registry" | "custom" = matched ? "registry" : "custom";
  const [mode, setMode] = useState<"registry" | "custom">(initialMode);
  const [registryVenueId, setRegistryVenueId] = useState(
    () => matched?.id ?? "",
  );
  const [stateFilter, setStateFilter] = useState(() => matched?.state ?? venueState.trim().toUpperCase());
  const [cityFilter, setCityFilter] = useState(() => matched?.city ?? venueCity.trim());
  const [trackQuery, setTrackQuery] = useState("");

  const states = listCalendarVenueStates();
  const cities = stateFilter ? listCalendarVenueCities(stateFilter) : [];
  const tracks = useMemo(() => {
    const base = listCalendarVenueTracks({
      state: stateFilter || undefined,
      city: cityFilter || undefined,
    });
    const q = trackQuery.trim().toLowerCase();
    if (!q) return base;
    return base.filter(
      (v) =>
        v.trackName.toLowerCase().includes(q) ||
        v.city.toLowerCase().includes(q),
    );
  }, [stateFilter, cityFilter, trackQuery]);

  function selectRegistryVenue(id: string) {
    if (id === CUSTOM_REGISTRY_ID) {
      setMode("custom");
      setRegistryVenueId("");
      return;
    }
    const venue = findCalendarVenueById(id);
    if (!venue) return;
    setMode("registry");
    setRegistryVenueId(venue.id);
    setStateFilter(venue.state);
    setCityFilter(venue.city);
    setTrackQuery("");
    onPatch({
      venueName: venue.trackName,
      venueCity: venue.city,
      venueState: venue.state,
    });
  }

  function onStateChange(nextState: string) {
    setStateFilter(nextState);
    setCityFilter("");
    setRegistryVenueId("");
    setTrackQuery("");
    if (mode === "registry") {
      onPatch({ venueState: nextState, venueCity: "", venueName: "" });
    }
  }

  function onCityChange(nextCity: string) {
    setCityFilter(nextCity);
    setRegistryVenueId("");
    setTrackQuery("");
    if (mode === "registry") {
      onPatch({ venueCity: nextCity, venueName: "" });
    }
  }

  return (
    <div className="kxd-cal-venue-selector">
      <div className="kxd-inv-form__grid">
        <label className="kxd-inv-field">
          <span className="kxd-inv-field__label">State</span>
          <input
            className="kxd-inv-input"
            list="kxd-cal-venue-states"
            value={mode === "registry" ? stateFilter : venueState}
            onChange={(e) => {
              const v = e.target.value.trim().toUpperCase();
              if (mode === "custom") {
                onPatch({ venueState: v });
              } else {
                onStateChange(v);
              }
            }}
            disabled={disabled}
            placeholder="Search state"
            autoComplete="off"
          />
          <datalist id="kxd-cal-venue-states">
            {states.map((s) => (
              <option key={s} value={s} />
            ))}
          </datalist>
        </label>
        <label className="kxd-inv-field">
          <span className="kxd-inv-field__label">City</span>
          <input
            className="kxd-inv-input"
            list={mode === "registry" ? "kxd-cal-venue-cities" : undefined}
            value={mode === "registry" ? cityFilter : venueCity}
            onChange={(e) => {
              const v = e.target.value;
              if (mode === "custom") {
                onPatch({ venueCity: v });
              } else {
                onCityChange(v);
              }
            }}
            disabled={disabled || (mode === "registry" && !stateFilter)}
            placeholder="Search city"
            autoComplete="off"
          />
          {mode === "registry" ? (
            <datalist id="kxd-cal-venue-cities">
              {cities.map((c) => (
                <option key={c} value={c} />
              ))}
            </datalist>
          ) : null}
        </label>
      </div>

      {mode === "registry" ? (
        <>
          <label className="kxd-inv-field kxd-inv-field--wide">
            <span className="kxd-inv-field__label">Track</span>
            <span className="kxd-inv-field__hint">
              Pick a curated venue or switch to custom entry for tracks not in the registry yet.
            </span>
            <input
              className="kxd-inv-input"
              value={trackQuery}
              onChange={(e) => setTrackQuery(e.target.value)}
              disabled={disabled}
              placeholder="Filter tracks"
              autoComplete="off"
            />
          </label>
          <label className="kxd-inv-field kxd-inv-field--wide">
            <span className="kxd-inv-field__label">Selected track</span>
            <select
              className="kxd-inv-input"
              value={registryVenueId || ""}
              onChange={(e) => selectRegistryVenue(e.target.value)}
              disabled={disabled}
            >
              <option value="">Choose a track…</option>
              {tracks.map((v) => (
                <option key={v.id} value={v.id}>
                  {v.trackName} ({v.city}, {v.state})
                </option>
              ))}
              <option value={CUSTOM_REGISTRY_ID}>Enter custom venue…</option>
            </select>
          </label>
        </>
      ) : (
        <>
          <button
            type="button"
            className="kxd-cal-venue-selector__switch"
            onClick={() => {
              setMode("registry");
              const m = matchCalendarVenueFromFields({ venueName, venueCity, venueState });
              if (m) {
                selectRegistryVenue(m.id);
              }
            }}
            disabled={disabled}
          >
            Choose from curated venues
          </button>
          <label className="kxd-inv-field kxd-inv-field--wide">
            <span className="kxd-inv-field__label">Venue name</span>
            <input
              className="kxd-inv-input"
              value={venueName}
              onChange={(e) => onPatch({ venueName: e.target.value })}
              disabled={disabled}
              placeholder="Track or venue name"
            />
          </label>
        </>
      )}
    </div>
  );
}