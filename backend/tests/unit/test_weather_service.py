"""Unit tests for the weather service: current conditions, forecast, caching
and the config/provider-error split (US-009)."""

import httpx
import pytest

from app.weather import service
from app.weather.exceptions import WeatherConfigError, WeatherProviderError

_FORECAST_LIST = [
    {
        "dt_txt": "2026-12-10 09:00:00",
        "main": {"temp": 10.0},
        "weather": [{"icon": "01d"}],
    },
    {
        "dt_txt": "2026-12-10 12:00:00",
        "main": {"temp": 14.0},
        "weather": [{"icon": "02d"}],
    },
    {
        "dt_txt": "2026-12-11 09:00:00",
        "main": {"temp": 6.0},
        "weather": [{"icon": "03d"}],
    },
]


class _FakeResponse:
    def __init__(self, payload: dict) -> None:
        self._payload = payload

    def raise_for_status(self) -> None:
        return None

    def json(self) -> dict:
        return self._payload


@pytest.fixture(autouse=True)
def _clear_caches() -> None:
    service._weather_cache.clear()
    service._forecast_cache.clear()


def test_ac027_returns_complete_current_conditions(monkeypatch: pytest.MonkeyPatch) -> None:
    monkeypatch.setenv("OPENWEATHERMAP_API_KEY", "key")

    def fake_get(url: str, params: dict, timeout: float) -> _FakeResponse:
        assert params["units"] == "metric"
        return _FakeResponse(
            {
                "name": "Berlin",
                "main": {"temp": 5.0, "feels_like": 2.0, "humidity": 70},
                "wind": {"speed": 20.0},
                "weather": [{"icon": "04d", "description": "overcast clouds"}],
            }
        )

    monkeypatch.setattr(httpx, "get", fake_get)
    result = service.get_current_weather(lat=52.52, lon=13.405)
    assert result.city == "Berlin"
    assert result.temperature == 5.0
    assert result.feels_like == 2.0
    assert result.humidity == 70
    assert result.wind_speed == 20.0
    assert result.condition_icon == "04d"
    assert result.condition_description == "overcast clouds"


def test_ac027_returns_five_day_and_24_hour_forecast(monkeypatch: pytest.MonkeyPatch) -> None:
    monkeypatch.setenv("OPENWEATHERMAP_API_KEY", "key")

    def fake_get(url: str, params: dict, timeout: float) -> _FakeResponse:
        return _FakeResponse({"list": _FORECAST_LIST})

    monkeypatch.setattr(httpx, "get", fake_get)
    result = service.get_forecast(lat=52.52, lon=13.405)

    assert [day.day for day in result.daily] == ["2026-12-10", "2026-12-11"]
    first_day = result.daily[0]
    assert first_day.high == 14.0
    assert first_day.low == 10.0
    assert first_day.icon == "02d"  # the midday (12:00) reading wins

    assert len(result.hourly) == len(_FORECAST_LIST)
    assert result.hourly[0].time == "09:00"
    assert result.hourly[0].temp == 10.0
    assert result.hourly[0].icon == "01d"


def test_ac028_weather_provider_failure_becomes_a_weather_provider_error(
    monkeypatch: pytest.MonkeyPatch,
) -> None:
    monkeypatch.setenv("OPENWEATHERMAP_API_KEY", "key")

    def fake_get(url: str, params: dict, timeout: float) -> _FakeResponse:
        raise httpx.TimeoutException("provider timed out")

    monkeypatch.setattr(httpx, "get", fake_get)
    with pytest.raises(WeatherProviderError):
        service.get_current_weather(lat=1.0, lon=1.0)


def test_ac028_forecast_provider_failure_becomes_a_weather_provider_error(
    monkeypatch: pytest.MonkeyPatch,
) -> None:
    monkeypatch.setenv("OPENWEATHERMAP_API_KEY", "key")

    def fake_get(url: str, params: dict, timeout: float) -> _FakeResponse:
        raise httpx.ConnectError("boom")

    monkeypatch.setattr(httpx, "get", fake_get)
    with pytest.raises(WeatherProviderError):
        service.get_forecast(lat=2.0, lon=2.0)


def test_ac029_missing_api_key_raises_a_weather_config_error(
    monkeypatch: pytest.MonkeyPatch,
) -> None:
    monkeypatch.delenv("OPENWEATHERMAP_API_KEY", raising=False)

    def fake_get(url: str, params: dict, timeout: float) -> _FakeResponse:
        raise AssertionError("must not call the provider with no key")

    monkeypatch.setattr(httpx, "get", fake_get)
    with pytest.raises(WeatherConfigError):
        service.get_current_weather(lat=3.0, lon=3.0)
    with pytest.raises(WeatherConfigError):
        service.get_forecast(lat=3.0, lon=3.0)


def test_ac029_health_reports_whether_the_api_key_is_configured(
    monkeypatch: pytest.MonkeyPatch,
) -> None:
    monkeypatch.delenv("OPENWEATHERMAP_API_KEY", raising=False)
    assert service.is_api_key_configured() is False
    monkeypatch.setenv("OPENWEATHERMAP_API_KEY", "key")
    assert service.is_api_key_configured() is True


def test_nfr001_reuses_a_cached_weather_response_for_the_same_location(
    monkeypatch: pytest.MonkeyPatch,
) -> None:
    monkeypatch.setenv("OPENWEATHERMAP_API_KEY", "key")
    calls = 0

    def fake_get(url: str, params: dict, timeout: float) -> _FakeResponse:
        nonlocal calls
        calls += 1
        return _FakeResponse(
            {
                "name": "Madrid",
                "main": {"temp": 15.0, "feels_like": 13.0, "humidity": 40},
                "wind": {"speed": 5.0},
                "weather": [{"icon": "02d", "description": "few clouds"}],
            }
        )

    monkeypatch.setattr(httpx, "get", fake_get)
    first = service.get_current_weather(lat=40.4168, lon=-3.7038)
    second = service.get_current_weather(lat=40.4168, lon=-3.7038)
    assert first == second
    assert calls == 1


def test_nfr001_reuses_a_cached_forecast_response_for_the_same_location(
    monkeypatch: pytest.MonkeyPatch,
) -> None:
    monkeypatch.setenv("OPENWEATHERMAP_API_KEY", "key")
    calls = 0

    def fake_get(url: str, params: dict, timeout: float) -> _FakeResponse:
        nonlocal calls
        calls += 1
        return _FakeResponse({"list": _FORECAST_LIST})

    monkeypatch.setattr(httpx, "get", fake_get)
    first = service.get_forecast(lat=9.0, lon=9.0)
    second = service.get_forecast(lat=9.0, lon=9.0)
    assert first == second
    assert calls == 1
