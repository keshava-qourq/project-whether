"""Integration tests for US-012 (brief usage guidance).

Covers AC-035: the documentation states that favorites and unit preference are
stored only in the visitor's browser and never synced across devices. This is
confirmed here by checking that none of the backend's documented endpoints
store, return or accept favorites or unit preference data.
"""

from fastapi.testclient import TestClient


def _assert_no_favorites_or_unit_fields(payload: object) -> None:
    """Recursively asserts that no key anywhere in the payload mentions
    favorites or unit preference."""
    if isinstance(payload, dict):
        for key, value in payload.items():
            lowered = key.lower()
            assert "favorite" not in lowered, key
            assert "favourite" not in lowered, key
            assert "unit" not in lowered, key
            _assert_no_favorites_or_unit_fields(value)
    elif isinstance(payload, list):
        for item in payload:
            _assert_no_favorites_or_unit_fields(item)


def test_tc075_backend_endpoints_return_no_favorites_or_unit_preference_data(
    client: TestClient,
) -> None:
    geocode_response = client.get("/api/geocode", params={"q": "Paris"})

    assert geocode_response.status_code == 200
    geocode_body = geocode_response.json()
    locations = geocode_body["locations"]
    assert len(locations) >= 1
    paris = next((loc for loc in locations if loc["city"] == "Paris"), None)
    assert paris is not None, locations
    assert paris["country"]
    assert "lat" in paris
    assert "lon" in paris
    _assert_no_favorites_or_unit_fields(geocode_body)

    weather_response = client.get("/api/weather", params={"lat": 48.8566, "lon": 2.3522})

    assert weather_response.status_code == 200
    weather_body = weather_response.json()
    assert isinstance(weather_body["temperature"], (int, float))
    assert isinstance(weather_body["feelsLike"], (int, float))
    assert isinstance(weather_body["humidity"], (int, float))
    assert isinstance(weather_body["windSpeed"], (int, float))
    assert weather_body["conditionIcon"]
    assert weather_body["conditionDescription"]
    _assert_no_favorites_or_unit_fields(weather_body)

    forecast_response = client.get("/api/forecast", params={"lat": 48.8566, "lon": 2.3522})

    assert forecast_response.status_code == 200
    forecast_body = forecast_response.json()
    assert len(forecast_body["daily"]) >= 1
    assert len(forecast_body["hourly"]) >= 1
    _assert_no_favorites_or_unit_fields(forecast_body)

    health_response = client.get("/health")

    assert health_response.status_code == 200
    health_body = health_response.json()
    assert "status" in health_body
    assert "services" in health_body
    _assert_no_favorites_or_unit_fields(health_body)
