<!-- sdlc:auto:start adr -->
# ADR-0004: Use AWS for Cloud

Status: Accepted  
Date: 2026-12-09

## Context and Problem Statement

Which Cloud technology does the project use? Decided in architecture v1.

## Considered Options

- AWS
- GCP
- Azure

## Decision Outcome

Chosen option: AWS, because AWS hosts the static SPA and the small FastAPI proxy, offers managed Redis (ElastiCache) and managed PostgreSQL (RDS), and its pay-for-use pricing keeps idle costs low for a free consumer app with unpredictable traffic.

## Consequences

More service surface than a single PaaS, but the managed cache and database remove server babysitting and scale cheaply if the app gets popular.
<!-- sdlc:auto:end adr -->