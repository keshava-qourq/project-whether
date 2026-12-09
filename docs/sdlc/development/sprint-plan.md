# Sprint Plan

> Maintained by QuorQ AI SDLC. Text between `sdlc:auto` markers is regenerated; anything outside them is yours and is kept.

<!-- sdlc:auto:start sprints -->
## Sprint 1: Sprint 1

Stand up the backend weather proxy with caching and safe key handling, and deliver city search plus current weather display and setup docs

Capacity: 20 points · Committed: 20

| Key | Type | Title | Points | Role | Depends on |
|---|---|---|---|---|---|
| US-001 | Story | Search for a city by name | 5 | frontend-agent | US-009 |
| US-002 | Story | View current weather for a selected city | 5 | frontend-agent | US-001 |
| US-009 | Story | Serve weather and geocoding through backend endpoints | 8 | backend-agent | — |
| ↳ US-009-T1 | Task | Implement GET /api/geocode proxy endpoint | — | backend-agent | — |
| ↳ US-009-T2 | Task | Implement GET /api/weather and GET /api/forecast with Redis caching | — | backend-agent | — |
| ↳ US-009-T3 | Task | Add startup/config validation for OPENWEATHER_API_KEY | — | backend-agent | — |
| ↳ US-009-T4 | Task | Add GET /health endpoint and standardized provider-error responses | — | backend-agent | — |
| US-011 | Story | Set up and run the app from documentation | 2 | devops-agent | US-009 |

## Sprint 2: Sprint 2

Deliver 5-day and 24-hour forecasts, the °C/°F unit toggle, and favorites save/reopen/remove

Capacity: 20 points · Committed: 17

| Key | Type | Title | Points | Role | Depends on |
|---|---|---|---|---|---|
| US-003 | Story | View the 5-day forecast | 3 | frontend-agent | US-002 |
| US-004 | Story | View the 24-hour hourly forecast | 3 | frontend-agent | US-002 |
| US-005 | Story | Toggle between Celsius and Fahrenheit | 5 | frontend-agent | US-002, US-003, US-004 |
| US-006 | Story | Save a city as a favorite | 3 | frontend-agent | US-002 |
| US-007 | Story | Re-open and remove favorite cities | 3 | frontend-agent | US-006 |

## Sprint 3: Sprint 3

Add geolocation-based local weather, finalize responsive layout across the app, and ship usage documentation

Capacity: 20 points · Committed: 11

| Key | Type | Title | Points | Role | Depends on |
|---|---|---|---|---|---|
| US-008 | Story | Show local weather on load via geolocation | 5 | frontend-agent | US-002 |
| US-010 | Story | Use the app responsively on mobile and desktop | 5 | frontend-agent | US-002, US-003, US-004, US-006, US-007 |
| US-012 | Story | Understand how to use the app | 1 | devops-agent | US-005, US-006, US-007, US-008 |

## Unscheduled

_Nothing unscheduled._
<!-- sdlc:auto:end sprints -->
