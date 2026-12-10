"""Error codes the API's routes declare and raise.

One constant per error an endpoint can return: its HTTP status and a short message, so
every route and every test refer to the same thing instead of a literal string repeated
in several places.
"""

from fastapi import status

# Geocode endpoint (GET /api/geocode)
GEOCODE_QUERY_TOO_SHORT = (
    status.HTTP_400_BAD_REQUEST,
    "Enter a city name of at least two characters.",
)
GEOCODE_PROVIDER_ERROR = (
    status.HTTP_502_BAD_GATEWAY,
    "The geocoding service could not be reached. Try again shortly.",
)

# Weather endpoint (GET /api/weather)
WEATHER_PROVIDER_ERROR = (
    status.HTTP_502_BAD_GATEWAY,
    "The weather service could not be reached. Try again shortly.",
)
WEATHER_CONFIG_ERROR = (
    status.HTTP_503_SERVICE_UNAVAILABLE,
    "The weather service is not configured. Contact the operator.",
)

# Forecast endpoint (GET /api/forecast)
FORECAST_PROVIDER_ERROR = (
    status.HTTP_502_BAD_GATEWAY,
    "The forecast service could not be reached. Try again shortly.",
)
FORECAST_CONFIG_ERROR = (
    status.HTTP_503_SERVICE_UNAVAILABLE,
    "The forecast service is not configured. Contact the operator.",
)
