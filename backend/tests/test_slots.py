"""Time-slot rules (FR-7)."""
from datetime import date, datetime

import pytest

from app.services.booking import slots_for_date, validate_slot
from app.services.validation import ApiError
from conftest import FIXED_NOW


def test_weekday_slots_run_every_30_minutes_until_last_seating():
    slots = slots_for_date(date(2030, 1, 8))  # Tuesday: open 5-11 PM
    assert slots[0] == datetime(2030, 1, 8, 17, 0)
    assert slots[-1] == datetime(2030, 1, 8, 22, 0)
    assert len(slots) == 11


def test_sunday_has_shorter_hours():
    slots = slots_for_date(date(2030, 1, 6))  # Sunday: open 5-9 PM
    assert slots[-1] == datetime(2030, 1, 6, 20, 0)
    assert len(slots) == 7


@pytest.mark.parametrize(
    "slot",
    [
        datetime(2030, 1, 8, 16, 30),  # before opening
        datetime(2030, 1, 8, 22, 30),  # after last seating
        datetime(2030, 1, 6, 21, 0),  # Sunday after last seating
        datetime(2030, 1, 8, 19, 15),  # not on a 30-minute boundary
        datetime(2029, 12, 31, 19, 0),  # in the past
        datetime(2030, 6, 1, 19, 0),  # beyond the 90-day booking window
    ],
)
def test_invalid_slots_are_rejected(slot):
    with pytest.raises(ApiError):
        validate_slot(slot, FIXED_NOW)


def test_valid_slot_is_accepted():
    validate_slot(datetime(2030, 1, 8, 19, 0), FIXED_NOW)
