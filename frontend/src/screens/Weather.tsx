import * as React from "react";

import { api } from "@/api/client";
import {
  addFavorite,
  isFavorite,
  loadFavorites,
  removeFavorite,
  type FavoriteCity,
} from "@/lib/favorites";
import { requestGeolocation } from "@/lib/geolocation";
import { formatTemp, formatWind, initialUnit, saveUnit, type Unit } from "@/lib/temperature";
import {
  Button,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  Empty,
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

function favoriteItemKey(location: FavoriteCity): string {
  return `${location.city}-${location.region ?? ""}-${location.country}-${location.lat}-${location.lon}`;
}

type CurrentWeather = {
  city: string;
  temperature: number;
  feelsLike: number;
  humidity: number;
  windSpeed: number;
  conditionIcon: string;
  conditionDescription: string;
};

type WeatherState =
  | { mode: "idle" }
  | { mode: "loading" }
  | { mode: "error" }
  | { mode: "success"; data: CurrentWeather };

type ForecastDay = {
  day: string;
  icon: string;
  high: number;
  low: number;
};

type ForecastHour = {
  time: string;
  icon: string;
  temp: number;
};

type ForecastState =
  | { mode: "idle" }
  | { mode: "loading" }
  | { mode: "error" }
  | { mode: "success"; days: ForecastDay[]; hours: ForecastHour[] };

// Weather: search for a city by name and view the current weather for the match you pick.
export default function Screen() {
  const [query, setQuery] = React.useState("");
  const [search, setSearch] = React.useState<SearchState>({ mode: "idle" });
  const [selected, setSelected] = React.useState<Location | null>(null);
  const [unit, setUnit] = React.useState<Unit>(() => initialUnit());
  const [weather, setWeather] = React.useState<WeatherState>({ mode: "idle" });
  const [forecast, setForecast] = React.useState<ForecastState>({ mode: "idle" });
  const [favorited, setFavorited] = React.useState(false);
  // AC-021: restore the favorites list from browser-local storage when the app loads.
  const [favorites, setFavorites] = React.useState<FavoriteCity[]>(() => loadFavorites());

  const loadWeather = React.useCallback(async (location: Location) => {
    setWeather({ mode: "loading" });
    const { data, error } = await api.GET("/api/weather", {
      params: { query: { lat: location.lat, lon: location.lon } },
    });
    if (error || !data || !("temperature" in data)) {
      setWeather({ mode: "error" });
      return;
    }
    setWeather({
      mode: "success",
      data: {
        city: data.city,
        temperature: data.temperature,
        feelsLike: data.feelsLike,
        humidity: data.humidity,
        windSpeed: data.windSpeed,
        conditionIcon: data.conditionIcon,
        conditionDescription: data.conditionDescription,
      },
    });
  }, []);

  const loadForecast = React.useCallback(async (location: Location) => {
    setForecast({ mode: "loading" });
    const { data, error } = await api.GET("/api/forecast", {
      params: { query: { lat: location.lat, lon: location.lon } },
    });
    if (error || !data || !("daily" in data)) {
      setForecast({ mode: "error" });
      return;
    }
    setForecast({
      mode: "success",
      days: data.daily.map((day) => ({
        day: day.day,
        icon: day.icon,
        high: day.high,
        low: day.low,
      })),
      hours: data.hourly.map((hour) => ({
        time: hour.time,
        icon: hour.icon,
        temp: hour.temp,
      })),
    });
  }, []);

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

  const chooseUnit = (next: Unit) => {
    setUnit(next);
    saveUnit(next);
  };

  // AC-023: on load, ask for geolocation permission and, if granted, show the
  // detected location's weather and forecasts straight away.
  // AC-024/AC-025: declined, unsupported or failed lookups are not surfaced as
  // errors -- the search form below stays available either way.
  React.useEffect(() => {
    requestGeolocation((coords) => {
      const location: Location = {
        city: "Current location",
        region: null,
        country: "",
        lat: coords.lat,
        lon: coords.lon,
      };
      setSelected(location);
      setSearch({ mode: "idle" });
      setFavorited(isFavorite(location));
      void loadWeather(location);
      void loadForecast(location);
    });
    // Runs once on mount: requesting geolocation again on every re-render would
    // re-prompt the user and refetch data they already have.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const choose = (location: Location) => {
    setSelected(location);
    setSearch({ mode: "idle" });
    setFavorited(isFavorite(location));
    void loadWeather(location);
    void loadForecast(location);
  };

  // AC-017: save the selected city as a favorite, in browser-local storage.
  // AC-018: saving an already-favorited city does not create a duplicate entry.
  const saveFavorite = () => {
    if (!selected) return;
    setFavorites(addFavorite(selected));
    setFavorited(true);
  };

  // AC-019: select a saved favorite to load its current weather and forecasts.
  const selectFavorite = (location: FavoriteCity) => {
    choose(location);
  };

  // AC-020: remove a city from favorites and from browser-local storage.
  const removeFavoriteCity = (location: FavoriteCity) => {
    setFavorites(removeFavorite(location));
    if (selected && favoriteItemKey(selected) === favoriteItemKey(location)) {
      setFavorited(false);
    }
  };

  return (
    <div className="mx-auto w-full max-w-xl p-4 sm:p-6 lg:max-w-4xl">
      <Card>
        <CardHeader>
          <CardTitle>Favorites</CardTitle>
          <CardDescription>Select a saved city to load its weather, or remove it.</CardDescription>
        </CardHeader>
        <CardContent>
          {favorites.length === 0 ? (
            <div data-testid="favorites-empty">
              <Empty
                title="No favorites yet"
                description='Search for a city and select "Save to favorites" to add it here.'
              />
            </div>
          ) : (
            <ul className="divide-y divide-slate-100" data-testid="favorites-list">
              {favorites.map((favorite) => {
                const key = favoriteItemKey(favorite);
                return (
                  <li key={key} className="flex items-center justify-between gap-2 py-2">
                    <button
                      type="button"
                      data-testid={`favorite-select-${key}`}
                      onClick={() => selectFavorite(favorite)}
                      className="min-h-11 min-w-0 flex-1 text-left hover:bg-slate-50"
                    >
                      <span className="block truncate text-sm font-medium text-slate-900">
                        {favorite.city}
                      </span>
                      <span className="block truncate text-xs text-slate-500">
                        {[favorite.region, favorite.country].filter(Boolean).join(", ")}
                      </span>
                    </button>
                    <Button
                      type="button"
                      variant="secondary"
                      size="md"
                      data-testid={`favorite-remove-${key}`}
                      onClick={() => removeFavoriteCity(favorite)}
                      className="shrink-0"
                    >
                      Remove
                    </Button>
                  </li>
                );
              })}
            </ul>
          )}
        </CardContent>
      </Card>

      <Card className="mt-6">
        <CardHeader>
          <CardTitle>Weather</CardTitle>
          <CardDescription>Search for a city to see its current weather.</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={submit} className="flex flex-col gap-2 sm:flex-row sm:items-end">
            <div className="flex-1">
              <Label htmlFor="city-query">City name</Label>
              <Input
                id="city-query"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="e.g. Rotterdam"
                className="min-h-11"
              />
            </div>
            <Button type="submit" className="min-h-11 w-full sm:w-auto">
              Search
            </Button>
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
                    className="flex min-h-11 w-full flex-col items-start justify-center gap-0.5 py-2 text-left hover:bg-slate-50"
                  >
                    <span className="truncate text-sm font-medium text-slate-900">
                      {location.city}
                    </span>
                    <span className="truncate text-xs text-slate-500">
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
          <CardContent>
            <div className="mb-4 flex flex-wrap items-center gap-2">
              <Button
                type="button"
                data-testid="favorite-btn"
                variant={favorited ? "secondary" : "primary"}
                size="md"
                disabled={favorited}
                onClick={saveFavorite}
                className="min-h-11"
              >
                {favorited ? "Saved to favorites" : "Save to favorites"}
              </Button>
            </div>
            <div className="mb-4 flex flex-wrap items-center gap-2">
              <span className="text-xs font-medium text-slate-500">Units</span>
              <Button
                type="button"
                variant={unit === "C" ? "primary" : "secondary"}
                size="md"
                onClick={() => chooseUnit("C")}
                className="min-h-11"
              >
                °C
              </Button>
              <Button
                type="button"
                variant={unit === "F" ? "primary" : "secondary"}
                size="md"
                onClick={() => chooseUnit("F")}
                className="min-h-11"
              >
                °F
              </Button>
            </div>

            {weather.mode === "loading" && (
              <p className="text-sm text-slate-500">Loading current weather…</p>
            )}

            {weather.mode === "error" && (
              <div className="flex flex-col items-start gap-2">
                <p className="text-sm text-red-600">
                  We could not load the current weather. Please try again.
                </p>
                <Button
                  type="button"
                  onClick={() => void loadWeather(selected)}
                  className="min-h-11"
                >
                  Retry
                </Button>
              </div>
            )}

            {weather.mode === "success" && (
              <div className="flex flex-col items-start gap-4 sm:flex-row">
                <img
                  src={`https://openweathermap.org/img/wn/${weather.data.conditionIcon}@2x.png`}
                  alt={weather.data.conditionDescription}
                  width={48}
                  height={48}
                />
                <dl className="grid grid-cols-2 gap-x-6 gap-y-1 text-sm sm:gap-x-10">
                  <dt className="text-slate-500">City</dt>
                  <dd className="font-medium text-slate-900">{weather.data.city}</dd>
                  <dt className="text-slate-500">Temperature</dt>
                  <dd className="font-medium text-slate-900">
                    {formatTemp(weather.data.temperature, unit)}
                  </dd>
                  <dt className="text-slate-500">Feels like</dt>
                  <dd className="font-medium text-slate-900">
                    {formatTemp(weather.data.feelsLike, unit)}
                  </dd>
                  <dt className="text-slate-500">Humidity</dt>
                  <dd className="font-medium text-slate-900">
                    {Math.round(weather.data.humidity)}%
                  </dd>
                  <dt className="text-slate-500">Wind</dt>
                  <dd className="font-medium text-slate-900">
                    {formatWind(weather.data.windSpeed, unit)}
                  </dd>
                  <dt className="text-slate-500">Conditions</dt>
                  <dd className="font-medium text-slate-900">
                    {weather.data.conditionDescription}
                  </dd>
                </dl>
              </div>
            )}
          </CardContent>
        </Card>
      )}

      {selected && (
        <Card className="mt-6">
          <CardHeader>
            <CardTitle>5-day forecast</CardTitle>
          </CardHeader>
          <CardContent>
            {forecast.mode === "loading" && (
              <p className="text-sm text-slate-500">Loading forecast…</p>
            )}

            {forecast.mode === "error" && (
              <div className="flex flex-col items-start gap-2">
                <p className="text-sm text-red-600">
                  We could not load the forecast. Please try again.
                </p>
                <Button
                  type="button"
                  onClick={() => void loadForecast(selected)}
                  className="min-h-11"
                >
                  Retry
                </Button>
              </div>
            )}

            {forecast.mode === "success" && (
              <ul className="grid grid-cols-3 gap-2 sm:grid-cols-5">
                {forecast.days.map((day, index) => (
                  <li
                    key={`${day.day}-${index}`}
                    className="flex min-h-11 flex-col items-center gap-1 rounded-md border border-slate-100 p-2 text-center"
                  >
                    <span className="text-xs font-medium text-slate-500">{day.day}</span>
                    <img
                      src={`https://openweathermap.org/img/wn/${day.icon}@2x.png`}
                      alt={day.day}
                      width={32}
                      height={32}
                    />
                    <span className="text-sm font-medium text-slate-900">
                      {formatTemp(day.high, unit)}
                    </span>
                    <span className="text-xs text-slate-500">{formatTemp(day.low, unit)}</span>
                  </li>
                ))}
              </ul>
            )}
          </CardContent>
        </Card>
      )}

      {selected && (
        <Card className="mt-6">
          <CardHeader>
            <CardTitle>24-hour forecast</CardTitle>
          </CardHeader>
          <CardContent>
            {forecast.mode === "loading" && (
              <p className="text-sm text-slate-500">Loading hourly forecast…</p>
            )}

            {forecast.mode === "error" && (
              <div className="flex flex-col items-start gap-2">
                <p className="text-sm text-red-600">
                  We could not load the hourly forecast. Please try again.
                </p>
                <Button
                  type="button"
                  onClick={() => void loadForecast(selected)}
                  className="min-h-11"
                >
                  Retry
                </Button>
              </div>
            )}

            {forecast.mode === "success" && (
              <ul
                className="flex gap-3 overflow-x-auto pb-2"
                style={{ scrollSnapType: "x proximity" }}
              >
                {forecast.hours.map((hour, index) => (
                  <li
                    key={`${hour.time}-${index}`}
                    className="flex min-w-[64px] flex-shrink-0 flex-col items-center gap-1 rounded-md border border-slate-100 p-2 text-center"
                    style={{ scrollSnapAlign: "start" }}
                  >
                    <span className="text-xs font-medium text-slate-500">{hour.time}</span>
                    <img
                      src={`https://openweathermap.org/img/wn/${hour.icon}@2x.png`}
                      alt={hour.time}
                      width={32}
                      height={32}
                    />
                    <span className="text-sm font-medium text-slate-900">
                      {formatTemp(hour.temp, unit)}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </CardContent>
        </Card>
      )}
    </div>
  );
}
