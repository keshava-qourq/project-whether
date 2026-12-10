"""Integration tests for US-007 (re-open and remove favorite cities).

Favorites themselves live only in the browser's local storage (NFR-003); the
backend has no concept of them. These tests confirm the backend endpoints the
frontend relies on when loading, removing and restoring favorites behave
correctly and carry no server-side favorites state of their own.
"""

from fastapi.testclient import TestClient


def test_tc058_loading_weather_and_forecast_for_a_saved_favorite_city(
    client: TestClient,
) -> None:
    """AC-019: selecting a saved favorite loads its current weather and forecasts."""
    weather_response = client.get("/api/weather", params={"lat": 48.8566, "lon": 2.3522})

    assert weather_response.status_code == 200
    weather_body = weather_response.json()
    assert isinstance(weather_body["temperature"], (int, float))
    assert isinstance(weather_body["feelsLike"], (int, float))
    assert isinstance(weather_body["humidity"], (int, float))
    assert isinstance(weather_body["windSpeed"], (int, float))
    assert weather_body["conditionIcon"]
    assert weather_body["conditionDescription"]

    forecast_response = client.get("/api/forecast", params={"lat": 48.8566, "lon": 2.3522})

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


def test_tc060_city_remains_searchable_after_being_removed_from_favorites(
    client: TestClient,
) -> None:
    """AC-020: removing a favorite is purely client-side local-storage action;
    the backend keeps no record of favorites, so the city can still be geocoded."""
    response = client.get("/api/geocode", params={"q": "Rome"})

    assert response.status_code == 200
    locations = response.json()["locations"]
    assert len(locations) >= 1
    rome = next((loc for loc in locations if loc["city"] == "Rome"), None)
    assert rome is not None, locations
    assert rome["country"]
    assert "lat" in rome
    assert "lon" in rome


def test_tc064_backend_serves_weather_and_forecast_for_a_second_restored_favorites_coordinates(
    client: TestClient,
) -> None:
    """AC-021: after restoring favorites from local storage, the backend still
    returns correct weather and forecast data driven purely by coordinates."""
    weather_response = client.get("/api/weather", params={"lat": 40.4168, "lon": -3.7038})

    assert weather_response.status_code == 200
    weather_body = weather_response.json()
    assert isinstance(weather_body["temperature"], (int, float))
    assert isinstance(weather_body["feelsLike"], (int, float))
    assert isinstance(weather_body["humidity"], (int, float))
    assert isinstance(weather_body["windSpeed"], (int, float))
    assert weather_body["conditionIcon"]
    assert weather_body["conditionDescription"]

    forecast_response = client.get("/api/forecast", params={"lat": 40.4168, "lon": -3.7038})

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


def test_tc066_search_remains_available_when_no_favorites_exist(
    client: TestClient,
) -> None:
    """AC-022: with no saved favorites, the city search backing the empty-state's
    "search for a city to add" suggestion still works normally."""
    response = client.get("/api/geocode", params={"q": "Berlin"})

    assert response.status_code == 200
    locations = response.json()["locations"]
    assert len(locations) >= 1
    berlin = next((loc for loc in locations if loc["city"] == "Berlin"), None)
    assert berlin is not None, locations
    assert berlin["country"]
    assert "lat" in berlin
    assert "lon" in berlin
