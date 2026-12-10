"""Unit tests for the current weather endpoint's logic and provider handling."""

import httpx
import pytest
from fastapi import HTTPException

from app.routers.weather import weather
from app.schemas import WeatherResponse


class _FakeResponse:
    def __init__(self, payload: dict) -> None:
        self._payload = payload

    def raise_for_status(self) -> None:
        return None

    def json(self) -> dict:
        return self._payload


def test_ac005_returns_complete_current_conditions(
    monkeypatch: pytest.MonkeyPatch,
) -> None:
    monkeypatch.setenv("OPENWEATHERMAP_API_KEY", "key")

    def fake_get(url: str, params: dict, timeout: float) -> _FakeResponse:
        assert params["lat"] == 48.8566
        assert params["lon"] == 2.3522
        assert params["units"] == "metric"
        return _FakeResponse(
            {
                "name": "Paris",
                "main": {"temp": 18.0, "feels_like": 17.0, "humidity": 60},
                "wind": {"speed": 12.0},
                "weather": [{"icon": "01d", "description": "clear sky"}],
            }
        )

    monkeypatch.setattr(httpx, "get", fake_get)
    response = weather(lat=48.8566, lon=2.3522)
    assert response == WeatherResponse(
        city="Paris",
        temperature=18.0,
        feels_like=17.0,
        humidity=60,
        wind_speed=12.0,
        condition_icon="01d",
        condition_description="clear sky",
    )


def test_ac006_base_unit_values_pass_through_unconverted(
    monkeypatch: pytest.MonkeyPatch,
) -> None:
    monkeypatch.setenv("OPENWEATHERMAP_API_KEY", "key")

    def fake_get(url: str, params: dict, timeout: float) -> _FakeResponse:
        return _FakeResponse(
            {
                "name": "Madrid",
                "main": {"temp": 15, "feels_like": 13, "humidity": 40},
                "wind": {"speed": 5},
                "weather": [{"icon": "02d", "description": "few clouds"}],
            }
        )

    monkeypatch.setattr(httpx, "get", fake_get)
    response = weather(lat=40.4168, lon=-3.7038)
    assert response.temperature == 15
    assert response.feels_like == 13


def test_ac007_turns_a_provider_timeout_into_a_502(
    monkeypatch: pytest.MonkeyPatch,
) -> None:
    monkeypatch.setenv("OPENWEATHERMAP_API_KEY", "key")

    def fake_get(url: str, params: dict, timeout: float) -> _FakeResponse:
        raise httpx.TimeoutException("boom")

    monkeypatch.setattr(httpx, "get", fake_get)
    with pytest.raises(HTTPException) as exc_info:
        weather(lat=51.5074, lon=-0.1278)
    assert exc_info.value.status_code == 502


def test_ac007_turns_a_missing_api_key_into_a_502(
    monkeypatch: pytest.MonkeyPatch,
) -> None:
    monkeypatch.delenv("OPENWEATHERMAP_API_KEY", raising=False)
    with pytest.raises(HTTPException) as exc_info:
        weather(lat=51.5074, lon=-0.1278)
    assert exc_info.value.status_code == 502
