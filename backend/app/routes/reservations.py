"""Reservation endpoints (SRS 3.1.3, 3.1.7)."""
from flask import Blueprint, jsonify, request

from ..services.booking import create_reservation, get_availability, parse_date
from ..services.validation import ApiError

bp = Blueprint("reservations", __name__)


def json_body():
    data = request.get_json(silent=True)
    if not isinstance(data, dict):
        raise ApiError("Request body must be JSON.")
    return data


@bp.get("/availability")
def availability():
    """GET /api/availability?date=YYYY-MM-DD -> remaining tables per time slot."""
    day = parse_date(request.args.get("date"))
    return jsonify(get_availability(day))


@bp.post("/reservations")
def reserve():
    """POST /api/reservations {name, email, phone?, guests, time_slot} -> 201 confirmation."""
    confirmation = create_reservation(json_body())
    return jsonify(confirmation), 201
