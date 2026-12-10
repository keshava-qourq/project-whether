"""Unit tests for the weather/forecast route bodies' error mapping, and for
GET /health reporting whether the provider API key is configured (US-009)."""

import asyncio

import pytest
from fastapi import HTTPException

from app.main import health
from app.routers.weather import forecast, weather
from app.weather.exceptions import WeatherConfigError, WeatherProviderError


def test_ac029_weather_route_turns_a_config_error_into_a_503(
    monkeypatch: pytest.MonkeyPatch,
) -> None:
    def raise_config_error(lat: float, lon: float) -> None:
        raise WeatherConfigError("no key")

    monkeypatch.setattr("app.routers.weather.get_current_weather", raise_config_error)
    with pytest.raises(HTTPException) as exc_info:
        weather(lat=1.0, lon=1.0)
    assert exc_info.value.status_code == 503


def test_ac028_weather_route_turns_a_provider_error_into_a_502(
    monkeypatch: pytest.MonkeyPatch,
) -> None:
    def raise_provider_error(lat: float, lon: float) -> None:
        raise WeatherProviderError("unreachable")

    monkeypatch.setattr("app.routers.weather.get_current_weather", raise_provider_error)
    with pytest.raises(HTTPException) as exc_info:
        weather(lat=1.0, lon=1.0)
    assert exc_info.value.status_code == 502


def test_ac029_forecast_route_turns_a_config_error_into_a_503(
    monkeypatch: pytest.MonkeyPatch,
) -> None:
    def raise_config_error(lat: float, lon: float) -> None:
        raise WeatherConfigError("no key")

    monkeypatch.setattr("app.routers.weather.get_forecast", raise_config_error)
    with pytest.raises(HTTPException) as exc_info:
        forecast(lat=1.0, lon=1.0)
    assert exc_info.value.status_code == 503


def test_ac028_forecast_route_fails_independently_of_the_weather_route(
    monkeypatch: pytest.MonkeyPatch,
) -> None:
    def raise_provider_error(lat: float, lon: float) -> None:
        raise WeatherProviderError("unreachable")

    monkeypatch.setattr("app.routers.weather.get_forecast", raise_provider_error)
    with pytest.raises(HTTPException) as exc_info:
        forecast(lat=1.0, lon=1.0)
    assert exc_info.value.status_code == 502


def test_ac029_health_reports_the_provider_key_is_not_configured(
    monkeypatch: pytest.MonkeyPatch,
) -> None:
    monkeypatch.delenv("OPENWEATHERMAP_API_KEY", raising=False)
    body = asyncio.run(health())
    assert body["weatherApiKeyConfigured"] is False


def test_ac029_health_reports_the_provider_key_is_configured(
    monkeypatch: pytest.MonkeyPatch,
) -> None:
    monkeypatch.setenv("OPENWEATHERMAP_API_KEY", "key")
    body = asyncio.run(health())
    assert body["weatherApiKeyConfigured"] is True
