import { act, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { api } from "@/api/client";
import Screen from "./Weather";

async function searchFor(term: string) {
  fireEvent.change(screen.getByLabelText("City name"), { target: { value: term } });
  await act(async () => {
    fireEvent.click(screen.getByRole("button", { name: "Search" }));
  });
}

describe("Weather screen", () => {
  afterEach(() => {
    vi.restoreAllMocks();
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
    vi.spyOn(api, "GET").mockResolvedValue({
      data: {
        locations: [
          { city: "Lisbon", region: "Lisboa", country: "Portugal", lat: 38.7, lon: -9.1 },
        ],
      },
      error: undefined,
      response: new Response(),
    } as never);

    render(<Screen />);
    await searchFor("Lisbon");

    const result = await screen.findByText("Lisbon");
    fireEvent.click(result);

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
});
