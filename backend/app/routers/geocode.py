"""GET /api/geocode: resolve a city name to matching locations.

Stub only: query validation and the provider call are implemented in a later step.
"""

from fastapi import APIRouter, Query

from app.errors import QUERY_TOO_SHORT
from app.schemas import GeocodeResponse

router = APIRouter(prefix="/api", tags=["Geocode"])


@router.get(
    "/geocode",
    responses={QUERY_TOO_SHORT[0]: {"description": QUERY_TOO_SHORT[1]}},
)
def geocode(query: str = Query(..., alias="query")) -> GeocodeResponse:
    return GeocodeResponse(locations=[])
