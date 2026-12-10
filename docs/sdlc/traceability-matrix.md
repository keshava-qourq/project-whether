# Traceability Matrix

> Maintained by QuorQ AI SDLC. Text between `sdlc:auto` markers is regenerated; anything outside them is yours and is kept.

<!-- sdlc:auto:start legend -->
Built from recorded links, not written by a model: requirement key → plan item (`source_stable_key`) → development ticket (`stable_key`) → the ticket's test steps → the last live deployment that started after the work finished. **AC tests** counts the story's acceptance criteria that have a test case, and those whose test cases all passed in the latest finished E2E run. **Tests** counts the tests written for the story, and **Result** how many last passed, how many failed and when, as of this page's generation; the Documentation tab shows them live.
<!-- sdlc:auto:end legend -->

<!-- sdlc:auto:start matrix -->
| Requirement | Epic | Title | Plan items | Sprint | Design | Code | Commits | Ticket | Test step | Tests | Result | AC tests | Deployed |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| US-001 | EPIC-001 | Search for a city by name | US-001 | 1 | GET /api/geocode, frontend | .env.example, README.md, backend/app/errors.py, backend/app/main.py, backend/app/routers/geocode.py +29 more | 48526c2 | delivered | failed | 0 | No tests | 0/4 tested · 0/4 passing | 23d12a11f6d9 |
| US-002 | EPIC-001 | View current weather for a selected city | US-002 | 1 | GET /api/weather, frontend | README.md, backend/app/errors.py, backend/app/main.py, backend/app/routers/weather.py, backend/app/schemas.py +7 more | 3056cc0 | delivered | succeeded | 0 | No tests | 0/3 tested · 0/3 passing | 23d12a11f6d9 |
| US-003 | EPIC-002 | View the 5-day forecast | US-003 | 2 | GET /api/forecast, frontend | backend/tests/integration/test_forecast.py, frontend/src/screens/Weather.test.tsx, frontend/src/screens/Weather.tsx | 681c535 | delivered | succeeded | 0 | No tests | 0/3 tested · 0/3 passing | 23d12a11f6d9 |
| US-004 | EPIC-002 | View the 24-hour hourly forecast | US-004 | 2 | GET /api/forecast, frontend | backend/app/weather/service.py, backend/tests/integration/test_us004_hourly_forecast.py, backend/tests/unit/test_weather_service.py, frontend/src/screens/Weather.test.tsx, frontend/src/screens/Weather.tsx | 2ec90af | delivered | succeeded | 0 | No tests | 0/3 tested · 0/3 passing | 23d12a11f6d9 |
| US-005 | EPIC-003 | Toggle between Celsius and Fahrenheit | US-005 | 2 | frontend | backend/tests/integration/test_us005_unit_toggle.py, frontend/src/lib/temperature.test.ts, frontend/src/lib/temperature.ts, frontend/src/screens/Weather.test.tsx, frontend/src/screens/Weather.tsx | 12d1b8f | delivered | succeeded | 0 | No tests | 0/3 tested · 0/3 passing | 23d12a11f6d9 |
| US-006 | EPIC-004 | Save a city as a favorite | US-006 | 2 | frontend | frontend/src/lib/favorites.ts, frontend/src/screens/Weather.test.tsx, frontend/src/screens/Weather.tsx | d16da2c | delivered | skipped | 0 | No tests | 0/2 tested · 0/2 passing | 23d12a11f6d9 |
| US-007 | EPIC-004 | Re-open and remove favorite cities | US-007 | 2 | frontend | backend/tests/integration/test_us007_favorites.py, frontend/src/lib/favorites.ts, frontend/src/screens/Weather.test.tsx, frontend/src/screens/Weather.tsx | b2bc3ab | delivered | succeeded | 0 | No tests | 0/4 tested · 0/4 passing | 23d12a11f6d9 |
| US-008 | EPIC-005 | Show local weather on load via geolocation | US-008 | 3 | GET /api/forecast, GET /api/weather, frontend | — | — | not started | not run | 0 | No tests | 0/3 tested · 0/3 passing | — |
| US-009 | EPIC-006 | Serve weather and geocoding through backend endpoints | US-009, US-009-T1, US-009-T2, US-009-T3, US-009-T4 | 1 | GET /api/forecast, GET /api/geocode, GET /api/weather, GET /health, backend, cache, weather_provider | README.md, backend/app/errors.py, backend/app/main.py, backend/app/routers/weather.py, backend/app/schemas.py +12 more | 19f1a10 | delivered | succeeded | 0 | No tests | 0/4 tested · 0/4 passing | 23d12a11f6d9 |
| US-010 | EPIC-007 | Use the app responsively on mobile and desktop | US-010 | 3 | frontend | — | — | not started | not run | 0 | No tests | 0/3 tested · 0/3 passing | — |
| US-011 | EPIC-008 | Set up and run the app from documentation | US-011 | 1 | backend | backend/tests/integration/test_us011_setup.py, frontend/src/screens/Help.test.tsx, frontend/src/screens/Help.tsx | 0877eb2 | delivered | succeeded | 0 | No tests | 0/2 tested · 0/2 passing | 23d12a11f6d9 |
| US-012 | EPIC-008 | Understand how to use the app | US-012 | 3 | frontend | — | — | not started | not run | 0 | No tests | 0/1 tested · 0/1 passing | — |
<!-- sdlc:auto:end matrix -->
