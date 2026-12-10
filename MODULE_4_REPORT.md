# Module 4 — Assessment Engine QA

Status: BUILT AND TESTED  
Release target: Schola 1.4.1

## Changes

- Added `app/schola-assessment.js` with reusable, testable validation, topic resolution, Fisher–Yates shuffle and score calculation.
- Added explicit `topicIndex` metadata to all 50 existing MCQs; retained every question and answer.
- Replaced approximate proportional term mapping with explicit question-to-topic mapping.
- Mock pool now includes an MCQ in a term only when its mapped topic belongs to that term.
- Added validation for subject, term, question count and duration before starting a mock.
- Warns when fewer questions are available than the requested count.
- Added safe empty-state handling for the practice quiz and active mock renderer.
- Added guards against invalid/repeated MCQ answers, invalid written marks, empty exams and bypassing required written self-marking.
- Replaced random-sort shuffle with Fisher–Yates.
- Centralised mock score calculation and bounded written self-marks to the available marks.

## Verification

- 23/23 automated tests passed.
- Tests cover all 50 MCQ topic references, valid/invalid mock configuration, topic resolution, shuffle integrity, mixed scoring, unanswered/invalid responses and empty exam protection.
- All current JavaScript files and inline script blocks pass Node syntax checks.
- Question mapping is a Schola editorial mapping and remains subject to academic review against the current official specification. It is not an official exam-board classification.

**[MODULE 4 BUILT]**  
**[MODULE 4 TESTED & APPROVED]**
