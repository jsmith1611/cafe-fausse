"""Single-server mode: Flask serves the built React app alongside the API."""
import pytest

from app import create_app
from conftest import TestConfig


@pytest.fixture
def built_client(tmp_path):
    """Test client for an app pointed at a tiny fake React build in a temporary folder."""
    (tmp_path / "index.html").write_text("<div id='root'></div>")
    (tmp_path / "assets").mkdir()
    (tmp_path / "assets" / "app.js").write_text("console.log('ok')")

    class BuiltConfig(TestConfig):
        """Test settings serving the fake build."""

        FRONTEND_DIST = tmp_path

    return create_app(BuiltConfig).test_client()


def test_serves_index_and_assets(built_client):
    assert b"root" in built_client.get("/").data
    assert built_client.get("/assets/app.js").data == b"console.log('ok')"


def test_client_side_routes_fall_back_to_index(built_client):
    resp = built_client.get("/gallery")
    assert resp.status_code == 200
    assert b"root" in resp.data


def test_api_routes_still_return_json(built_client):
    assert built_client.get("/api/health").get_json()["database"] == "ok"
    resp = built_client.get("/api/does-not-exist")
    assert resp.status_code == 404
    assert resp.is_json


def test_path_traversal_is_not_served(built_client):
    resp = built_client.get("/../config.py")
    assert b"SQLALCHEMY" not in resp.data
