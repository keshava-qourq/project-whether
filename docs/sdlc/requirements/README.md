# Product Requirements

> Maintained by QuorQ AI SDLC. Text between `sdlc:auto` markers is regenerated; anything outside them is yours and is kept.

<!-- sdlc:auto:start narrative -->
## Summary

### REQ-STACK-001 · approved · source: requirements:technology-stack

Product owner approved an exact technology stack: React 19 frontend, FastAPI 0.115 backend, PostgreSQL 16 (reserved), hosted on AWS.

- Backend: FastAPI 0.115 - thin server whose sole real purpose is keeping the OpenWeatherMap API key out of the browser; proxies city-search/forecast requests and enables caching to reduce paid-provider calls. Lightweight, quick to stand up.
- Cloud: AWS - hosts the responsive app and the small FastAPI proxy, scales cheaply, offers managed Redis and managed PostgreSQL, pay-for-use pricing suits unpredictable free-app traffic.
- Database: PostgreSQL 16 - stores nothing server-side today (favorites/unit live in-browser by design); included as the default so optional accounts, cross-device sync or analytics can be added later without re-architecting. Sits mostly idle at MVP.
- Frontend: React 19 - single screen that updates instantly on search/unit toggle/favorite open with no reloads; reads localStorage and geolocation directly for favorites and unit preference; fully responsive.

### REQ-SERVICES-001 · approved · source: requirements:services

Two external runtime services approved: OpenWeatherMap for all weather/geocoding data, and Redis for short-lived response caching.

- Weather api: OpenWeatherMap (custom, env OPENWEATHER_API_KEY) - single provider and single API key covering current conditions, 5-day and 24-hour forecasts, and city-search geocoding.
- Cache: Redis (container redis:7-alpine) - caches each city's forecast for a few minutes so popular-city searches share one provider call, staying within provider rate/free limits and returning results instantly.
API keys needed: OPENWEATHER_API_KEY, REDIS_URL.

### REQ-SCOPE-001 · approved · source: requirements:scope

Lightweight delivery scope (requirements v1) covering city search, current weather, forecasts, unit toggle, favorites, backend proxy endpoints, geolocation, responsive layout and basic docs. No out-of-scope list was provided in the input.

Capabilities in scope: city search with current weather details; 5-day forecast view; 24-hour hourly forecast view; Celsius/Fahrenheit toggle; save and re-open favorite cities; browser-local storage of favorites and unit; backend weather and geocoding endpoints; browser geolocation for local weather on load; responsive mobile and desktop layout; basic setup and usage documentation; OpenWeatherMap for weather, forecast and geocoding; browser storage for favorites/unit preference; browser geolocation prompt; browser-locale default units; English descriptions.

### REQ-FEAT-001 · approved · source: requirements:functional-city-search-weather

Visitors can search for a city by name and view its current weather conditions in the active temperature unit.

Search for a city by name: typing >=2 characters queries the provider and returns a list of matches each disambiguated by city/region-state/country; selecting one loads its weather. Empty/whitespace search prompts for input without calling the provider; a name with no matches shows a 'no matching city found' message rather than stale weather.
View current weather for a city: shows city name, temperature, feels-like, humidity, wind and a condition icon with text description, with temperature and feels-like in the active unit.

### REQ-FEAT-002 · approved · source: requirements:functional-forecasts

Visitors can view a 5-day daily forecast and a 24-hour hourly forecast for the current city, both unit-aware.

5-day forecast: displays five days, each with day, condition icon, high and low temperature in the active unit; all values update on unit switch.
24-hour hourly forecast: hour-by-hour for the next 24 hours showing time, icon and temperature in the active unit; user can scroll/page through all 24 hours without losing other content; values update on unit switch.

### REQ-FEAT-003 · approved · source: requirements:functional-temperature-units

A single control switches all displayed temperatures between Celsius and Fahrenheit, with locale-based default and persistence.

Switching the unit immediately updates current, feels-like, 5-day and 24-hour temperatures. First-visit default follows browser locale (Fahrenheit for US, Celsius otherwise); chosen unit is restored on reload/revisit.

### REQ-FEAT-004 · approved · source: requirements:functional-favorite-cities

Visitors can save the currently viewed city as a favorite and later reopen or remove it from a browser-stored favorites list.

Save a city as a favorite: control reflects favorite state; saving an already-favorited city does not duplicate it; stored in the browser.
Open and remove favorites: favorites list lets the visitor select a favorite to load its weather/forecasts, or remove one (deleted from list and browser). Favorites are restored on revisit in the same browser; an empty favorites area shows a helpful empty-state message.

### REQ-FEAT-005 · approved · source: requirements:functional-local-weather

On load, the app optionally detects the visitor's location (where supported) to show local weather without typing a city.

If the browser supports it, the app offers to detect location and, if permission is granted, shows current weather and forecasts for that location. If permission is declined, unsupported, or lookup fails, the app falls back to manual search, favorites or the last view without showing an error or blocking.

### REQ-FEAT-006 · approved · source: requirements:functional-weather-service-backend

The frontend calls the app's own backend endpoints, which call the weather provider for geocoding, current weather and both forecasts.

The backend returns a clear error status the frontend can show the user when the provider is unavailable, rate-limits or errors.

### REQ-FEAT-007 · approved · source: requirements:functional-layout-documentation

Responsive layout for mobile and desktop, plus basic setup and usage documentation with no real credentials.

Responsive mobile and desktop layout: search, current weather, forecasts, unit toggle and favorites all usable on phone and computer; no horizontal scrolling and tap-friendly controls on mobile; desktop uses available width; resizing reflows without breaking or hiding content.
Setup documentation: instructions so a developer/operator can configure the provider API key via the documented environment/secret variable and start the app; configuration examples show only bracketed placeholders, no real credentials.
Usage guidance: brief guidance on searching a city, switching °C/°F, saving/reopening favorites, and that favorites and unit preference are browser-only and do not sync across devices.

### NFR-001 · approved · source: requirements:NFR-001

Performance: backend caches weather responses to reuse provider calls.

The backend caches each city's geocoding, current weather and forecast responses for a short period so repeated searches for the same popular city return instantly and share a single provider call, keeping the app within the provider's free and rate limits.

**Related:** REQ-FEAT-006

### NFR-002 · approved · source: requirements:NFR-002

Security: the provider API key stays server-side and is never exposed to the browser.

The weather provider API key is configured only on the server through environment or secret configuration and is never sent to or exposed in the browser; backend error responses must not leak the key or internal details.

**Related:** REQ-FEAT-006

### NFR-003 · approved · source: requirements:NFR-003

Privacy: favorites and unit preference stay on the device, with no accounts or server-side personal data.

Favorite cities and the Celsius/Fahrenheit preference are stored only in the user's own browser; there are no accounts, no server-side personal data, and favorites do not sync across devices or browsers.

**Related:** REQ-FEAT-004, REQ-FEAT-003

### NFR-004 · approved · source: requirements:NFR-004

Availability: graceful handling of provider failures with clear retry messaging.

When the weather provider is unavailable, times out, rate-limits or returns an error, the app shows a clear error inviting the user to retry and never displays blank, stale or misleading weather; the forecast area can retry independently.

**Related:** REQ-FEAT-001, REQ-FEAT-002, REQ-FEAT-006

### NFR-005 · approved · source: requirements:NFR-005

Maintainability: controlled failure when the provider API key is missing.

If the provider API key is missing or not configured, the backend fails in a controlled way with a configuration error rather than calling the provider with no key.

**Related:** REQ-FEAT-006, NFR-002

### NFR-006 · approved · source: requirements:NFR-006

Usability: layout must be comfortable on both mobile and desktop.

On mobile there is no horizontal scrolling and controls are tap-friendly; on desktop the available width is used appropriately; resizing the window reflows the layout without breaking or hiding essential content.

**Related:** REQ-FEAT-007

### NFR-007 · approved · source: requirements:NFR-007

Security: documentation and configuration examples must never show real credentials.

All documentation and configuration examples use only bracketed placeholders such as <your-openweather-api-key> and never show real credentials, keys or secrets.

**Related:** REQ-FEAT-007, NFR-002
<!-- sdlc:auto:end narrative -->

<!-- sdlc:auto:start summary -->
**Requirements version:** v1  
**Delivery scope:** lightweight  
**Approved:** 2026-12-09

**Capabilities in scope:** City search with current weather details, 5-day forecast view, 24-hour hourly forecast view, Celsius / Fahrenheit temperature toggle, Save and re-open favorite cities, Browser-local storage of favorites and unit, Backend weather and geocoding endpoints, Browser geolocation for local weather on load, Responsive mobile and desktop layout, Basic setup and usage documentation, OpenWeatherMap for weather, forecast and geocoding, Browser storage for favorites and unit preference, Browser geolocation prompt for local weather, Browser-locale default units, English descriptions

**Approved technology stack:**

| Layer | Choice | Rationale |
|---|---|---|
| backend | FastAPI | You need a thin server for one real reason: your weather provider's API key must never sit in the browser where anyone could copy it and run up your usage. FastAPI sits between your app and the weather provider, holds the key, forwards city-search and forecast requests, and lets you cache responses so you call the paid provider less. It's lightweight and quick to stand up for a job this focused. |
| cloud | AWS | AWS comfortably hosts your responsive app and the small FastAPI proxy, scales up cheaply if your weather app gets popular, and offers a managed Redis cache and managed PostgreSQL so you don't babysit servers. For a free consumer app whose traffic is unpredictable, its pay-for-what-you-use pricing keeps idle costs low. |
| database | PostgreSQL | Honestly, your product stores nothing server-side today -- favorites and the °C/°F choice live in each person's browser by design. PostgreSQL is included as the default so that the moment you decide to add optional accounts, cross-device sync of favorites, or usage analytics, there's a proven place to put it without re-architecting. Until then it will sit mostly idle. |
| frontend | React | Your whole app is a single screen that updates as someone searches a city, flips °C/°F, or opens a saved favorite -- no page reloads. React handles exactly this kind of instant, interactive updating, is fully responsive for the mobile-and-desktop browsers you're targeting, and reads the browser's localStorage and geolocation directly, which is where your favorites and unit preference live. |
<!-- sdlc:auto:end summary -->

<!-- sdlc:auto:start epics -->
## EPIC-001: City Search and Current Weather

Allow an anonymous consumer to search for a city by name and view its current weather conditions, sourced via a third-party geocoding and weather provider.

Assumption: City search (geocoding), current weather and all forecast data come from a single third-party provider (e.g. OpenWeatherMap); the exact provider is an engineering choice and the app requires a provider API key configured server-side.
Assumption: Weather descriptions are shown in English unless the provider supplies localized text.

### US-001: Search for a city by name

**Priority:** critical

> As a weather app visitor, I want to type a city name and pick from matching results, so that I can view weather for the exact place I mean.

| ID | Given | When | Then |
|---|---|---|---|
| AC-001 | I am on the app and the search box is empty | I type a city name of at least two characters and submit the search | the app queries the provider's geocoding service and shows a list of matching locations, each with enough detail (such as city, region/state and country) to disambiguate between places with the same name |
| AC-002 | the search returns multiple matching locations | I select one of the matching locations | the app loads and displays the current weather for that selected location |
| AC-003 | I enter a city name that the provider returns no matches for | the search completes | the app shows a clear 'no matching city found' message and does not display stale or incorrect weather |
| AC-004 | I submit an empty search or only whitespace | the search is triggered | the app does not call the provider and prompts me to enter a city name |

### US-002: View current weather for a selected city

**Priority:** critical

> As a weather app visitor, I want to see the current conditions for the chosen city, so that I know the weather there right now.

| ID | Given | When | Then |
|---|---|---|---|
| AC-005 | I have selected a valid city | the current weather loads | the app displays the city name, temperature, feels-like temperature, humidity, wind, and a condition icon with a text description for the current conditions |
| AC-006 | temperatures and wind are displayed | the current unit preference is applied | temperature and feels-like values are shown in the active unit (°C or °F) consistent with the unit toggle |
| AC-007 | the provider request for current weather fails or times out | the app cannot retrieve the data | the app shows a clear error message inviting the user to retry and does not display blank or misleading values |

## EPIC-002: 5-Day and 24-Hour Forecasts

Provide a 5-day daily forecast and a 24-hour hourly forecast for the currently displayed city, using data from the third-party provider.

### US-003: View the 5-day forecast

**Priority:** high

> As a weather app visitor, I want to see a 5-day forecast for the current city, so that I can plan ahead for the coming days.

| ID | Given | When | Then |
|---|---|---|---|
| AC-008 | a city's weather is being displayed | the 5-day forecast loads | the app shows five upcoming days, each with the day, a condition icon and a high and low temperature in the active unit |
| AC-009 | the 5-day forecast is displayed | I switch the temperature unit | all forecast temperatures update to the newly selected unit |
| AC-010 | the provider request for the forecast fails | the forecast cannot be retrieved | the app shows a clear error for the forecast area and allows the user to retry |

### US-004: View the 24-hour hourly forecast

**Priority:** high

> As a weather app visitor, I want to see an hour-by-hour forecast for the next 24 hours, so that I can see how the weather changes through the day.

| ID | Given | When | Then |
|---|---|---|---|
| AC-011 | a city's weather is being displayed | the hourly forecast loads | the app shows the next 24 hours, each hour with its time, a condition icon and a temperature in the active unit |
| AC-012 | the 24-hour forecast has more entries than fit on screen | I view it on mobile or desktop | I can scroll or page through the full 24 hours without losing other content |
| AC-013 | the hourly forecast is displayed | I switch the temperature unit | all hourly temperatures update to the newly selected unit |

## EPIC-003: Temperature Unit Toggle

Let the user switch all displayed temperatures between Celsius and Fahrenheit, with the choice persisted locally.

Assumption: The default unit follows the user's browser locale on first visit; thereafter the stored preference is used.

### US-005: Toggle between Celsius and Fahrenheit

**Priority:** high

> As a weather app visitor, I want to switch all temperatures between °C and °F with one control, so that I can read temperatures in the unit I prefer.

| ID | Given | When | Then |
|---|---|---|---|
| AC-014 | the app is showing current weather and forecasts | I activate the unit toggle | every temperature on screen (current, feels-like, 5-day and 24-hour) switches to the other unit immediately |
| AC-015 | I have not set a unit preference before | I open the app for the first time | the default unit is chosen from my browser locale (°F for US locale, °C otherwise) |
| AC-016 | I have chosen a unit and then reload or revisit the app | the app loads | my previously chosen unit is restored from browser-local storage |

## EPIC-004: Favorite Cities

Allow the user to save cities as favorites and quickly re-open them, with favorites stored only in the browser.

Assumption: Favorites are stored in browser-local storage only; there are no accounts and favorites do not sync across devices or browsers.

### US-006: Save a city as a favorite

**Priority:** high

> As a weather app visitor, I want to save a city to my favorites, so that I can return to it quickly later.

| ID | Given | When | Then |
|---|---|---|---|
| AC-017 | I am viewing weather for a city that is not yet a favorite | I choose to save it as a favorite | the city is added to my favorites list and stored in browser-local storage, and the control reflects that it is now a favorite |
| AC-018 | a city is already in my favorites | I try to save the same city again | the app does not create a duplicate entry |

### US-007: Re-open and remove favorite cities

**Priority:** high

> As a weather app visitor, I want to see my saved favorites and open or remove them, so that I can manage the cities I care about.

| ID | Given | When | Then |
|---|---|---|---|
| AC-019 | I have one or more saved favorites | I view my favorites list | each saved city is listed and I can select one to load its current weather and forecasts |
| AC-020 | I have a city in my favorites | I remove it from favorites | it is deleted from the favorites list and from browser-local storage |
| AC-021 | I have saved favorites and I revisit the app on the same browser | the app loads | my favorites list is restored from browser-local storage |
| AC-022 | I have no saved favorites | I view the favorites area | the app shows an empty-state message explaining how to add favorites rather than an error |

## EPIC-005: Local Weather via Browser Geolocation

Optionally detect the user's location on first load to show local weather, in addition to manual search.

Assumption (medium confidence): Browser geolocation is offered to show local weather on first load; it is optional and the app remains fully usable through manual city search if the user declines or geolocation is unavailable.

### US-008: Show local weather on load via geolocation

**Priority:** medium

> As a weather app visitor, I want the app to offer to show weather for my current location, so that I can see local weather without typing a city.

| ID | Given | When | Then |
|---|---|---|---|
| AC-023 | I open the app and the browser supports geolocation | the app loads | the app requests my location permission and, if I grant it, displays current weather and forecasts for my detected location |
| AC-024 | the app requests geolocation permission | I decline the permission | the app falls back to manual city search (or my favorites/last view) without showing an error |
| AC-025 | my browser does not support geolocation or the location lookup fails | the app loads | the app remains fully usable via manual city search and does not block on the failed location attempt |

## EPIC-006: Backend Weather and Geocoding Integration

Provide backend endpoints that proxy the third-party provider for geocoding, current weather and forecasts, keeping the provider API key server-side.

Assumption: The provider API key (e.g. OPENWEATHER_API_KEY) is configured server-side via secret/environment configuration and is never exposed to the browser. Example placeholder value: <your-openweather-api-key>.

### US-009: Serve weather and geocoding through backend endpoints

**Priority:** high

> As a app operator, I want the frontend to call our own backend endpoints that wrap the weather provider, so that the provider API key stays server-side and the frontend has a stable interface.

| ID | Given | When | Then |
|---|---|---|---|
| AC-026 | the frontend needs geocoding, current weather or forecast data | it makes a request | it calls a backend endpoint that in turn calls the provider, and the provider API key is never sent to or exposed in the browser |
| AC-027 | a valid backend request for weather or forecast data | the backend calls the provider successfully | the backend returns the data needed for current conditions, the 5-day forecast and the 24-hour forecast for the requested location |
| AC-028 | the provider is unavailable, rate-limits, or returns an error | a backend request is processed | the backend returns a clear error status that the frontend can present to the user, without leaking the API key or internal details |
| AC-029 | the provider API key is missing or not configured | the backend starts or handles a request | the backend fails in a controlled way with a configuration error rather than calling the provider with no key |

## EPIC-007: Responsive Layout

Deliver a responsive web layout that works well on mobile and desktop browsers.

Assumption: Delivered as a responsive web app only; no native iOS/Android app is included.

### US-010: Use the app responsively on mobile and desktop

**Priority:** high

> As a weather app visitor, I want the layout to adapt to my screen size, so that I can use the app comfortably on phone or computer.

| ID | Given | When | Then |
|---|---|---|---|
| AC-030 | I open the app on a mobile-sized screen | the page renders | search, current weather, forecasts, unit toggle and favorites are all usable without horizontal scrolling and controls are tap-friendly |
| AC-031 | I open the app on a desktop-sized screen | the page renders | the layout uses the available width appropriately and all the same functionality is available |
| AC-032 | I resize the browser window | the viewport width changes between mobile and desktop sizes | the layout reflows without breaking or hiding essential content |

## EPIC-008: Setup and Usage Documentation

Provide basic documentation for setting up, configuring and using the app.

Assumption: The app is free with no payments, subscriptions, accounts, roles or admin functions; documentation reflects a single anonymous user type. Any credentials shown in docs use placeholders such as <your-openweather-api-key>.

### US-011: Set up and run the app from documentation

**Priority:** medium

> As a developer or operator, I want clear setup instructions, so that I can configure and run the app with my own provider API key.

| ID | Given | When | Then |
|---|---|---|---|
| AC-033 | I have the project source | I follow the setup documentation | I can configure the provider API key via the documented environment/secret variable (shown only as a placeholder such as <your-openweather-api-key>) and start the app successfully |
| AC-034 | the documentation includes configuration examples | I read them | no real credentials, keys or secrets are shown anywhere; only bracketed placeholders are used |

### US-012: Understand how to use the app

**Priority:** low

> As a weather app visitor, I want brief usage guidance, so that I understand how to search, toggle units, use favorites and geolocation.

| ID | Given | When | Then |
|---|---|---|---|
| AC-035 | I read the usage documentation | I look for how to use core features | it explains searching for a city, switching between °C and °F, saving and reopening favorites, and that favorites and unit preference are stored only in my browser and do not sync across devices |
<!-- sdlc:auto:end epics -->
