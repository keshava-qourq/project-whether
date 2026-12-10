"""Error codes the API's endpoints return.

One constant per error: its HTTP status and a short, user-facing message. Routes raise
`HTTPException(status, message)` with these so the same wording reaches every caller.
"""

from fastapi import status

QUERY_TOO_SHORT = (
    status.HTTP_422_UNPROCESSABLE_ENTITY,
    "Enter a city name of at least two characters.",
)

WEATHER_PROVIDER_UNAVAILABLE = (
    status.HTTP_502_BAD_GATEWAY,
    "Could not retrieve current weather right now. Please try again.",
)
