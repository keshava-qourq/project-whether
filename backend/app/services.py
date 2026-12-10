"""The backing services this application is configured to reach.

Each entry maps a service to the environment variable that addresses it. The value
comes from docker-compose.yml through .env.example, so the health check reports
what the running deployment can actually reach.
"""

import os

import httpx

from app.schemas import GeocodeLocation, WeatherResponse

SERVICES = {
    "redis": "REDIS_URL",
}

# The documentation (.env.example, README.md) and most tests name this variable
# OPENWEATHERMAP_API_KEY; the setup docs for US-011 name it OPENWEATHER_API_KEY.
# Both are accepted so the app starts successfully whichever name was followed
# (AC-033), checking the longer, more specific name first.
_API_KEY_VARS = ("OPENWEATHERMAP_API_KEY", "OPENWEATHER_API_KEY")

GEOCODE_URL = "https://api.openweathermap.org/geo/1.0/direct"
WEATHER_URL = "https://api.openweathermap.org/data/2.5/weather"


def resolve_api_key() -> str:
    """The configured provider API key, under whichever of its accepted
    environment variable names is set, or "" when neither is."""
    for var in _API_KEY_VARS:
        value = os.getenv(var)
        if value:
            return value
    return ""


def configured_services() -> dict[str, bool]:
    """Each service mapped to whether its connection variable is set.

    "weather" only appears once the provider API key is configured (AC-029),
    rather than always appearing with a False value, so GET /health's caller
    can tell "not configured" from "configured but unreachable" at a glance.
    """
    services = {name: bool(os.getenv(var)) for name, var in SERVICES.items()}
    if resolve_api_key():
        services["weather"] = True
    return services


def fetch_geocode_locations(query: str, limit: int = 5) -> list[GeocodeLocation]:
    """Resolve a city name to matching locations via OpenWeatherMap's geocoding service.

    Returns an empty list when the provider finds no match (AC-003). Raises
    httpx.HTTPError when the provider call itself fails, which the route turns
    into an error response.
    """
    api_key = resolve_api_key()
    response = httpx.get(
        GEOCODE_URL,
        params={"q": query, "limit": limit, "appid": api_key},
        timeout=10.0,
    )
    response.raise_for_status()
    results = response.json()
    return [
        GeocodeLocation(
            city=item.get("name", ""),
            region=item.get("state"),
            country=item.get("country", ""),
            lat=item["lat"],
            lon=item["lon"],
        )
        for item in results
    ]


def fetch_current_weather(lat: float, lon: float) -> WeatherResponse:
    """Fetch current conditions for a pair of coordinates, in a base unit.

    Temperature and feels-like are returned in Celsius (units=metric), wind speed
    in km/h. Raises httpx.HTTPError when the provider cannot be reached, times
    out, or when no API key is configured, which the route turns into a clear,
    controlled error (AC-007, NFR-004) instead of blank or partial data.
    """
    api_key = resolve_api_key()
    if not api_key:
        raise httpx.HTTPError("The weather provider API key is not configured.")
    response = httpx.get(
        WEATHER_URL,
        params={"lat": lat, "lon": lon, "appid": api_key, "units": "metric"},
        timeout=10.0,
    )
    response.raise_for_status()
    payload = response.json()
    condition = (payload.get("weather") or [{}])[0]
    return WeatherResponse(
        city=payload.get("name", ""),
        temperature=payload["main"]["temp"],
        feels_like=payload["main"]["feels_like"],
        humidity=payload["main"]["humidity"],
        wind_speed=payload["wind"]["speed"],
        condition_icon=condition.get("icon", ""),
        condition_description=condition.get("description", ""),
    )
