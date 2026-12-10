import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { api } from "@/api/client";
import Weather from "./Weather";

vi.mock("@/api/client", () => ({
  api: { GET: vi.fn() },
}));

const getApi = () => api.GET as unknown as ReturnType<typeof vi.fn>;

beforeEach(() => {
  getApi().mockReset();
});

describe("Weather screen", () => {
  it("[AC-004] does not call the provider and prompts for a city name on an empty search", async () => {
    const user = userEvent.setup();
    render(<Weather />);

    await user.click(screen.getByTestId("city-search-submit"));

    expect(await screen.findByTestId("empty-query-message")).toHaveTextContent(
      "Enter a city name to search.",
    );
    expect(getApi()).not.toHaveBeenCalled();
  });

  it("[AC-004] does not call the provider and prompts for a city name on a whitespace-only search", async () => {
    const user = userEvent.setup();
    render(<Weather />);

    await user.type(screen.getByTestId("city-search-input"), "   ");
    await user.click(screen.getByTestId("city-search-submit"));

    expect(await screen.findByTestId("empty-query-message")).toHaveTextContent(
      "Enter a city name to search.",
    );
    expect(getApi()).not.toHaveBeenCalled();
  });

  it("[AC-001] queries the geocoding service and shows every matching location with disambiguating detail", async () => {
    getApi().mockResolvedValue({
      data: {
        locations: [
          { city: "Portland", region: "Oregon", country: "United States", lat: 45.5, lon: -122.6 },
          { city: "Portland", region: "Maine", country: "United States", lat: 43.6, lon: -70.2 },
        ],
      },
      error: undefined,
    });
    const user = userEvent.setup();
    render(<Weather />);

    await user.type(screen.getByTestId("city-search-input"), "Portland");
    await user.click(screen.getByTestId("city-search-submit"));

    expect(getApi()).toHaveBeenCalledWith("/api/geocode", {
      params: { query: { query: "Portland" } },
    });

    const results = await screen.findAllByTestId("search-result-item");
    expect(results).toHaveLength(2);
    expect(results[0]).toHaveTextContent("Oregon, United States");
    expect(results[1]).toHaveTextContent("Maine, United States");
  });

  it("[AC-002] loads and displays the current weather for the selected location", async () => {
    getApi().mockResolvedValue({
      data: {
        locations: [
          { city: "Lisbon", region: "Lisboa", country: "Portugal", lat: 38.7, lon: -9.1 },
        ],
      },
      error: undefined,
    });
    const user = userEvent.setup();
    render(<Weather />);

    await user.type(screen.getByTestId("city-search-input"), "Lisbon");
    await user.click(screen.getByTestId("city-search-submit"));

    const result = await screen.findByTestId("search-result-item");
    await user.click(result);

    const weather = await screen.findByTestId("current-weather");
    expect(weather).toHaveTextContent("Current weather for Lisbon");
    expect(weather).toHaveTextContent("Lisboa, Portugal");
  });

  it("[AC-003] shows the no-matching-city message and no weather when the search returns nothing", async () => {
    getApi().mockResolvedValue({ data: { locations: [] }, error: undefined });
    const user = userEvent.setup();
    render(<Weather />);

    await user.type(screen.getByTestId("city-search-input"), "Nowhereville");
    await user.click(screen.getByTestId("city-search-submit"));

    expect(await screen.findByTestId("no-match-message")).toHaveTextContent(
      "No matching city found.",
    );
    expect(screen.queryByTestId("current-weather")).not.toBeInTheDocument();
  });

  it("[AC-003] clears a previously loaded weather once a later search finds no matches", async () => {
    const user = userEvent.setup();
    getApi().mockResolvedValueOnce({
      data: {
        locations: [
          { city: "Lisbon", region: "Lisboa", country: "Portugal", lat: 38.7, lon: -9.1 },
        ],
      },
      error: undefined,
    });
    render(<Weather />);

    await user.type(screen.getByTestId("city-search-input"), "Lisbon");
    await user.click(screen.getByTestId("city-search-submit"));
    await user.click(await screen.findByTestId("search-result-item"));
    expect(await screen.findByTestId("current-weather")).toBeInTheDocument();

    getApi().mockResolvedValueOnce({ data: { locations: [] }, error: undefined });
    await user.clear(screen.getByTestId("city-search-input"));
    await user.type(screen.getByTestId("city-search-input"), "Nowhereville");
    await user.click(screen.getByTestId("city-search-submit"));

    await waitFor(() => {
      expect(screen.queryByTestId("current-weather")).not.toBeInTheDocument();
    });
    expect(screen.getByTestId("no-match-message")).toBeInTheDocument();
  });
});
