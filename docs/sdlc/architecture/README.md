# Architecture

> Maintained by QuorQ AI SDLC. Text between `sdlc:auto` markers is regenerated; anything outside them is yours and is kept.

<!-- sdlc:auto:start narrative -->
## Overview

### ARCH-001 · approved · source: architecture:summary

Project-whether is an anonymous React 19 SPA backed by a thin FastAPI proxy that calls OpenWeatherMap for geocoding, current weather and forecasts, with Redis caching and an idle PostgreSQL instance reserved for the future.

Approved v1 architecture. The backend exists chiefly to keep OPENWEATHER_API_KEY server-side and to cache provider responses in Redis for a few minutes so repeated searches for popular cities share one provider call and stay inside rate limits. Favorites and the C/F unit preference live only in browser localStorage by design -- no personal data is stored server-side. Managed PostgreSQL 16 is provisioned but sits idle as a future home for optional accounts or analytics. Everything runs on AWS, with the SPA and API served from two separate origins; the SPA sends requests to the API base URL from NEXT_PUBLIC/VITE config.

**Related:** ARCH-COMP-FRONTEND, ARCH-COMP-BACKEND, ARCH-COMP-CACHE, ARCH-COMP-DB, ARCH-COMP-PROVIDER, ARCH-DEPLOY-TOPOLOGY

### ARCH-COMP-FRONTEND · approved · source: architecture:component:frontend

Weather SPA built in React 19: a single-screen responsive UI for city search, current weather, 5-day and 24-hour forecasts, C/F toggle, favorites and a geolocation prompt.

Reads and writes favorites and unit preference directly in browser localStorage and reads the browser geolocation API; holds no server-side state. Calls the backend API for all weather data (geocoding, current conditions, forecasts).

**Related:** ARCH-COMP-BACKEND, ARCH-CP-SEARCH, ARCH-CP-FORECAST, ARCH-TECH-FRONTEND

### ARCH-COMP-BACKEND · approved · source: architecture:component:backend

Weather Proxy API built in FastAPI 0.115: a thin proxy wrapping OpenWeatherMap for geocoding, current weather and forecasts.

Holds the provider API key server-side so it is never exposed to the client, caches responses in Redis, and returns clean error statuses without leaking the key or internal details.

**Related:** ARCH-COMP-FRONTEND, ARCH-COMP-CACHE, ARCH-COMP-PROVIDER, ARCH-EP-GEOCODE, ARCH-EP-WEATHER, ARCH-EP-FORECAST, ARCH-EP-HEALTH, ARCH-TECH-BACKEND

### ARCH-COMP-CACHE · approved · source: architecture:component:cache

Redis 7 (redis:7-alpine) short-TTL response cache keyed by location.

Caches geocoding, current weather and forecast responses so repeated requests for the same city reuse a single OpenWeatherMap call and return instantly, keeping the app inside provider rate limits.

**Related:** ARCH-COMP-BACKEND, ARCH-COMP-PROVIDER

### ARCH-COMP-DB · approved · source: architecture:component:database

Managed PostgreSQL 16 database, provisioned but idle at MVP.

Reserved as the future home for optional accounts, cross-device favorites sync or usage analytics without re-architecting. No server-side personal data is stored today; favorites and unit preference live only in browser localStorage.

**Related:** ARCH-TECH-DB

### ARCH-COMP-PROVIDER · approved · source: architecture:component:weather_provider

OpenWeatherMap is the external third-party provider for all weather data.

Supplies geocoding (city search), current conditions, 5-day forecast and 24-hour hourly forecast via a single API key, which the backend holds server-side.

**Related:** ARCH-COMP-BACKEND, ARCH-COMP-CACHE

### ARCH-CP-SEARCH · approved · source: architecture:critical_path:city_search_and_current_weather

City search and current weather critical path: visitor types a city name (>=2 chars), frontend calls backend geocode, backend resolves via OpenWeatherMap (cached), then frontend requests current weather plus forecasts for the chosen coordinates.

Empty/whitespace input is rejected client-side without calling the provider; no matches shows a clear message; provider failures return a clean error for retry.

**Related:** ARCH-COMP-FRONTEND, ARCH-COMP-BACKEND, ARCH-COMP-PROVIDER, ARCH-EP-GEOCODE, ARCH-EP-WEATHER

### ARCH-CP-FORECAST · approved · source: architecture:critical_path:forecast_retrieval_with_unit_toggle

After a city is displayed, the frontend requests the combined 5-day and 24-hour forecast from the backend, served from Redis or fetched from OpenWeatherMap.

Temperatures are rendered in the active unit. The client-side C/F toggle re-renders all current and forecast temperatures instantly from already-fetched data without a new provider call.

**Related:** ARCH-COMP-FRONTEND, ARCH-COMP-BACKEND, ARCH-COMP-CACHE, ARCH-EP-FORECAST

### ARCH-EP-GEOCODE · approved · source: architecture:endpoint:GET /api/geocode

GET /api/geocode resolves a city name to matching locations (city, region/state, country, lat, lon) via OpenWeatherMap geocoding.

Rejects queries shorter than two non-whitespace characters.

**Related:** ARCH-COMP-BACKEND, ARCH-COMP-PROVIDER, ARCH-CP-SEARCH

### ARCH-EP-WEATHER · approved · source: architecture:endpoint:GET /api/weather

GET /api/weather returns current conditions (temperature, feels-like, humidity, wind, condition icon code and English description) for given coordinates.

Values are provided in a base unit for client-side conversion between °C and °F.

**Related:** ARCH-COMP-BACKEND, ARCH-CP-SEARCH

### ARCH-EP-FORECAST · approved · source: architecture:endpoint:GET /api/forecast

GET /api/forecast returns the 5-day daily forecast (day, icon, high, low) and the 24-hour hourly forecast (time, icon, temp) for given coordinates.

**Related:** ARCH-COMP-BACKEND, ARCH-CP-FORECAST

### ARCH-EP-HEALTH · approved · source: architecture:endpoint:GET /health

GET /health is a liveness/readiness check that also reports whether the provider API key is configured.

A missing OpenWeatherMap API key surfaces as a controlled configuration error rather than a silent failure.

**Related:** ARCH-COMP-BACKEND

### ARCH-DEPLOY-TOPOLOGY · approved · source: architecture:deployment_nodes

All components are deployed on AWS: the SPA as a static build on S3 + CloudFront, the API as a FastAPI/Python 3.12 container on ECS Fargate, Redis via managed ElastiCache, PostgreSQL via managed RDS, and OpenWeatherMap as an external third-party SaaS.

Nodes: SPA Host (React 19 static build on S3 + CloudFront, static assets served from the browser); API Service (FastAPI 0.115 proxy, Python 3.12 on AWS ECS Fargate, small container); Redis Cache (Redis 7 / redis:7-alpine, managed ElastiCache in AWS); PostgreSQL (reserved) (Amazon RDS for PostgreSQL 16); OpenWeatherMap (external API, third-party SaaS).

**Related:** ARCH-COMP-FRONTEND, ARCH-COMP-BACKEND, ARCH-COMP-CACHE, ARCH-COMP-DB, ARCH-COMP-PROVIDER, ARCH-TECH-CLOUD

### ARCH-TECH-FRONTEND · approved · source: architecture:technology_decision:frontend

Chose React 19 for the frontend over Vue and Svelte.

The whole app is a single screen that updates instantly as the user searches, flips C/F or opens a favorite; React 19 handles this interactive state and reads localStorage and the geolocation API directly for favorites and unit preference.

**Related:** ARCH-COMP-FRONTEND

### ARCH-TECH-BACKEND · approved · source: architecture:technology_decision:backend

Chose FastAPI 0.115 for the backend over Express and Flask.

A thin proxy is needed only to keep OPENWEATHER_API_KEY server-side and to cache provider responses; FastAPI 0.115 is lightweight, async-friendly for outbound provider calls, and quick to stand up for this focused job.

**Related:** ARCH-COMP-BACKEND

### ARCH-TECH-DB · approved · source: architecture:technology_decision:database

Chose PostgreSQL 16 over no database or DynamoDB, provisioned but unused at MVP.

The product stores nothing server-side today, but PostgreSQL 16 is provisioned as the default so optional accounts, cross-device favorites sync or usage analytics can be added later without re-architecting.

**Related:** ARCH-COMP-DB

### ARCH-TECH-CLOUD · approved · source: architecture:technology_decision:cloud

Chose AWS over GCP and Azure as the hosting platform.

AWS hosts the static SPA and the small FastAPI proxy, offers managed Redis (ElastiCache) and managed PostgreSQL (RDS), and its pay-for-use pricing keeps idle costs low for a free consumer app with unpredictable traffic.

**Related:** ARCH-DEPLOY-TOPOLOGY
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
