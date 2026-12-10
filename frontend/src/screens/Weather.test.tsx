import { act, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { api } from "@/api/client";
import Screen from "./Weather";

async function searchFor(term: string) {
  fireEvent.change(screen.getByLabelText("City name"), { target: { value: term } });
  await act(async () => {
    fireEvent.click(screen.getByRole("button", { name: "Search" }));
  });
}

const lisbonLocation = {
  city: "Lisbon",
  region: "Lisboa",
  country: "Portugal",
  lat: 38.7,
  lon: -9.1,
};

const lisbonWeather = {
  city: "Lisbon",
  temperature: 16,
  feelsLike: 15,
  humidity: 62,
  windSpeed: 14,
  conditionIcon: "02d",
  conditionDescription: "Partly cloudy",
};

const lisbonHours = Array.from({ length: 24 }, (_, index) => ({
  time: `${String(index).padStart(2, "0")}:00`,
  icon: "01d",
  temp: 25 + index,
}));

const lisbonForecast = {
  daily: [
    { day: "Mon", icon: "01d", high: 20, low: 10 },
    { day: "Tue", icon: "02d", high: 21, low: 11 },
    { day: "Wed", icon: "03d", high: 19, low: 9 },
    { day: "Thu", icon: "04d", high: 18, low: 8 },
    { day: "Fri", icon: "10d", high: 17, low: 7 },
  ],
  hourly: lisbonHours,
};

function mockApi({
  weatherImpl,
  forecastImpl,
}: {
  weatherImpl?: () => Promise<{ data?: unknown; error?: unknown }>;
  forecastImpl?: () => Promise<{ data?: unknown; error?: unknown }>;
} = {}) {
  return vi.spyOn(api, "GET").mockImplementation(async (path: string) => {
    if (path === "/api/geocode") {
      return {
        data: { locations: [lisbonLocation] },
        error: undefined,
        response: new Response(),
      } as never;
    }
    if (path === "/api/weather") {
      if (weatherImpl) {
        const result = await weatherImpl();
        return { ...result, response: new Response() } as never;
      }
      return {
        data: lisbonWeather,
        error: undefined,
        response: new Response(),
      } as never;
    }
    if (path === "/api/forecast") {
      if (forecastImpl) {
        const result = await forecastImpl();
        return { ...result, response: new Response() } as never;
      }
      return {
        data: lisbonForecast,
        error: undefined,
        response: new Response(),
      } as never;
    }
    throw new Error(`unexpected path ${path}`);
  });
}

describe("Weather screen", () => {
  beforeEach(() => {
    window.localStorage.clear();
    // Deterministic default unit (°C) for tests that do not care about locale;
    // the [AC-015] tests below override this to assert the locale-based default itself.
    vi.spyOn(window.navigator, "language", "get").mockReturnValue("en-GB");
  });

  afterEach(() => {
    vi.restoreAllMocks();
    delete (window.navigator as { geolocation?: unknown }).geolocation;
  });

  it("[AC-001] queries the provider and shows matching locations with enough detail to disambiguate", async () => {
    vi.spyOn(api, "GET").mockResolvedValue({
      data: {
        locations: [
          { city: "Portland", region: "Oregon", country: "United States", lat: 45.5, lon: -122.6 },
          { city: "Portland", region: "Maine", country: "United States", lat: 43.6, lon: -70.2 },
        ],
      },
      error: undefined,
      response: new Response(),
    } as never);

    render(<Screen />);
    await searchFor("Portland");

    expect(api.GET).toHaveBeenCalledWith("/api/geocode", { params: { query: { q: "Portland" } } });
    await waitFor(() => expect(screen.getAllByText("Portland")).toHaveLength(2));
    expect(screen.getByText("Oregon, United States")).toBeInTheDocument();
    expect(screen.getByText("Maine, United States")).toBeInTheDocument();
  });

  it("[AC-002] loads and displays the current weather for the selected location", async () => {
    mockApi();

    render(<Screen />);
    await searchFor("Lisbon");

    const result = await screen.findByText("Lisbon");
    await act(async () => {
      fireEvent.click(result);
    });

    expect(screen.getByText("Current weather for Lisbon, Lisboa, Portugal")).toBeInTheDocument();
    expect(screen.getByText("Latitude 38.7, longitude -9.1")).toBeInTheDocument();
  });

  it("[AC-003] shows the no matching city found message and no weather when nothing matches", async () => {
    vi.spyOn(api, "GET").mockResolvedValue({
      data: { locations: [] },
      error: undefined,
      response: new Response(),
    } as never);

    render(<Screen />);
    await searchFor("Zzzznotacity");

    expect(await screen.findByText("No matching city found.")).toBeInTheDocument();
    expect(screen.queryByText(/Current weather for/)).not.toBeInTheDocument();
  });

  it("[AC-004] prompts for a city name and does not call the provider on an empty search", async () => {
    const getSpy = vi.spyOn(api, "GET");

    render(<Screen />);
    await searchFor("   ");

    expect(screen.getByText("Enter a city name to search.")).toBeInTheDocument();
    expect(getSpy).not.toHaveBeenCalled();
  });

  it("[AC-005] displays the city, temperature, feels-like, humidity, wind and a condition icon with description", async () => {
    mockApi();

    render(<Screen />);
    await searchFor("Lisbon");
    const result = await screen.findByText("Lisbon");
    await act(async () => {
      fireEvent.click(result);
    });

    await waitFor(() =>
      expect(api.GET).toHaveBeenCalledWith("/api/weather", {
        params: { query: { lat: 38.7, lon: -9.1 } },
      }),
    );

    expect(await screen.findByText("16°C")).toBeInTheDocument();
    expect(screen.getByText("15°C")).toBeInTheDocument();
    expect(screen.getByText("62%")).toBeInTheDocument();
    expect(screen.getByText("14 km/h")).toBeInTheDocument();
    expect(screen.getByText("Partly cloudy")).toBeInTheDocument();
    const icon = screen.getByAltText("Partly cloudy") as HTMLImageElement;
    expect(icon.src).toContain("02d");
  });

  it("[AC-006] shows temperature and feels-like in the active unit when the unit toggle changes", async () => {
    mockApi();

    render(<Screen />);
    await searchFor("Lisbon");
    const result = await screen.findByText("Lisbon");
    await act(async () => {
      fireEvent.click(result);
    });

    expect(await screen.findByText("16°C")).toBeInTheDocument();

    await act(async () => {
      fireEvent.click(screen.getByRole("button", { name: "°F" }));
    });

    expect(screen.getByText("61°F")).toBeInTheDocument();
    expect(screen.getByText("59°F")).toBeInTheDocument();
    expect(screen.getByText("9 mph")).toBeInTheDocument();
    expect(screen.queryByText("16°C")).not.toBeInTheDocument();
  });

  it("[AC-007] shows a retry-capable error message and no blank or misleading values when the weather request fails", async () => {
    const getSpy = mockApi({
      weatherImpl: async () => ({ data: undefined, error: { detail: "upstream failure" } }),
    });

    render(<Screen />);
    await searchFor("Lisbon");
    const result = await screen.findByText("Lisbon");
    await act(async () => {
      fireEvent.click(result);
    });

    expect(
      await screen.findByText("We could not load the current weather. Please try again."),
    ).toBeInTheDocument();
    expect(screen.queryByText("16°C")).not.toBeInTheDocument();
    expect(screen.queryByText("Partly cloudy")).not.toBeInTheDocument();

    const callsBeforeRetry = getSpy.mock.calls.length;
    const retryButton = screen.getByRole("button", { name: "Retry" });
    await act(async () => {
      fireEvent.click(retryButton);
    });

    expect(getSpy.mock.calls.length).toBeGreaterThan(callsBeforeRetry);
    expect(getSpy).toHaveBeenLastCalledWith("/api/weather", {
      params: { query: { lat: 38.7, lon: -9.1 } },
    });
  });

  it("[AC-008] shows five upcoming days with day, icon and high/low temperature in the active unit", async () => {
    mockApi();

    render(<Screen />);
    await searchFor("Lisbon");
    const result = await screen.findByText("Lisbon");
    await act(async () => {
      fireEvent.click(result);
    });

    await waitFor(() =>
      expect(api.GET).toHaveBeenCalledWith("/api/forecast", {
        params: { query: { lat: 38.7, lon: -9.1 } },
      }),
    );

    expect(await screen.findByText("Mon")).toBeInTheDocument();
    expect(screen.getByText("Tue")).toBeInTheDocument();
    expect(screen.getByText("Wed")).toBeInTheDocument();
    expect(screen.getByText("Thu")).toBeInTheDocument();
    expect(screen.getByText("Fri")).toBeInTheDocument();
    expect(screen.getByText("20°C")).toBeInTheDocument();
    expect(screen.getByText("10°C")).toBeInTheDocument();
    const icon = screen.getAllByAltText("Mon")[0] as HTMLImageElement;
    expect(icon.src).toContain("01d");
  });

  it("[AC-009] updates all forecast temperatures when the unit toggle changes", async () => {
    mockApi();

    render(<Screen />);
    await searchFor("Lisbon");
    const result = await screen.findByText("Lisbon");
    await act(async () => {
      fireEvent.click(result);
    });

    expect(await screen.findByText("20°C")).toBeInTheDocument();

    await act(async () => {
      fireEvent.click(screen.getByRole("button", { name: "°F" }));
    });

    expect(screen.getByText("68°F")).toBeInTheDocument();
    expect(screen.getByText("50°F")).toBeInTheDocument();
    expect(screen.queryByText("20°C")).not.toBeInTheDocument();
  });

  it("[AC-010] shows a retryable error for the forecast area when it cannot be retrieved", async () => {
    const getSpy = mockApi({
      forecastImpl: async () => ({ data: undefined, error: { detail: "upstream failure" } }),
    });

    render(<Screen />);
    await searchFor("Lisbon");
    const result = await screen.findByText("Lisbon");
    await act(async () => {
      fireEvent.click(result);
    });

    expect(
      await screen.findByText("We could not load the forecast. Please try again."),
    ).toBeInTheDocument();
    expect(screen.queryByText("Mon")).not.toBeInTheDocument();

    const callsBeforeRetry = getSpy.mock.calls.length;
    const retryButtons = screen.getAllByRole("button", { name: "Retry" });
    await act(async () => {
      fireEvent.click(retryButtons[retryButtons.length - 1]);
    });

    expect(getSpy.mock.calls.length).toBeGreaterThan(callsBeforeRetry);
    expect(getSpy).toHaveBeenLastCalledWith("/api/forecast", {
      params: { query: { lat: 38.7, lon: -9.1 } },
    });
  });

  it("[AC-011] shows the next 24 hours each with time, condition icon and temperature in the active unit", async () => {
    mockApi();

    render(<Screen />);
    await searchFor("Lisbon");
    const result = await screen.findByText("Lisbon");
    await act(async () => {
      fireEvent.click(result);
    });

    expect(await screen.findByText("24-hour forecast")).toBeInTheDocument();
    expect(await screen.findByText("00:00")).toBeInTheDocument();
    expect(screen.getByText("23:00")).toBeInTheDocument();
    expect(screen.getByText("25°C")).toBeInTheDocument();
    expect(screen.getByText("48°C")).toBeInTheDocument();
    const icons = screen.getAllByAltText("00:00");
    expect((icons[0] as HTMLImageElement).src).toContain("01d");
  });

  it("[AC-012] renders the full 24 hours in a horizontally scrollable strip", async () => {
    mockApi();

    render(<Screen />);
    await searchFor("Lisbon");
    const result = await screen.findByText("Lisbon");
    await act(async () => {
      fireEvent.click(result);
    });

    const firstHour = await screen.findByText("00:00");
    const strip = firstHour.closest("ul");
    expect(strip).not.toBeNull();
    expect(strip?.className).toContain("overflow-x-auto");
    expect(strip?.querySelectorAll("li")).toHaveLength(24);

    expect(screen.getByText("Current weather for Lisbon, Lisboa, Portugal")).toBeInTheDocument();
    expect(screen.getByText("5-day forecast")).toBeInTheDocument();
  });

  it("[AC-013] updates all hourly temperatures when the unit toggle changes", async () => {
    mockApi();

    render(<Screen />);
    await searchFor("Lisbon");
    const result = await screen.findByText("Lisbon");
    await act(async () => {
      fireEvent.click(result);
    });

    expect(await screen.findByText("25°C")).toBeInTheDocument();

    await act(async () => {
      fireEvent.click(screen.getByRole("button", { name: "°F" }));
    });

    expect(screen.getByText("77°F")).toBeInTheDocument();
    expect(screen.queryByText("25°C")).not.toBeInTheDocument();
  });

  it("[AC-011][NFR-004] shows a retryable error for the hourly forecast when it fails to load", async () => {
    const getSpy = mockApi({
      forecastImpl: async () => ({ data: undefined, error: { detail: "upstream failure" } }),
    });

    render(<Screen />);
    await searchFor("Lisbon");
    const result = await screen.findByText("Lisbon");
    await act(async () => {
      fireEvent.click(result);
    });

    expect(
      await screen.findByText("We could not load the hourly forecast. Please try again."),
    ).toBeInTheDocument();
    expect(screen.queryByText("00:00")).not.toBeInTheDocument();

    const callsBeforeRetry = getSpy.mock.calls.length;
    const retryButtons = screen.getAllByRole("button", { name: "Retry" });
    await act(async () => {
      fireEvent.click(retryButtons[retryButtons.length - 1]);
    });

    expect(getSpy.mock.calls.length).toBeGreaterThan(callsBeforeRetry);
    expect(getSpy).toHaveBeenLastCalledWith("/api/forecast", {
      params: { query: { lat: 38.7, lon: -9.1 } },
    });
  });

  it("[AC-014] switching the unit toggle updates current, feels-like, 5-day and 24-hour temperatures immediately", async () => {
    mockApi();

    render(<Screen />);
    await searchFor("Lisbon");
    const result = await screen.findByText("Lisbon");
    await act(async () => {
      fireEvent.click(result);
    });

    expect(await screen.findByText("16°C")).toBeInTheDocument();
    expect(screen.getByText("15°C")).toBeInTheDocument();
    expect(screen.getByText("20°C")).toBeInTheDocument();
    expect(screen.getByText("25°C")).toBeInTheDocument();

    await act(async () => {
      fireEvent.click(screen.getByRole("button", { name: "°F" }));
    });

    expect(screen.getByText("61°F")).toBeInTheDocument();
    expect(screen.getByText("59°F")).toBeInTheDocument();
    expect(screen.getByText("68°F")).toBeInTheDocument();
    expect(screen.getByText("77°F")).toBeInTheDocument();
    expect(screen.queryByText("16°C")).not.toBeInTheDocument();
    expect(screen.queryByText("20°C")).not.toBeInTheDocument();
    expect(screen.queryByText("25°C")).not.toBeInTheDocument();
  });

  it("[AC-015] defaults to Fahrenheit on first visit for a US browser locale", async () => {
    vi.spyOn(window.navigator, "language", "get").mockReturnValue("en-US");
    mockApi();

    render(<Screen />);
    await searchFor("Lisbon");
    const result = await screen.findByText("Lisbon");
    await act(async () => {
      fireEvent.click(result);
    });

    expect(await screen.findByText("61°F")).toBeInTheDocument();
  });

  it("[AC-015] defaults to Celsius on first visit for a non-US browser locale", async () => {
    vi.spyOn(window.navigator, "language", "get").mockReturnValue("fr-FR");
    mockApi();

    render(<Screen />);
    await searchFor("Lisbon");
    const result = await screen.findByText("Lisbon");
    await act(async () => {
      fireEvent.click(result);
    });

    expect(await screen.findByText("16°C")).toBeInTheDocument();
  });

  it("[AC-016] restores a previously chosen unit from browser-local storage when the app reloads", async () => {
    window.localStorage.setItem("weather-app:unit-preference", "F");
    mockApi();

    render(<Screen />);
    await searchFor("Lisbon");
    const result = await screen.findByText("Lisbon");
    await act(async () => {
      fireEvent.click(result);
    });

    expect(await screen.findByText("61°F")).toBeInTheDocument();
  });

  it("[AC-016] persists the chosen unit to browser-local storage when the toggle is activated", async () => {
    mockApi();

    render(<Screen />);
    await searchFor("Lisbon");
    const result = await screen.findByText("Lisbon");
    await act(async () => {
      fireEvent.click(result);
    });

    await act(async () => {
      fireEvent.click(screen.getByRole("button", { name: "°F" }));
    });

    expect(window.localStorage.getItem("weather-app:unit-preference")).toBe("F");
  });

  it("[AC-017] saves the city to favorites in browser-local storage and reflects favorited state", async () => {
    mockApi();

    render(<Screen />);
    await searchFor("Lisbon");
    const result = await screen.findByText("Lisbon");
    await act(async () => {
      fireEvent.click(result);
    });

    const favoriteButton = await screen.findByTestId("favorite-btn");
    expect(favoriteButton).toHaveTextContent("Save to favorites");

    await act(async () => {
      fireEvent.click(favoriteButton);
    });

    expect(favoriteButton).toHaveTextContent("Saved to favorites");
    expect(favoriteButton).toBeDisabled();

    const stored = JSON.parse(window.localStorage.getItem("weather-app:favorites") ?? "[]");
    expect(stored).toHaveLength(1);
    expect(stored[0]).toMatchObject({ city: "Lisbon", region: "Lisboa", country: "Portugal" });
  });

  it("[AC-018] does not create a duplicate entry when the same city is saved again", async () => {
    window.localStorage.setItem(
      "weather-app:favorites",
      JSON.stringify([
        { city: "Lisbon", region: "Lisboa", country: "Portugal", lat: 38.7, lon: -9.1 },
      ]),
    );
    mockApi();

    render(<Screen />);
    await searchFor("Lisbon");
    const results = await screen.findAllByText("Lisbon");
    const result = results[results.length - 1];
    await act(async () => {
      fireEvent.click(result);
    });

    const favoriteButton = await screen.findByTestId("favorite-btn");
    expect(favoriteButton).toHaveTextContent("Saved to favorites");
    expect(favoriteButton).toBeDisabled();

    const stored = JSON.parse(window.localStorage.getItem("weather-app:favorites") ?? "[]");
    expect(stored).toHaveLength(1);
  });

  it("[AC-019] lists saved favorites and loads weather for the one selected", async () => {
    window.localStorage.setItem(
      "weather-app:favorites",
      JSON.stringify([
        { city: "Lisbon", region: "Lisboa", country: "Portugal", lat: 38.7, lon: -9.1 },
      ]),
    );
    mockApi();

    render(<Screen />);

    const favoritesList = await screen.findByTestId("favorites-list");
    expect(favoritesList).toHaveTextContent("Lisbon");
    expect(favoritesList).toHaveTextContent("Lisboa, Portugal");

    const selectButton = screen.getByTestId("favorite-select-Lisbon-Lisboa-Portugal-38.7--9.1");
    await act(async () => {
      fireEvent.click(selectButton);
    });

    expect(
      await screen.findByText("Current weather for Lisbon, Lisboa, Portugal"),
    ).toBeInTheDocument();
    await waitFor(() =>
      expect(api.GET).toHaveBeenCalledWith("/api/weather", {
        params: { query: { lat: 38.7, lon: -9.1 } },
      }),
    );
  });

  it("[AC-020] removes a favorite from the list and from browser-local storage", async () => {
    window.localStorage.setItem(
      "weather-app:favorites",
      JSON.stringify([
        { city: "Lisbon", region: "Lisboa", country: "Portugal", lat: 38.7, lon: -9.1 },
      ]),
    );
    mockApi();

    render(<Screen />);
    await screen.findByTestId("favorites-list");

    const removeButton = screen.getByTestId("favorite-remove-Lisbon-Lisboa-Portugal-38.7--9.1");
    await act(async () => {
      fireEvent.click(removeButton);
    });

    expect(screen.queryByTestId("favorites-list")).not.toBeInTheDocument();
    expect(await screen.findByTestId("favorites-empty")).toBeInTheDocument();

    const stored = JSON.parse(window.localStorage.getItem("weather-app:favorites") ?? "[]");
    expect(stored).toHaveLength(0);
  });

  it("[AC-021] restores the favorites list from browser-local storage when the app loads", async () => {
    window.localStorage.setItem(
      "weather-app:favorites",
      JSON.stringify([
        { city: "Lisbon", region: "Lisboa", country: "Portugal", lat: 38.7, lon: -9.1 },
        { city: "Porto", region: null, country: "Portugal", lat: 41.1, lon: -8.6 },
      ]),
    );

    render(<Screen />);

    const favoritesList = await screen.findByTestId("favorites-list");
    expect(favoritesList).toHaveTextContent("Lisbon");
    expect(favoritesList).toHaveTextContent("Porto");
  });

  it("[AC-022] shows an empty-state message explaining how to add favorites when there are none saved", async () => {
    render(<Screen />);

    expect(await screen.findByTestId("favorites-empty")).toBeInTheDocument();
    expect(screen.getByText("No favorites yet")).toBeInTheDocument();
    expect(
      screen.getByText('Search for a city and select "Save to favorites" to add it here.'),
    ).toBeInTheDocument();
    expect(screen.queryByTestId("favorites-list")).not.toBeInTheDocument();
  });

  it("[AC-023] requests geolocation on load and shows weather for the detected location when granted", async () => {
    mockApi();
    const getCurrentPosition = vi.fn((success: (position: unknown) => void) => {
      success({ coords: { latitude: 38.7, longitude: -9.1 } });
    });
    Object.defineProperty(window.navigator, "geolocation", {
      value: { getCurrentPosition },
      configurable: true,
    });

    render(<Screen />);

    expect(getCurrentPosition).toHaveBeenCalled();
    await waitFor(() =>
      expect(api.GET).toHaveBeenCalledWith("/api/weather", {
        params: { query: { lat: 38.7, lon: -9.1 } },
      }),
    );
    expect(await screen.findByText("Partly cloudy")).toBeInTheDocument();
    expect(screen.getByText("Current weather for Current location")).toBeInTheDocument();
  });

  it("[AC-024] falls back to manual city search without showing an error when permission is declined", async () => {
    mockApi();
    const getCurrentPosition = vi.fn(
      (_success: (position: unknown) => void, error: (err: unknown) => void) => {
        error({ code: 1, message: "User denied Geolocation" });
      },
    );
    Object.defineProperty(window.navigator, "geolocation", {
      value: { getCurrentPosition },
      configurable: true,
    });

    render(<Screen />);

    expect(getCurrentPosition).toHaveBeenCalled();
    expect(screen.getByLabelText("City name")).toBeInTheDocument();
    expect(screen.queryByText(/could not/i)).not.toBeInTheDocument();
    expect(screen.queryByText(/Current weather for/)).not.toBeInTheDocument();

    await searchFor("Lisbon");
    expect(await screen.findByText("Lisbon")).toBeInTheDocument();
  });

  it("[AC-025] remains fully usable via manual city search when geolocation is unsupported", async () => {
    mockApi();
    delete (window.navigator as { geolocation?: unknown }).geolocation;

    render(<Screen />);

    expect(screen.getByLabelText("City name")).toBeInTheDocument();
    expect(screen.queryByText(/could not/i)).not.toBeInTheDocument();

    await searchFor("Lisbon");
    expect(await screen.findByText("Lisbon")).toBeInTheDocument();
  });
});

describe("Weather screen responsive layout", () => {
  beforeEach(() => {
    window.localStorage.clear();
    vi.spyOn(window.navigator, "language", "get").mockReturnValue("en-GB");
  });

  afterEach(() => {
    vi.restoreAllMocks();
    delete (window.navigator as { geolocation?: unknown }).geolocation;
  });

  it("[AC-030] search, favorites and the unit toggle stay usable and tap-friendly at mobile widths", async () => {
    mockApi();
    render(<Screen />);
    await searchFor("Lisbon");
    const result = await screen.findByText("Lisbon");
    await act(async () => {
      fireEvent.click(result);
    });
    await screen.findByText("Partly cloudy");

    // The search field and its submit button stack instead of being squeezed
    // side by side, and remain full width / tap-sized on a narrow viewport.
    const form = screen.getByLabelText("City name").closest("form");
    expect(form).toHaveClass("flex-col");
    const searchButton = screen.getByRole("button", { name: "Search" });
    expect(searchButton.className).toMatch(/min-h-11/);
    expect(searchButton.className).toMatch(/w-full/);

    // Unit toggle and the favorite button are large enough to tap and wrap
    // instead of overflowing the viewport.
    const celsiusButton = screen.getByRole("button", { name: "°C" });
    expect(celsiusButton.className).toMatch(/min-h-11/);
    const favoriteButton = screen.getByTestId("favorite-btn");
    expect(favoriteButton.className).toMatch(/min-h-11/);

    // No element in the tree declares a fixed oversized width that would force
    // the page to scroll horizontally on a mobile viewport.
    expect(document.querySelector('[style*="width: 9999"]')).toBeNull();
  });

  it("[AC-030] the 24-hour forecast scrolls within its own row instead of widening the page", async () => {
    mockApi();
    render(<Screen />);
    await searchFor("Lisbon");
    const result = await screen.findByText("Lisbon");
    await act(async () => {
      fireEvent.click(result);
    });

    const hourlyLabel = await screen.findByText("00:00");
    const hourlyList = hourlyLabel.closest("ul");
    expect(hourlyList).toHaveClass("overflow-x-auto");
  });

  it("[AC-031] the page container widens to use the available space on desktop", async () => {
    mockApi();
    const { container } = render(<Screen />);
    await searchFor("Lisbon");
    await screen.findByText("Lisbon");

    const root = container.firstElementChild as HTMLElement;
    expect(root.className).toMatch(/max-w-xl/);
    expect(root.className).toMatch(/lg:max-w-4xl/);
  });

  it("[AC-032] the 5-day forecast reflows its column count between mobile and desktop widths", async () => {
    mockApi();
    render(<Screen />);
    await searchFor("Lisbon");
    const result = await screen.findByText("Lisbon");
    await act(async () => {
      fireEvent.click(result);
    });

    const dayLabel = await screen.findByText("Mon");
    const forecastList = dayLabel.closest("ul");
    expect(forecastList).toHaveClass("grid-cols-3");
    expect(forecastList).toHaveClass("sm:grid-cols-5");
    // The same content stays present regardless of the breakpoint classes
    // applying: nothing is hidden when the viewport size changes.
    expect(screen.getByText("Tue")).toBeInTheDocument();
    expect(screen.getByText("Fri")).toBeInTheDocument();
  });
});
