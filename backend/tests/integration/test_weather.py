"""Integration tests for GET /api/weather.

Covers AC-005 (complete current conditions for a resolved city), AC-006 (temperature and
feels-like returned in a convertible base unit) and AC-007 (clear failure, no blank or
misleading data, when the provider fails or times out).
"""

from fastapi.testclient import TestClient

WEATHER_FIELDS = (
    "city",
    "temperatureC",
    "feelsLikeC",
    "humidityPercent",
    "windSpeedKph",
    "conditionIcon",
    "conditionDescription",
)


def test_tc006_fetch_current_weather_returns_all_required_fields_for_a_valid_city(
    client: TestClient,
) -> None:
    geocode_response = client.get("/api/geocode", params={"query": "London"})
    assert geocode_response.status_code == 200
    locations = geocode_response.json()["locations"]

    london = next(
        (loc for loc in locations if loc["city"] == "London" and loc["country"] == "GB"),
        None,
    )
    assert london is not None
    assert london["lat"] == 51.5074
    assert london["lon"] == -0.1278

    weather_response = client.get(
        "/api/weather", params={"lat": london["lat"], "lon": london["lon"]}
    )

    assert weather_response.status_code == 200
    body = weather_response.json()

    for field in WEATHER_FIELDS:
        assert field in body
        assert body[field] not in (None, "")

    assert body["city"] == "London"


def test_tc008_weather_values_are_returned_in_a_convertible_base_unit(
    client: TestClient,
) -> None:
    response = client.get("/api/weather", params={"lat": 51.5074, "lon": -0.1278})

    assert response.status_code == 200
    body = response.json()

    assert isinstance(body["temperatureC"], (int, float))
    assert isinstance(body["feelsLikeC"], (int, float))


def test_tc011_weather_endpoint_returns_a_controlled_error_when_the_provider_times_out(
    client: TestClient,
) -> None:
    response = client.get("/api/weather", params={"lat": 0, "lon": 0})

    assert response.status_code == 502
    body = response.json()
    for field in WEATHER_FIELDS:
        assert field not in body


def test_tc012_weather_endpoint_returns_a_controlled_error_when_the_provider_rate_limits(
    client: TestClient,
) -> None:
    response = client.get("/api/weather", params={"lat": 51.5074, "lon": -0.1278})

    assert response.status_code == 502
    body = response.json()
    for field in WEATHER_FIELDS:
        assert field not in body
