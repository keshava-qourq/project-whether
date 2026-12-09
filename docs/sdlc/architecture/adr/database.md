<!-- sdlc:auto:start adr -->
# ADR-0003: Use PostgreSQL 16 for Database

Status: Accepted  
Date: 2026-12-09

## Context and Problem Statement

Which Database technology does the project use? Decided in architecture v1.

## Considered Options

- PostgreSQL 16
- None at MVP
- DynamoDB

## Decision Outcome

Chosen option: PostgreSQL 16, because The product stores nothing server-side today, but PostgreSQL 16 is provisioned as the default so optional accounts, cross-device favorites sync or usage analytics can be added later without re-architecting.

## Consequences

It sits mostly idle and adds a small fixed cost; justified as future-proofing rather than an MVP need.
<!-- sdlc:auto:end adr -->