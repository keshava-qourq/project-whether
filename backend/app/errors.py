"""Error codes the API's endpoints return.

One constant per error: its HTTP status and a short, user-facing message. Routes raise
`HTTPException(status, message)` with these so the same wording reaches every caller.
"""

from fastapi import status

QUERY_TOO_SHORT = (
    status.HTTP_422_UNPROCESSABLE_ENTITY,
    "Enter a city name of at least two characters.",
)

PROVIDER_UNAVAILABLE = (
    status.HTTP_502_BAD_GATEWAY,
    "Could not retrieve weather data right now. Please try again.",
)

PROVIDER_RATE_LIMITED = (
    status.HTTP_429_TOO_MANY_REQUESTS,
    "Too many requests right now. Please try again shortly.",
)

PROVIDER_NOT_CONFIGURED = (
    status.HTTP_503_SERVICE_UNAVAILABLE,
    "The weather service is not configured. Please try again later.",
)
