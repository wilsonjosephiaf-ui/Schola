# Schola v1.5 — Option A implementation plan

## Product decision

Use ChatGPT Go as the human-operated authoring and quality-assurance workspace. Do not connect the Go subscription to the desktop application, do not add API calls, and do not require API credentials or usage charges for v1.5.

ChatGPT Go is used outside Schola to draft and review original learning materials. Approved content is exported as structured local files and packaged with Schola. Learners use the local content offline. The existing built-in guided tutor remains available; it must not be described as live generative AI.

## Preservation rules

- Treat v1.4.1 as the immutable baseline. The v1.5 work folder is a separate copy.
- Preserve Electron, the current renderer, all five subjects, all 67 mapped topic IDs, existing progress keys and existing workflows.
- Do not overwrite learner progress or silently migrate/delete existing local data.
- Do not introduce API keys, external AI endpoints, mandatory accounts, subscriptions or cloud dependencies in Option A.
- Keep content provenance and review state visible. Draft content is not official course guidance or an official past paper.

## Current baseline discovered

The existing app is a local Electron application with a large single-page renderer. Its course map contains five National 5 subjects and 67 mapped topics. Topic teaching text is currently embedded in `app/index.html`; the separate curriculum manifest explicitly says those topic mappings are unverified. The existing application already has quizzes, mock practice, flashcards, planner, personal notes and local progress functions. The existing v1.4.1 AI endpoint integration is optional and separately billed; it is not needed for Option A and must remain inactive unless a later release explicitly opts in.

## v1.5 workstreams

### 1. Structured content library (started)

- Move new authored material into topic-specific JSON packs, rather than expanding the already-large HTML file.
- Each pack carries a stable existing `topicId`, content version, language, authorship/provenance, review status, learning objectives, teaching sections, examples, common mistakes, flashcards, practice questions and revision prompt.
- Validate required fields, marks, flashcards, duplicate topic IDs and review-state integrity.
- Starter pack: Mathematics — Surds and indices. It is deliberately marked `draft` and `officialSpecificationVerified: false`.

Acceptance: content pack validates, maps to the existing manifest ID, can be indexed by topic ID, and is rejected if malformed or falsely marked verified.

### 2. ChatGPT Go authoring workflow

For each topic, use a controlled authoring prompt to create original, age-appropriate material. Require:
- Clear learning objectives and prerequisite knowledge.
- Explanations in plain English with accurate subject vocabulary.
- Fully worked examples with intermediate steps and checks.
- Common misconceptions and corrections.
- Active-recall flashcards.
- Original practice questions with mark allocations, expected answers and transparent marking guidance.
- A final accuracy check and a list of items needing teacher/specification review.

Do not ask ChatGPT to reproduce Knowunity notes, copyrighted textbooks, paid question banks or official past-paper content. Use official course specifications to check scope and required depth, but write explanations and questions independently. If a source does not support a claim, flag it rather than inventing syllabus requirements.

### 3. Content review and approval

Use three states: `draft`, `reviewed`, `approved`. `reviewed` means checked by a named human reviewer against the current course specification; `approved` means approved for inclusion in the release. Neither state means endorsed by the awarding body. Until evidence and reviewer details are recorded, leave official verification false.

### 4. Renderer integration

After a subject batch is reviewed, add a small content loader that reads local packs and associates them with the current topic IDs. Preserve existing embedded notes as fallback until each new pack is approved. Add the content pack into the topic view progressively; do not replace all existing teaching content in one migration.

### 5. Assessment and revision integration

Add pack flashcards and practice questions to the existing revision and quiz flows only after validation. Preserve current question IDs, scores and local progress. Never count draft content toward official course coverage or label generated questions as past-paper questions.

### 6. Regression and release

Run the existing 47 v1.4.1 tests plus content-pack tests. Add regression checks for unchanged topic IDs, existing localStorage keys, offline operation, no outbound AI/API calls, content fallback and data preservation. Perform manual Windows checks before calling the release ready.

## Suggested delivery order

1. Foundation: structured content schema, validator, starter pack and tests (implemented in this work copy).
2. Authoring standard and batch production: complete one subject at a time, beginning with Mathematics.
3. Human review and curriculum evidence register.
4. Local renderer integration and graceful fallback.
5. Flashcards and question-bank integration.
6. Five-subject regression, offline test, Windows packaging and release notes.

## Scope boundary for this release

Option A does not provide real-time, open-ended ChatGPT responses inside Schola. It provides a richer, locally available library authored and quality-checked with ChatGPT Go. The existing guided tutor can explain how to use the content, but any canned guidance must be labelled accurately. Live AI can be reconsidered as a separately funded and secured later option.
