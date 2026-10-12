from app import create_app


def test_health_endpoint_returns_json():
    client = create_app().test_client()
    resp = client.get("/api/health")
    assert resp.status_code in (200, 503)
    assert "database" in resp.get_json()
