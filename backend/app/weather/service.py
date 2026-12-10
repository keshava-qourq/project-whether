"""Server-side client for OpenWeatherMap: current weather and forecast.

Caches each location's responses for a short period (NFR-001), validates the
configured API key before ever calling the provider (AC-029, NFR-005), and
turns provider failures into WeatherProviderError (AC-028, NFR-004) rather
than letting a provider exception, its URL or the API key reach a response.
"""

import os

import httpx

from app.schemas import ForecastDay, ForecastHour, ForecastResponse, WeatherResponse
from app.weather.cache import TTLCache
from app.weather.exceptions import WeatherConfigError, WeatherProviderError

WEATHER_URL = "https://api.openweathermap.org/data/2.5/weather"
FORECAST_URL = "https://api.openweathermap.org/data/2.5/forecast"

# One cache per response shape, keyed by the rounded coordinates, so a city's
# current-conditions call and its forecast call each reuse their own provider
# call independently (AC-028: one failing never blocks the other).
_weather_cache: TTLCache[WeatherResponse] = TTLCache()
_forecast_cache: TTLCache[ForecastResponse] = TTLCache()


def is_api_key_configured() -> bool:
    """Whether the provider API key is set, for GET /health (AC-029)."""
    return bool(os.getenv("OPENWEATHERMAP_API_KEY"))


def _require_api_key() -> str:
    api_key = os.getenv("OPENWEATHERMAP_API_KEY", "")
    if not api_key:
        raise WeatherConfigError("OPENWEATHERMAP_API_KEY is not configured.")
    return api_key


def _cache_key(lat: float, lon: float) -> tuple[float, float]:
    # Rounded to roughly a kilometre, so repeated searches for the same city
    # share one cached response even when the coordinates differ slightly.
    return (round(lat, 2), round(lon, 2))


def get_current_weather(lat: float, lon: float) -> WeatherResponse:
    """Current conditions for a pair of coordinates, in a base unit (AC-027).

    Raises WeatherConfigError when the API key is not configured (AC-029) and
    WeatherProviderError when the provider cannot be reached (AC-028). Neither
    exception carries the key or the provider's own error body.
    """
    key = _cache_key(lat, lon)
    cached = _weather_cache.get(key)
    if cached is not None:
        return cached
    api_key = _require_api_key()
    try:
        response = httpx.get(
            WEATHER_URL,
            params={"lat": lat, "lon": lon, "appid": api_key, "units": "metric"},
            timeout=10.0,
        )
        response.raise_for_status()
    except httpx.HTTPError as exc:
        raise WeatherProviderError("The weather provider could not be reached.") from exc
    payload = response.json()
    condition = (payload.get("weather") or [{}])[0]
    result = WeatherResponse(
        city=payload.get("name", ""),
        temperature=payload["main"]["temp"],
        feels_like=payload["main"]["feels_like"],
        humidity=payload["main"]["humidity"],
        wind_speed=payload["wind"]["speed"],
        condition_icon=condition.get("icon", ""),
        condition_description=condition.get("description", ""),
    )
    _weather_cache.set(key, result)
    return result


def get_forecast(lat: float, lon: float) -> ForecastResponse:
    """The 5-day daily forecast and the 24-hour hourly forecast (AC-027).

    Raises WeatherConfigError when the API key is not configured (AC-029) and
    WeatherProviderError when the provider cannot be reached (AC-028).
    """
    key = _cache_key(lat, lon)
    cached = _forecast_cache.get(key)
    if cached is not None:
        return cached
    api_key = _require_api_key()
    try:
        response = httpx.get(
            FORECAST_URL,
            params={"lat": lat, "lon": lon, "appid": api_key, "units": "metric"},
            timeout=10.0,
        )
        response.raise_for_status()
    except httpx.HTTPError as exc:
        raise WeatherProviderError("The forecast provider could not be reached.") from exc
    payload = response.json()
    entries = payload.get("list", [])
    result = ForecastResponse(daily=_build_daily(entries), hourly=_build_hourly(entries))
    _forecast_cache.set(key, result)
    return result


def _build_daily(entries: list[dict], limit: int = 5) -> list[ForecastDay]:
    """One entry per calendar date in the provider's 3-hour-step list.

    OpenWeatherMap's 5-day forecast reports one reading every three hours; a
    day's high and low come from every reading on that date, and its icon
    prefers the midday reading when one is present.
    """
    days: dict[str, dict[str, object]] = {}
    order: list[str] = []
    for entry in entries:
        date_part, _, time_part = str(entry.get("dt_txt", "")).partition(" ")
        if not date_part:
            continue
        temp = entry["main"]["temp"]
        icon = (entry.get("weather") or [{}])[0].get("icon", "")
        if date_part not in days:
            days[date_part] = {"high": temp, "low": temp, "icon": icon}
            order.append(date_part)
        else:
            bucket = days[date_part]
            bucket["high"] = max(float(bucket["high"]), temp)
            bucket["low"] = min(float(bucket["low"]), temp)
        if time_part.startswith("12:"):
            days[date_part]["icon"] = icon
    return [
        ForecastDay(
            day=date_part,
            icon=str(days[date_part]["icon"]),
            high=float(days[date_part]["high"]),
            low=float(days[date_part]["low"]),
        )
        for date_part in order[:limit]
    ]


def _build_hourly(entries: list[dict], hours: int = 24, step_hours: int = 3) -> list[ForecastHour]:
    """The next `hours` hours from the provider's 3-hour-step list."""
    count = hours // step_hours
    hourly = []
    for entry in entries[:count]:
        _, _, time_part = str(entry.get("dt_txt", "")).partition(" ")
        hourly.append(
            ForecastHour(
                time=time_part[:5],
                icon=(entry.get("weather") or [{}])[0].get("icon", ""),
                temp=entry["main"]["temp"],
            )
        )
    return hourly
