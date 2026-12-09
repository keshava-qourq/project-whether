<!-- sdlc:auto:start adr -->
# ADR-0002: Use FastAPI 0.115 for Backend

Status: Accepted  
Date: 2026-12-09

## Context and Problem Statement

Which Backend technology does the project use? Decided in architecture v1.

## Considered Options

- FastAPI 0.115
- Express
- Flask

## Decision Outcome

Chosen option: FastAPI 0.115, because A thin proxy is needed only to keep OPENWEATHER_API_KEY server-side and to cache provider responses; FastAPI 0.115 is lightweight, async-friendly for outbound provider calls, and quick to stand up for this focused job.

## Consequences

Adds a server to an otherwise static app, but that server is exactly what protects the API key (NFR-002) and enables shared caching (NFR-001).
<!-- sdlc:auto:end adr -->