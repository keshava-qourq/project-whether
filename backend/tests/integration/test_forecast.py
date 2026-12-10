"""Integration tests for GET /api/forecast and the weather endpoints together (US-009).

Covers AC-026: the frontend only ever calls our backend, and the provider API key
never appears in any backend response.
"""

import os

from fastapi.testclient import TestClient


def test_tc001_backend_responses_never_contain_the_provider_api_key(
    client: TestClient,
) -> None:
    """US-009, AC-026: geocode, weather and forecast responses never include the
    provider API key, since the frontend only ever talks to our backend."""
    provider_key = os.getenv("OPENWEATHERMAP_API_KEY")
    assert provider_key, "set OPENWEATHERMAP_API_KEY to run this test"

    geocode_response = client.get("/api/geocode", params={"q": "London"})

    assert geocode_response.status_code == 200
    assert provider_key not in geocode_response.text
    locations = geocode_response.json()["locations"]
    assert len(locations) >= 1
    london = next((loc for loc in locations if loc["city"] == "London"), None)
    assert london is not None, locations
    assert london["country"]
    assert "lat" in london
    assert "lon" in london

    weather_response = client.get("/api/weather", params={"lat": 51.5074, "lon": -0.1278})

    assert weather_response.status_code == 200
    assert provider_key not in weather_response.text
    weather_body = weather_response.json()
    assert "temperature" in weather_body

    forecast_response = client.get("/api/forecast", params={"lat": 51.5074, "lon": -0.1278})

    assert forecast_response.status_code == 200
    assert provider_key not in forecast_response.text
    forecast_body = forecast_response.json()
    assert "daily" in forecast_body
    assert "hourly" in forecast_body
