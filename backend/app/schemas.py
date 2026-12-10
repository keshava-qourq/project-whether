"""Pydantic request and response models.

One pair per entity in the approved data model, plus the placeholder every
generated route returns until it has been implemented. Every model is an ApiModel,
so its JSON uses camelCase names (app/api_model.py).
"""

from app.api_model import ApiModel


class StubResponse(ApiModel):
    """What a generated route returns until someone implements it.

    A stub that returns a typed body rather than raising keeps the service
    startable and its OpenAPI document complete, so the frontend can be built
    against the agreed shape while the handlers are still being written.
    """

    endpoint: str
    status: str = "not_implemented"
    detail: str = "Scaffolded from the approved API spec; no behaviour yet."


class UserCreate(ApiModel):
    email: str
    role: str


class UserRead(ApiModel):
    id: str
    email: str
    role: str


class GeocodeLocation(ApiModel):
    """One matching place returned by the provider's geocoding service."""

    city: str
    region: str | None = None
    country: str
    lat: float
    lon: float


class GeocodeResponse(ApiModel):
    locations: list[GeocodeLocation]


class CurrentWeatherResponse(ApiModel):
    """Current conditions for one set of coordinates, in a base unit the client converts.

    Temperature and feels-like are degrees Celsius; wind speed is kilometres per hour.
    """

    city: str
    temperature_c: float
    feels_like_c: float
    humidity_percent: float
    wind_speed_kph: float
    condition_icon: str
    condition_description: str


class ForecastDay(ApiModel):
    """One day of the 5-day daily forecast."""

    day: str
    condition_icon: str
    high_c: float
    low_c: float


class ForecastHour(ApiModel):
    """One hour of the 24-hour hourly forecast."""

    time: str
    condition_icon: str
    temperature_c: float


class ForecastResponse(ApiModel):
    """The 5-day daily forecast and the 24-hour hourly forecast for one location."""

    daily: list[ForecastDay]
    hourly: list[ForecastHour]
