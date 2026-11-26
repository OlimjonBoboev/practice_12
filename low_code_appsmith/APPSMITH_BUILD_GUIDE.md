# Low-Code Track: Appsmith Build Guide & Platform Gap Log

> **[SIMULATED / BLUEPRINT DISCLOSURE]**
> Per Practice Work #12 Slide 33 (*"Clearly label incomplete or simulated low-code behavior"*), this low-code artifact was **authored as a blueprint without live Appsmith Cloud execution or screenshots**, because the coding agent operates locally without authenticated browser access to an Appsmith tenant.

## 1. Visual Assembly Steps (Appsmith Free Plan)
1. Create a new Appsmith application named `Smart Campus Room Availability Checker`.
2. Drag the following widgets onto `RoomAvailabilityPage` (refer to [`appsmith_blueprint.json`](appsmith_blueprint.json)):
   - `txtHeader` (Text): `"Campus Room B-204 (Fictional Study Room)"`
   - `dpStartTime` (DatePicker): `YYYY-MM-DD HH:mm`, minute precision
   - `inpDuration` (Input, Number): default `60`
   - `swRoomBlocked` (Switch): label `"Room is currently blocked"`
   - `btnCheckAvailability` (Button): `onClick -> {{AvailabilityCheckerJS.runCheck();}}`
   - `txtDecisionBanner` (Text, plain-text render mode): bound to `appsmith.store.lastResult`
   - `tblExistingBookings` (Table, read-only): bound to `{{AvailabilityCheckerJS.FIXED_BOOKINGS}}`
3. Create JSObject `AvailabilityCheckerJS` and paste the `FIXED_BOOKINGS`, `evaluate`, and `runCheck` functions from [`appsmith_blueprint.json`](appsmith_blueprint.json).
4. Notice **where low-code alone is insufficient and small scripts are required** (Task #04):
   - Appsmith visual property bindings (`minNum=1`, `maxNum=120`) provide UI-level hints only; they do **not** enforce strict integer validation (rejecting `12.5` or `0` on direct trigger) or half-open interval overlap math `[start, end)` against an array of bookings. Therefore, a JSObject script (`AvailabilityCheckerJS.evaluate`) is mandatory.

## 2. Requirements & Platform Limitations Recorded (Task #04)
| Aspect | Appsmith Free Plan Behavior | Gap / Limitation Recorded |
|---|---|---|
| **Visual UI Controls** | Native DatePicker, Number Input, Switch, Table, Text banner assemble rapidly via drag-and-drop. | None for basic UI controls. |
| **Interval Overlap & Validation Rules** | Visual bindings cannot express half-open interval overlap across a collection. | Requires writing a custom `JSObject` (~30 lines of JavaScript), blurring the line with code-based logic. |
| **Automated Regression Suite (T1–T8)** | Appsmith lacks a built-in local CLI unit-test runner (`pytest`/`jest`) for `JSObject` logic on the Free Plan. | T1–T8 must be triggered manually in the browser preview or via an added test-runner button inside the JSObject. |
| **Deterministic Clock Injection (T6)** | `DatePicker` binds to user selection and `new Date()` uses browser clock. | Testing `T6` (past start time) requires either choosing a past date in the widget or overriding `referenceNowIso` in JSObject. |
| **Git Version Control & Diff Review** | Full Git sync with branch protection / PR diffing is gated or limited on free/hosted tiers compared to pure source repos; exported JSON mixes UI coordinates with business logic. | Harder to review pure rule diffs cleanly in PRs compared to `validator.py` + `availability.py`. |
| **Public Sharing & Security Controls** | Free cloud workspace makes it easy to accidentally toggle "Make application public" or expose connector credentials if a real DB were attached. | Requires explicit permission hygiene even though no real PII/DB is used here. |
