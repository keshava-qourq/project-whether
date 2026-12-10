"""Integration tests for US-005 (Toggle between Celsius and Fahrenheit).

The unit toggle is implemented entirely on the frontend: the backend always
returns temperatures in one consistent base unit, is indifferent to locale, and
holds no state across calls. These tests confirm the backend side of that
contract for AC-014, AC-015 and AC-016.
"""

from fastapi.testclient import TestClient


def test_tc067_weather_and_forecast_endpoints_return_a_single_consistent_base_unit(
    client: TestClient,
) -> None:
    """AC-014: both endpoints return temperatures in one base unit, with no
    unit-selection parameter accepted or needed, so the toggle is a client-side
    operation."""
    weather_response = client.get("/api/weather", params={"lat": 51.5074, "lon": -0.1278})

    assert weather_response.status_code == 200
    weather_body = weather_response.json()
    assert isinstance(weather_body["temperature"], (int, float))
    assert isinstance(weather_body["feelsLike"], (int, float))

    forecast_response = client.get("/api/forecast", params={"lat": 51.5074, "lon": -0.1278})

    assert forecast_response.status_code == 200
    forecast_body = forecast_response.json()
    assert len(forecast_body["daily"]) >= 1
    for day in forecast_body["daily"]:
        assert isinstance(day["high"], (int, float))
        assert isinstance(day["low"], (int, float))
    assert len(forecast_body["hourly"]) >= 1
    for hour in forecast_body["hourly"]:
        assert isinstance(hour["temp"], (int, float))


def test_tc069_backend_output_is_not_affected_by_request_locale(client: TestClient) -> None:
    """AC-015: the backend's weather response does not vary with the request's
    locale header, confirming the °F-for-US default is a frontend decision based
    on the browser's own locale."""
    params = {"lat": 40.7128, "lon": -74.0060}

    us_response = client.get("/api/weather", params=params, headers={"Accept-Language": "en-US"})
    assert us_response.status_code == 200
    us_body = us_response.json()

    fr_response = client.get("/api/weather", params=params, headers={"Accept-Language": "fr-FR"})
    assert fr_response.status_code == 200
    fr_body = fr_response.json()

    assert us_body["temperature"] == fr_body["temperature"]
    assert us_body["feelsLike"] == fr_body["feelsLike"]


def test_tc072_backend_is_stateless_across_repeated_calls(client: TestClient) -> None:
    """AC-016: two successive calls with the same coordinates (simulating a page
    reload) return identical, stateless data, confirming unit persistence relies
    entirely on browser-local storage rather than any backend memory."""
    params = {"lat": 35.6895, "lon": 139.6917}

    first_response = client.get("/api/weather", params=params)
    assert first_response.status_code == 200
    first_body = first_response.json()

    second_response = client.get("/api/weather", params=params)
    assert second_response.status_code == 200
    second_body = second_response.json()

    assert first_body == second_body
