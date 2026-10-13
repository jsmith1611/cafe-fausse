"""Read-only admin page: /admin/reservations?key=<ADMIN_KEY>[&date=YYYY-MM-DD | &all=1]

A plain server-rendered page meant to be opened by hand. It is protected by a
shared key from the environment because it shows customers' contact details.
"""
import hmac

from flask import Blueprint, current_app, render_template, request

from ..services.admin import reservation_overview
from ..services.booking import format_date, parse_date
from ..services.validation import ApiError

bp = Blueprint("admin", __name__)


def require_admin_key():
    """Raise ApiError unless ?key= matches ADMIN_KEY (404 if no key is configured, 401 if wrong).

    Uses a constant-time comparison so the key can't be guessed from response timing.
    """
    expected = current_app.config["ADMIN_KEY"]
    if not expected:
        raise ApiError("The admin page is disabled. Set ADMIN_KEY in backend/.env to enable it.", status=404)
    if not hmac.compare_digest(request.args.get("key", ""), expected):
        raise ApiError("Missing or incorrect admin key.", status=401)


@bp.get("/reservations")
def reservations():
    """GET /admin/reservations?key=... -> HTML overview of reservations.

    Optional filters: date=YYYY-MM-DD (one day) or all=1 (include past dates).
    Default: today onwards.
    """
    require_admin_key()
    day = parse_date(request.args["date"]) if request.args.get("date") else None
    show_all = request.args.get("all") == "1"
    overview = reservation_overview(day=day, include_past=show_all)

    if day:
        scope = f"Reservations on {format_date(day)}"
    else:
        scope = "All reservations" if show_all else "Upcoming reservations"

    return render_template(
        "admin/reservations.html",
        overview=overview,
        scope=scope,
        key=request.args["key"],
        selected_date=day.isoformat() if day else "",
        show_all=show_all,
    )
