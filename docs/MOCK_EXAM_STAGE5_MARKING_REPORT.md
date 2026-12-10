# Stage 5 — Marking, Explanations and Performance Reports

**Status:** [STAGE 5 APPROVED — AUTOMATED MARKING/REPORT CONTRACT CHECKS]  
**Implementation:** `app/schola-mock-engine.js`, `app/schola-mock-ui.js`

The marking engine supports:

- MCQ answer-index matching.
- Numeric answers with numeric tolerance and optional required-unit validation.
- Short-answer exact matching when a question explicitly supplies accepted answers and is marked auto-markable.
- Manual self-marking for open/extended responses, especially English; no unsupported claim of automated essay grading is made.

Completed reports include marks, percentage, a non-official performance band, time taken, topic-level breakdown, weak-topic recommendations linked to the relevant Schola lesson, and question-by-question answer/explanation review. Completed history is stored per student profile, while the existing aggregate `mockResults` history is also updated for compatibility.

Automated tests cover correct/incorrect MCQ answers, numeric tolerance and units, accepted short-answer variants, manual-review responses, score bounds and persistent-history logic. A full end-to-end GUI test remains in Stage 7.

**[STAGE 5 APPROVED]** — Marking and reporting logic pass automated tests.
