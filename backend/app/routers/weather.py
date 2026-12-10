"""GET /api/weather: current conditions for a pair of coordinates.

Stub only: the provider call and error handling are implemented in a later step.
"""

from fastapi import APIRouter, Query

from app.errors import WEATHER_PROVIDER_UNAVAILABLE
from app.schemas import CurrentWeatherResponse

router = APIRouter(prefix="/api", tags=["Weather"])


@router.get(
    "/weather",
    responses={
        WEATHER_PROVIDER_UNAVAILABLE[0]: {"description": WEATHER_PROVIDER_UNAVAILABLE[1]},
    },
)
def weather(
    lat: float = Query(...),
    lon: float = Query(...),
) -> CurrentWeatherResponse:
    return CurrentWeatherResponse(
        city="",
        temperature_c=0,
        feels_like_c=0,
        humidity_percent=0,
        wind_speed_kph=0,
        condition_icon="",
        condition_description="",
    )
