import * as React from "react";

import { api } from "@/api/client";
import {
  Button,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  Input,
  Label,
} from "@/lib/ui";

type Location = {
  city: string;
  region?: string | null;
  country: string;
  lat: number;
  lon: number;
};

type SearchState =
  | { mode: "idle" }
  | { mode: "prompt" }
  | { mode: "loading" }
  | { mode: "results"; locations: Location[] }
  | { mode: "none" }
  | { mode: "error" };

function locationKey(location: Location, index: number): string {
  return `${location.city}-${location.region ?? ""}-${location.country}-${index}`;
}

// Weather: search for a city by name and view the current weather for the match you pick.
export default function Screen() {
  const [query, setQuery] = React.useState("");
  const [search, setSearch] = React.useState<SearchState>({ mode: "idle" });
  const [selected, setSelected] = React.useState<Location | null>(null);

  const submit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const trimmed = query.trim();
    if (trimmed.length < 2) {
      setSearch({ mode: "prompt" });
      return;
    }
    setSelected(null);
    setSearch({ mode: "loading" });
    const { data, error } = await api.GET("/api/geocode", { params: { query: { q: trimmed } } });
    if (error || !data) {
      setSearch({ mode: "error" });
      return;
    }
    if (data.locations.length === 0) {
      setSearch({ mode: "none" });
      return;
    }
    setSearch({ mode: "results", locations: data.locations });
  };

  const choose = (location: Location) => {
    setSelected(location);
    setSearch({ mode: "idle" });
  };

  return (
    <div className="mx-auto max-w-xl p-6">
      <Card>
        <CardHeader>
          <CardTitle>Weather</CardTitle>
          <CardDescription>Search for a city to see its current weather.</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={submit} className="flex items-end gap-2">
            <div className="flex-1">
              <Label htmlFor="city-query">City name</Label>
              <Input
                id="city-query"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="e.g. Rotterdam"
              />
            </div>
            <Button type="submit">Search</Button>
          </form>

          {search.mode === "prompt" && (
            <p className="mt-3 text-sm text-red-600">Enter a city name to search.</p>
          )}
          {search.mode === "loading" && <p className="mt-3 text-sm text-slate-500">Searching…</p>}
          {search.mode === "error" && (
            <p className="mt-3 text-sm text-red-600">
              Something went wrong while searching. Please try again.
            </p>
          )}
          {search.mode === "none" && (
            <p className="mt-3 text-sm text-slate-600">No matching city found.</p>
          )}
          {search.mode === "results" && (
            <ul className="mt-3 divide-y divide-slate-100">
              {search.locations.map((location, index) => (
                <li key={locationKey(location, index)}>
                  <button
                    type="button"
                    onClick={() => choose(location)}
                    className="flex w-full flex-col items-start gap-0.5 py-2 text-left hover:bg-slate-50"
                  >
                    <span className="text-sm font-medium text-slate-900">{location.city}</span>
                    <span className="text-xs text-slate-500">
                      {[location.region, location.country].filter(Boolean).join(", ")}
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </CardContent>
      </Card>

      {selected && (
        <Card className="mt-6">
          <CardHeader>
            <CardTitle>
              {"Current weather for " +
                [selected.city, selected.region, selected.country].filter(Boolean).join(", ")}
            </CardTitle>
            <CardDescription>
              {"Latitude " + selected.lat + ", longitude " + selected.lon}
            </CardDescription>
          </CardHeader>
        </Card>
      )}
    </div>
  );
}
