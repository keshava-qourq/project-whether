"""Integration tests for GET /api/geocode (US-001).

Covers AC-001 (matching locations with disambiguating detail), AC-003 (no
matches handled cleanly) and AC-004 (empty/whitespace query rejected).
"""

from fastapi.testclient import TestClient


def test_tc018_geocode_lookup_returns_matching_locations(client: TestClient) -> None:
    response = client.get("/api/geocode", params={"q": "London"})

    assert response.status_code == 200
    body = response.json()
    locations = body["locations"]
    assert len(locations) >= 1

    london = next((loc for loc in locations if loc["city"] == "London"), None)
    assert london is not None, locations
    assert london["country"]
    assert "lat" in london
    assert "lon" in london


def test_tc019_geocode_lookup_rejects_a_query_shorter_than_two_characters(
    client: TestClient,
) -> None:
    response = client.get("/api/geocode", params={"q": "a"})

    assert response.status_code == 400
    assert "locations" not in response.json()


def test_tc024_geocode_lookup_for_an_unmatched_name_returns_no_locations(
    client: TestClient,
) -> None:
    response = client.get("/api/geocode", params={"q": "Zzqqxxxnotreal"})

    assert response.status_code == 200
    assert response.json()["locations"] == []


def test_tc028_geocode_lookup_rejects_an_empty_query(client: TestClient) -> None:
    response = client.get("/api/geocode", params={"q": ""})

    assert response.status_code == 400
    assert "locations" not in response.json()


def test_tc029_geocode_lookup_rejects_a_whitespace_only_query(client: TestClient) -> None:
    response = client.get("/api/geocode", params={"q": "   "})

    assert response.status_code == 400
    assert "locations" not in response.json()


def test_tc005_geocode_rejects_a_query_that_is_too_short(client: TestClient) -> None:
    """US-009, AC-027: a single non-whitespace character is rejected before any
    provider data could be returned, with no location results."""
    response = client.get("/api/geocode", params={"q": "a"})

    assert response.status_code == 400
    assert "locations" not in response.json()
