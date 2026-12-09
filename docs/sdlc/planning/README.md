# Planning

> Maintained by QuorQ AI SDLC. Text between `sdlc:auto` markers is regenerated; anything outside them is yours and is kept.

<!-- sdlc:auto:start narrative -->
### EPIC-001 · approved · source: planning:EPIC-001

Lets an anonymous visitor search for a city by name and view its current weather, backed by a third-party geocoding/weather provider.

Goal: Allow an anonymous consumer to search for a city by name and view its current weather conditions, sourced via a third-party geocoding and weather provider. Assumptions: all geocoding/weather/forecast data comes from a single third-party provider (e.g. OpenWeatherMap) with the exact provider left as an engineering choice, requiring a server-side API key; weather descriptions are shown in English unless the provider supplies localized text.

**Related:** US-001, US-002

### EPIC-002 · approved · source: planning:EPIC-002

Provides a 5-day daily forecast and a 24-hour hourly forecast for the currently displayed city.

Goal: Provide a 5-day daily forecast and a 24-hour hourly forecast for the currently displayed city, using data from the third-party provider.

**Related:** US-003, US-004

### EPIC-003 · approved · source: planning:EPIC-003

Lets the user switch all displayed temperatures between Celsius and Fahrenheit, with the choice persisted locally.

Goal: Let the user switch all displayed temperatures between °C and °F, with the choice persisted locally. Assumption: default unit follows the user's browser locale on first visit; thereafter the stored preference is used.

**Related:** US-005

### EPIC-004 · approved · source: planning:EPIC-004

Allows the user to save cities as favorites and quickly re-open them, with favorites stored only in the browser.

Goal: Allow the user to save cities as favorites and quickly re-open them, with favorites stored only in the browser. Assumption: favorites are stored in browser-local storage only; there are no accounts and favorites do not sync across devices or browsers.

**Related:** US-006, US-007

### EPIC-005 · approved · source: planning:EPIC-005

Optionally detects the user's location on first load to show local weather, in addition to manual search.

Goal: Optionally detect the user's location on first load to show local weather, in addition to manual search. Assumption (medium confidence): geolocation is optional and the app remains fully usable through manual city search if declined or unavailable.

**Related:** US-008

### EPIC-006 · approved · source: planning:EPIC-006

Provides backend endpoints that proxy the third-party provider for geocoding, current weather and forecasts, keeping the provider API key server-side.

Goal: Provide backend endpoints that proxy the third-party provider for geocoding, current weather and forecasts, keeping the provider API key server-side. Assumption: the provider API key (e.g. OPENWEATHER_API_KEY) is configured server-side via secret/environment configuration and is never exposed to the browser; example placeholder value <your-openweather-api-key>. Associated tasks: US-009-T1 (GET /api/geocode proxy), US-009-T2 (GET /api/weather and GET /api/forecast with Redis caching), US-009-T3 (startup/config validation for OPENWEATHER_API_KEY), US-009-T4 (GET /health endpoint and standardized provider-error responses).

**Related:** US-009, US-009-T1, US-009-T2, US-009-T3, US-009-T4

### EPIC-007 · approved · source: planning:EPIC-007

Delivers a responsive web layout that works well on mobile and desktop browsers.

Goal: Deliver a responsive web layout that works well on mobile and desktop browsers. Assumption: delivered as a responsive web app only; no native iOS/Android app is included.

**Related:** US-010

### EPIC-008 · approved · source: planning:EPIC-008

Provides basic documentation for setting up, configuring and using the app.

Goal: Provide basic documentation for setting up, configuring and using the app. Assumption: the app is free with no payments, subscriptions, accounts, roles or admin functions; documentation reflects a single anonymous user type; any credentials shown use placeholders such as <your-openweather-api-key>.

**Related:** US-011, US-012

### SPRINT-1 · approved · source: plan:Sprint 1 (v1)

Stands up the backend weather proxy with caching and safe key handling, and delivers city search plus current weather display and setup docs.

Goal: Stand up the backend weather proxy with caching and safe key handling, and deliver city search plus current weather display and setup docs. Capacity: 20 points. Items: EPIC-001 (epic, unassigned), US-001 Search for a city by name (5 pts, frontend-agent), US-002 View current weather for a selected city (5 pts, frontend-agent), EPIC-006 (epic, unassigned), US-009 Serve weather and geocoding through backend endpoints (8 pts, backend-agent) with tasks US-009-T1 (GET /api/geocode proxy), US-009-T2 (GET /api/weather and GET /api/forecast with Redis caching), US-009-T3 (startup/config validation for OPENWEATHER_API_KEY), US-009-T4 (GET /health endpoint and standardized provider-error responses) -- all backend-agent, no points listed; EPIC-008 (epic, unassigned), US-011 Set up and run the app from documentation (2 pts, devops-agent). Sum of pointed story items: 20 of 20 capacity.

**Related:** EPIC-001, US-001, US-002, EPIC-006, US-009, US-009-T1, US-009-T2, US-009-T3, US-009-T4, US-011

### SPRINT-2 · approved · source: plan:Sprint 2 (v1)

Delivers 5-day and 24-hour forecasts, the °C/°F unit toggle, and favorites save/reopen/remove.

Goal: Deliver 5-day and 24-hour forecasts, the °C/°F unit toggle, and favorites save/reopen/remove. Capacity: 20 points. Items: EPIC-002 (epic, unassigned), US-003 View the 5-day forecast (3 pts, frontend-agent), US-004 View the 24-hour hourly forecast (3 pts, frontend-agent), EPIC-003 (epic, unassigned), US-005 Toggle between Celsius and Fahrenheit (5 pts, frontend-agent), EPIC-004 (epic, unassigned), US-006 Save a city as a favorite (3 pts, frontend-agent), US-007 Re-open and remove favorite cities (3 pts, frontend-agent). Sum of pointed story items: 17 of 20 capacity.

**Related:** EPIC-002, US-003, US-004, EPIC-003, US-005, EPIC-004, US-006, US-007

### SPRINT-3 · approved · source: plan:Sprint 3 (v1)

Adds geolocation-based local weather, finalizes responsive layout across the app, and ships usage documentation.

Goal: Add geolocation-based local weather, finalize responsive layout across the app, and ship usage documentation. Capacity: 20 points. Items: EPIC-005 (epic, unassigned), US-008 Show local weather on load via geolocation (5 pts, frontend-agent), EPIC-007 (epic, unassigned), US-010 Use the app responsively on mobile and desktop (5 pts, frontend-agent), US-012 Understand how to use the app (1 pt, devops-agent). Sum of pointed story items: 11 of 20 capacity.

**Related:** EPIC-005, US-008, EPIC-007, US-010, US-012
<!-- sdlc:auto:end narrative -->
