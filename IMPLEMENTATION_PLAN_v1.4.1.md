# Schola — Implementation Plan (v1.4.1 hardening, then Pro capabilities)

## Architecture decision

Retain the existing Electron desktop application and offline-first renderer for this release. Do not rewrite the application or discard its 67 mapped topics. Introduce small, testable modules for data safety and AI service integration. Keep secrets out of the desktop renderer. The current release remains a local-first learning companion; central student accounts and multi-user SaaS are a separate architecture stage.

## Stage 3 module plan

| Module | Scope | Primary files | Dependencies | Acceptance criteria |
|---|---|---|---|---|
| 1. Reliability and data safety | Fix broken study control, opt-in timer, escape persisted input, export/import progress backups, validate backup format, protect local storage errors | `app/index.html`, `app/schola-data-tools.js`, `tests/data-tools.test.js` | Existing `store` and localStorage | Manual logging works; timer starts only on click; stored text is rendered as text; valid backup round-trip works; invalid/oversized/malformed backups are rejected without data loss |
| 2. Accessibility and shell | Accessible nav names, focus-visible states, reduced-motion support, explicit Electron navigation policy, correct version metadata | `app/index.html`, `main.js`, `BUILD_WINDOWS.bat`, `package.json`, `package-lock.json`, `README.txt` | Module 1 | Keyboard navigation cues visible; nav buttons announced; external navigation cannot replace local app; all version references align |
| 3. Curriculum/content integrity | Add explicit curriculum metadata and verification status; distinguish mapped topics from verified coverage; provide topic provenance fields and a content review checklist | `app/curriculum-manifest.json`, `app/index.html`, `docs/CURRICULUM_REVIEW.md` | Existing 67-topic data | No topic is labelled officially verified by default; each topic can be mapped to specification reference/version and reviewer/date; content status is transparent |
| 4. Assessment engine QA | Expand automated validation of question bank and mock pool, deterministic scoring helpers, input bounds, empty states, question metadata and test coverage | `app/schola-assessment.js`, `app/index.html`, `tests/assessment.test.js` | Module 1 and current DATA/QUIZ | Each subject has non-empty question pools; scoring is bounded; invalid selections cannot crash; written answers are safely rendered; test suite passes |
| 5. AI tutor service integration | Add configurable HTTPS AI endpoint client, timeout, input limits, error handling, local guided fallback, and a Netlify serverless proxy using server-side `OPENAI_API_KEY` | `app/schola-ai-client.js`, `netlify/functions/tutor.mjs`, `.env.example`, `netlify.toml`, `tests/ai-client.test.js` | Module 1; deployment endpoint and API key required for live operation | No secret in renderer; HTTPS endpoint only; validation/rate and size limits; mock tests pass; UI clearly distinguishes live AI from local fallback |
| 6. Progress and release package | Backup/restore documentation, smoke tests, release notes, install/deploy guide, test runner, clean package excluding unnecessary build output | `README.txt`, `docs/DEPLOYMENT.md`, `docs/QA_CHECKLIST.md`, `package.json`, release ZIP | Modules 1–5 | All automated tests and static checks pass; package manifest and `.env.example` present; Windows build instructions are accurate; live AI is explicitly pending deployment configuration |

## Module execution order

1. Module 1 — reliability and data safety.
2. Module 2 — accessibility and shell.
3. Module 3 — curriculum/content integrity.
4. Module 4 — assessment engine QA.
5. Module 5 — AI tutor service integration.
6. Module 6 — release package and QA.

## Global acceptance rules

- Preserve all existing subject data, local progress keys and working user workflows.
- No credentials or API keys in HTML, JavaScript delivered to the client, ZIP files or Git history.
- Backups must be validated before import and malformed files must never partially overwrite progress.
- AI-generated output must be identified as AI-generated and must not be represented as official examination content.
- Official syllabus coverage must remain marked unverified until reviewed against the relevant current specification.
- A successful static test is not described as a successful Windows runtime test.
- Any feature requiring deployment credentials or external service configuration is reported as integration-ready, not live, until an end-to-end deployment test succeeds.

**[STAGE 3 APPROVED — IMPLEMENTATION PLAN COMPLETE]**
