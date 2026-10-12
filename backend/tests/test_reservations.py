"""Reservation API and booking logic (FR-6-9, FR-17-18, NFR-5)."""
from app.extensions import db
from app.models import Customer, Reservation
from conftest import reservation_payload


def test_successful_booking_stores_customer_and_assigns_table(client):
    resp = client.post("/api/reservations", json=reservation_payload())
    assert resp.status_code == 201
    body = resp.get_json()
    assert 1 <= body["table_number"] <= 30
    assert body["time_label"] == "7:00 PM"
    assert body["date_label"] == "Tuesday, January 8, 2030"

    customer = db.session.query(Customer).one()
    assert (customer.customer_name, customer.email, customer.phone_number) == (
        "Ada Lovelace",
        "ada@example.com",
        "(202) 555-0101",
    )
    reservation = db.session.query(Reservation).one()
    assert reservation.customer_id == customer.customer_id
    assert reservation.table_number == body["table_number"]


def test_slot_holds_30_bookings_then_reports_fully_booked(client):
    tables = set()
    for i in range(30):
        resp = client.post("/api/reservations", json=reservation_payload(email=f"guest{i}@example.com"))
        assert resp.status_code == 201
        tables.add(resp.get_json()["table_number"])
    assert tables == set(range(1, 31))  # every table used exactly once

    resp = client.post("/api/reservations", json=reservation_payload(email="late@example.com"))
    assert resp.status_code == 409
    assert "fully booked" in resp.get_json()["error"]
    # The failed booking is rolled back entirely, including the customer row.
    assert db.session.query(Customer).filter_by(email="late@example.com").count() == 0


def test_same_customer_cannot_double_book_a_slot(client):
    assert client.post("/api/reservations", json=reservation_payload()).status_code == 201
    resp = client.post("/api/reservations", json=reservation_payload())
    assert resp.status_code == 409
    assert "already have a reservation" in resp.get_json()["error"]


def test_returning_customer_is_not_duplicated(client):
    client.post("/api/reservations", json=reservation_payload(time_slot="2030-01-08T18:00"))
    client.post("/api/reservations", json=reservation_payload(time_slot="2030-01-09T18:00", phone=""))
    assert db.session.query(Customer).count() == 1
    # A blank phone on the second booking must not erase the stored one.
    assert db.session.query(Customer).one().phone_number == "(202) 555-0101"
    assert db.session.query(Reservation).count() == 2


def test_phone_is_optional(client):
    resp = client.post("/api/reservations", json=reservation_payload(phone=None))
    assert resp.status_code == 201


def test_email_is_normalised(client):
    client.post("/api/reservations", json=reservation_payload(email="  Ada@Example.COM "))
    assert db.session.query(Customer).one().email == "ada@example.com"


def test_invalid_input_returns_friendly_400(client):
    cases = [
        reservation_payload(name="  "),
        reservation_payload(email="not-an-email"),
        reservation_payload(guests=0),
        reservation_payload(guests=9),
        reservation_payload(phone="call me"),
        reservation_payload(time_slot="2030-01-08T23:30"),
        reservation_payload(time_slot="tomorrow"),
    ]
    for payload in cases:
        resp = client.post("/api/reservations", json=payload)
        assert resp.status_code == 400, payload
        assert resp.get_json()["error"]
    assert db.session.query(Reservation).count() == 0


def test_non_json_body_is_rejected(client):
    resp = client.post("/api/reservations", data="hello", content_type="text/plain")
    assert resp.status_code == 400


def test_availability_counts_down_as_tables_are_booked(client):
    client.post("/api/reservations", json=reservation_payload())
    client.post("/api/reservations", json=reservation_payload(email="b@example.com"))

    body = client.get("/api/availability?date=2030-01-08").get_json()
    slots = {s["time_slot"]: s for s in body["slots"]}
    assert len(slots) == 11
    assert slots["2030-01-08T19:00"]["tables_available"] == 28
    assert slots["2030-01-08T17:00"]["tables_available"] == 30


def test_availability_rejects_bad_or_past_dates(client):
    assert client.get("/api/availability?date=nope").status_code == 400
    assert client.get("/api/availability?date=2029-12-01").status_code == 400
