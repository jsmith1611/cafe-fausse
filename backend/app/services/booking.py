"""Reservation logic: time-slot rules, availability, and table assignment.

SRS coverage: FR-7 (validate slot), FR-8 / FR-18 (random table out of 30),
FR-9 (success / fully-booked messages), NFR-5 (no double or over-booking).

How double-booking is prevented, in three layers:
  1. A per-slot PostgreSQL advisory lock serialises bookings for the same
     time slot, so two customers can't both grab the "last" table.
  2. Free tables are computed inside that locked transaction and one is
     chosen at random.
  3. A UNIQUE (time_slot, table_number) constraint in the database is the
     final backstop; if it ever fires, the booking is retried.
"""
import random
from datetime import date, datetime, time, timedelta
from zoneinfo import ZoneInfo

from sqlalchemy import func, text
from sqlalchemy.exc import IntegrityError

from ..extensions import db
from ..models import MAX_GUESTS, TOTAL_TABLES, Reservation
from .customers import upsert_customer
from .validation import ApiError, clean_email, clean_guests, clean_name, clean_phone

RESTAURANT_TZ = ZoneInfo("America/New_York")
SLOT_MINUTES = 30
LAST_SEATING_BEFORE_CLOSE = timedelta(hours=1)
MAX_ADVANCE_DAYS = 90
MAX_BOOKING_ATTEMPTS = 3

# Opening hours by weekday (Monday = 0). FR-2: Mon–Sat 5–11 PM, Sun 5–9 PM.
OPENING_HOURS = {day: (time(17, 0), time(23, 0)) for day in range(6)}
OPENING_HOURS[6] = (time(17, 0), time(21, 0))


def now_local():
    """Current restaurant-local time as a naive datetime (patched in tests)."""
    return datetime.now(RESTAURANT_TZ).replace(tzinfo=None)


def format_time(slot):
    """Customer-facing time, e.g. datetime(..., 19, 0) -> '7:00 PM'."""
    return slot.strftime("%I:%M %p").lstrip("0")


def format_date(day):
    """Customer-facing date, e.g. 'Tuesday, October 20, 2026' (no zero-padded day)."""
    return f"{day:%A, %B} {day.day}, {day.year}"


def slots_for_date(day):
    """All bookable slots on a date: every 30 minutes from opening until one hour before close."""
    open_t, close_t = OPENING_HOURS[day.weekday()]
    slot = datetime.combine(day, open_t)
    last = datetime.combine(day, close_t) - LAST_SEATING_BEFORE_CLOSE
    slots = []
    while slot <= last:
        slots.append(slot)
        slot += timedelta(minutes=SLOT_MINUTES)
    return slots


def parse_date(value):
    """Parse 'YYYY-MM-DD' (e.g. from ?date=) into a date; raises ApiError (400) if invalid."""
    try:
        return date.fromisoformat(value or "")
    except ValueError:
        raise ApiError("Please choose a valid date.")


def parse_time_slot(value):
    """Parse an ISO datetime like '2026-10-20T19:00' into restaurant-local time."""
    try:
        slot = datetime.fromisoformat(value or "")
    except (TypeError, ValueError):
        raise ApiError("Please choose a date and time for your reservation.")
    if slot.tzinfo is not None:
        slot = slot.astimezone(RESTAURANT_TZ).replace(tzinfo=None)
    return slot


def check_booking_window(day, now):
    """Raise ApiError unless `day` is between today and MAX_ADVANCE_DAYS from now (restaurant time)."""
    if day < now.date():
        raise ApiError("That date has already passed. Please choose a future date.")
    if day > now.date() + timedelta(days=MAX_ADVANCE_DAYS):
        raise ApiError(f"Reservations open {MAX_ADVANCE_DAYS} days in advance. Please choose an earlier date.")


def validate_slot(slot, now):
    """FR-7: the slot must be a real seating time, in the future, within the booking window."""
    check_booking_window(slot.date(), now)
    valid_slots = slots_for_date(slot.date())
    if slot not in valid_slots:
        raise ApiError(
            f"We don't seat guests at that time on {slot:%A}s. Please choose a time between "
            f"{format_time(valid_slots[0])} and {format_time(valid_slots[-1])}."
        )
    if slot <= now:
        raise ApiError("That time has already passed. Please choose a later time.")


def get_availability(day):
    """Remaining tables for each slot on a date (past slots today are omitted)."""
    now = now_local()
    check_booking_window(day, now)

    start = datetime.combine(day, time.min)
    booked = dict(
        db.session.query(Reservation.time_slot, func.count())
        .filter(Reservation.time_slot >= start, Reservation.time_slot < start + timedelta(days=1))
        .group_by(Reservation.time_slot)
        .all()
    )

    result = []
    for slot in slots_for_date(day):
        if slot <= now:
            continue
        remaining = TOTAL_TABLES - booked.get(slot, 0)
        result.append(
            {
                "time_slot": slot.isoformat(timespec="minutes"),
                "label": format_time(slot),
                "tables_available": remaining,
                "available": remaining > 0,
            }
        )
    return {"date": day.isoformat(), "date_label": format_date(day), "slots": result}


def _slot_lock_key(slot):
    """A stable 64-bit integer identifying the slot, for pg_advisory_xact_lock."""
    return int((slot - datetime(2000, 1, 1)).total_seconds() // 60)


def _book_once(customer, guests, slot):
    """One attempt at booking `slot`, in a single database transaction.

    Steps: lock the slot, insert/update the customer, refuse a duplicate
    booking by the same customer, pick a random free table, insert the
    reservation and commit. Returns the new Reservation.

    Raises:
        ApiError (409): the slot is full, or this customer already holds it.
        IntegrityError: the unique constraint fired; the caller retries.
    """
    # Layer 1: only one booking transaction per slot at a time. Released on commit/rollback.
    db.session.execute(text("SELECT pg_advisory_xact_lock(:key)"), {"key": _slot_lock_key(slot)})

    customer_id = upsert_customer(
        customer["email"], customer["name"], customer["phone"], newsletter=customer["newsletter"]
    )

    already_booked = (
        db.session.query(Reservation.reservation_id).filter_by(customer_id=customer_id, time_slot=slot).first()
    )
    if already_booked:
        raise ApiError(
            f"You already have a reservation at {format_time(slot)} on {format_date(slot)}.", status=409
        )

    # Layer 2: choose a random table among those still free in this slot.
    taken = {n for (n,) in db.session.query(Reservation.table_number).filter_by(time_slot=slot)}
    free_tables = [n for n in range(1, TOTAL_TABLES + 1) if n not in taken]
    if not free_tables:
        raise ApiError(
            f"Sorry, {format_time(slot)} on {format_date(slot)} is fully booked. "
            "Please choose another time.",
            status=409,
        )

    reservation = Reservation(
        customer_id=customer_id,
        time_slot=slot,
        table_number=random.choice(free_tables),
        number_of_guests=guests,
    )
    db.session.add(reservation)
    db.session.commit()
    return reservation


def create_reservation(data):
    """Validate a reservation request, store the customer, and assign a table.

    Returns a JSON-ready confirmation. Raises ApiError (400 invalid input,
    409 slot full / duplicate) with a customer-friendly message.
    """
    customer = {
        "name": clean_name(data.get("name")),
        "email": clean_email(data.get("email")),
        "phone": clean_phone(data.get("phone")),
        # Optional opt-in checkbox on the reservation form; never opts anyone out.
        "newsletter": data.get("newsletter") is True,
    }
    guests = clean_guests(data.get("guests"), MAX_GUESTS)
    slot = parse_time_slot(data.get("time_slot"))
    validate_slot(slot, now_local())

    for _ in range(MAX_BOOKING_ATTEMPTS):
        try:
            reservation = _book_once(customer, guests, slot)
            break
        except IntegrityError:
            # Layer 3 fired (should be rare given the lock); retry with fresh data.
            db.session.rollback()
        except ApiError:
            db.session.rollback()
            raise
    else:
        raise ApiError("We're very busy right now. Please try your reservation again.", status=503)

    return {
        "reservation_id": reservation.reservation_id,
        "customer_id": reservation.customer_id,
        "name": customer["name"],
        "email": customer["email"],
        "guests": reservation.number_of_guests,
        "newsletter": customer["newsletter"],
        "table_number": reservation.table_number,
        "time_slot": reservation.time_slot.isoformat(timespec="minutes"),
        "time_label": format_time(reservation.time_slot),
        "date_label": format_date(reservation.time_slot),
    }
