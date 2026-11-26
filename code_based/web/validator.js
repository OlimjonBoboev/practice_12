(function (globalScope) {
  "use strict";

  const MIN_DURATION_MINUTES = 1;
  const MAX_DURATION_MINUTES = 120;
  const MAX_START_INPUT_LENGTH = 64;

  const ReasonCode = Object.freeze({
    AVAILABLE: "AVAILABLE",
    ROOM_BLOCKED: "ROOM_BLOCKED",
    BOOKING_OVERLAP: "BOOKING_OVERLAP",
    ERR_INVALID_START_TIME: "ERR_INVALID_START_TIME",
    ERR_START_IN_PAST: "ERR_START_IN_PAST",
    ERR_INVALID_DURATION: "ERR_INVALID_DURATION",
    ERR_DURATION_OUT_OF_RANGE: "ERR_DURATION_OUT_OF_RANGE",
    ERR_INVALID_BLOCKED_FLAG: "ERR_INVALID_BLOCKED_FLAG",
  });

  /**
   * Parse strict local/ISO datetime string without silent calendar rollover.
   * Accepts YYYY-MM-DDTHH:MM or YYYY-MM-DDTHH:MM:SS (or space separator).
   */
  function parseIsoDateTime(rawValue) {
    if (rawValue instanceof Date) {
      return Number.isNaN(rawValue.getTime()) ? null : new Date(rawValue.getTime());
    }
    if (typeof rawValue !== "string") {
      return null;
    }
    const candidate = rawValue.trim();
    if (!candidate || candidate.length > MAX_START_INPUT_LENGTH) {
      return null;
    }

    const match = /^(\d{4})-(\d{2})-(\d{2})[T ](\d{2}):(\d{2})(?::(\d{2}))?$/.exec(candidate);
    if (!match) {
      return null;
    }

    const year = Number(match[1]);
    const month = Number(match[2]);
    const day = Number(match[3]);
    const hour = Number(match[4]);
    const minute = Number(match[5]);
    const second = match[6] ? Number(match[6]) : 0;

    const dt = new Date(year, month - 1, day, hour, minute, second, 0);
    if (
      dt.getFullYear() !== year ||
      dt.getMonth() !== month - 1 ||
      dt.getDate() !== day ||
      dt.getHours() !== hour ||
      dt.getMinutes() !== minute ||
      dt.getSeconds() !== second
    ) {
      return null;
    }
    return dt;
  }

  function validateInputs(rawStartTime, rawDuration, rawIsBlocked, referenceNow) {
    const nowDt = referenceNow ? parseIsoDateTime(referenceNow) : new Date();
    if (!nowDt) {
      return {
        ok: false,
        reasonCode: ReasonCode.ERR_INVALID_START_TIME,
        message: "Reference clock timestamp is invalid.",
      };
    }

    const startTime = parseIsoDateTime(rawStartTime);
    if (!startTime) {
      return {
        ok: false,
        reasonCode: ReasonCode.ERR_INVALID_START_TIME,
        message: "Invalid start time format. Use ISO-8601 format YYYY-MM-DDTHH:MM.",
      };
    }

    if (startTime.getTime() <= nowDt.getTime()) {
      return {
        ok: false,
        reasonCode: ReasonCode.ERR_START_IN_PAST,
        message: "Start time must be strictly in the future.",
      };
    }

    if (typeof rawIsBlocked !== "boolean") {
      return {
        ok: false,
        reasonCode: ReasonCode.ERR_INVALID_BLOCKED_FLAG,
        message: "Room blocked flag must be a boolean.",
      };
    }

    let duration;
    if (typeof rawDuration === "boolean") {
      return {
        ok: false,
        reasonCode: ReasonCode.ERR_INVALID_DURATION,
        message: "Duration must be a whole number of minutes, not a boolean.",
      };
    } else if (typeof rawDuration === "number") {
      if (!Number.isInteger(rawDuration)) {
        return {
          ok: false,
          reasonCode: ReasonCode.ERR_INVALID_DURATION,
          message: "Duration must be a valid whole integer in minutes.",
        };
      }
      duration = rawDuration;
    } else if (typeof rawDuration === "string") {
      const trimmed = rawDuration.trim();
      if (!/^[+-]?\d+$/.test(trimmed)) {
        return {
          ok: false,
          reasonCode: ReasonCode.ERR_INVALID_DURATION,
          message: "Duration must be a valid whole integer in minutes.",
        };
      }
      duration = Number.parseInt(trimmed, 10);
    } else {
      return {
        ok: false,
        reasonCode: ReasonCode.ERR_INVALID_DURATION,
        message: "Duration must be an integer between 1 and 120 minutes.",
      };
    }

    if (duration < MIN_DURATION_MINUTES || duration > MAX_DURATION_MINUTES) {
      return {
        ok: false,
        reasonCode: ReasonCode.ERR_DURATION_OUT_OF_RANGE,
        message:
          "Duration must be greater than 0 and at most " +
          MAX_DURATION_MINUTES +
          " minutes (got " +
          duration +
          ").",
      };
    }

    return {
      ok: true,
      request: Object.freeze({
        startTime: startTime,
        durationMinutes: duration,
        isBlocked: rawIsBlocked,
      }),
    };
  }

  globalScope.SmartCampusValidator = Object.freeze({
    MIN_DURATION_MINUTES: MIN_DURATION_MINUTES,
    MAX_DURATION_MINUTES: MAX_DURATION_MINUTES,
    ReasonCode: ReasonCode,
    parseIsoDateTime: parseIsoDateTime,
    validateInputs: validateInputs,
  });
})(window);
