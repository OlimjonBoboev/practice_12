"""Pure availability calculation engine for Smart Campus Room Availability Checker."""

from datetime import datetime, timedelta
from typing import Optional, Sequence, Union

from practice_12.code_based.python_engine.models import (
    DEFAULT_BOOKINGS,
    ROOM_ID,
    AvailabilityRequest,
    AvailabilityResult,
    Booking,
    ContractValidationError,
    ReasonCode,
)
from practice_12.code_based.python_engine.validator import validate_inputs


def intervals_overlap(
    start_a: datetime,
    end_a: datetime,
    start_b: datetime,
    end_b: datetime,
) -> bool:
    """Return True if half-open intervals [start_a, end_a) and [start_b, end_b) overlap."""
    return start_a < end_b and start_b < end_a


def check_availability(
    request: AvailabilityRequest,
    bookings: Sequence[Booking] = DEFAULT_BOOKINGS,
) -> AvailabilityResult:
    """Evaluate room availability without mutating existing bookings (AC3, AC4, AC5)."""
    if request.is_blocked:
        return AvailabilityResult(
            available=False,
            is_valid=True,
            decision="Unavailable",
            reason_code=ReasonCode.ROOM_BLOCKED,
            message=f"{ROOM_ID} is currently blocked for maintenance or administrative hold.",
        )

    requested_end = request.start_time + timedelta(minutes=request.duration_minutes)

    for booking in bookings:
        if intervals_overlap(
            request.start_time,
            requested_end,
            booking.start_time,
            booking.end_time,
        ):
            start_str = booking.start_time.strftime("%Y-%m-%d %H:%M")
            end_str = booking.end_time.strftime("%H:%M")
            return AvailabilityResult(
                available=False,
                is_valid=True,
                decision="Unavailable",
                reason_code=ReasonCode.BOOKING_OVERLAP,
                message=(
                    f"{ROOM_ID} overlaps with existing booking {booking.booking_id} "
                    f"({start_str}-{end_str})."
                ),
            )

    req_start_str = request.start_time.strftime("%Y-%m-%d %H:%M")
    req_end_str = requested_end.strftime("%H:%M")
    return AvailabilityResult(
        available=True,
        is_valid=True,
        decision="Available",
        reason_code=ReasonCode.AVAILABLE,
        message=f"{ROOM_ID} is available for {req_start_str}-{req_end_str}.",
    )


def evaluate_request(
    raw_start_time: Union[datetime, str],
    raw_duration: Union[int, str],
    raw_is_blocked: object = False,
    bookings: Sequence[Booking] = DEFAULT_BOOKINGS,
    reference_now: Optional[datetime] = None,
) -> AvailabilityResult:
    """Validate inputs and compute availability while mapping contract errors safely."""
    try:
        validated = validate_inputs(
            raw_start_time=raw_start_time,
            raw_duration=raw_duration,
            raw_is_blocked=raw_is_blocked,
            reference_now=reference_now,
        )
    except ContractValidationError as err:
        return AvailabilityResult(
            available=False,
            is_valid=False,
            decision="Invalid Input",
            reason_code=err.reason_code,
            message=err.message,
        )

    return check_availability(validated, bookings=bookings)
