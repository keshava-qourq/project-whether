"""Exceptions the weather service raises, mapped to HTTP errors by the routers.

Keeping these distinct from httpx's own exceptions lets a route tell a missing
or invalid configuration (AC-029) apart from the provider itself failing
(AC-028), without ever inspecting the provider's error body for a key.
"""


class WeatherConfigError(Exception):
    """The provider API key is missing or not configured (AC-029, NFR-005)."""


class WeatherProviderError(Exception):
    """The provider could not be reached, timed out, rate-limited or errored
    (AC-028, NFR-004)."""
