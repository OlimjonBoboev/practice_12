"""Input validation module for Smart Campus Room Availability Checker."""

from datetime import datetime, timezone
from typing import Optional, Union

from practice_12.code_based.python_engine.models import (
    MAX_DURATION_MINUTES,
    MIN_DURATION_MINUTES,
    AvailabilityRequest,
    ContractValidationError,
    ReasonCode,
)

MAX_START_INPUT_LENGTH: int = 64


def _normalize_datetime(value: datetime) -> datetime:
    """Normalize aware datetimes to naive UTC while keeping naive datetimes intact."""
    if value.tzinfo is not None:
        return value.astimezone(timezone.utc).replace(tzinfo=None)
    return value


def validate_start_time(
    raw_start_time: Union[datetime, str],
    reference_now: Optional[datetime] = None,
) -> datetime:
    """Parse and validate that start_time is a valid ISO-8601 timestamp in the future."""
    now_dt = _normalize_datetime(reference_now if reference_now is not None else datetime.now())

    if isinstance(raw_start_time, datetime):
        parsed = _normalize_datetime(raw_start_time)
    elif isinstance(raw_start_time, str):
        candidate = raw_start_time.strip()
        if not candidate or len(candidate) > MAX_START_INPUT_LENGTH:
            raise ContractValidationError(
                ReasonCode.ERR_INVALID_START_TIME,
                "Start time must be a valid ISO date-time string (e.g., 2026-12-01T10:45).",
            )
        try:
            parsed = _normalize_datetime(datetime.fromisoformat(candidate))
        except ValueError as exc:
            raise ContractValidationError(
                ReasonCode.ERR_INVALID_START_TIME,
                "Invalid start time format. Use ISO-8601 format YYYY-MM-DDTHH:MM.",
            ) from exc
    else:
        raise ContractValidationError(
            ReasonCode.ERR_INVALID_START_TIME,
            "Start time must be provided as an ISO date-time string or datetime.",
        )

    if parsed <= now_dt:
        raise ContractValidationError(
            ReasonCode.ERR_START_IN_PAST,
            "Start time must be strictly in the future.",
        )

    return parsed


def validate_duration(raw_duration: Union[int, str]) -> int:
    """Validate that duration is a whole integer between 1 and 120 minutes inclusive."""
    if isinstance(raw_duration, bool):
        raise ContractValidationError(
            ReasonCode.ERR_INVALID_DURATION,
            "Duration must be a whole number of minutes, not a boolean.",
        )

    if isinstance(raw_duration, int):
        duration = raw_duration
    elif isinstance(raw_duration, str):
        stripped = raw_duration.strip()
        if not stripped:
            raise ContractValidationError(
                ReasonCode.ERR_INVALID_DURATION,
                "Duration is required and must be a whole number of minutes.",
            )
        try:
            duration = int(stripped, 10)
        except ValueError as exc:
            raise ContractValidationError(
                ReasonCode.ERR_INVALID_DURATION,
                "Duration must be a valid whole integer in minutes.",
            ) from exc
    else:
        raise ContractValidationError(
            ReasonCode.ERR_INVALID_DURATION,
            "Duration must be an integer between 1 and 120 minutes.",
        )

    if duration < MIN_DURATION_MINUTES or duration > MAX_DURATION_MINUTES:
        raise ContractValidationError(
            ReasonCode.ERR_DURATION_OUT_OF_RANGE,
            (
                f"Duration must be greater than 0 and at most "
                f"{MAX_DURATION_MINUTES} minutes (got {duration})."
            ),
        )

    return duration


def validate_blocked_flag(raw_blocked: object) -> bool:
    """Validate that the room-blocked flag is an explicit boolean."""
    if not isinstance(raw_blocked, bool):
        raise ContractValidationError(
            ReasonCode.ERR_INVALID_BLOCKED_FLAG,
            "Room blocked flag must be a boolean (True or False).",
        )
    return raw_blocked


def validate_inputs(
    raw_start_time: Union[datetime, str],
    raw_duration: Union[int, str],
    raw_is_blocked: object = False,
    reference_now: Optional[datetime] = None,
) -> AvailabilityRequest:
    """Validate all request inputs against AC1, AC2, and AC6 before rule evaluation."""
    start_time = validate_start_time(raw_start_time, reference_now=reference_now)
    duration_minutes = validate_duration(raw_duration)
    is_blocked = validate_blocked_flag(raw_is_blocked)
    return AvailabilityRequest(
        start_time=start_time,
        duration_minutes=duration_minutes,
        is_blocked=is_blocked,
    )
