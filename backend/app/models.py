"""Database models (SRS FR-17).

customers     one row per unique email address; shared by reservations and
              newsletter sign-ups so a person is never stored twice.
reservations  one row per booked table per time slot.
"""
from datetime import datetime, timezone

from .extensions import db

TOTAL_TABLES = 30  # tables in the dining room (SRS FR-8)
MAX_GUESTS = 8  # largest party bookable online; larger groups are asked to call


def _utcnow():
    """Current time in UTC, used as the default for `created_at` columns."""
    return datetime.now(timezone.utc)


class Customer(db.Model):
    """A person who has reserved a table and/or subscribed to the newsletter.

    Columns: customer_id, customer_name, email (unique), phone_number,
    newsletter_signup, created_at. Rows are created or updated by
    `services.customers.upsert_customer`, keyed on email.
    """

    __tablename__ = "customers"

    customer_id = db.Column(db.Integer, primary_key=True)
    # Nullable because a newsletter-only sign-up may not provide a name.
    customer_name = db.Column(db.String(100), nullable=True)
    email = db.Column(db.String(255), nullable=False, unique=True)
    phone_number = db.Column(db.String(30), nullable=True)
    newsletter_signup = db.Column(db.Boolean, nullable=False, default=False, server_default=db.false())
    created_at = db.Column(db.DateTime(timezone=True), nullable=False, default=_utcnow, server_default=db.func.now())

    reservations = db.relationship("Reservation", back_populates="customer")

    def __repr__(self):
        return f"<Customer {self.customer_id} {self.email}>"


class Reservation(db.Model):
    """One table booked for one 30-minute time slot.

    Columns: reservation_id, customer_id (FK to customers), time_slot,
    table_number (1-30), number_of_guests (1-8), created_at. Created only by
    `services.booking.create_reservation`.
    """

    __tablename__ = "reservations"
    __table_args__ = (
        # The core double-booking guard (NFR-5): the database itself refuses a
        # second reservation for the same table in the same time slot.
        db.UniqueConstraint("time_slot", "table_number", name="uq_reservations_slot_table"),
        db.CheckConstraint(f"table_number BETWEEN 1 AND {TOTAL_TABLES}", name="ck_reservations_table_number"),
        db.CheckConstraint(f"number_of_guests BETWEEN 1 AND {MAX_GUESTS}", name="ck_reservations_guests"),
    )

    reservation_id = db.Column(db.Integer, primary_key=True)
    customer_id = db.Column(db.Integer, db.ForeignKey("customers.customer_id"), nullable=False, index=True)
    # Restaurant local time (America/New_York), stored without a timezone.
    time_slot = db.Column(db.DateTime, nullable=False)  # indexed via the unique constraint
    table_number = db.Column(db.SmallInteger, nullable=False)
    number_of_guests = db.Column(db.SmallInteger, nullable=False)
    created_at = db.Column(db.DateTime(timezone=True), nullable=False, default=_utcnow, server_default=db.func.now())

    customer = db.relationship("Customer", back_populates="reservations")

    def __repr__(self):
        return f"<Reservation {self.reservation_id} table {self.table_number} @ {self.time_slot}>"
