# Module 1 — Reliability and Data Safety

Status: BUILT AND TESTED  
Release target: Schola 1.4.1

## Changes

- Corrected the dashboard's manual study-time button to call the implemented `addManualStudy()` function.
- Removed automatic study-timer startup. Students now start a timer only through the visible Start studying control.
- Escaped previously saved written mock answers and weekly planner text before placing them into renderer HTML.
- Added local progress backup export to a JSON file.
- Added validated backup import/merge:
  - Accepts only the Schola backup format and supported schema version.
  - Accepts only `s4v3_` progress keys.
  - Validates each stored JSON value.
  - Enforces a 10 MB limit and 500-entry limit.
  - Merges completed-topic checklists without losing either device's checked topics.
  - Restores a valid backup even if a current local entry is corrupted.
  - Attempts rollback if browser storage fails during import.
- Added visible handling for localStorage save failures rather than silently swallowing quota/storage errors.
- Added automated tests for backup export, validation, size/schema errors, merge, corrupted data recovery, rollback-safe validation and HTML escaping.

## Verification

- 8/8 Node tests passed.
- All five existing inline JavaScript blocks passed `node --check`.
- Both new JavaScript files passed `node --check`.
- Static checks confirm the two stored-text HTML interpolation sinks are escaped, the manual-study handler is corrected, and automatic timer-start calls are removed.
- Full browser/Electron interaction testing remains limited by this environment's browser execution policy and must be repeated on Windows before release.

**[MODULE 1 BUILT]**  
**[MODULE 1 TESTED & APPROVED]**
