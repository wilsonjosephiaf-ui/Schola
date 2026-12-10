# Schola Mock Examination System — Stage 1 Codebase & Question Bank Audit

**Audit date:** 10 December 2026  
**Baseline:** Schola v1.5.0 National 5 development source  
**Scope inspected:** `app/index.html`, `app/schola-assessment.js`, `app/schola-content-library.js`, `app/schola-content-packs.js`, `app/schola-content-integration.js`, `app/schola-content-renderer.js`, `app/schola-data-tools.js`, `app/preload.js`, `main.js`, curriculum manifest, all 67 structured topic packs, and existing automated tests.

## 1. Curriculum baseline

The supplied manifest is Scottish National 5 only. It maps 67 topics:

| Subject | Topics |
|---|---:|
| Mathematics | 14 |
| Biology | 16 |
| Chemistry | 14 |
| English | 10 |
| Computing Science | 13 |
| **Total** | **67** |

Higher is not mapped in this source. The mock-exam implementation must not claim Higher coverage until a separate Higher manifest and content set are provided and reviewed.

## 2. Existing question inventory

### Structured topic-bank questions

The 67 content packs contain 369 practice questions. These are already available in topic lessons, but the current mock generator does not consume them.

| Subject | Topic packs | Existing practice questions |
|---|---:|---:|
| Mathematics | 14 | 117 |
| Biology | 16 | 80 |
| Chemistry | 14 | 70 |
| English | 10 | 50 |
| Computing Science | 13 | 52 |
| **Total** | **67** | **369** |

### Legacy quiz bank

`app/index.html` embeds 50 legacy MCQs: exactly 10 per subject. Each has `id`, `subject`, `topicIndex`, `q`, `opts`, `correct`, and `why`. The automated baseline test verifies their topic indices map to valid topics.

### What the current mock engine actually generates

`buildMockPool(subject, term)` in `app/index.html` currently combines:

- the 10 legacy MCQs for each selected subject; and
- one synthetic generic written prompt per mapped topic.

Therefore, full-course pool sizes are currently 24 Mathematics, 26 Biology, 24 Chemistry, 20 English and 23 Computing Science questions. These are not 50-question subject pools. For an all-subject paper the pool is larger, but it mixes subjects and does not provide a subject-specific 50-question paper.

The current UI offers 10, 20 or 30 questions and 20, 30, 45 or 60 minutes. It has no 50-question option, no Mathematics paper split, and no calculator metadata.

## 3. Existing schemas and integration conventions

- Structured packs are JSON under `content/national5/<subject>/` and are validated by `app/schola-content-library.js`.
- Existing lesson practice question fields include `id`, `type`, `marks`, `question`, `expectedAnswer`, `acceptedAnswers`, `options`, `correctOptionIndex`, `hint`, `markingGuidance`, and `explanation` (not every field is present on every question).
- Legacy quiz questions use the separate compact inline `QUIZ` schema described above.
- The current assessment helper is CommonJS/browser UMD: `app/schola-assessment.js`.
- Existing progress is stored through the `store` wrapper using the `s4v3_` localStorage prefix. Existing backup tooling preserves supported Schola keys.
- Existing exam history is stored under `mockResults`, but only aggregate per-subject percentages/dates are retained. Attempted question IDs, full responses, exact duration and full report detail are not retained.
- The active mock runner is inline in `app/index.html`. Written answers are manually self-marked; MCQs are auto-marked.
- The current timer uses `setInterval` and a volatile in-memory counter. Active attempt state is not recovered after accidental close/reload.
- The current runner has previous/next navigation but no question palette, flag state, warning thresholds, pause/resume or robust recovery.

## 4. Compatibility and preservation plan

1. Keep the existing lesson and flashcard schemas unchanged.
2. Introduce a separate normalized mock question-bank schema; do not rewrite existing practice-question objects in place.
3. Build normalized records from the 369 structured questions and 50 legacy MCQs, retaining source IDs and source-topic references.
4. Store attempt history, seen question IDs, and active-attempt recovery state under new namespaced `s4v3_` keys, without replacing existing `mockResults` or other progress.
5. Keep English extended responses as self-review items; never pretend subjective writing can be reliably machine-marked by simple string matching.
6. Treat Mathematics calculator permission as explicit question metadata and filter papers strictly by that flag.
7. Mark all new questions as original Schola practice material, not official past-paper questions or official marking instructions.
8. Preserve the National 5 scope; Higher is a later, separately mapped extension.

## 5. Baseline QA

Command: `npm test`  
Result: **107 passed, 0 failed**.

This is the pre-change baseline. It confirms the existing v1.5.0 automated suite passes; it does not constitute a Windows GUI smoke test or an academic teacher review.

## 6. Stage 1 decision

**[STAGE 1 APPROVED]** — Existing schemas, question counts, renderer, assessment engine, storage namespace, and compatibility constraints have been inspected and recorded. Stage 2 can add a normalized mock-specific bank without mutating existing lesson content or student data.
