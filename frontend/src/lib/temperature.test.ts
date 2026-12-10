import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import {
  defaultUnitFromLocale,
  formatTemp,
  formatWind,
  initialUnit,
  loadStoredUnit,
  saveUnit,
  toFahrenheit,
} from "./temperature";

describe("temperature", () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("[AC-014] converts Celsius to Fahrenheit", () => {
    expect(toFahrenheit(0)).toBe(32);
    expect(toFahrenheit(100)).toBe(212);
  });

  it("[AC-014] formats a temperature rounded in the active unit", () => {
    expect(formatTemp(16, "C")).toBe("16°C");
    expect(formatTemp(16, "F")).toBe("61°F");
  });

  it("[AC-014] formats wind speed in the matching unit", () => {
    expect(formatWind(14, "C")).toBe("14 km/h");
    expect(formatWind(14, "F")).toBe("9 mph");
  });

  it("[AC-015] defaults to Fahrenheit for a US locale", () => {
    expect(defaultUnitFromLocale("en-US")).toBe("F");
  });

  it("[AC-015] defaults to Celsius for a non-US locale", () => {
    expect(defaultUnitFromLocale("en-GB")).toBe("C");
    expect(defaultUnitFromLocale("fr-FR")).toBe("C");
  });

  it("[AC-015] defaults to Celsius when the locale has no region", () => {
    expect(defaultUnitFromLocale("en")).toBe("C");
    expect(defaultUnitFromLocale(undefined)).toBe("C");
  });

  it("[AC-015] initialUnit falls back to the browser locale when nothing is stored", () => {
    vi.spyOn(window.navigator, "language", "get").mockReturnValue("en-US");
    expect(loadStoredUnit()).toBeNull();
    expect(initialUnit()).toBe("F");
  });

  it("[AC-016] initialUnit restores a previously chosen unit from storage over the locale default", () => {
    vi.spyOn(window.navigator, "language", "get").mockReturnValue("en-US");
    saveUnit("C");
    expect(loadStoredUnit()).toBe("C");
    expect(initialUnit()).toBe("C");
  });

  it("[AC-016] saveUnit persists the chosen unit across reads", () => {
    saveUnit("F");
    expect(loadStoredUnit()).toBe("F");
  });
});
