"""Input validation shared by the reservation and newsletter endpoints.

Each helper returns a cleaned value or raises ApiError with a message that is
safe to show directly to the customer (NFR-6).
"""
import re

EMAIL_RE = re.compile(r"^[^@\s]+@[^@\s]+\.[A-Za-z]{2,}$")
PHONE_RE = re.compile(r"^[0-9+()\-.\s]{7,20}$")


class ApiError(Exception):
    """An expected, user-facing error with an HTTP status code."""

    def __init__(self, message, status=400):
        super().__init__(message)
        self.message = message
        self.status = status


def clean_email(value):
    email = (value or "").strip().lower()
    if not email:
        raise ApiError("Please enter your email address.")
    if len(email) > 255 or not EMAIL_RE.match(email):
        raise ApiError("Please enter a valid email address, like name@example.com.")
    return email


def clean_name(value, required=True):
    name = " ".join((value or "").split())  # trim and collapse inner whitespace
    if not name:
        if required:
            raise ApiError("Please enter the name for the reservation.")
        return None
    if len(name) > 100:
        raise ApiError("Name must be 100 characters or fewer.")
    return name


def clean_phone(value):
    phone = (value or "").strip()
    if not phone:
        return None  # phone is optional (FR-6)
    if not PHONE_RE.match(phone) or sum(c.isdigit() for c in phone) < 7:
        raise ApiError("Please enter a valid phone number, or leave it blank.")
    return phone


def clean_guests(value, max_guests):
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
