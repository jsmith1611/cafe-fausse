"""Newsletter sign-up (FR-15, FR-16)."""
from app.extensions import db
from app.models import Customer
from conftest import reservation_payload


def test_signup_is_stored(client):
    resp = client.post("/api/newsletter", json={"email": "fan@example.com"})
    assert resp.status_code == 201
    customer = db.session.query(Customer).one()
    assert customer.email == "fan@example.com"
    assert customer.newsletter_signup is True


def test_invalid_email_is_rejected(client):
    for email in ["", "fan", "fan@", "fan@example", "a b@example.com"]:
        resp = client.post("/api/newsletter", json={"email": email})
        assert resp.status_code == 400, email
    assert db.session.query(Customer).count() == 0


def test_repeat_signup_is_friendly_and_not_duplicated(client):
    client.post("/api/newsletter", json={"email": "fan@example.com"})
    resp = client.post("/api/newsletter", json={"email": "FAN@example.com"})
    assert resp.status_code == 200
    assert "already" in resp.get_json()["message"]
    assert db.session.query(Customer).count() == 1


def test_signup_links_to_existing_reservation_customer(client):
    client.post("/api/reservations", json=reservation_payload())
    client.post("/api/newsletter", json={"email": "ada@example.com"})
    customer = db.session.query(Customer).one()
    assert customer.newsletter_signup is True
    assert customer.customer_name == "Ada Lovelace"


def test_later_reservation_keeps_newsletter_opt_in(client):
    client.post("/api/newsletter", json={"email": "ada@example.com"})
    client.post("/api/reservations", json=reservation_payload())
    customer = db.session.query(Customer).one()
    assert customer.newsletter_signup is True
    assert customer.customer_name == "Ada Lovelace"


def test_reservation_can_opt_in_to_newsletter(client):
    resp = client.post("/api/reservations", json=reservation_payload(newsletter=True))
    assert resp.status_code == 201
    assert resp.get_json()["newsletter"] is True
    assert db.session.query(Customer).one().newsletter_signup is True


def test_reservation_without_opt_in_leaves_newsletter_off(client):
    client.post("/api/reservations", json=reservation_payload(newsletter="yes"))  # only a real true opts in
    assert db.session.query(Customer).one().newsletter_signup is False
