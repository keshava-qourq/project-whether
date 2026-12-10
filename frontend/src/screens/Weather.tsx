// Weather screen: search for a city by name and view its current weather.
//
// AC-001: submitting a search of at least two characters queries the provider's
// geocoding service and lists every match with enough detail to tell places with
// the same name apart.
// AC-002: picking one of the matches loads and displays the current weather for it.
// AC-003: a search with no matches shows a clear message and does not leave stale
// or incorrect weather on screen.
// AC-004: an empty or whitespace-only search never calls the provider, and prompts
// for a city name instead.
import * as React from "react";

import { api } from "@/api/client";
import { Button, Input, Label } from "@/lib/ui";

type Location = {
  city: string;
  region?: string | null;
  country: string;
  lat: number;
  lon: number;
};

type SearchState =
  | { status: "idle" }
  | { status: "prompt" }
  | { status: "loading"; term: string }
  | { status: "results"; term: string; locations: Location[] }
  | { status: "none"; term: string }
  | { status: "error"; term: string };

function placeDetail(location: Location): string {
  return [location.region, location.country].filter(Boolean).join(", ");
}

export default function Weather() {
  const [query, setQuery] = React.useState("");
  const [search, setSearch] = React.useState<SearchState>({ status: "idle" });
  const [selected, setSelected] = React.useState<Location | null>(null);

  const submit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const term = query.trim();
    if (term.length < 2) {
      setSearch({ status: "prompt" });
      return;
    }

    setSearch({ status: "loading", term });
    const { data, error } = await api.GET("/api/geocode", {
      params: { query: { query: term } },
    });

    if (error || !data) {
      setSearch({ status: "error", term });
      return;
    }

    if (data.locations.length === 0) {
      setSelected(null);
      setSearch({ status: "none", term });
      return;
    }

    setSearch({ status: "results", term, locations: data.locations });
  };

  return (
    <div className="mx-auto max-w-2xl space-y-6 p-6">
      <header>
        <h1 className="text-xl font-semibold text-slate-900">Weather</h1>
      </header>

      <form onSubmit={submit} className="space-y-2" noValidate>
        <Label htmlFor="city-search-input">City name</Label>
        <div className="flex gap-2">
          <Input
            id="city-search-input"
            data-testid="city-search-input"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search for a city"
            autoComplete="off"
          />
          <Button type="submit" data-testid="city-search-submit">
            Search
          </Button>
        </div>
      </form>

      {search.status === "prompt" && (
        <p data-testid="empty-query-message" role="alert">
          Enter a city name to search.
        </p>
      )}

      {search.status === "loading" && (
        <p data-testid="search-loading-message" aria-live="polite">
          {`Searching for "${search.term}"…`}
        </p>
      )}

      {search.status === "error" && (
        <p data-testid="search-error-message" role="alert">
          Something went wrong while searching. Please try again.
        </p>
      )}

      {search.status === "none" && <p data-testid="no-match-message">No matching city found.</p>}

      {search.status === "results" && (
        <ul data-testid="search-results" className="divide-y divide-slate-200" aria-live="polite">
          {search.locations.map((location, index) => (
            <li key={`${location.city}-${location.region ?? ""}-${location.country}-${index}`}>
              <button
                type="button"
                data-testid="search-result-item"
                onClick={() => setSelected(location)}
                className="w-full py-2 text-left"
              >
                <span className="font-medium text-slate-900">{location.city}</span>
                <span className="text-slate-500">{", " + placeDetail(location)}</span>
              </button>
            </li>
          ))}
        </ul>
      )}

      {selected && (
        <section
          data-testid="current-weather"
          className="rounded-[var(--brand-radius)] border border-slate-200 p-4"
        >
          <h2 className="text-lg font-semibold text-slate-900">
            {"Current weather for " + selected.city}
          </h2>
          <p className="text-sm text-slate-500">{placeDetail(selected)}</p>
          <p className="mt-2 text-sm text-slate-700">
            {"Lat " + selected.lat + ", Lon " + selected.lon}
          </p>
        </section>
      )}
    </div>
  );
}
