"""Newsletter endpoint (SRS 3.1.6)."""
from flask import Blueprint, jsonify

from ..services.newsletter import subscribe
from .reservations import json_body

bp = Blueprint("newsletter", __name__)


@bp.post("/newsletter")
def newsletter_signup():
    """POST /api/newsletter {email, name?} -> 201 new subscriber, 200 already subscribed."""
    payload, created = subscribe(json_body())
    return jsonify(payload), 201 if created else 200
