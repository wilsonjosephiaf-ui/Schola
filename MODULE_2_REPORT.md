# Module 2 — Accessibility and Electron Shell

Status: BUILT AND TESTED  
Release target: Schola 1.4.1

## Changes

- Added accessible names and titles for icon-only navigation buttons.
- Added `aria-current="page"` to the active navigation item and kept it synchronised as views change.
- Added accessible names to search and personal-notes controls.
- Added visible keyboard focus styling, reduced-motion support and forced-colors focus handling.
- Added Electron `will-navigate` protection so the packaged renderer cannot navigate away from its local application page. External HTTP(S) pop-up links continue to open in the system browser.
- Aligned `package.json`, `package-lock.json`, README and Windows build output to version 1.4.1.
- Changed Windows dependency installation to `npm ci`.
- Added the `npm test` command and release changelog.

## Verification

- 12 tests passed when Module 2 was completed.
- Node syntax checks passed for `main.js`, all inline scripts and all new renderer scripts.
- Static tests cover accessible nav names, focus/reduced-motion CSS, Electron navigation guard and version/build metadata consistency.
- Full Windows runtime and assistive-technology testing remain required before release.

**[MODULE 2 BUILT]**  
**[MODULE 2 TESTED & APPROVED]**
