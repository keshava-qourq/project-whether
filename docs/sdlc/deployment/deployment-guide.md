# Deployment Guide

> Maintained by QuorQ AI SDLC. Text between `sdlc:auto` markers is regenerated; anything outside them is yours and is kept.

<!-- sdlc:auto:start how-it-deploys -->
Pushes to `main` run `.github/workflows/deploy.yml`, which builds the API image (if there is a backend) and deploys the SPA to AWS Amplify. Commits touching only `docs/sdlc/**` don't deploy. Deployments can also be started from the platform's Deployment tab.
<!-- sdlc:auto:end how-it-deploys -->

<!-- sdlc:auto:start environments -->
| Name | Service | Runtime | Scaling | Environment |
|---|---|---|---|---|
| SPA Host | React 19 static build on S3 + CloudFront | Static assets (browser) | CDN edge caching | dev |
| API Service | FastAPI 0.115 proxy | Python 3.12 on AWS (ECS Fargate / small container) | 1 task dev, horizontal scale-out when popular | dev |
| Redis Cache | Redis 7 (redis:7-alpine, managed ElastiCache in AWS) | Redis 7 | Single node dev | dev |
| PostgreSQL (reserved) | Amazon RDS for PostgreSQL 16 | PostgreSQL 16 | Single small instance, idle | dev |
| OpenWeatherMap | External OpenWeatherMap API | Third-party SaaS | Provider-managed | dev |
<!-- sdlc:auto:end environments -->

<!-- sdlc:auto:start live -->
**Frontend URL:** https://pa482f9ad7fff.d3j61xaup4zgrx.amplifyapp.com

**Backend URL:** https://54-185-56-212.sslip.io/apps/a482f9ad7fff/

**Database:** PostgreSQL · app

**Version:** f57626688d9e

**Commit:** `f576266`

**Finished:** 2026-12-10
<!-- sdlc:auto:end live -->

<!-- sdlc:auto:start topology -->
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
<!-- sdlc:auto:end topology -->
