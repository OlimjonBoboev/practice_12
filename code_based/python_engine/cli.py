"""Command-line presentation layer for Smart Campus Room Availability Checker."""

import argparse
from datetime import datetime
from typing import List, Optional

from practice_12.code_based.python_engine.availability import evaluate_request
from practice_12.code_based.python_engine.models import DEFAULT_BOOKINGS, ROOM_NAME


def build_parser() -> argparse.ArgumentParser:
    """Create the CLI argument parser for checking room availability."""
    parser = argparse.ArgumentParser(
        description="Smart Campus Room Availability Checker (Code-Based Python Engine)"
    )
    parser.add_argument(
        "--start",
        required=True,
        help="Future start time in ISO-8601 format (e.g., 2026-12-01T10:45)",
    )
    parser.add_argument(
        "--duration",
        required=True,
        help="Duration in minutes (integer from 1 to 120)",
    )
    parser.add_argument(
        "--blocked",
        action="store_true",
        help="Set if the campus room is currently blocked",
    )
    parser.add_argument(
        "--now",
        default=None,
        help="Optional ISO-8601 reference clock for deterministic testing",
    )
    return parser


def main(argv: Optional[List[str]] = None) -> int:
    """Execute the CLI check and print the structured decision."""
    parser = build_parser()
    args = parser.parse_args(argv)

    reference_now: Optional[datetime] = None
    if args.now is not None:
        try:
            reference_now = datetime.fromisoformat(args.now)
        except ValueError:
            print("Decision: Invalid Input | Code: ERR_INVALID_START_TIME")
            print("Message: --now must be a valid ISO-8601 timestamp.")
            return 2

    result = evaluate_request(
        raw_start_time=args.start,
        raw_duration=args.duration,
        raw_is_blocked=args.blocked,
        bookings=DEFAULT_BOOKINGS,
        reference_now=reference_now,
    )

    print(f"Room: {ROOM_NAME}")
    print(f"Decision: {result.decision} | Available: {result.available}")
    print(f"Reason Code: {result.reason_code.value}")
    print(f"Message: {result.message}")
    return 0 if result.is_valid else 1


if __name__ == "__main__":
    raise SystemExit(main())
