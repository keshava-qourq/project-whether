"""Integration tests for GET /api/forecast's hourly forecast (US-004).

Covers AC-011 (the next 24 hours, each with time, icon and temperature, and a
clear error when the provider fails) and AC-013 (hourly temperatures stay in a
base unit regardless of any unit parameter, ready for the frontend to convert).
"""

import os
from datetime import datetime

import httpx
from fastapi.testclient import TestClient


def _parse_time(value: str) -> datetime:
    """Parse the hourly forecast's `time` field, tolerating a trailing `Z`."""
    return datetime.fromisoformat(value.replace("Z", "+00:00"))


def test_tc049_hourly_forecast_returns_24_hours_of_data(client: TestClient) -> None:
    """AC-011: the forecast endpoint returns exactly 24 hourly entries, each with
    a time, a condition icon and a temperature value."""
    response = client.get("/api/forecast", params={"lat": 51.5074, "lon": -0.1278})

    assert response.status_code == 200
    hourly = response.json()["hourly"]
    assert len(hourly) == 24
    for hour in hourly:
        assert hour["time"]
        assert hour["icon"]
        assert isinstance(hour["temp"], (int, float))
        assert not isinstance(hour["temp"], bool)


def test_tc051_forecast_endpoint_returns_clear_error_when_provider_fails(
    client: TestClient, monkeypatch
) -> None:
    """AC-011 / NFR-004: when the provider is unavailable, the forecast endpoint
    returns a controlled error status with no provider key or internal details
    leaked in the response, and no forecast data."""

    def fake_get(url: str, params: dict | None = None, timeout: float | None = None):
        raise httpx.HTTPStatusError(
            "provider error",
            request=httpx.Request("GET", url),
            response=httpx.Response(503, request=httpx.Request("GET", url)),
        )

    monkeypatch.setattr(httpx, "get", fake_get)

    response = client.get("/api/forecast", params={"lat": 51.5074, "lon": -0.1278})

    assert 500 <= response.status_code < 600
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


def test_tc053_hourly_forecast_is_a_contiguous_unbroken_sequence(client: TestClient) -> None:
    """AC-012: the 24 hourly entries arrive in one response as an unbroken,
    in-order, duplicate-free sequence of consecutive hours."""
    response = client.get("/api/forecast", params={"lat": 40.7128, "lon": -74.0060})

    assert response.status_code == 200
    hourly = response.json()["hourly"]
    assert len(hourly) == 24

    times = [_parse_time(hour["time"]) for hour in hourly]
    assert times == sorted(times), "hourly entries must be in order"
    assert len(set(times)) == 24, "hourly entries must not repeat an hour"

    for earlier, later in zip(times, times[1:], strict=False):
        gap = later - earlier
        assert gap.total_seconds() == 3600, f"gap between {earlier} and {later} is not one hour"


def test_tc056_hourly_temperatures_stay_in_base_unit_regardless_of_unit_param(
    client: TestClient,
) -> None:
    """AC-013: the backend returns hourly temperatures in a consistent base unit
    even if a unit-related query parameter is sent, so the frontend is always
    responsible for converting to the active display unit."""
    base_response = client.get("/api/forecast", params={"lat": 51.5074, "lon": -0.1278})

    assert base_response.status_code == 200
    base_hourly = base_response.json()["hourly"]
    base_temps = [hour["temp"] for hour in base_hourly]

    imperial_response = client.get(
        "/api/forecast", params={"lat": 51.5074, "lon": -0.1278, "units": "imperial"}
    )

    assert imperial_response.status_code == 200
    imperial_hourly = imperial_response.json()["hourly"]
    imperial_temps = [hour["temp"] for hour in imperial_hourly]

    assert imperial_temps == base_temps
