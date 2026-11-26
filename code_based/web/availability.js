(function (globalScope) {
  "use strict";

  const ROOM_ID = "ROOM-B204";
  const ROOM_NAME = "Campus Room B-204 (Fictional Study Room)";

  const DEFAULT_BOOKINGS = Object.freeze([
    Object.freeze({
      bookingId: "BK-101",
      label: "Algorithms Study Group",
      startTime: "2026-12-01T09:00",
      endTime: "2026-12-01T10:30",
    }),
    Object.freeze({
      bookingId: "BK-102",
      label: "Software Engineering Sync",
      startTime: "2026-12-01T12:00",
      endTime: "2026-12-01T13:00",
    }),
    Object.freeze({
      bookingId: "BK-103",
      label: "System Architecture Review",
      startTime: "2026-12-01T15:00",
      endTime: "2026-12-01T16:30",
    }),
  ]);

  function pad2(num) {
    return String(num).padStart(2, "0");
  }

  function formatDateTime(dt) {
    return (
      dt.getFullYear() +
      "-" +
      pad2(dt.getMonth() + 1) +
      "-" +
      pad2(dt.getDate()) +
      " " +
      pad2(dt.getHours()) +
      ":" +
      pad2(dt.getMinutes())
    );
  }

  function formatTime(dt) {
    return pad2(dt.getHours()) + ":" + pad2(dt.getMinutes());
  }

  function intervalsOverlap(startA, endA, startB, endB) {
    return startA.getTime() < endB.getTime() && startB.getTime() < endA.getTime();
  }

  function checkAvailability(validatedRequest, bookings) {
    const validator = globalScope.SmartCampusValidator;
    const ReasonCode = validator.ReasonCode;
    const activeBookings = bookings || DEFAULT_BOOKINGS;

    if (validatedRequest.isBlocked) {
      return Object.freeze({
        available: false,
        isValid: true,
        decision: "Unavailable",
        reasonCode: ReasonCode.ROOM_BLOCKED,
        message: ROOM_ID + " is currently blocked for maintenance or administrative hold.",
      });
    }

    const reqStart = validatedRequest.startTime;
    const reqEnd = new Date(reqStart.getTime() + validatedRequest.durationMinutes * 60000);

    for (let i = 0; i < activeBookings.length; i += 1) {
      const booking = activeBookings[i];
      const bStart = validator.parseIsoDateTime(booking.startTime);
      const bEnd = validator.parseIsoDateTime(booking.endTime);
      if (intervalsOverlap(reqStart, reqEnd, bStart, bEnd)) {
        return Object.freeze({
          available: false,
          isValid: true,
          decision: "Unavailable",
          reasonCode: ReasonCode.BOOKING_OVERLAP,
          message:
            ROOM_ID +
            " overlaps with existing booking " +
            booking.bookingId +
            " (" +
            formatDateTime(bStart) +
            "-" +
            formatTime(bEnd) +
            ").",
        });
      }
    }

    return Object.freeze({
      available: true,
      isValid: true,
      decision: "Available",
      reasonCode: ReasonCode.AVAILABLE,
      message: ROOM_ID + " is available for " + formatDateTime(reqStart) + "-" + formatTime(reqEnd) + ".",
    });
  }

  function evaluateRequest(rawStartTime, rawDuration, isBlocked, bookings, referenceNow) {
    const validator = globalScope.SmartCampusValidator;
    const validation = validator.validateInputs(
      rawStartTime,
      rawDuration,
      Boolean(isBlocked),
      referenceNow
    );

    if (!validation.ok) {
      return Object.freeze({
        available: false,
        isValid: false,
        decision: "Invalid Input",
        reasonCode: validation.reasonCode,
        message: validation.message,
      });
    }

    return checkAvailability(validation.request, bookings || DEFAULT_BOOKINGS);
  }

  globalScope.SmartCampusAvailability = Object.freeze({
    ROOM_ID: ROOM_ID,
    ROOM_NAME: ROOM_NAME,
    DEFAULT_BOOKINGS: DEFAULT_BOOKINGS,
    checkAvailability: checkAvailability,
    evaluateRequest: evaluateRequest,
  });
})(window);
