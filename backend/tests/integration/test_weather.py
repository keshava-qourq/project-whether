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


def test_tc003_valid_request_returns_current_conditions_5day_and_24hour_forecast(
    client: TestClient,
) -> None:
    """US-009, AC-027: for a resolvable location the backend returns everything
    needed for current conditions, the 5-day forecast and the 24-hour forecast."""
    geocode_response = client.get("/api/geocode", params={"q": "Berlin"})

    assert geocode_response.status_code == 200
    locations = geocode_response.json()["locations"]
    berlin = next((loc for loc in locations if loc["city"] == "Berlin"), None)
    assert berlin is not None, locations
    assert berlin["country"]
    assert "lat" in berlin
    assert "lon" in berlin

    weather_response = client.get("/api/weather", params={"lat": 52.52, "lon": 13.405})

    assert weather_response.status_code == 200
    weather_body = weather_response.json()
    assert isinstance(weather_body["temperature"], (int, float))
    assert isinstance(weather_body["feelsLike"], (int, float))
    assert isinstance(weather_body["humidity"], (int, float))
    assert isinstance(weather_body["windSpeed"], (int, float))
    assert weather_body["conditionIcon"]
    assert weather_body["conditionDescription"]

    forecast_response = client.get("/api/forecast", params={"lat": 52.52, "lon": 13.405})

    assert forecast_response.status_code == 200
    forecast_body = forecast_response.json()
    assert len(forecast_body["daily"]) >= 1
    for day in forecast_body["daily"]:
        assert day["day"]
        assert day["icon"]
        assert isinstance(day["high"], (int, float))
        assert isinstance(day["low"], (int, float))
    assert len(forecast_body["hourly"]) >= 1
    for hour in forecast_body["hourly"]:
        assert hour["time"]
        assert hour["icon"]
        assert isinstance(hour["temp"], (int, float))


def test_tc006_provider_outage_returns_a_clear_error_without_leaking_details(
    client: TestClient, monkeypatch
) -> None:
    """US-009, AC-028: when the provider is unavailable, both the weather and the
    forecast endpoint return a clear, generic error with no leaked API key or
    internal detail, and each call fails independently of the other."""

    def fake_get(url: str, params: dict | None = None, timeout: float | None = None):
        raise httpx.ConnectError("provider unreachable")

    monkeypatch.setattr(httpx, "get", fake_get)

    weather_response = client.get("/api/weather", params={"lat": 52.52, "lon": 13.405})

    assert 500 <= weather_response.status_code < 600
    weather_text = weather_response.text
    assert "OPENWEATHERMAP_API_KEY" not in weather_text
    assert "openweathermap.org" not in weather_text
    assert "Traceback" not in weather_text

    forecast_response = client.get("/api/forecast", params={"lat": 52.52, "lon": 13.405})

    assert 500 <= forecast_response.status_code < 600
    forecast_text = forecast_response.text
    assert "OPENWEATHERMAP_API_KEY" not in forecast_text
    assert "openweathermap.org" not in forecast_text
    assert "Traceback" not in forecast_text
