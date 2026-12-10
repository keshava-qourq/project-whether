"""The baseline test the scaffold ships with.

The platform installs this tree and runs `pytest` against it, so there has to
be something green to run before an agent has written anything -- otherwise the
first real ticket cannot tell a broken change from a repository that never
worked.

The `client` fixture comes from conftest.py and carries a database of its own,
so these tests never touch the one the application is configured with.
"""

from fastapi.testclient import TestClient


def test_health_reports_ok(client: TestClient) -> None:
    """A failure here means the application does not import or does not start."""
    response = client.get("/health")

    assert response.status_code == 200
    body = response.json()
    assert body["status"] == "ok"
    assert set(body["services"]) == {"redis"}


def test_tc009_missing_provider_key_produces_a_controlled_configuration_error(
    client: TestClient, monkeypatch
) -> None:
    """US-009, AC-029: when the provider API key is not configured, /health
    reports it, and a weather request fails with a controlled configuration
    error instead of calling the provider."""
    monkeypatch.delenv("OPENWEATHERMAP_API_KEY", raising=False)

    health_response = client.get("/health")

    assert health_response.status_code == 200
    assert "weather" not in health_response.json()["services"]

    weather_response = client.get("/api/weather", params={"lat": 52.52, "lon": 13.405})

    assert weather_response.status_code == 503
    body = weather_response.text
    assert "OPENWEATHERMAP_API_KEY" not in body
    assert "Traceback" not in body


def test_the_openapi_document_builds(client: TestClient) -> None:
    """Every generated route contributes to the schema, so a route whose types
    FastAPI cannot resolve fails here rather than on a user's first request."""
    response = client.get("/openapi.json")

    assert response.status_code == 200
    assert "/health" in response.json()["paths"]
