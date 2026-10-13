"""Input validation shared by the reservation and newsletter endpoints.

Each helper returns a cleaned value or raises ApiError with a message that is
safe to show directly to the customer (NFR-6).
"""
import re

EMAIL_RE = re.compile(r"^[^@\s]+@[^@\s]+\.[A-Za-z]{2,}$")
PHONE_RE = re.compile(r"^[0-9+()\-.\s]{7,20}$")


class ApiError(Exception):
    """An expected, user-facing error with an HTTP status code.

    Raised anywhere in a request; the handler in app/__init__.py rolls back
    the database session and returns {"error": message} with `status`.

    Args:
        message: text shown to the customer as-is.
        status: HTTP status code (400 invalid input, 404, 409 conflict, ...).
    """

    def __init__(self, message, status=400):
        super().__init__(message)
        self.message = message
        self.status = status


def clean_email(value):
    """Required email: trimmed, lower-cased, max 255 chars, shaped like name@domain.tld (FR-15)."""
    email = (value or "").strip().lower()
    if not email:
        raise ApiError("Please enter your email address.")
    if len(email) > 255 or not EMAIL_RE.match(email):
        raise ApiError("Please enter a valid email address, like name@example.com.")
    return email


def clean_name(value, required=True):
    """Customer name, whitespace-normalised, max 100 chars; returns None if blank and not required."""
    name =" ".join((value or "").split())  # trim and collapse inner whitespace
    if not name:
        if required:
            raise ApiError("Please enter the name for the reservation.")
        return None
    if len(name) > 100:
        raise ApiError("Name must be 100 characters or fewer.")
    return name


def clean_phone(value):
    """Optional phone: None if blank, else 7-20 chars of digits/spaces/+()-. with at least 7 digits."""
    phone =(value or "").strip()
    if not phone:
        return None  # phone is optional (FR-6)
    if not PHONE_RE.match(phone) or sum(c.isdigit() for c in phone) < 7:
        raise ApiError("Please enter a valid phone number, or leave it blank.")
    return phone


def clean_guests(value, max_guests):
    """Party size as an int between 1 and `max_guests`; larger parties are told to call."""
    try:
        guests = int(value)
    except (TypeError, ValueError):
        raise ApiError("Please choose the number of guests.")
    if not 1 <= guests <= max_guests:
        raise ApiError(
            f"Reservations are for 1 to {max_guests} guests. "
            "For larger parties, please call us at (202) 555-4567."
        )
    return guests
