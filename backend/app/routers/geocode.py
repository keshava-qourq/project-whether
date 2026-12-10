"""GET /api/geocode: resolve a city name to matching locations.

Stub only: query validation and the provider call are implemented in a later step.
"""

from fastapi import APIRouter, Query

from app.errors import PROVIDER_NOT_CONFIGURED, PROVIDER_UNAVAILABLE, QUERY_TOO_SHORT
from app.schemas import GeocodeResponse

router = APIRouter(prefix="/api", tags=["Geocode"])


@router.get(
    "/geocode",
    responses={
        QUERY_TOO_SHORT[0]: {"description": QUERY_TOO_SHORT[1]},
        PROVIDER_UNAVAILABLE[0]: {"description": PROVIDER_UNAVAILABLE[1]},
        PROVIDER_NOT_CONFIGURED[0]: {"description": PROVIDER_NOT_CONFIGURED[1]},
    },
)
def geocode(query: str = Query(..., alias="query")) -> GeocodeResponse:
    return GeocodeResponse(locations=[])
