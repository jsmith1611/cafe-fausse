"""Test fixtures. Tests run against a separate database (cafe_fausse_test) that is wiped per test."""
import os
from datetime import datetime

import pytest
from sqlalchemy import text

from app import create_app
from app.config import Config
from app.extensions import db
from app.services import booking

# Fixed "now": Tuesday 1 January 2030, noon. Keeps date-based tests deterministic.
FIXED_NOW = datetime(2030, 1, 1, 12, 0)


class TestConfig(Config):
    TESTING = True
    SQLALCHEMY_DATABASE_URI = os.getenv(
        "TEST_DATABASE_URL", "postgresql+psycopg://cafe:cafe@localhost:5544/cafe_fausse_test"
    )


@pytest.fixture(scope="session")
def app():
    app = create_app(TestConfig)
    with app.app_context():
        db.drop_all()
        db.create_all()
        yield app
        db.session.remove()
        db.drop_all()


@pytest.fixture(autouse=True)
def clean_db(app, monkeypatch):
    monkeypatch.setattr(booking, "now_local", lambda: FIXED_NOW)
    yield
    db.session.rollback()
    db.session.execute(text("TRUNCATE reservations, customers RESTART IDENTITY CASCADE"))
    db.session.commit()


@pytest.fixture
def client(app):
    return app.test_client()


def reservation_payload(**overrides):
    payload = {
        "name": "Ada Lovelace",
        "email": "ada@example.com",
        "phone": "(202) 555-0101",
        "guests": 2,
        "time_slot": "2030-01-08T19:00",  # a Tuesday
    }
    payload.update(overrides)
    return payload
