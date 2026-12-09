<!-- sdlc:auto:start adr -->
# ADR-0001: Use React 19 for Frontend

Status: Accepted  
Date: 2026-12-09

## Context and Problem Statement

Which Frontend technology does the project use? Decided in architecture v1.

## Considered Options

- React 19
- Vue
- Svelte

## Decision Outcome

Chosen option: React 19, because The whole app is a single screen that updates instantly as the user searches, flips C/F or opens a favorite; React 19 handles this interactive state and reads localStorage and the geolocation API directly for favorites and unit preference.

## Consequences

A full SPA framework is slightly more than a static page needs, but it gives clean component state for the toggle, forecasts and favorites, and is served as static assets so hosting stays cheap.
<!-- sdlc:auto:end adr -->