"""Unit tests for the geocode endpoint's validation and mapping logic."""

import httpx
import pytest
from fastapi import HTTPException

from app.routers.geocode import geocode
from app.schemas import GeocodeLocation


class _FakeResponse:
    def __init__(self, payload: list[dict]) -> None:
        self._payload = payload

    def raise_for_status(self) -> None:
        return None

    def json(self) -> list[dict]:
        return self._payload


def test_ac004_rejects_an_empty_query() -> None:
    with pytest.raises(HTTPException) as exc_info:
        geocode(q="")
    assert exc_info.value.status_code == 400


def test_ac004_rejects_a_whitespace_only_query() -> None:
    with pytest.raises(HTTPException) as exc_info:
        geocode(q="   ")
    assert exc_info.value.status_code == 400


def test_ac001_rejects_a_single_character_query() -> None:
    with pytest.raises(HTTPException) as exc_info:
        geocode(q="a")
    assert exc_info.value.status_code == 400


def test_ac001_returns_matching_locations(monkeypatch: pytest.MonkeyPatch) -> None:
    def fake_get(url: str, params: dict, timeout: float) -> _FakeResponse:
        assert params["q"] == "London"
        return _FakeResponse(
            [
                {"name": "London", "state": "England", "country": "GB", "lat": 51.5, "lon": -0.12},
                {
                    "name": "London",
                    "state": "Ontario",
                    "country": "CA",
                    "lat": 42.98,
                    "lon": -81.25,
                },
            ]
        )

    monkeypatch.setattr(httpx, "get", fake_get)
    response = geocode(q="London")
    assert len(response.locations) == 2
    assert response.locations[0] == GeocodeLocation(
        city="London", region="England", country="GB", lat=51.5, lon=-0.12
    )


def test_ac003_returns_an_empty_list_for_no_matches(monkeypatch: pytest.MonkeyPatch) -> None:
    def fake_get(url: str, params: dict, timeout: float) -> _FakeResponse:
        return _FakeResponse([])

    monkeypatch.setattr(httpx, "get", fake_get)
    response = geocode(q="Zzqqxxxnotreal")
    assert response.locations == []


def test_geocode_maps_a_location_without_a_region(monkeypatch: pytest.MonkeyPatch) -> None:
    def fake_get(url: str, params: dict, timeout: float) -> _FakeResponse:
        return _FakeResponse([{"name": "Singapore", "country": "SG", "lat": 1.29, "lon": 103.85}])

    monkeypatch.setattr(httpx, "get", fake_get)
    response = geocode(q="Singapore")
    assert response.locations == [
        GeocodeLocation(city="Singapore", region=None, country="SG", lat=1.29, lon=103.85)
    ]


def test_geocode_turns_a_provider_error_into_a_502(monkeypatch: pytest.MonkeyPatch) -> None:
    def fake_get(url: str, params: dict, timeout: float) -> _FakeResponse:
        raise httpx.ConnectError("boom")

    monkeypatch.setattr(httpx, "get", fake_get)
    with pytest.raises(HTTPException) as exc_info:
        geocode(q="London")
    assert exc_info.value.status_code == 502
