"""Integration tests for GET /api/weather (US-002).

Covers AC-005 (complete current-conditions data for a valid city) and AC-007
(graceful, controlled errors when the provider cannot deliver data).
"""

import httpx
from fastapi.testclient import TestClient


def test_tc030_current_weather_for_valid_city_returns_complete_data(client: TestClient) -> None:
    geocode_response = client.get("/api/geocode", params={"q": "Paris,FR"})

    assert geocode_response.status_code == 200
    locations = geocode_response.json()["locations"]
    paris = next((loc for loc in locations if loc["city"] == "Paris"), None)
    assert paris is not None, locations
    assert paris["country"] == "FR"

    weather_response = client.get("/api/weather", params={"lat": paris["lat"], "lon": paris["lon"]})

    assert weather_response.status_code == 200
    body = weather_response.json()
    assert body["city"] == "Paris"
    assert isinstance(body["temperature"], (int, float))
    assert isinstance(body["feelsLike"], (int, float))
    assert isinstance(body["humidity"], (int, float))
    assert isinstance(body["windSpeed"], (int, float))
    assert body["conditionIcon"]
    assert body["conditionDescription"]


def test_tc032_weather_api_returns_base_unit_celsius_values(client: TestClient) -> None:
    response = client.get("/api/weather", params={"lat": 40.4168, "lon": -3.7038})

    assert response.status_code == 200
    body = response.json()
    assert body["temperature"] == 15
    assert body["feelsLike"] == 13


def test_tc034_weather_api_call_fails_gracefully_when_the_provider_times_out(
    client: TestClient, monkeypatch
) -> None:
    def fake_get(url: str, params: dict | None = None, timeout: float | None = None):
        raise httpx.TimeoutException("provider timed out")

    monkeypatch.setattr(httpx, "get", fake_get)

    response = client.get("/api/weather", params={"lat": 51.5074, "lon": -0.1278})

    assert response.status_code >= 500
    body = response.json()
    assert "temperature" not in body
    assert "feelsLike" not in body
    assert "humidity" not in body
    assert "windSpeed" not in body
    assert "conditionIcon" not in body
    assert "conditionDescription" not in body


def test_tc035_weather_api_returns_controlled_error_when_provider_key_missing(
    client: TestClient, monkeypatch
) -> None:
    for setting in (
        "OPENWEATHER_API_KEY",
        "WEATHER_API_KEY",
        "WEATHER_PROVIDER_API_KEY",
    ):
        monkeypatch.delenv(setting, raising=False)

    health_response = client.get("/health")
    assert health_response.status_code == 200

    weather_response = client.get("/api/weather", params={"lat": 51.5074, "lon": -0.1278})

    assert weather_response.status_code >= 500
    body = weather_response.json()
    assert "temperature" not in body
    assert "feelsLike" not in body
    assert "humidity" not in body
    assert "windSpeed" not in body
    assert "conditionIcon" not in body
    assert "conditionDescription" not in body
