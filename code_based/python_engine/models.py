"""Immutable domain entities and contract definitions for Smart Campus checker."""

from dataclasses import dataclass
from datetime import datetime
from enum import Enum
from typing import Tuple

ROOM_ID: str = "ROOM-B204"
ROOM_NAME: str = "Campus Room B-204 (Fictional Study Room)"
MIN_DURATION_MINUTES: int = 1
MAX_DURATION_MINUTES: int = 120


class ReasonCode(str, Enum):
    """Canonical reason codes shared between code-based and low-code contracts."""

    AVAILABLE = "AVAILABLE"
    ROOM_BLOCKED = "ROOM_BLOCKED"
    BOOKING_OVERLAP = "BOOKING_OVERLAP"
    ERR_INVALID_START_TIME = "ERR_INVALID_START_TIME"
    ERR_START_IN_PAST = "ERR_START_IN_PAST"
    ERR_INVALID_DURATION = "ERR_INVALID_DURATION"
    ERR_DURATION_OUT_OF_RANGE = "ERR_DURATION_OUT_OF_RANGE"
    ERR_INVALID_BLOCKED_FLAG = "ERR_INVALID_BLOCKED_FLAG"


class ContractValidationError(ValueError):
    """Explicit domain exception raised when request inputs violate the contract."""

    def __init__(self, reason_code: ReasonCode, message: str) -> None:
        """Initialize with a structured reason code and safe user-facing message."""
        super().__init__(message)
        self.reason_code = reason_code
        self.message = message


@dataclass(frozen=True)
class Booking:
    """Immutable representation of an existing fictional room booking."""

    booking_id: str
    label: str
    start_time: datetime
    end_time: datetime


@dataclass(frozen=True)
class AvailabilityRequest:
    """Validated request object passed to the availability calculation engine."""

    start_time: datetime
    duration_minutes: int
    is_blocked: bool


@dataclass(frozen=True)
class AvailabilityResult:
    """Standardized output contract returned for every availability check."""

    available: bool
    is_valid: bool
    decision: str
    reason_code: ReasonCode
    message: str


DEFAULT_BOOKINGS: Tuple[Booking, ...] = (
    Booking(
        booking_id="BK-101",
        label="Algorithms Study Group",
        start_time=datetime(2026, 12, 1, 9, 0),
        end_time=datetime(2026, 12, 1, 10, 30),
    ),
    Booking(
        booking_id="BK-102",
        label="Software Engineering Sync",
        start_time=datetime(2026, 12, 1, 12, 0),
        end_time=datetime(2026, 12, 1, 13, 0),
    ),
    Booking(
        booking_id="BK-103",
        label="System Architecture Review",
        start_time=datetime(2026, 12, 1, 15, 0),
        end_time=datetime(2026, 12, 1, 16, 30),
    ),
)
