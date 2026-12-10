"""Integration tests for US-011: set up and run the app from documentation.

Covers AC-033 (the documented environment variable configures the provider API
key and lets the app run) by exercising /health and /api/weather with the key
set, unset, and set to the documentation's literal placeholder.
"""

from fastapi.testclient import TestClient


def test_tc011_app_starts_successfully_with_a_configured_provider_api_key(
    client: TestClient, monkeypatch
) -> None:
    """With the documented OPENWEATHER_API_KEY variable set to a real-looking
    key, /health reports the key as configured and a real weather call for
    Paris succeeds with current conditions."""
    monkeypatch.setenv("OPENWEATHER_API_KEY", "test-ow-key-78291")

    health_response = client.get("/health")

    assert health_response.status_code == 200
    health_body = health_response.json()
    assert health_body["status"] == "ok"
    assert "weather" in health_body["services"]

    weather_response = client.get("/api/weather", params={"lat": 48.8566, "lon": 2.3522})

    assert weather_response.status_code == 200
    body = weather_response.json()
    assert isinstance(body["temperature"], (int, float))
    assert isinstance(body["feelsLike"], (int, float))
    assert isinstance(body["humidity"], (int, float))
    assert isinstance(body["windSpeed"], (int, float))
    assert body["conditionIcon"]
    assert body["conditionDescription"]


def test_tc012_missing_provider_api_key_surfaces_as_a_controlled_configuration_error(
    client: TestClient, monkeypatch
) -> None:
    """With no provider API key environment variable set, /health reports it
    as not configured and a weather call returns a controlled configuration
    error rather than crashing or leaking internals."""
    monkeypatch.delenv("OPENWEATHER_API_KEY", raising=False)

    health_response = client.get("/health")

    assert health_response.status_code == 200
    assert "weather" not in health_response.json()["services"]

    weather_response = client.get("/api/weather", params={"lat": 48.8566, "lon": 2.3522})

    assert 500 <= weather_response.status_code < 600
    body = weather_response.text
    assert "temperature" not in body
    assert "Traceback" not in body


def test_tc015_documented_placeholder_is_not_a_usable_real_key(
    client: TestClient, monkeypatch
) -> None:
    """Setting OPENWEATHER_API_KEY to the literal placeholder shown in the
    documentation is accepted as a present configuration value by /health, but
    using it for a real weather call fails as an invalid credential rather
    than returning real data."""
    monkeypatch.setenv("OPENWEATHER_API_KEY", "<your-openweather-api-key>")

    health_response = client.get("/health")

    assert health_response.status_code == 200
    assert "weather" in health_response.json()["services"]

    weather_response = client.get("/api/weather", params={"lat": 48.8566, "lon": 2.3522})

    assert weather_response.status_code != 200
    body = weather_response.text
    assert "temperature" not in body
    assert "Traceback" not in body
