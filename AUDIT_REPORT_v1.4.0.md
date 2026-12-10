# Schola v1.4.0 — Technical Audit

Audit date: 2026-12-10  
Source archive: `Joli_Academy_Schola_Grade_A_Preparation_Windows_v1.4.0.zip`  
Audit type: static source/configuration audit plus JavaScript syntax checks. The supplied Windows executable was not launched in this Linux environment; browser runtime testing was blocked by the execution environment's browser policy.

## 1. Project inventory

- Electron desktop application, package `schola-national5`, version 1.4.0.
- Electron 35, electron-builder 26.
- Main process: `main.js`.
- Preload: `preload.js` (intentionally exposes no Node APIs).
- Renderer: one large `app/index.html` containing markup, styles, curriculum data, and five non-empty inline scripts.
- Bundled `node_modules` and Windows distribution output are included in the ZIP.
- No backend, server-side AI service, database migration system, automated test suite, or source maps/source module split was found.
- The package is an offline/local-first Windows app with optional Google Drive progress backup.

## 2. Existing learning functionality

- Five subjects: Mathematics, Chemistry, Biology, Computing Science, English.
- 67 mapped topic units: 14 Mathematics, 14 Chemistry, 16 Biology, 13 Computing Science, 10 English.
- 50 multiple-choice questions: 10 per subject.
- Topic lessons with an eight-part layout: objectives, teaching notes, visual learning, worked example, practice questions, exam-style question, self-assessment, revision summary.
- Timed mock practice, written-response self-marking, study timer, weekly report, planner, personal notes, flashcards, revision centre, Grade A dashboard, weak-topic tracking, coursework checklists, spaced revision, readiness reporting, and Google Drive backup.
- The Grade A dashboard explicitly states that syllabus mapping is not fully verified and mock papers are not fully specification-matched.
- The tutor is local/rule-based. The UI and README explicitly state that no live AI model is connected.

## 3. Code quality and maintainability

- Core application logic and data are concentrated in a 1.38 MB HTML file.
- Five non-empty inline scripts passed `node --check`.
- No unit or integration test suite was included.
- No formal schema validation or versioned migration path for localStorage data.
- Some code is repeated or layered through wrappers/patch scripts, making future changes harder to isolate.
- Static browser runtime tests could not be completed because the browser execution environment blocked navigation to both localhost and file URLs. This is an environment limitation, not evidence that the app itself fails.

## 4. Confirmed functional defects

1. Dashboard manual-study button calls `logManualStudy()`, but the implementation defines `addManualStudy()`. The control is therefore wired to a missing function.
2. Focus timer is automatically started on application load, without a deliberate student action. This can create misleading study records and should be removed.
3. The Windows build script reports `Schola-Setup-1.1.0.exe` although `package.json` is version 1.4.0.
4. The mock written-answer renderer interpolates saved user text into an HTML string without escaping.
5. The weekly planner renderer interpolates saved user-entered plan text into HTML without escaping. These are stored-input HTML injection risks in the renderer.

## 5. Security and privacy

Positive controls:
- Electron `contextIsolation: true`, `nodeIntegration: false`, and `sandbox: true`.
- Preload exposes no privileged API.
- External pop-up windows are denied and HTTP(S) links are sent to the system browser.
- Google Drive uses the restricted `drive.file` scope; the access token is kept in memory and expires by time check.

Risks / gaps:
- Student names, notes, planner entries, assessment results and progress are stored in unencrypted localStorage.
- Optional cloud backup uploads all `s4v3_` localStorage entries to a JSON file in the student's Google Drive; user-facing data minimisation and consent could be clearer.
- Google OAuth client ID is stored in localStorage (it is a public client ID, not a secret).
- Cloud merge is a simple timestamp/key merge with a special union for completed topics; simultaneous edits and corrupted cloud payloads need stronger validation and recovery tests.
- No central authentication, role-based access, parental controls, account deletion or server-side student data controls.
- No Content Security Policy is present. Current inline scripts/styles mean a CSP needs a deliberate nonce/hash or refactor strategy.
- Stored user text is interpolated into `innerHTML` in the mock answer and planner renderers; confirmed sanitisation fixes are release-critical.
- `setWindowOpenHandler` controls pop-ups; navigation policy should also be explicitly restricted in the Electron main process.
- No privacy notice or retention/export/deletion workflow adequate for a multi-user student service was found in the supplied source.

## 6. Accessibility

- Native buttons, inputs, selects and textareas provide a useful keyboard foundation.
- Static markup has 96 unique IDs and no duplicate IDs.
- Only one ARIA attribute was present in the inspected static markup.
- Navigation buttons use icon glyphs without accessible names.
- No visible `:focus-visible` styling or reduced-motion preference was found.
- Some dynamic controls and generated content need accessible labels, live announcements and focus management.
- Contrast, zoom, keyboard-only flows and screen-reader behavior have not been runtime-verified.

## 7. Performance

- Renderer is a single large HTML file with embedded data and base64 visual assets.
- No external runtime framework is required; this keeps the offline app lightweight at runtime.
- Rendering and content generation are synchronous in the renderer. The current static dataset is modest, but larger question banks and generated lesson content should be lazy-loaded.
- The archive includes bundled dependencies and a Windows distribution, increasing the ZIP size to approximately 362 MB.
- No performance profiling or memory testing was possible in this audit environment.

## 8. Content and assessment quality

- The 67 topic map is useful as a learning framework but is not confirmed as complete official National 5 coverage.
- Core notes average approximately 100–140 characters per topic; many are topic summaries rather than complete teaching notes.
- Several lesson sections use reusable subject-level guidance and generic question templates rather than topic-specific worked instruction.
- There are 50 MCQs total, only 10 per subject.
- Mock questions are partly generated from generic templates and are not validated against the complete current exam specification.
- Self-assessment checkboxes measure learner confidence, not independent marking of written work.
- No live AI tutor is connected.
- All generated/curated material needs provenance, specification version, review status and academic review before it is marketed as verified syllabus coverage.

## 9. Release blockers

- Fix the manual-study button and remove automatic timer start.
- Escape stored user content before HTML rendering.
- Add local progress export/import with strict validation.
- Add data schema versioning and safe recovery behavior.
- Add navigation accessibility names and focus styles.
- Correct version metadata.
- Add automated tests for data, assessment and backup logic.
- Provide a secure server-side AI endpoint before enabling live AI; never place an OpenAI API key in the Electron renderer.
- Validate the curriculum against the current official specification before claiming complete syllabus coverage.

**[STAGE 2 APPROVED — STATIC AUDIT COMPLETE]**  
Approval means the static audit is complete and its limitations are recorded. It does not mean the application has passed full runtime or release QA.
