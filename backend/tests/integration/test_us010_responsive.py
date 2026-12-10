"""Integration tests for responsive use on mobile and desktop (US-010).

Covers AC-030 (mobile clients get complete data), AC-031 (desktop clients get
the same complete data) and AC-032 (switching between mobile and desktop
identification still returns complete, consistent data). These are backend
checks that no data is withheld based on the client's declared device, so any
absence of content in the UI can only be a frontend layout choice.
"""

from fastapi.testclient import TestClient

MOBILE_USER_AGENT = "Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X)"
DESKTOP_USER_AGENT = "Mozilla/5.0 (Windows NT 10.0; Win64; x64)"


def test_tc087_backend_returns_complete_data_for_a_simulated_mobile_client(
    client: TestClient,
) -> None:
    headers = {"User-Agent": MOBILE_USER_AGENT}

    geocode_response = client.get("/api/geocode", params={"q": "London"}, headers=headers)

    assert geocode_response.status_code == 200
    locations = geocode_response.json()["locations"]
    assert len(locations) >= 1
    london = next((loc for loc in locations if loc["city"] == "London"), None)
    assert london is not None, locations
    assert london["country"]
    assert "lat" in london
    assert "lon" in london

    weather_response = client.get(
        "/api/weather", params={"lat": 51.5074, "lon": -0.1278}, headers=headers
    )

    assert weather_response.status_code == 200
    weather_body = weather_response.json()
    assert isinstance(weather_body["temperature"], (int, float))
    assert isinstance(weather_body["feelsLike"], (int, float))
    assert isinstance(weather_body["humidity"], (int, float))
    assert isinstance(weather_body["windSpeed"], (int, float))
    assert weather_body["conditionIcon"]
    assert weather_body["conditionDescription"]

    forecast_response = client.get(
        "/api/forecast", params={"lat": 51.5074, "lon": -0.1278}, headers=headers
    )

    assert forecast_response.status_code == 200
    forecast_body = forecast_response.json()
    daily = forecast_body["daily"]
    hourly = forecast_body["hourly"]
    assert len(daily) == 5
    for day in daily:
        assert day["day"]
        assert day["icon"]
        assert isinstance(day["high"], (int, float))
        assert isinstance(day["low"], (int, float))
    assert len(hourly) == 24
    for hour in hourly:
        assert hour["time"]
        assert hour["icon"]
        assert isinstance(hour["temp"], (int, float))


def test_tc089_backend_returns_the_same_full_functionality_data_for_a_simulated_desktop_client(
    client: TestClient,
) -> None:
    headers = {"User-Agent": DESKTOP_USER_AGENT}

    geocode_response = client.get("/api/geocode", params={"q": "Paris"}, headers=headers)

    assert geocode_response.status_code == 200
    locations = geocode_response.json()["locations"]
    assert len(locations) >= 1
    paris = next((loc for loc in locations if loc["city"] == "Paris"), None)
    assert paris is not None, locations
    assert paris["country"] == "FR"
    assert "lat" in paris
    assert "lon" in paris

    weather_response = client.get(
        "/api/weather", params={"lat": 48.8566, "lon": 2.3522}, headers=headers
    )

    assert weather_response.status_code == 200
    weather_body = weather_response.json()
    assert isinstance(weather_body["temperature"], (int, float))
    assert isinstance(weather_body["feelsLike"], (int, float))
    assert isinstance(weather_body["humidity"], (int, float))
    assert isinstance(weather_body["windSpeed"], (int, float))
    assert weather_body["conditionIcon"]
    assert weather_body["conditionDescription"]

    forecast_response = client.get(
        "/api/forecast", params={"lat": 48.8566, "lon": 2.3522}, headers=headers
    )

    assert forecast_response.status_code == 200
    forecast_body = forecast_response.json()
    daily = forecast_body["daily"]
    hourly = forecast_body["hourly"]
    assert len(daily) == 5
    for day in daily:
        assert day["day"]
        assert day["icon"]
        assert isinstance(day["high"], (int, float))
        assert isinstance(day["low"], (int, float))
    assert len(hourly) == 24
    for hour in hourly:
        assert hour["time"]
        assert hour["icon"]
        assert isinstance(hour["temp"], (int, float))


def test_tc091_backend_keeps_returning_complete_data_when_a_client_switches_between_mobile_and_desktop(
    client: TestClient,
) -> None:
    mobile_headers = {"User-Agent": MOBILE_USER_AGENT}
    desktop_headers = {"User-Agent": DESKTOP_USER_AGENT}

    mobile_weather_response = client.get(
        "/api/weather", params={"lat": 52.5200, "lon": 13.4050}, headers=mobile_headers
    )

    assert mobile_weather_response.status_code == 200
    mobile_weather_body = mobile_weather_response.json()
    assert isinstance(mobile_weather_body["temperature"], (int, float))
    assert isinstance(mobile_weather_body["feelsLike"], (int, float))
    assert isinstance(mobile_weather_body["humidity"], (int, float))
    assert isinstance(mobile_weather_body["windSpeed"], (int, float))
    assert mobile_weather_body["conditionIcon"]
    assert mobile_weather_body["conditionDescription"]

    desktop_weather_response = client.get(
        "/api/weather", params={"lat": 52.5200, "lon": 13.4050}, headers=desktop_headers
    )

    assert desktop_weather_response.status_code == 200
    desktop_weather_body = desktop_weather_response.json()
    assert isinstance(desktop_weather_body["temperature"], (int, float))
    assert isinstance(desktop_weather_body["feelsLike"], (int, float))
    assert isinstance(desktop_weather_body["humidity"], (int, float))
    assert isinstance(desktop_weather_body["windSpeed"], (int, float))
    assert desktop_weather_body["conditionIcon"]
    assert desktop_weather_body["conditionDescription"]

    assert set(desktop_weather_body.keys()) >= {
        "temperature",
        "feelsLike",
        "humidity",
        "windSpeed",
        "conditionIcon",
        "conditionDescription",
    }
    assert set(mobile_weather_body.keys()) == set(desktop_weather_body.keys())

    forecast_response = client.get(
        "/api/forecast", params={"lat": 52.5200, "lon": 13.4050}, headers=desktop_headers
    )

    assert forecast_response.status_code == 200
    forecast_body = forecast_response.json()
    daily = forecast_body["daily"]
    hourly = forecast_body["hourly"]
    assert len(daily) == 5
    for day in daily:
        assert day["day"]
        assert day["icon"]
        assert isinstance(day["high"], (int, float))
        assert isinstance(day["low"], (int, float))
    assert len(hourly) == 24
    for hour in hourly:
        assert hour["time"]
        assert hour["icon"]
        assert isinstance(hour["temp"], (int, float))
