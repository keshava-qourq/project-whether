"""Integration tests for US-008 (show local weather on load via geolocation).

Covers AC-023 (weather and forecast for detected coordinates), AC-024 (the
geocoding endpoint backing the manual-search fallback when permission is
declined) and AC-025 (all core endpoints stay usable when geolocation fails
or is unsupported).
"""

from fastapi.testclient import TestClient


def test_tc079_weather_and_forecast_endpoints_return_data_for_detected_coordinates(
    client: TestClient,
) -> None:
    lat, lon = 40.7128, -74.0060

    weather_response = client.get("/api/weather", params={"lat": lat, "lon": lon})

    assert weather_response.status_code == 200
    weather_body = weather_response.json()
    assert isinstance(weather_body["temperature"], (int, float))
    assert isinstance(weather_body["feelsLike"], (int, float))
    assert isinstance(weather_body["humidity"], (int, float))
    assert isinstance(weather_body["windSpeed"], (int, float))
    assert weather_body["conditionIcon"]
    assert weather_body["conditionDescription"]

    forecast_response = client.get("/api/forecast", params={"lat": lat, "lon": lon})

    assert forecast_response.status_code == 200
    forecast_body = forecast_response.json()
    daily = forecast_body["daily"]
    assert len(daily) >= 1
    for day in daily:
        assert day["day"]
        assert day["icon"]
        assert isinstance(day["high"], (int, float))
        assert isinstance(day["low"], (int, float))
    hourly = forecast_body["hourly"]
    assert len(hourly) >= 1
    for hour in hourly:
        assert hour["time"]
        assert hour["icon"]
        assert isinstance(hour["temp"], (int, float))


def test_tc083_geocoding_endpoint_supports_the_manual_search_fallback_path(
    client: TestClient,
) -> None:
    response = client.get("/api/geocode", params={"q": "Berlin"})

    assert response.status_code == 200
    locations = response.json()["locations"]
    berlin = next(
        (loc for loc in locations if loc["city"] == "Berlin" and loc["country"] == "DE"),
        None,
    )
    assert berlin is not None, locations


def test_tc086_core_endpoints_remain_functional_independent_of_geolocation_outcome(
    client: TestClient,
) -> None:
    geocode_response = client.get("/api/geocode", params={"q": "Madrid"})

    assert geocode_response.status_code == 200
    locations = geocode_response.json()["locations"]
    madrid = next(
        (loc for loc in locations if loc["city"] == "Madrid" and loc["country"] == "ES"),
        None,
    )
    assert madrid is not None, locations

    lat, lon = 40.4168, -3.7038

    weather_response = client.get("/api/weather", params={"lat": lat, "lon": lon})

    assert weather_response.status_code == 200
    weather_body = weather_response.json()
    assert isinstance(weather_body["temperature"], (int, float))

    forecast_response = client.get("/api/forecast", params={"lat": lat, "lon": lon})

    assert forecast_response.status_code == 200
    forecast_body = forecast_response.json()
    assert len(forecast_body["daily"]) >= 1
    assert len(forecast_body["hourly"]) >= 1
