# Module 3 — Curriculum and Content Integrity

Status: BUILT AND TESTED  
Release target: Schola 1.4.1

## Changes

- Added `app/curriculum-manifest.json` and its offline browser companion `app/curriculum-manifest.js`.
- Preserved the existing 67 topic records exactly; no topic content was silently replaced.
- Added subject-level official course-page URL, specification edition, check date and awarding-body metadata.
- Added topic-level mapping/review status. All 67 topics begin as `mapped_unverified` and `not_reviewed`.
- Updated the Mathematics and Chemistry course links to the current official course overview pages located during the 10 December 2026 check.
- Added official subject source links to the Grade A syllabus review panel.
- Added a required reviewer-name field and local review records containing reviewer, timestamp, specification edition and official source URL.
- Changed dashboard wording to "Topics reviewed" and "Syllabus mapping and review" to avoid implying official awarding-body verification.
- Added `docs/CURRICULUM_REVIEW.md` with the source register and topic review procedure.

## Official-source notes

Qualifications Scotland replaced SQA on 1 February 2026. Current course pages continue to be hosted on the SQA domain; the manifest records the current awarding body and preserves the official page URLs. The 2026-27 Chemistry and Biology course pages list June 2026 specifications; Mathematics and Computing Science list May 2023 specifications; English lists September 2025.

## Verification

- Automated tests confirm all five subjects and all 67 original topics are present and unchanged.
- Automated tests confirm every topic is initially unverified/unreviewed.
- Automated tests confirm dated official course-page metadata is present.
- All 16 tests in the full suite passed after this module.
- This module adds provenance and review tracking; it does not claim the 67 topics have already been academically checked line-by-line.

**[MODULE 3 BUILT]**  
**[MODULE 3 TESTED & APPROVED]**
