"""Read-only admin page: /admin/reservations."""
from datetime import datetime

import pytest

from app import create_app
from app.extensions import db
from app.models import Customer, Reservation
from conftest import TestConfig, reservation_payload

KEY = "test-admin-key"


class AdminConfig(TestConfig):
    """Test settings with a known admin key."""

    ADMIN_KEY = KEY


@pytest.fixture
def admin_client(app):
    """Test client for an app that has the admin page enabled."""
    return create_app(AdminConfig).test_client()


def page(admin_client, **params):
    """GET the admin page with the correct key unless `key` is overridden; extra kwargs become query params."""
    params.setdefault("key", KEY)
    return admin_client.get("/admin/reservations", query_string=params)


def test_requires_correct_key(admin_client):
    assert admin_client.get("/admin/reservations").status_code == 401
    assert page(admin_client, key="wrong").status_code == 401
    assert page(admin_client).status_code == 200


def test_disabled_when_no_key_configured(app):
    class NoKey(TestConfig):
        """Settings with ADMIN_KEY left empty, which disables the page."""

        ADMIN_KEY = ""

    resp = create_app(NoKey).test_client().get("/admin/reservations", query_string={"key": ""})
    assert resp.status_code == 404


def test_lists_upcoming_reservations_with_slot_summary(client, admin_client):
    client.post("/api/reservations", json=reservation_payload(guests=4))
    client.post("/api/reservations", json=reservation_payload(email="b@example.com", phone=None, newsletter=True))

    html = page(admin_client).get_data(as_text=True)
    assert "Tuesday, January 8, 2030" in html
    assert "7:00 PM: 2 booked · 28 free · 6 guests" in html
    assert "ada@example.com" in html and "(202) 555-0101" in html
    assert "<b>2</b><span class=\"muted\">reservations shown" in html
    assert "<b>1</b><span class=\"muted\">newsletter subscribers" in html


def test_date_filter(client, admin_client):
    client.post("/api/reservations", json=reservation_payload(time_slot="2030-01-08T19:00"))
    client.post("/api/reservations", json=reservation_payload(time_slot="2030-01-09T18:00"))

    html = page(admin_client, date="2030-01-09").get_data(as_text=True)
    assert "Reservations on Wednesday, January 9, 2030" in html
    assert "Tuesday, January 8, 2030" not in html
    assert page(admin_client, date="not-a-date").status_code == 400


def test_customer_input_is_html_escaped(client, admin_client):
    client.post("/api/reservations", json=reservation_payload(name="<script>alert(1)</script>"))
    html = page(admin_client).get_data(as_text=True)
    assert "<script>alert(1)</script>" not in html
    assert "&lt;script&gt;" in html


def test_empty_state(admin_client):
    assert "No reservations found" in page(admin_client).get_data(as_text=True)


def test_past_reservations_hidden_unless_all(admin_client):
    # Inserted directly: the API itself refuses past time slots.
    customer = Customer(customer_name="Past Guest", email="past@example.com")
    db.session.add(customer)
    db.session.flush()
    db.session.add(
        Reservation(customer_id=customer.customer_id, time_slot=datetime(2029, 12, 20, 19, 0), table_number=5, number_of_guests=2)
    )
    db.session.commit()

    assert "past@example.com" not in page(admin_client).get_data(as_text=True)
    assert "past@example.com" in page(admin_client, all="1").get_data(as_text=True)
