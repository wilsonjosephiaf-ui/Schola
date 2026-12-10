# Stage 4 — Timed Mock Examination Runner

**Status:** [STAGE 4 APPROVED — AUTOMATED TIMER/UI CONTRACT CHECKS]  
**Implementation:** `app/schola-mock-timer.js`, `app/schola-mock-ui.js`

The runner provides 60-, 75- and 90-minute options; wall-clock deadline timing; 10-minute and 1-minute warnings; automatic submission on expiry; pause/resume; question navigation; answered/flagged/unanswered palette states; Mathematics calculator-permission banners; and saved active-attempt recovery.

Answers, current question, flags and timer state are written to profile-specific `s4v3_` keys. The active attempt can be resumed after reload. The timer is based on an absolute end timestamp so backgrounding or sleep does not silently stop the clock.

Targeted automated tests verify timer arithmetic, pause/resume, warning thresholds, expiry, saved-state contract and the UI controls. A real Windows GUI smoke test remains part of Stage 7 and is not claimed here.

**[STAGE 4 APPROVED]** — Timer primitives and runner contracts pass automated tests.
