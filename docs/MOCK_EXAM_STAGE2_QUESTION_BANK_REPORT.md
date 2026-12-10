# Stage 2 — National 5 Mock Question Bank Expansion

**Status:** [STAGE 2 APPROVED]  
**Schema:** `content/mock-exams/national5/question-bank.json` (schemaVersion 1)  
**Offline renderer module:** `app/schola-mock-question-bank.js`  
**Rebuild:** `python scripts/build-mock-question-bank.py`

## Bank size

The normalized bank contains 815 uniquely identified questions. It preserves the original 369 structured topic practice questions and 50 legacy MCQs as source-linked records, and adds 396 original vocabulary-retrieval MCQs authored from the existing Schola topic vocabulary.

| Subject | Total questions | 50-question papers without repeats |
|---|---:|---:|
| Mathematics — non-calculator | 103 | 2 |
| Mathematics — calculator | 102 | 2 |
| Biology | 186 | 3 |
| Chemistry | 164 | 3 |
| English | 120 | 2 |
| Computing Science | 140 | 2 |

Counts are pools, not official examination-paper question counts or official assessment weightings.

## Metadata

Every normalized record includes `subject`, `topic`, `topicId`, `subtopic`, `difficulty`, `questionType`, `marks`, `correctAnswer`, `stepByStepExplanation`, `source`, `sourceQuestionId`, and `reviewStatus`. Mathematics records additionally include `calculatorAllowed`.

Question types are `multiple-choice`, `numeric`, or `short-answer`. English extended-response prompts remain short-answer/manual-review records; the software does not claim to automatically grade subjective writing. MCQs include options and a validated answer index. Numeric questions are marked by numeric comparison with an optional tolerance and required-unit field.

## Mathematics calculator policy

Calculator permission is explicit per question and follows the topic-level paper policy in `scripts/build-mock-question-bank.py`. The generated pools contain 103 non-calculator and 102 calculator questions. The paper generator filters by strict boolean equality; it does not infer calculator permission at runtime.

## Provenance and academic status

New questions are original Schola practice material derived from Schola-authored topic vocabulary and lesson content. They are not copied official past-paper questions or official marking instructions. All records remain `reviewStatus: draft`; qualified subject-teacher review is still required before any claim of academic approval.

## Verification

- 815 records; 815 unique IDs.
- Required metadata present on every record.
- Valid question type, difficulty, marks and answer key.
- Every MCQ has at least two options and a valid correct option index.
- All Mathematics questions have a boolean calculator flag.
- Every subject and both Mathematics paper modes have at least 100 questions, sufficient for two 50-question attempts without repeats.
- The browser module and JSON source are generated together and loaded by the offline app.
- 11 targeted tests passed.

**[STAGE 2 APPROVED]** — Bank schema, pool sizing and deterministic generation inputs pass the automated checks. Academic teacher review remains a separate release gate.
