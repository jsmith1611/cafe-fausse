"""Flask CLI commands for demonstrating the reservation system.

    flask fill-slot 2026-10-20T19:00            book every free table in a slot
    flask fill-slot 2026-10-20T19:00 --leave 1  leave exactly one table free
    flask clear-demo                            remove all demo bookings/customers
    flask reset-db                              delete ALL data and restart IDs at 1
"""
import random

import click
from sqlalchemy import text

from .extensions import db
from .models import TOTAL_TABLES, Customer, Reservation
from .services.booking import format_date, format_time, parse_time_slot, slots_for_date
from .services.customers import upsert_customer
from .services.validation import ApiError

DEMO_EMAIL_PATTERN = "demo+%@example.com"


def register_cli(app):
    """Attach the reset-db, fill-slot and clear-demo commands to `flask` (see module docstring)."""

    @app.cli.command("reset-db")
    @click.confirmation_option(prompt="This deletes ALL customers and reservations. Continue?")
    def reset_db():
        """Empty both tables and restart IDs at 1 (e.g. before recording a demo)."""
        db.session.execute(text("TRUNCATE reservations, customers RESTART IDENTITY CASCADE"))
        db.session.commit()
        click.echo("Database reset: customers and reservations are empty; IDs restart at 1.")

    @app.cli.command("fill-slot")
    @click.argument("time_slot")
    @click.option("--leave", default=0, show_default=True, help="Number of tables to leave free.")
    def fill_slot(time_slot, leave):
        """Fill a time slot with demo reservations."""
        try:
            slot = parse_time_slot(time_slot)
        except ApiError as err:
            raise click.BadParameter(err.message)
        if slot not in slots_for_date(slot.date()):
            raise click.BadParameter(f"{time_slot} is not a bookable slot (30-minute steps within opening hours).")

        taken = {n for (n,) in db.session.query(Reservation.table_number).filter_by(time_slot=slot)}
        free = [n for n in range(1, TOTAL_TABLES + 1) if n not in taken]
        to_fill = max(len(free) - leave, 0)

        for table in random.sample(free, to_fill):
            customer_id = upsert_customer(f"demo+{table}@example.com", name=f"Demo Guest {table}")
            db.session.add(
                Reservation(customer_id=customer_id, time_slot=slot, table_number=table, number_of_guests=2)
            )
        db.session.commit()
        click.echo(
            f"Booked {to_fill} demo table(s) at {format_time(slot)} on {format_date(slot)}; "
            f"{len(free) - to_fill} of {TOTAL_TABLES} now free."
        )

    @app.cli.command("clear-demo")
    def clear_demo():
        """Delete demo reservations and demo customers created by fill-slot."""
        demo_ids = db.session.query(Customer.customer_id).filter(Customer.email.like(DEMO_EMAIL_PATTERN))
        deleted = (
            db.session.query(Reservation)
            .filter(Reservation.customer_id.in_(demo_ids.scalar_subquery()))
            .delete(synchronize_session=False)
        )
        customers = (
            db.session.query(Customer)
            .filter(Customer.email.like(DEMO_EMAIL_PATTERN))
            .delete(synchronize_session=False)
        )
        db.session.commit()
        click.echo(f"Removed {deleted} demo reservation(s) and {customers} demo customer(s).")
