"""The backing services this application is configured to reach.

Each entry maps a service to the environment variable that addresses it. The value
comes from docker-compose.yml through .env.example, so the health check reports
what the running deployment can actually reach.
"""

import os

import httpx

from app.schemas import GeocodeLocation

SERVICES = {
    "redis": "REDIS_URL",
}

GEOCODE_URL = "https://api.openweathermap.org/geo/1.0/direct"


def configured_services() -> dict[str, bool]:
    """Each service mapped to whether its connection variable is set."""
    return {name: bool(os.getenv(var)) for name, var in SERVICES.items()}


def fetch_geocode_locations(query: str, limit: int = 5) -> list[GeocodeLocation]:
    """Resolve a city name to matching locations via OpenWeatherMap's geocoding service.

    Returns an empty list when the provider finds no match (AC-003). Raises
    httpx.HTTPError when the provider call itself fails, which the route turns
    into an error response.
    """
    api_key = os.getenv("OPENWEATHERMAP_API_KEY", "")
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
