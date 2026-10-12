"""Newsletter sign-up (SRS FR-15, FR-16)."""
from ..extensions import db
from ..models import Customer
from .customers import upsert_customer
from .validation import clean_email, clean_name


def subscribe(data):
    """Store a newsletter opt-in. Returns (payload, created) — created is False if already subscribed."""
    email = clean_email(data.get("email"))
    name = clean_name(data.get("name"), required=False)

    existing = db.session.query(Customer).filter_by(email=email).first()
    if existing and existing.newsletter_signup:
        return {"email": email, "message": "You're already on our list — thank you!"}, False

    customer_id = upsert_customer(email, name=name, newsletter=True)
    db.session.commit()
    return {
        "customer_id": customer_id,
        "email": email,
        "message": "Thank you for subscribing! Watch your inbox for news and seasonal menus.",
    }, True
