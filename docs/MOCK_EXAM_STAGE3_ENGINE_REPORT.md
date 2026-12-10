# Stage 3 — 50-question Mock Exam Generator

**Status:** [STAGE 3 APPROVED]  
**Implementation:** `app/schola-mock-engine.js`

The offline engine supports fixed 50-question papers, strict Mathematics calculator/non-calculator filtering, topic-balanced selection, per-subject/per-paper seen-question history, unseen-first selection, and recycling only after the unseen pool is exhausted. History updates are immutable and can be persisted by the renderer through the existing `s4v3_` storage wrapper.

Targeted tests verify 50 unique questions per mode, topic spread, two consecutive no-repeat papers for all five subjects and both Mathematics modes, calculator leakage rejection, deterministic injected randomness, and pool-exhaustion fallback.

**[STAGE 3 APPROVED]** — Engine-level tests pass. The timed runner and UI integration are handled in Stages 4 and 6.
