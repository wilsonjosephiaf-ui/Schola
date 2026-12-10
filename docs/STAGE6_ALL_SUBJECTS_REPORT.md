# Stage 6 — All five National 5 subjects

**Status: [STAGE 6 APPROVED — INTERNAL CONTENT, QA AND INTEGRATION]**

| Subject | Existing manifest topics | Structured packs | Internal status |
|---|---:|---:|---|
| Mathematics | 14 | 14 | [STAGE 2–5 APPROVED] |
| Biology | 16 | 16 | [STAGE 6A APPROVED] |
| Chemistry | 14 | 14 | [STAGE 6B APPROVED] |
| English | 10 | 10 | [STAGE 6C APPROVED] |
| Computing Science | 13 | 13 | [STAGE 6D APPROVED] |
| **Total** | **67** | **67** | **All National 5 topics have structured packs** |

## Aggregate content inventory

- 311 teaching sections
- 195 worked examples
- 419 flashcards
- 369 practice activities: 67 MCQ, 292 short-answer and 10 extended-response activities
- 9 original syntax-highlighted code examples in Computing Science

## Common integration

The renderer loads a local registry keyed by the stable topic IDs from the original Stage 1 curriculum manifest. All five subjects use the same lesson viewer, flashcard interactions, hints, question feedback and local progress storage. Extended English responses are saved for self-review rather than automatically marked. Computing Science code examples are highlighted and HTML-escaped. The original lesson renderer remains a fallback if a pack is missing or fails validation.

## QA boundary

The automated test suite reports 107 passed and 0 failed. Every content pack remains draft and not officially specification-verified. This stage approval is internal engineering/content QA only. Independent qualified subject-teacher review is still required for all five subjects.

## Curriculum scope boundary

The inspected Stage 1 manifest is Scottish National 5 only. No Higher manifest or Higher content packs are present. Higher must be separately mapped and authored against current Higher specifications; National 5 packs must not be presented as Higher content.
