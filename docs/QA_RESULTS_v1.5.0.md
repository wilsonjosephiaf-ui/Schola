# Schola v1.5.0 — current automated QA results

**Snapshot:** National 5 Mathematics structured content and UI integration development copy.

## Test result

- Command: `npm test` (Node.js built-in test runner)
- Tests: **107**
- Passed: **107**
- Failed: **0**
- Cancelled/skipped: **0**

## Coverage added in this snapshot

- All 67 topic packs across Mathematics, Biology, Chemistry, English and Computing Science map to the existing manifest IDs.
- Schema validation through the Stage 1 content library validator for all five subjects.
- Draft/review-state integrity and official specification mapping metadata.
- Required teaching content, worked-example shape, flashcard completeness and question-bank completeness.
- MCQ option/correct-index checks and short-answer content checks across all five subjects.
- English extended-response controls save learner drafts for self-review without automatic marks.
- Computing Science code examples render with syntax highlighting and HTML escaping.
- Uniqueness of question IDs.
- Key arithmetic/algebra checks for representative examples.
- Renderer output across all 67 packs, HTML escaping and code-highlighting tests.
- Local registry ordering and script loading order.
- Integration wrapper test: all five subjects use structured packs; the original renderer remains a missing-pack fallback.
- Flashcard review and MCQ progress persistence through the existing `s4v3_` namespace.
- Existing v1.4.1 regression tests for AI endpoint security, assessments, curriculum manifest, backup/restore, Electron shell and release configuration.

## Additional independent calculations

Seventeen independent calculations were separately evaluated for compound interest, depreciation, percentages, algebraic identities, algebraic fractions, straight-line equations, quadratic roots/discriminant, 3D Pythagoras, polygon angles, standard-solid volume, sine/cosine rules, trigonometric triangle area and a linear-model estimate. All 47 calculation/concept checks passed; English assessment-structure and Computing Science code-rendering checks passed.

## Not covered by automated tests

- Full GUI visual inspection on Windows.
- Windows installer build and clean-machine install/upgrade.
- Independent teacher/subject-specialist sign-off.
- Higher curriculum mapping or content.
- Higher curriculum mapping or content.

- Full screen-reader audit or formal accessibility conformance.

Automated success is not a substitute for the outstanding manual and academic release checks.
