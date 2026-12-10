# Architecture

> Maintained by QuorQ AI SDLC. Text between `sdlc:auto` markers is regenerated; anything outside them is yours and is kept.

<!-- sdlc:auto:start narrative -->
## Overview

### ARCH-SUM-001 · approved · source: architecture:summary

Lightweight, anonymous weather app: React 19 SPA talking to a thin FastAPI proxy over OpenWeatherMap, with Redis caching and an idle, reserved PostgreSQL instance.

React 19 single-page frontend talks to a FastAPI 0.115 backend that proxies OpenWeatherMap for geocoding, current weather, 5-day forecast and 24-hour forecast. The backend exists chiefly to keep OPENWEATHER_API_KEY server-side and to cache provider responses in Redis for a few minutes so repeated searches for popular cities share one provider call and stay inside rate limits. Favorites and the C/F unit preference live only in browser localStorage by design, so no personal data is stored server-side; managed PostgreSQL 16 is provisioned but sits idle as a future home for optional accounts or analytics. Everything runs on AWS, with the SPA and API served from two separate origins and the SPA sending requests to the API base URL from NEXT_PUBLIC/VITE config.

**Related:** REQ-STACK-001, REQ-SERVICES-001

### ARCH-COMP-001 · approved · source: architecture:component:frontend

Weather SPA (React 19): single-screen responsive UI for all weather features.

Single-screen responsive UI for city search, current weather, 5-day and 24-hour forecasts, C/F toggle, favorites and geolocation prompt. Reads/writes favorites and unit preference in browser localStorage and reads geolocation. Calls the backend API for all weather data.

**Related:** REQ-FEAT-001, REQ-FEAT-002, REQ-FEAT-003, REQ-FEAT-004, REQ-FEAT-005, REQ-FEAT-007, NFR-003, NFR-006

### ARCH-COMP-002 · approved · source: architecture:component:backend

Weather Proxy API (FastAPI 0.115): thin proxy that holds the provider key, caches responses, and returns clean errors.

Thin proxy that wraps OpenWeatherMap for geocoding, current weather and forecasts, holds the provider API key server-side, caches responses in Redis, and returns clean error statuses without leaking the key or internal details.

**Related:** REQ-FEAT-006, NFR-001, NFR-002, NFR-005

### ARCH-COMP-003 · approved · source: architecture:component:cache

Response Cache (Redis 7, redis:7-alpine): short-TTL cache of geocoding/weather/forecast responses.

Short-TTL cache of geocoding, current weather and forecast responses keyed by location so repeated requests for the same city reuse a single provider call and return instantly.

**Related:** NFR-001

### ARCH-COMP-004 · approved · source: architecture:component:database

PostgreSQL 16 (reserved): provisioned but idle managed relational database for future needs.

Managed relational database provisioned but idle today; reserved as the future home for optional accounts, cross-device favorites sync or usage analytics without re-architecting. No server-side personal data is stored at MVP.

**Related:** REQ-STACK-001, NFR-003

### ARCH-COMP-005 · approved · source: architecture:component:weather_provider

OpenWeatherMap: external third-party provider for geocoding, current conditions, and both forecasts.

External third-party provider supplying geocoding (city search), current conditions, 5-day forecast and 24-hour hourly forecast via a single API key.

**Related:** REQ-SERVICES-001

### ARCH-PATH-001 · approved · source: architecture:critical-path:city-search-and-current-weather

City search and current weather critical path: client-validated input, cached geocoding, then current weather plus forecasts on selection.

Visitor types a city name (>=2 chars); the frontend calls the backend geocode endpoint; the backend resolves matches via OpenWeatherMap (cached); on selection the frontend requests current weather plus forecasts for the chosen coordinates. Empty/whitespace input is rejected client-side without calling the provider, no matches shows a clear message, and provider failures return a clean error for retry.

**Related:** REQ-FEAT-001

### ARCH-PATH-002 · approved · source: architecture:critical-path:forecast-retrieval-with-unit-toggle

Forecast retrieval and unit toggle: combined forecast fetched once, served from cache or provider, unit switch re-renders without a new call.

After a city is displayed, the frontend requests the combined 5-day and 24-hour forecast from the backend. The backend serves from Redis or fetches from OpenWeatherMap. Temperatures are rendered in the active unit, and the client-side C/F toggle re-renders all current and forecast temperatures instantly from already-fetched data without a new provider call.

**Related:** REQ-FEAT-002, REQ-FEAT-003

### ARCH-ENDPOINT-001 · approved · source: architecture:endpoint:/api/geocode

GET /api/geocode resolves a city name to matching locations via OpenWeatherMap geocoding.

Returns city, region/state, country, lat, lon. Rejects queries shorter than two non-whitespace characters.

**Related:** REQ-FEAT-001

### ARCH-ENDPOINT-002 · approved · source: architecture:endpoint:/api/weather

GET /api/weather returns current conditions for given coordinates in a base unit for client-side conversion.

Returns temperature, feels-like, humidity, wind, condition icon code and English description.

**Related:** REQ-FEAT-001

### ARCH-ENDPOINT-003 · approved · source: architecture:endpoint:/api/forecast

GET /api/forecast returns the 5-day daily forecast and 24-hour hourly forecast for given coordinates.

5-day: day, icon, high, low. 24-hour: time, icon, temp.

**Related:** REQ-FEAT-002

### ARCH-ENDPOINT-004 · approved · source: architecture:endpoint:/health

GET /health is a liveness/readiness check that also reports whether the provider API key is configured.

Surfaces a missing key as a controlled configuration error.

**Related:** NFR-005

### ARCH-NODE-001 · approved · source: architecture:deployment-node:SPA-Host

SPA Host: React 19 static build served from S3 + CloudFront.

Static assets served to the browser.

**Related:** ARCH-COMP-001

### ARCH-NODE-002 · approved · source: architecture:deployment-node:API-Service

API Service: FastAPI 0.115 proxy running on Python 3.12, AWS ECS Fargate (small container).

Hosts the backend proxy endpoints.

**Related:** ARCH-COMP-002

### ARCH-NODE-003 · approved · source: architecture:deployment-node:Redis-Cache

Redis Cache: Redis 7 (redis:7-alpine) on managed AWS ElastiCache.

Hosts the response cache.

**Related:** ARCH-COMP-003

### ARCH-NODE-004 · approved · source: architecture:deployment-node:PostgreSQL-reserved

PostgreSQL (reserved): Amazon RDS for PostgreSQL 16.

Reserved, idle at MVP for future server-side data needs.

**Related:** ARCH-COMP-004

### ARCH-NODE-005 · approved · source: architecture:deployment-node:OpenWeatherMap

OpenWeatherMap: external third-party SaaS API.

Provides geocoding, current weather and forecast data consumed by the backend.

**Related:** ARCH-COMP-005

### ARCH-TECH-001 · approved · source: architecture:technology-decision:frontend

Frontend chosen: React 19, over alternatives Vue and Svelte.

The whole app is a single screen that updates instantly as the user searches, flips C/F or opens a favorite; React 19 handles this interactive state and reads localStorage and the geolocation API directly for favorites and unit preference.

**Related:** REQ-STACK-001

### ARCH-TECH-002 · approved · source: architecture:technology-decision:backend

Backend chosen: FastAPI 0.115, over alternatives Express and Flask.

A thin proxy is needed only to keep OPENWEATHER_API_KEY server-side and to cache provider responses; FastAPI 0.115 is lightweight, async-friendly for outbound provider calls, and quick to stand up for this focused job.

**Related:** REQ-STACK-001, NFR-002

### ARCH-TECH-003 · approved · source: architecture:technology-decision:database

Database chosen: PostgreSQL 16, over alternatives None-at-MVP and DynamoDB.

The product stores nothing server-side today, but PostgreSQL 16 is provisioned as the default so optional accounts, cross-device favorites sync or usage analytics can be added later without re-architecting.

**Related:** REQ-STACK-001

### ARCH-TECH-004 · approved · source: architecture:technology-decision:cloud

Cloud chosen: AWS, over alternatives GCP and Azure.

AWS hosts the static SPA and the small FastAPI proxy, offers managed Redis (ElastiCache) and managed PostgreSQL (RDS), and its pay-for-use pricing keeps idle costs low for a free consumer app with unpredictable traffic.

**Related:** REQ-STACK-001
<!-- sdlc:auto:end narrative -->

<!-- sdlc:auto:start building-blocks -->
## Building Block View

| ID | Name | Technology | Responsibility | Depends on |
|---|---|---|---|---|
| frontend | Weather SPA | React 19 | Single-screen responsive UI for city search, current weather, 5-day and 24-hour forecasts, C/F toggle, favorites and geolocation prompt. Reads/writes favorites and unit preference in browser localStorage and reads geolocation. Calls the backend API for all weather data. | backend |
| backend | Weather Proxy API | FastAPI 0.115 | Thin proxy that wraps OpenWeatherMap for geocoding, current weather and forecasts, holds the provider API key server-side, caches responses in Redis, and returns clean error statuses without leaking the key or internal details. | cache, weather_provider |
| cache | Response Cache | Redis 7 (redis:7-alpine) | Short-TTL cache of geocoding, current weather and forecast responses keyed by location so repeated requests for the same city reuse a single provider call and return instantly. | — |
| database | PostgreSQL (reserved) | PostgreSQL 16 | Managed relational database provisioned but idle today; reserved as the future home for optional accounts, cross-device favorites sync or usage analytics without re-architecting. No server-side personal data is stored at MVP. | — |
| weather_provider | OpenWeatherMap | OpenWeatherMap API | External third-party provider supplying geocoding (city search), current conditions, 5-day forecast and 24-hour hourly forecast via a single API key. | — |

```mermaid
graph TD
  c_frontend["Weather SPA"]
  c_backend["Weather Proxy API"]
  c_cache["Response Cache"]
  c_database["PostgreSQL (reserved)"]
  c_weather_provider["OpenWeatherMap"]
  c_frontend --> c_backend
  c_backend --> c_cache
  c_backend --> c_weather_provider
```
<!-- sdlc:auto:end building-blocks -->

<!-- sdlc:auto:start runtime -->
## Runtime View

### City search and current weather

Visitor types a city name (>=2 chars), the frontend calls the backend geocode endpoint, the backend resolves matches via OpenWeatherMap (cached), and on selection the frontend requests current weather plus forecasts for the chosen coordinates. Empty/whitespace input is rejected client-side without calling the provider, no matches shows a clear message, and provider failures return a clean error for retry.

- **Components:** frontend, backend, cache, weather_provider
- **Modules:** search_box, weather_router, geocode_service, weather_service, cache_client, owm_client
- **Key functions:** validateQuery(q), GET /api/geocode?q=, geocode(q), GET /api/weather?lat&lon, get_current(lat, lon), cache_get_or_fetch(key, ttl, fetch)

```mermaid
sequenceDiagram
  participant U as User
  participant SPA as Weather SPA
  participant API as Weather Proxy API
  participant R as Redis
  participant OWM as OpenWeatherMap
  U->>SPA: Type city name and submit
  SPA->>SPA: Validate at least two non-space chars
  SPA->>API: GET /api/geocode?q=city
  API->>R: Lookup cached geocode
  alt Cache miss
    API->>OWM: Geocoding request with server-side key
    OWM-->>API: Matching locations
    API->>R: Store with short TTL
  end
  API-->>SPA: List of matches
  U->>SPA: Select a location
  SPA->>API: GET /api/weather?lat&lon
  API->>R: Lookup cached current weather
  alt Cache miss
    API->>OWM: Current weather request
    OWM-->>API: Current conditions
    API->>R: Store with short TTL
  end
  API-->>SPA: Current weather payload
  SPA-->>U: Render conditions in active unit
```

### Forecast retrieval with unit toggle

After a city is displayed, the frontend requests the combined 5-day and 24-hour forecast from the backend. The backend serves from Redis or fetches from OpenWeatherMap. Temperatures are rendered in the active unit, and the client-side C/F toggle re-renders all current and forecast temperatures instantly from already-fetched data without a new provider call.

- **Components:** frontend, backend, cache, weather_provider
- **Modules:** forecast_router, forecast_service, cache_client, owm_client, unit_converter
- **Key functions:** GET /api/forecast?lat&lon, get_forecast(lat, lon), toDisplayUnit(valueC, unit), applyUnit(unit)

```mermaid
sequenceDiagram
  participant SPA as Weather SPA
  participant API as Weather Proxy API
  participant R as Redis
  participant OWM as OpenWeatherMap
  SPA->>API: GET /api/forecast?lat&lon
  API->>R: Lookup cached forecast
  alt Cache miss
    API->>OWM: 5-day and hourly forecast request
    OWM-->>API: Forecast data
    API->>R: Store with short TTL
  else Provider error
    API-->>SPA: 502 with safe error body
  end
  API-->>SPA: Forecast payload in Celsius base
  SPA->>SPA: Render 5-day and 24-hour in active unit
  SPA->>SPA: On toggle, convert all temps client-side
```
<!-- sdlc:auto:end runtime -->

<!-- sdlc:auto:start deployment-view -->
## Deployment View

| Name | Service | Runtime | Scaling | Environment |
|---|---|---|---|---|
| SPA Host | React 19 static build on S3 + CloudFront | Static assets (browser) | CDN edge caching | dev |
| API Service | FastAPI 0.115 proxy | Python 3.12 on AWS (ECS Fargate / small container) | 1 task dev, horizontal scale-out when popular | dev |
| Redis Cache | Redis 7 (redis:7-alpine, managed ElastiCache in AWS) | Redis 7 | Single node dev | dev |
| PostgreSQL (reserved) | Amazon RDS for PostgreSQL 16 | PostgreSQL 16 | Single small instance, idle | dev |
| OpenWeatherMap | External OpenWeatherMap API | Third-party SaaS | Provider-managed | dev |

| Source | Target | Protocol |
|---|---|---|
| SPA Host | API Service | HTTPS |
| API Service | Redis Cache | TCP (Redis protocol via REDIS_URL) |
| API Service | OpenWeatherMap | HTTPS |
| API Service | PostgreSQL (reserved) | TCP/5432 (provisioned, unused at MVP) |

```mermaid
graph LR
  n_SPA_Host["SPA Host<br/>React 19 static build on S3 + CloudFront"]
  n_API_Service["API Service<br/>FastAPI 0.115 proxy"]
  n_Redis_Cache["Redis Cache<br/>Redis 7 (redis:7-alpine, managed ElastiCache in AWS)"]
  n_PostgreSQL__reserved_["PostgreSQL (reserved)<br/>Amazon RDS for PostgreSQL 16"]
  n_OpenWeatherMap["OpenWeatherMap<br/>External OpenWeatherMap API"]
  n_SPA_Host -->|"HTTPS"| n_API_Service
  n_API_Service -->|"TCP (Redis protocol via REDIS_URL)"| n_Redis_Cache
  n_API_Service -->|"HTTPS"| n_OpenWeatherMap
  n_API_Service -->|"TCP/5432 (provisioned, unused at MVP)"| n_PostgreSQL__reserved_
```
<!-- sdlc:auto:end deployment-view -->

<!-- sdlc:auto:start decisions -->
## Architecture Decisions

| Layer | Choice | ADR |
|---|---|---|
| Frontend | React 19 | [ADR-0001](adr/frontend.md) |
| Backend | FastAPI 0.115 | [ADR-0002](adr/backend.md) |
| Database | PostgreSQL 16 | [ADR-0003](adr/database.md) |
| Cloud | AWS | [ADR-0004](adr/cloud.md) |
<!-- sdlc:auto:end decisions -->

<!-- sdlc:auto:start links -->
## Related Documents

- [Data Model](data-model.md)
- [API Specification](api/openapi.yaml)
- [Architecture Decision Records](adr/README.md)
<!-- sdlc:auto:end links -->
