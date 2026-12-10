# Stage 6D — National 5 Computing Science

**Status: [STAGE 6D APPROVED — INTERNAL CONTENT, QA AND INTEGRATION]**

## Curriculum sources checked

- National 5 Computing Science Course Specification, May 2023 version 3.0.
- Resources to support the National 5 Computing Science course, January 2026 version 4, which maps the course content and skills to current assessment material.
- The course page states that existing documents remain current following the awarding-body transition.

The mapping covers the four course areas: Software design and development; Computer systems; Database design and development; Web design and development.

## Authoring inventory

All 13 existing Computing Science topic IDs have original structured packs. Stable IDs and titles were preserved.

- 52 teaching sections
- 27 worked examples
- 65 flashcards
- 52 practice questions (13 MCQs and 39 short-answer)
- 9 original code examples across Python, SQL, HTML, CSS and JavaScript

Code examples include input validation, loops, predefined functions, SQL selection and equi-joins, data modification, HTML structure, CSS selectors and JavaScript `onmouseover`/`onmouseout` handlers. A local syntax-highlighting renderer safely escapes code and does not execute it.

## Integration

All 13 Computing Science packs are in the local content registry and load in the existing subject/topic viewer. The renderer now supports all five subjects. Flashcards and question-bank interactions use the shared progress store; code examples render in a scrollable, syntax-highlighted code block.

## Internal verification

- 13/13 topic IDs and titles match the existing manifest.
- All packs pass the Stage 1 validator and remain draft.
- Code examples are checked for supported language labels and rendered with escaped, highlighted output.
- All 67 National 5 topic packs across the five subjects are now in the registry.
- Full test suite at this snapshot: **107 passed, 0 failed**.

## Review limitation

This is internal model-assisted QA, not independent Computing Science teacher sign-off. A qualified teacher must review programming-language conventions, database syntax, course scope, practical tasks, assessment expectations and code examples before any pack is marked officially reviewed. Packs remain `draft` and `officialSpecificationVerified: false`.
