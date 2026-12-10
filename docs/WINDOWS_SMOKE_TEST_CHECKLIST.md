# Schola v1.5.0 — Windows smoke-test checklist

Run this checklist on a Windows 10/11 test machine after building the installer. Use non-sensitive test data.

## Install and launch

- [ ] Run `npm.cmd ci` in the project root.
- [ ] If prompted by npm's script policy, review and approve the Electron install script with `npm.cmd approve-scripts electron`.
- [ ] Run `npm.cmd test` and confirm 107 tests pass.
- [ ] Run `npm.cmd start`; dashboard opens without a blank screen or console error.
- [ ] Build with `npm.cmd run dist` and confirm `dist\Schola-Setup-1.5.0.exe` is created.
- [ ] Install on a clean Windows test account and launch from Start Menu.

## Curriculum and lessons

- [ ] Open all five subjects: Mathematics, Biology, Chemistry, English and Computing Science.
- [ ] Confirm all 67 National 5 topic entries remain available.
- [ ] Open at least two topics in each subject and confirm lesson content renders.
- [ ] Confirm each pack shows its draft/reviewer-pending notice.
- [ ] Confirm the Scottish English set-text guidance tells learners to use the text selected by their centre.
- [ ] Confirm Computing Science code examples show highlighted, escaped code and do not execute as page markup.

## Learning interactions

- [ ] Flip a flashcard and rate it; close and reopen the topic and confirm the review status persists.
- [ ] Complete an MCQ and a short-answer question; confirm feedback, marks and explanation.
- [ ] Use a hint and confirm it expands/collapses without losing the answer.
- [ ] Save an English extended response; confirm it is saved for self-review and is not automatically graded.
- [ ] Confirm topic practice progress persists after closing and reopening Schola.
- [ ] Complete a short mock examination and confirm timer and scoring still work.

## Existing data and security

- [ ] Confirm existing topic-completion and study progress remains intact after upgrade.
- [ ] Export a local progress backup.
- [ ] Import the backup and confirm existing completion records remain.
- [ ] Import malformed JSON and confirm it is rejected without data loss.
- [ ] Enter `<script>alert(1)</script>` into a text field and confirm it is displayed as text, not executed.
- [ ] Use keyboard Tab navigation and confirm visible focus.
- [ ] Test at 125% and 150% Windows display scaling.

## Installer and upgrade

- [ ] Install on a clean test machine.
- [ ] Upgrade an existing v1.4.1 installation without deleting local progress.
- [ ] Launch from Start Menu and desktop shortcut.
- [ ] Verify uninstall behavior and document local data retention.
- [ ] Record installer version, Windows version, test account and results.

Do not distribute publicly until npm audit findings, teacher review, privacy/security review and all smoke-test failures are closed.
