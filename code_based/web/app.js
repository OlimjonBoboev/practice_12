(function (globalScope) {
  "use strict";

  const engine = globalScope.SmartCampusAvailability;

  const DETERMINISTIC_NOW = "2026-12-01T08:00";

  const TEST_CASES = [
    {
      id: "T1",
      label: "Valid free interval",
      start: "2026-12-01T10:45",
      duration: 60,
      blocked: false,
      expectedDecision: "Available",
      expectedCode: "AVAILABLE",
    },
    {
      id: "T2",
      label: "Overlap with existing booking",
      start: "2026-12-01T09:30",
      duration: 60,
      blocked: false,
      expectedDecision: "Unavailable",
      expectedCode: "BOOKING_OVERLAP",
    },
    {
      id: "T3",
      label: "Blocked room",
      start: "2026-12-01T10:45",
      duration: 60,
      blocked: true,
      expectedDecision: "Unavailable",
      expectedCode: "ROOM_BLOCKED",
    },
    {
      id: "T4",
      label: "Duration = 0",
      start: "2026-12-01T10:45",
      duration: 0,
      blocked: false,
      expectedDecision: "Invalid Input",
      expectedCode: "ERR_DURATION_OUT_OF_RANGE",
    },
    {
      id: "T5",
      label: "Duration = 121 minutes",
      start: "2026-12-01T10:45",
      duration: 121,
      blocked: false,
      expectedDecision: "Invalid Input",
      expectedCode: "ERR_DURATION_OUT_OF_RANGE",
    },
    {
      id: "T6",
      label: "Past start time",
      start: "2026-12-01T07:30",
      duration: 30,
      blocked: false,
      expectedDecision: "Invalid Input",
      expectedCode: "ERR_START_IN_PAST",
    },
    {
      id: "T7",
      label: "Adjacent non-overlapping interval",
      start: "2026-12-01T10:30",
      duration: 90,
      blocked: false,
      expectedDecision: "Available",
      expectedCode: "AVAILABLE",
    },
  ];

  function renderBookingsTable() {
    const tbody = document.getElementById("bookings-tbody");
    tbody.replaceChildren();

    engine.DEFAULT_BOOKINGS.forEach(function (booking) {
      const tr = document.createElement("tr");

      const tdId = document.createElement("td");
      tdId.textContent = booking.bookingId;

      const tdLabel = document.createElement("td");
      tdLabel.textContent = booking.label;

      const tdWindow = document.createElement("td");
      tdWindow.textContent =
        booking.startTime.replace("T", " ") + " - " + booking.endTime.split("T")[1];

      tr.appendChild(tdId);
      tr.appendChild(tdLabel);
      tr.appendChild(tdWindow);
      tbody.appendChild(tr);
    });
  }

  function renderResult(result) {
    const banner = document.getElementById("result-banner");
    const badge = document.getElementById("result-decision");
    const code = document.getElementById("result-code");
    const msg = document.getElementById("result-message");

    banner.classList.remove("status-available", "status-unavailable", "status-error", "hidden");

    if (result.available) {
      banner.classList.add("status-available");
    } else if (result.isValid) {
      banner.classList.add("status-unavailable");
    } else {
      banner.classList.add("status-error");
    }

    badge.textContent = result.decision;
    code.textContent = result.reasonCode;
    msg.textContent = result.message;
  }

  function runContractSuite() {
    const tbody = document.getElementById("suite-tbody");
    const summary = document.getElementById("suite-summary");
    tbody.replaceChildren();

    const beforeSnapshot = JSON.stringify(engine.DEFAULT_BOOKINGS);
    let passedCount = 0;

    TEST_CASES.forEach(function (tc) {
      const actual = engine.evaluateRequest(
        tc.start,
        tc.duration,
        tc.blocked,
        engine.DEFAULT_BOOKINGS,
        DETERMINISTIC_NOW
      );
      const passed =
        actual.decision === tc.expectedDecision && actual.reasonCode === tc.expectedCode;
      if (passed) {
        passedCount += 1;
      }

      const tr = document.createElement("tr");
      const cells = [
        tc.id,
        tc.label,
        tc.expectedDecision + " (" + tc.expectedCode + ")",
        actual.decision + " (" + actual.reasonCode + ")",
        passed ? "PASS" : "FAIL",
      ];

      cells.forEach(function (text, idx) {
        const td = document.createElement("td");
        td.textContent = text;
        if (idx === 4) {
          td.className = passed ? "cell-pass" : "cell-fail";
        }
        tr.appendChild(td);
      });
      tbody.appendChild(tr);
    });

    const afterSnapshot = JSON.stringify(engine.DEFAULT_BOOKINGS);
    const t8Passed = beforeSnapshot === afterSnapshot;
    if (t8Passed) {
      passedCount += 1;
    }

    const t8Row = document.createElement("tr");
    [
      "T8",
      "Booking data unchanged after checks",
      "Unchanged",
      t8Passed ? "Unchanged" : "Mutated",
      t8Passed ? "PASS" : "FAIL",
    ].forEach(function (text, idx) {
      const td = document.createElement("td");
      td.textContent = text;
      if (idx === 4) {
        td.className = t8Passed ? "cell-pass" : "cell-fail";
      }
      t8Row.appendChild(td);
    });
    tbody.appendChild(t8Row);

    summary.textContent =
      "Suite Result (Reference Clock " +
      DETERMINISTIC_NOW +
      "): " +
      passedCount +
      " / 8 passed";
    renderBookingsTable();
  }

  function init() {
    document.getElementById("room-title").textContent = engine.ROOM_NAME;
    renderBookingsTable();

    const form = document.getElementById("checker-form");
    form.addEventListener("submit", function (event) {
      event.preventDefault();
      const startInput = document.getElementById("start-time").value;
      const durationInput = document.getElementById("duration-minutes").value;
      const blockedInput = document.getElementById("room-blocked").checked;
      const refClockInput = document.getElementById("reference-clock").value;

      const result = engine.evaluateRequest(
        startInput,
        durationInput,
        blockedInput,
        engine.DEFAULT_BOOKINGS,
        refClockInput ? refClockInput : null
      );
      renderResult(result);
      renderBookingsTable();
    });

    document.getElementById("btn-preset-clock").addEventListener("click", function () {
      document.getElementById("reference-clock").value = DETERMINISTIC_NOW;
      document.getElementById("start-time").value = "2026-12-01T10:45";
      document.getElementById("duration-minutes").value = "60";
      document.getElementById("room-blocked").checked = false;
    });

    document.getElementById("btn-run-suite").addEventListener("click", runContractSuite);
  }

  document.addEventListener("DOMContentLoaded", init);
})(window);
