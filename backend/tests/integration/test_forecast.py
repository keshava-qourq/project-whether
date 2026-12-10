"""Integration tests for GET /api/forecast.

Covers US-009's AC-026 (the frontend only ever calls our backend, and the provider API
key never appears in any backend response) and US-003's AC-008/AC-010 (the 5-day
forecast payload shape, and the controlled error when the provider fails).
"""

import os

import httpx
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


def test_tc042_forecast_endpoint_returns_five_days_with_required_fields(
    client: TestClient,
) -> None:
    """US-003, AC-008: the forecast endpoint returns exactly five daily entries,
    each with a day label, a condition icon, a high temperature and a low temperature."""
    response = client.get("/api/forecast", params={"lat": 51.5074, "lon": -0.1278})

    assert response.status_code == 200
    body = response.json()
    daily = body["daily"]
    assert len(daily) == 5
    for day in daily:
        assert day["day"]
        assert day["icon"]
        assert isinstance(day["high"], (int, float))
        assert isinstance(day["low"], (int, float))


def test_tc044_forecast_endpoint_returns_plain_numeric_temperatures_for_either_unit(
    client: TestClient,
) -> None:
    """US-003, AC-009: each day's high and low is a plain number with no unit symbol,
    so the frontend can present either °C or °F, and the values are stable across
    repeated calls with the same coordinates."""
    first_response = client.get("/api/forecast", params={"lat": 48.8566, "lon": 2.3522})

    assert first_response.status_code == 200
    first_daily = first_response.json()["daily"]
    assert len(first_daily) == 5
    for day in first_daily:
        assert isinstance(day["high"], (int, float))
        assert isinstance(day["low"], (int, float))
        assert not isinstance(day["high"], bool)
        assert not isinstance(day["low"], bool)

    second_response = client.get("/api/forecast", params={"lat": 48.8566, "lon": 2.3522})

    assert second_response.status_code == 200
    second_daily = second_response.json()["daily"]
    first_pairs = [(day["high"], day["low"]) for day in first_daily]
    second_pairs = [(day["high"], day["low"]) for day in second_daily]
    assert first_pairs == second_pairs


def test_tc046_forecast_endpoint_returns_controlled_error_when_provider_fails(
    client: TestClient, monkeypatch
) -> None:
    """US-003, AC-010 / NFR-004: when the provider forecast request fails, the
    endpoint returns a controlled error status with a plain message, and no internal
    details, stack trace or API key leak into the response."""

    def fake_get(url: str, params: dict | None = None, timeout: float | None = None):
        raise httpx.TimeoutException("provider timed out")

    monkeypatch.setattr(httpx, "get", fake_get)

    response = client.get("/api/forecast", params={"lat": 35.6895, "lon": 139.6917})

    assert response.status_code in (502, 503)
    text = response.text
    assert "Traceback" not in text
    provider_key = os.getenv("OPENWEATHERMAP_API_KEY")
    if provider_key:
        assert provider_key not in text
    assert "OPENWEATHERMAP_API_KEY" not in text
    assert "openweathermap.org" not in text
    body = response.json()
    assert "daily" not in body
    assert "hourly" not in body
