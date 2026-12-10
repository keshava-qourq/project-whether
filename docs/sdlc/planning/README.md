# Planning

> Maintained by QuorQ AI SDLC. Text between `sdlc:auto` markers is regenerated; anything outside them is yours and is kept.

<!-- sdlc:auto:start narrative -->
### PLAN-EPIC-001 · approved · source: planning:EPIC-001

Allow an anonymous consumer to search for a city by name and view its current weather conditions, sourced via a third-party geocoding and weather provider.

Assumption: city search (geocoding), current weather and all forecast data come from a single third-party provider; the exact provider is an engineering choice and the app requires a provider API key configured server-side. Weather descriptions are shown in English unless the provider supplies localized text.

**Related:** US-001, US-002

### PLAN-EPIC-002 · approved · source: planning:EPIC-002

Provide a 5-day daily forecast and a 24-hour hourly forecast for the currently displayed city, using data from the third-party provider.

**Related:** US-003, US-004

### PLAN-EPIC-003 · approved · source: planning:EPIC-003

Let the user switch all displayed temperatures between Celsius and Fahrenheit, with the choice persisted locally.

Assumption: the default unit follows the user's browser locale on first visit; thereafter the stored preference is used.

**Related:** US-005

### PLAN-EPIC-004 · approved · source: planning:EPIC-004

Allow the user to save cities as favorites and quickly re-open them, with favorites stored only in the browser.

Assumption: favorites are stored in browser-local storage only; there are no accounts and favorites do not sync across devices or browsers.

**Related:** US-006, US-007

### PLAN-EPIC-005 · approved · source: planning:EPIC-005

Optionally detect the user's location on first load to show local weather, in addition to manual search.

Assumption (medium confidence): browser geolocation is offered to show local weather on first load; it is optional and the app remains fully usable through manual city search if the user declines or geolocation is unavailable.

**Related:** US-008

### PLAN-EPIC-006 · approved · source: planning:EPIC-006

Provide backend endpoints that proxy the third-party provider for geocoding, current weather and forecasts, keeping the provider API key server-side.

Assumption: the provider API key (e.g. OPENWEATHER_API_KEY) is configured server-side via secret/environment configuration and is never exposed to the browser. Example placeholder value: <your-openweather-api-key>.

**Related:** US-009, US-009-T1, US-009-T2, US-009-T3, US-009-T4

### PLAN-EPIC-007 · approved · source: planning:EPIC-007

Deliver a responsive web layout that works well on mobile and desktop browsers.

Assumption: delivered as a responsive web app only; no native iOS/Android app is included.

**Related:** US-010

### PLAN-EPIC-008 · approved · source: planning:EPIC-008

Provide basic documentation for setting up, configuring and using the app.

Assumption: the app is free with no payments, subscriptions, accounts, roles or admin functions; documentation reflects a single anonymous user type. Any credentials shown in docs use placeholders such as <your-openweather-api-key>.

**Related:** US-011, US-012

### PLAN-SPRINT-1 · approved · source: plan:Sprint 1

Stand up the backend weather proxy with caching and safe key handling, and deliver city search plus current weather display and setup docs.

Capacity: 20 points. Plan v1, status approved.

**Related:** EPIC-001, US-001, US-002, EPIC-006, US-009, US-009-T1, US-009-T2, US-009-T3, US-009-T4, EPIC-008, US-011

### PLAN-SPRINT-2 · approved · source: plan:Sprint 2

Deliver 5-day and 24-hour forecasts, the °C/°F unit toggle, and favorites save/reopen/remove.

Capacity: 20 points. Plan v1, status approved.

**Related:** EPIC-002, US-003, US-004, EPIC-003, US-005, EPIC-004, US-006, US-007

### PLAN-SPRINT-3 · approved · source: plan:Sprint 3

Add geolocation-based local weather, finalize responsive layout across the app, and ship usage documentation.

Capacity: 20 points. Plan v1, status approved.

**Related:** EPIC-005, US-008, EPIC-007, US-010, US-012
<!-- sdlc:auto:end narrative -->
