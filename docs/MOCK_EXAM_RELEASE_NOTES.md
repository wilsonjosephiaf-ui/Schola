# Schola Mock Examination System — Development Release Notes

## Added

- 815-question National 5 mock-specific question bank across Mathematics, Biology, Chemistry, English and Computing Science.
- Two Mathematics paper modes with strict `calculatorAllowed` filtering.
- Fixed 50-question, topic-balanced paper generation.
- Unseen-first randomisation and profile-specific question history.
- 60-, 75- and 90-minute exam options with 10-minute/1-minute warnings and timeout submission.
- Pause/resume, active attempt recovery, question palette and review flags.
- MCQ, numeric tolerance/unit checks, optional accepted-answer matching and manual written-response marking.
- Saved detailed exam history, topic breakdown, weak-topic lesson links and question explanations.
- Main navigation and subject-page entry points.

## Preserved

- Existing National 5 lesson content and topic IDs.
- Existing flashcards and practice-question data.
- Existing `s4v3_` local progress namespace and backup integration.
- Existing `mockResults` aggregate history, which is supplemented rather than replaced.

## Important academic limitations

- The source curriculum manifest is National 5 only; Higher is not covered by this release.
- New questions are original Schola practice questions, not official past-paper questions or marking instructions.
- All question records remain draft pending qualified subject-teacher review.
- English and other open-ended written responses are self-marked; no automatic essay grading is claimed.
- The displayed performance band is a Schola practice indicator, not an official grade boundary or predicted award.
