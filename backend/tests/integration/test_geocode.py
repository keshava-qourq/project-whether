"""Integration tests for GET /api/geocode (and the weather lookup that follows a pick).

Covers AC-001 (multi-match results with disambiguating detail), AC-002 (weather for a
selected location), AC-003 (no-match handling) and AC-004 (empty/whitespace rejection).
"""

from fastapi.testclient import TestClient


def test_tc015_geocode_search_returns_multiple_disambiguating_matches(client: TestClient) -> None:
    response = client.get("/api/geocode", params={"query": "Springfield"})

    assert response.status_code == 200
    locations = response.json()["locations"]

    springfields = [loc for loc in locations if loc["city"] == "Springfield"]
    assert len(springfields) >= 2

    distinguishers = {(loc["region"], loc["country"]) for loc in springfields}
    assert len(distinguishers) >= 2

    for loc in springfields:
        assert loc["city"]
        assert loc["country"]
        assert isinstance(loc["lat"], (int, float))
        assert isinstance(loc["lon"], (int, float))

    illinois = next(
        (loc for loc in springfields if loc["region"] == "Illinois" and loc["country"] == "US"),
        None,
    )
    missouri = next(
        (loc for loc in springfields if loc["region"] == "Missouri" and loc["country"] == "US"),
        None,
    )
    assert illinois is not None
    assert missouri is not None


def test_tc017_geocode_rejects_a_query_shorter_than_two_characters(client: TestClient) -> None:
    response = client.get("/api/geocode", params={"query": "a"})

    assert response.status_code == 422


def test_tc019_weather_loads_for_a_selected_locations_coordinates(client: TestClient) -> None:
    geocode_response = client.get("/api/geocode", params={"query": "Springfield"})
    assert geocode_response.status_code == 200
    locations = geocode_response.json()["locations"]

    illinois = next(
        (
            loc
            for loc in locations
            if loc["city"] == "Springfield"
            and loc["region"] == "Illinois"
            and loc["country"] == "US"
        ),
        None,
    )
    assert illinois is not None
    assert illinois["lat"] == 39.7817
    assert illinois["lon"] == -89.6501

    weather_response = client.get(
        "/api/weather", params={"lat": illinois["lat"], "lon": illinois["lon"]}
    )

    assert weather_response.status_code == 200
    body = weather_response.json()
    assert "temperature" in body
    assert "feelsLike" in body
    assert "humidity" in body
    assert "wind" in body
    assert "icon" in body
    assert "description" in body
    assert "forecast" not in body


def test_tc021_geocode_search_with_no_matches_returns_an_empty_result(client: TestClient) -> None:
    response = client.get("/api/geocode", params={"query": "Zzqxville123"})

    assert response.status_code == 200
    assert response.json()["locations"] == []


def test_tc023_geocode_rejects_an_empty_query(client: TestClient) -> None:
    response = client.get("/api/geocode", params={"query": ""})

    assert response.status_code == 422


def test_tc024_geocode_rejects_a_whitespace_only_query(client: TestClient) -> None:
    response = client.get("/api/geocode", params={"query": "   "})

    assert response.status_code == 422
