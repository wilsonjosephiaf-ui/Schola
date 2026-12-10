JOLI ACADEMY — SCHOLA GRADE A PREPARATION CENTRE v1.5.0

WHAT'S NEW
- Schola v1.5.0 Option A structured National 5 Mathematics content development.
- All 67 existing National 5 topic IDs across Mathematics, Biology, Chemistry, English and Computing Science now have local structured content packs.
- Mathematics: 95 teaching sections, 80 worked examples, 154 flashcards and 117 original topic-linked practice questions.
- Biology: 68 teaching sections, 37 worked examples, 80 flashcards and 80 original topic-linked practice questions.
- Chemistry: 56 teaching sections, 31 worked examples, 70 flashcards and 70 original topic-linked practice questions.
- English: 40 teaching sections, 20 worked examples, 50 flashcards and 50 practice activities, including saved extended responses for self-review.
- Computing Science: 52 teaching sections, 27 worked examples, 65 flashcards, 52 questions and 9 syntax-highlighted code examples.
- All 67 National 5 topic pages load structured content with learning objectives, vocabulary, worked examples and common-mistake guidance.
- Interactive flashcard review, MCQ and short-answer questions, hints, feedback and local score tracking.
- Existing progress and topic-completion keys are preserved; new practice progress uses the existing s4v3_ backup-compatible namespace.
- The original lesson renderer remains as a fallback if a structured content pack is missing or fails validation.
- ChatGPT Go is used externally as the authoring/QA workspace. It is not embedded or authenticated inside Schola.
- Option A requires no OpenAI API key, API call or additional AI usage billing.

IMPORTANT LIMITATIONS
This is a development source release, not a production-ready public Windows installer.
The current curriculum foundation is Scottish National 5 only. No Higher curriculum manifest or Higher content is included. Higher must be mapped and authored separately against its current official specifications.
All new subject packs remain draft and not officially specification-verified. A qualified teacher/subject reviewer must check course scope, depth, terminology and worked content before these packs are marked reviewed or approved.
All five subjects have structured National 5 packs. Higher curriculum mapping and content are not included.
The question bank is original Schola practice material, not official past-paper content or official marking instructions.
The built-in guided tutor is not a live generative AI connection. ChatGPT Go cannot be used as an in-app API subscription; a future live AI service would require separately billed API access.
The existing mock engine remains a practice simulator and is not validated as a complete official-format paper for every subject.
A manual Windows GUI smoke test and Windows installer build are still required before public distribution.

BUILD THE WINDOWS INSTALLER (NOT BUILT IN THIS RELEASE)
1. Extract this source ZIP.
2. Open the folder containing package.json and package-lock.json.
3. Run npm.cmd ci.
4. If npm requests approval, run npm.cmd approve-scripts electron.
5. Run npm.cmd test and confirm 107 tests pass.
6. Run npm.cmd run dist to build the Windows NSIS installer on a supported Windows build machine.
7. Find the installer under dist\ after a successful build.
A prebuilt Windows installer is not included in this development archive.

Progress remains stored locally for the Windows user profile. Back up progress before replacing an existing installation. Google Drive sync still requires OAuth setup.

AUTOMATED TESTS
- Run `npm.cmd test` from the project root to execute the Schola Node.js test suite.
- Expected for this source snapshot: 107 passed, 0 failed.
- See docs/STAGE6_ALL_SUBJECTS_REPORT.md, docs/STAGE7_RELEASE_READINESS.md and docs/QA_RESULTS_v1.5.0.md for current release records.

AI TUTOR INTEGRATION
- Schola now includes an optional secure AI tutor endpoint.
- Deploy the Netlify function and set OPENAI_API_KEY as a Netlify environment variable.
- In the Grade A Preparation AI Tutor panel, save the deployed HTTPS function URL.
- Never enter an API key into the desktop application.
- See docs/AI_TUTOR_SETUP.md for deployment, privacy and security requirements.


Schola v1.5.0 Option A: structured National 5 content is stored under content/national5/ for all five subjects. See docs/STAGE1_VERIFICATION.md, subject stage reports, docs/STAGE6_ALL_SUBJECTS_REPORT.md and docs/STAGE7_RELEASE_READINESS.md. All packs remain draft and not officially specification-verified. No live API is required for Option A.
