"""Customer record management shared by reservations and newsletter sign-ups."""
from sqlalchemy import func
from sqlalchemy.dialects.postgresql import insert

from ..extensions import db
from ..models import Customer


def upsert_customer(email, name=None, phone=None, newsletter=False):
    """Insert a customer, or update the existing one with the same email.

    Uses PostgreSQL's INSERT ... ON CONFLICT so two simultaneous requests for
    the same email can never create duplicate customers. Blank values never
    overwrite stored ones, and a newsletter opt-in is never switched off here.
    Returns the customer_id. Does not commit.
    """
    values = {"email": email, "customer_name": name, "phone_number": phone}
    if newsletter:
        values["newsletter_signup"] = True

    stmt = insert(Customer).values(**values)
    updates = {
        "customer_name": func.coalesce(stmt.excluded.customer_name, Customer.customer_name),
        "phone_number": func.coalesce(stmt.excluded.phone_number, Customer.phone_number),
    }
    if newsletter:
        updates["newsletter_signup"] = True

    stmt = stmt.on_conflict_do_update(index_elements=[Customer.email], set_=updates)
    return db.session.execute(stmt.returning(Customer.customer_id)).scalar_one()
