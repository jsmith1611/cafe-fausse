"""Read-only reservation overview for restaurant staff (SRS 2.3: reservation oversight)."""
from collections import defaultdict
from datetime import datetime, time, timedelta

from sqlalchemy import func

from ..extensions import db
from ..models import TOTAL_TABLES, Customer, Reservation
from . import booking
from .booking import RESTAURANT_TZ, format_date, format_time


def reservation_overview(day=None, include_past=False):
    """Reservations grouped by date, with per-slot occupancy.

    day           only that date (YYYY-MM-DD already parsed to a date)
    include_past  when no day is given, include dates before today
    """
    query = db.session.query(Reservation, Customer).join(Customer)
    if day:
        start = datetime.combine(day, time.min)
        query = query.filter(Reservation.time_slot >= start, Reservation.time_slot < start + timedelta(days=1))
    elif not include_past:
        # booking.now_local (not a direct import) so tests can fix the clock
        today = datetime.combine(booking.now_local().date(), time.min)
        query = query.filter(Reservation.time_slot >= today)
    rows = query.order_by(Reservation.time_slot, Reservation.table_number).all()

    days = {}
    for reservation, customer in rows:
        slot = reservation.time_slot
        entry = days.setdefault(
            slot.date(), {"date_label": format_date(slot), "slots": defaultdict(lambda: [0, 0]), "reservations": []}
        )
        entry["slots"][slot][0] += 1  # tables booked
        entry["slots"][slot][1] += reservation.number_of_guests
        entry["reservations"].append(
            {
                "reservation_id": reservation.reservation_id,
                "time_label": format_time(slot),
                "table_number": reservation.table_number,
                "guests": reservation.number_of_guests,
                "name": customer.customer_name,
                "email": customer.email,
                "phone": customer.phone_number,
                "newsletter": customer.newsletter_signup,
                "booked_at": reservation.created_at.astimezone(RESTAURANT_TZ).strftime("%b %d, %Y %I:%M %p"),
            }
        )

    for entry in days.values():
        entry["slots"] = [
            {"label": format_time(slot), "booked": booked, "free": TOTAL_TABLES - booked, "guests": guests}
            for slot, (booked, guests) in sorted(entry["slots"].items())
        ]

    return {
        "days": list(days.values()),
        "totals": {
            "reservations": len(rows),
            "guests": sum(r.number_of_guests for r, _ in rows),
            "customers": db.session.query(func.count(Customer.customer_id)).scalar(),
            "subscribers": db.session.query(func.count(Customer.customer_id)).filter(Customer.newsletter_signup).scalar(),
        },
    }
