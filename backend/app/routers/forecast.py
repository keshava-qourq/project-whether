"""GET /api/forecast: 5-day daily forecast and 24-hour hourly forecast for a location.

Stub only: the provider call, caching and error handling are implemented in a later step.
"""

from fastapi import APIRouter, Query

from app.errors import PROVIDER_NOT_CONFIGURED, PROVIDER_RATE_LIMITED, PROVIDER_UNAVAILABLE
from app.schemas import ForecastResponse

router = APIRouter(prefix="/api", tags=["Forecast"])


@router.get(
    "/forecast",
    responses={
        PROVIDER_UNAVAILABLE[0]: {"description": PROVIDER_UNAVAILABLE[1]},
        PROVIDER_RATE_LIMITED[0]: {"description": PROVIDER_RATE_LIMITED[1]},
        PROVIDER_NOT_CONFIGURED[0]: {"description": PROVIDER_NOT_CONFIGURED[1]},
    },
)
def forecast(
    lat: float = Query(...),
    lon: float = Query(...),
) -> ForecastResponse:
    return ForecastResponse(daily=[], hourly=[])
