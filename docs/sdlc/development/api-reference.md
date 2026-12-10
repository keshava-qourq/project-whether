# API Reference

> Maintained by QuorQ AI SDLC. Text between `sdlc:auto` markers is regenerated; anything outside them is yours and is kept.

<!-- sdlc:auto:start endpoints -->
| Method | Path | Handler | Source | Summary |
|---|---|---|---|---|
| GET | /api/forecast | forecast | `backend/app/routers/weather.py:39` | — |
| GET | /api/geocode | geocode | `backend/app/routers/geocode.py:18` | — |
| GET | /api/weather | weather | `backend/app/routers/weather.py:21` | — |
| POST | /auth/login | login | `backend/app/auth.py:130` | — |
| GET | /auth/me | me | `backend/app/auth.py:138` | — |
| GET | /health | health | `backend/app/main.py:92` | Liveness probe. Also reports whether the weather provider's API key is |
<!-- sdlc:auto:end endpoints -->

<!-- sdlc:auto:start drift -->
**Code only:**

- GET /auth/me
- POST /auth/login
<!-- sdlc:auto:end drift -->

<!-- sdlc:auto:start source -->
Generated from commit `3ad0f7f`
<!-- sdlc:auto:end source -->
