"""Geocode search: resolve a typed city name to matching locations.

GET /api/geocode (US-001, AC-001, AC-003, AC-004).
"""

from typing import Annotated

import httpx
from fastapi import APIRouter, HTTPException, Query

from app.errors import GEOCODE_PROVIDER_ERROR, GEOCODE_QUERY_TOO_SHORT
from app.schemas import GeocodeResponse
from app.services import fetch_geocode_locations

router = APIRouter(prefix="/api", tags=["Geocode"])


@router.get(
    "/geocode",
    responses={
        400: {"description": GEOCODE_QUERY_TOO_SHORT[1]},
        502: {"description": GEOCODE_PROVIDER_ERROR[1]},
    },
)
def geocode(q: Annotated[str, Query(min_length=0)]) -> GeocodeResponse:
    if len(q.strip()) < 2:
        status_code, message = GEOCODE_QUERY_TOO_SHORT
        raise HTTPException(status_code, message)
    try:
        locations = fetch_geocode_locations(q.strip())
    except httpx.HTTPError as exc:
        status_code, message = GEOCODE_PROVIDER_ERROR
        raise HTTPException(status_code, message) from exc
    return GeocodeResponse(locations=locations)
