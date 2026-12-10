"""Current weather and forecast: conditions and outlook for a pair of coordinates.

GET /api/weather, GET /api/forecast (US-009, AC-026, AC-027, AC-028, AC-029).
"""

from fastapi import APIRouter, HTTPException

from app.errors import (
    FORECAST_CONFIG_ERROR,
    FORECAST_PROVIDER_ERROR,
    WEATHER_CONFIG_ERROR,
    WEATHER_PROVIDER_ERROR,
)
from app.schemas import ForecastResponse, WeatherResponse
from app.weather.exceptions import WeatherConfigError, WeatherProviderError
from app.weather.service import get_current_weather, get_forecast

router = APIRouter(prefix="/api", tags=["Weather"])


@router.get(
    "/weather",
    responses={
        502: {"description": WEATHER_PROVIDER_ERROR[1]},
        503: {"description": WEATHER_CONFIG_ERROR[1]},
    },
)
def weather(lat: float, lon: float) -> WeatherResponse:
    try:
        return get_current_weather(lat, lon)
    except WeatherConfigError as exc:
        status_code, message = WEATHER_CONFIG_ERROR
        raise HTTPException(status_code, message) from exc
    except WeatherProviderError as exc:
        status_code, message = WEATHER_PROVIDER_ERROR
        raise HTTPException(status_code, message) from exc


@router.get(
    "/forecast",
    responses={
        502: {"description": FORECAST_PROVIDER_ERROR[1]},
        503: {"description": FORECAST_CONFIG_ERROR[1]},
    },
)
def forecast(lat: float, lon: float) -> ForecastResponse:
    try:
        return get_forecast(lat, lon)
    except WeatherConfigError as exc:
        status_code, message = FORECAST_CONFIG_ERROR
        raise HTTPException(status_code, message) from exc
    except WeatherProviderError as exc:
        status_code, message = FORECAST_PROVIDER_ERROR
        raise HTTPException(status_code, message) from exc
