"""Current weather: conditions for a pair of coordinates.

GET /api/weather (US-002, AC-005, AC-007).
"""

import httpx
from fastapi import APIRouter, HTTPException

from app.errors import WEATHER_PROVIDER_ERROR
from app.schemas import WeatherResponse
from app.services import fetch_current_weather

router = APIRouter(prefix="/api", tags=["Weather"])


@router.get(
    "/weather",
    responses={
        502: {"description": WEATHER_PROVIDER_ERROR[1]},
    },
)
def weather(lat: float, lon: float) -> WeatherResponse:
    try:
        return fetch_current_weather(lat, lon)
    except httpx.HTTPError as exc:
        status_code, message = WEATHER_PROVIDER_ERROR
        raise HTTPException(status_code, message) from exc
