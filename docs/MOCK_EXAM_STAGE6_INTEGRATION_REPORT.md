# Stage 6 — All-subject Mock Exam UI Integration

**Status:** [STAGE 6 APPROVED — AUTOMATED INTEGRATION CHECKS]  
**Implementation:** `app/schola-mock-ui.js`, `app/index.html`

The mock hub is connected to the existing main navigation and all five subject pages. It offers the two Mathematics modes and one full-course mode for Biology, Chemistry, English and Computing Science. Each mode generates 50 questions from the relevant subject pool. Responsive layout rules support desktop and narrow viewports. Existing lessons, topic question banks, flashcards and progress keys are not replaced.

The UI integration uses the existing Electron renderer and localStorage backup namespace; no new runtime dependency or network service is required.

**[STAGE 6 APPROVED]** — Script inclusion, subject selection, paper mode, renderer contracts and source syntax pass automated checks. Live Windows visual validation is deferred to Stage 7.
