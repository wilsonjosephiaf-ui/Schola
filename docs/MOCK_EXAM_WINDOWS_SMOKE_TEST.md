# Windows GUI Smoke-Test Checklist — Mock Examination System

Run on a clean Windows 10/11 x64 test machine after `BUILD_WINDOWS.bat` succeeds. Use a disposable test profile; do not use the only copy of a student's real progress.

## Installation and startup
- [ ] Install `Schola-Setup-1.5.0.exe` using a non-default folder.
- [ ] Launch from the desktop shortcut and Start Menu.
- [ ] Confirm the app opens without a blank screen or DevTools error.
- [ ] Confirm existing subjects, lessons, flashcards and progress still load.

## Subject and paper selection
- [ ] Open Mock examinations from the main navigation.
- [ ] Confirm Mathematics Paper 1 is labelled non-calculator.
- [ ] Confirm Mathematics Paper 2 is labelled calculator permitted.
- [ ] Confirm Biology, Chemistry, English and Computing Science full-course options.
- [ ] Confirm 60-, 75- and 90-minute choices.
- [ ] Confirm every generated paper contains exactly 50 questions.

## Question selection and history
- [ ] Generate two consecutive papers in each of the six modes.
- [ ] Confirm no question IDs repeat between the first two attempts in each mode.
- [ ] Confirm topic coverage is distributed across the course.
- [ ] Simulate pool exhaustion in a test profile and confirm unseen questions are used before recycling.

## Exam runner
- [ ] Answer MCQ, numeric and written questions.
- [ ] Move with Previous/Next and the question palette.
- [ ] Flag and unflag questions; confirm palette states update.
- [ ] Pause and resume; confirm paused time is not deducted.
- [ ] Close/reopen the app during an attempt and resume saved work.
- [ ] Verify 10-minute and 1-minute warnings using a shortened test timer.
- [ ] Verify automatic submission at timeout.

## Marking and reports
- [ ] Check correct and incorrect MCQs.
- [ ] Check equivalent numeric answers, tolerance and required units.
- [ ] Check accepted-answer matching where configured.
- [ ] Self-mark written responses; confirm score bounds.
- [ ] Confirm total marks, percentage, time taken and topic breakdown.
- [ ] Open a weak-topic lesson link and confirm it opens the correct subject/topic.
- [ ] Review every question's answer and explanation.
- [ ] Close/reopen Schola and confirm exam history remains available.

## Regression and data safety
- [ ] Confirm existing lesson progress and flashcard reviews are unchanged.
- [ ] Export a Schola backup and verify mock history/attempt keys are included.
- [ ] Restore a test backup and verify existing progress is retained.
- [ ] Test window resize and minimum supported dimensions.
- [ ] Check for console/runtime errors and missing local script files.

**Release gate:** Do not mark the Windows release complete until all checks are recorded as passed and the dependency security audit has been reviewed.
