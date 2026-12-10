import { fireEvent, render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { describe, expect, it } from "vitest";

import Screen from "./Help";

function renderScreen() {
  render(
    <MemoryRouter>
      <Screen />
    </MemoryRouter>,
  );
}

function openSetupTab() {
  fireEvent.click(screen.getByRole("button", { name: "Setup and keys" }));
}

describe("Help & Setup screen", () => {
  it("[AC-035] explains how to search for a city", () => {
    renderScreen();

    expect(screen.getByText("Find a city")).toBeTruthy();
    expect(
      screen.getByText(/Type at least two letters in the search box on the Weather screen/),
    ).toBeTruthy();
  });

  it("[AC-035] explains how to switch between °C and °F", () => {
    renderScreen();

    expect(screen.getByText("Switch between °C and °F")).toBeTruthy();
    expect(
      screen.getByText(/It changes the current temperature, feels-like, the 5-day highs and lows/),
    ).toBeTruthy();
  });

  it("[AC-035] explains how to save and reopen a favorite city", () => {
    renderScreen();

    expect(screen.getByText("Save and reopen a city")).toBeTruthy();
    expect(
      screen.getByText(/Choose Save city on the current weather card to add it to Favorites/),
    ).toBeTruthy();
    expect(
      screen.getByText(/Pick a favorite to load its current weather and both forecasts/),
    ).toBeTruthy();
  });

  it("[AC-035] explains that favorites and unit preference are stored only in the browser and do not sync across devices", () => {
    renderScreen();

    expect(screen.getByText("Where your favorites and unit live")).toBeTruthy();
    expect(
      screen.getByText(/Both are kept in this browser's local storage and nowhere else/),
    ).toBeTruthy();
    expect(
      screen.getByText(/There is no account and no sync, so a second laptop or a private window/),
    ).toBeTruthy();
  });

  it("[AC-033] shows the documented provider API key environment variable as a placeholder", () => {
    renderScreen();
    openSetupTab();

    expect(screen.getByText("OPENWEATHERMAP_API_KEY=<your-openweathermap-api-key>")).toBeTruthy();
    expect(screen.getByText("# backend/.env")).toBeTruthy();
  });

  it("[AC-033] shows the steps to configure and start the app", () => {
    renderScreen();
    openSetupTab();

    expect(
      screen.getByText("Copy the example env file and paste your provider key into it."),
    ).toBeTruthy();
    expect(screen.getByText("cp .env.example backend/.env")).toBeTruthy();
    expect(screen.getByText("Install the backend dependencies and start the API.")).toBeTruthy();
    expect(
      screen.getByText("In another terminal, install the frontend dependencies and start the app."),
    ).toBeTruthy();
  });

  it("[AC-034] never shows a real credential, only the bracketed placeholder", () => {
    renderScreen();
    openSetupTab();

    const setupSection = screen.getByLabelText("Setup and keys");
    expect(setupSection.textContent).toContain("<your-openweathermap-api-key>");
    expect(setupSection.textContent).not.toMatch(/OPENWEATHERMAP_API_KEY=[^<\s][^\s]*/);
  });
});
