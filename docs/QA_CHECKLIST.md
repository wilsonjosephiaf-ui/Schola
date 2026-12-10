# Schola v1.5.0 — QA and Smoke-Test Checklist

## Automated checks

Run from the project root:

```bash
npm test
```

Expected for this development snapshot: 107 tests pass. Tests mock external network calls; they do not spend API credits.

## Windows desktop smoke test

- [ ] Run `npm ci` successfully on Windows.
- [ ] Run `npm test` and confirm all tests pass.
- [ ] Run `npm start`; the main dashboard opens without a blank screen.
- [ ] Open each of the five subjects and at least two topic lessons.
- [ ] Confirm all 67 topic entries remain available.
- [ ] Search for a subject and topic.
- [ ] Complete one practice MCQ and check the feedback.
- [ ] Start a 10-question mock; confirm question count and timer.
- [ ] Enter a written answer containing `<script>alert(1)</script>`; confirm it is displayed as text, not executed.
- [ ] Submit a mock, self-mark written questions and view the final score.
- [ ] Confirm invalid written marks cannot be recorded.
- [ ] Confirm the study timer does not start automatically on launch.
- [ ] Start and stop the study timer manually.
- [ ] Use Add study time and confirm minutes are recorded.
- [ ] Export a local progress backup.
- [ ] Import the same backup and confirm completed topics merge.
- [ ] Attempt to import a malformed JSON file; confirm it is rejected without data loss.
- [ ] Open Grade A Preparation; check official subject links.
- [ ] Record a syllabus review with a reviewer name and confirm the local review record.
- [ ] Confirm the interface identifies topic mapping as unverified until reviewed.
- [ ] Use keyboard Tab navigation and confirm visible focus.
- [ ] Test at 125% and 150% display scaling.
- [ ] Test Google Drive backup only with non-sensitive test progress.


## v1.5 structured Mathematics content checks

- [ ] Confirm all 67 topic lessons across the five National 5 subjects use the structured local content packs.
- [ ] Confirm each new pack still displays its draft/reviewer-pending notice.
- [ ] Open and rate a flashcard; confirm the review status persists after reopening the topic.
- [ ] Complete an MCQ and a short-answer question; confirm feedback, marks and explanation.
- [ ] Use the hint control and confirm it expands/collapses without losing the response.
- [ ] Confirm topic question progress persists after closing and reopening Schola.
- [ ] Export and restore progress; confirm `s4v3_contentFlashcardReviews` and `s4v3_contentQuestionProgress` are retained.
- [ ] Confirm Computing Science code examples display syntax highlighting and remain escaped as text.
- [ ] Save an English extended response and confirm it is stored for self-review, not automatically marked.
- [ ] Confirm the Mathematics content source link opens the official course specification.

## AI tutor integration test

- [ ] Deploy the Netlify function and configure `OPENAI_API_KEY` in Netlify environment variables.
- [ ] Confirm `OPENAI_API_KEY` is not present in the desktop renderer or repository.
- [ ] Set `ALLOWED_ORIGINS` to the exact web origin and, only if needed, `null` for Electron.
- [ ] In the tutor panel, save the HTTPS function URL.
- [ ] Ask a non-sensitive National 5 Biology question.
- [ ] Confirm live answer status and displayed model.
- [ ] Remove or invalidate the endpoint temporarily; confirm Schola falls back to the built-in tutor.
- [ ] Confirm a server-side missing-key error does not expose credentials.
- [ ] Review API usage and costs after the test.

## Installer and upgrade test

- [ ] Build the v1.5.0 installer on Windows after the source and content are approved.
- [ ] Install on a clean Windows test machine.
- [ ] Launch from Start Menu and desktop shortcut.
- [ ] Test install/upgrade behavior without deleting existing local progress.
- [ ] Verify uninstall behavior and local data retention expectations.
- [ ] Record installer version, Windows version and test result.

## Release blockers for public launch

- [ ] Full topic-by-topic review against the current official National 5 specifications.
- [ ] Expand and academically review the question bank and marking guidance.
- [ ] Add student authentication and parent/guardian controls where appropriate.
- [ ] Add durable per-user rate limits and abuse protection to the AI service.
- [ ] Complete privacy notice, consent, retention and deletion processes.
- [ ] Complete accessibility testing with keyboard and screen reader.
- [ ] Complete performance profiling and Windows security review.
