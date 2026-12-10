// Celsius/Fahrenheit unit preference: conversion helpers plus the browser-local
// defaulting (AC-015) and persistence (AC-016) the Weather screen needs. Favorites
// and this preference never leave the device (NFR-003), so storage is localStorage only.

export type Unit = "C" | "F";

const STORAGE_KEY = "weather-app:unit-preference";

export function toFahrenheit(celsius: number): number {
  return celsius * 1.8 + 32;
}

export function formatTemp(celsius: number, unit: Unit): string {
  const value = unit === "F" ? toFahrenheit(celsius) : celsius;
  return `${Math.round(value)}°${unit}`;
}

export function formatWind(kph: number, unit: Unit): string {
  return unit === "F" ? `${Math.round(kph * 0.621371)} mph` : `${Math.round(kph)} km/h`;
}

// AC-015: the default unit is chosen from the browser locale: °F for a US locale
// (e.g. "en-US"), °C for every other locale (including a locale with no region).
export function defaultUnitFromLocale(locale: string | undefined): Unit {
  if (!locale) return "C";
  const region = locale.split(/[-_]/)[1];
  return region?.toUpperCase() === "US" ? "F" : "C";
}

function readLocale(): string | undefined {
  if (typeof navigator === "undefined") return undefined;
  return navigator.language;
}

// AC-016: restore a previously chosen unit from browser-local storage; otherwise
// fall back to the locale-based default from AC-015.
export function loadStoredUnit(): Unit | null {
  if (typeof window === "undefined") return null;
  try {
    const stored = window.localStorage.getItem(STORAGE_KEY);
    return stored === "C" || stored === "F" ? stored : null;
  } catch {
    return null;
  }
}

export function saveUnit(unit: Unit): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(STORAGE_KEY, unit);
  } catch {
    // Storage unavailable (private mode, quota): the preference just won't persist.
  }
}

export function initialUnit(): Unit {
  return loadStoredUnit() ?? defaultUnitFromLocale(readLocale());
}
