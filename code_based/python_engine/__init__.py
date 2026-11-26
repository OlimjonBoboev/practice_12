"""Pure Python rule engine for Smart Campus Room Availability Checker."""

from practice_12.code_based.python_engine.availability import (
    check_availability,
    evaluate_request,
)
from practice_12.code_based.python_engine.models import (
    DEFAULT_BOOKINGS,
    MAX_DURATION_MINUTES,
    MIN_DURATION_MINUTES,
    ROOM_ID,
    ROOM_NAME,
    AvailabilityRequest,
    AvailabilityResult,
    Booking,
    ContractValidationError,
    ReasonCode,
)
from practice_12.code_based.python_engine.validator import validate_inputs

__all__ = [
    "AvailabilityRequest",
    "AvailabilityResult",
    "Booking",
    "ContractValidationError",
    "DEFAULT_BOOKINGS",
    "MAX_DURATION_MINUTES",
    "MIN_DURATION_MINUTES",
    "ROOM_ID",
    "ROOM_NAME",
    "ReasonCode",
    "check_availability",
    "evaluate_request",
    "validate_inputs",
]
