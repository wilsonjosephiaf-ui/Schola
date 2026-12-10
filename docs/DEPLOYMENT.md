# Schola v1.4.1 — Deployment Guide

## Local Windows development

Requirements:
- Windows 10/11 x64.
- Node.js 22 LTS (or a compatible supported LTS release).
- Internet access for `npm ci` and optional live AI service calls.

Steps:
1. Extract the Schola v1.4.1 source ZIP.
2. Open PowerShell or Command Prompt in `Schola_Windows_App_Complete`.
3. Run `npm ci`.
4. Run `npm test`.
5. Run `npm start` to open the Electron app.
6. Use `BUILD_WINDOWS.bat` or run `npm run dist` to create the NSIS installer on Windows.
7. The expected installer output is `dist/Schola-Setup-1.4.1.exe`.

The Windows installer has not been built in this Linux environment because the Windows NSIS toolchain/Wine is unavailable. Build and test it on Windows before distributing it.

## Netlify static app and AI function

The root `netlify.toml` publishes `app/` and deploys `netlify/functions/`.

1. Push the source folder to a Git repository.
2. Connect the repository to Netlify.
3. Confirm Netlify uses the included `netlify.toml`.
4. Add the environment variables described in `.env.example` and `docs/AI_TUTOR_SETUP.md`.
5. Deploy.
6. Test the deployed app and AI function with a non-sensitive test question.

For the Electron desktop app, paste the deployed function URL into the AI Tutor panel. Add `null` to `ALLOWED_ORIGINS` only if the desktop app is calling from its `file://` origin.

## Data and migration notes

- The app remains offline-first and uses localStorage for student progress.
- No server-side student database or account system has been added in this release.
- Existing `s4v3_` progress keys are preserved. The new progress backup format is version 1 and validates before import.
- Curriculum metadata is stored separately in `app/curriculum-manifest.json` and loaded from `app/curriculum-manifest.js`.
- No destructive data migration is required for this release.
- Back up student progress before installing a new build or testing import/export.
- Google Drive backup remains an optional feature in the existing application; test it separately using a non-sensitive account.

## Release scope

This release is suitable for controlled local testing and a private prototype deployment after configuration. It is not yet a public multi-student production release. Public launch requires authentication, durable quotas/rate limits, privacy/consent controls, account deletion/retention controls, academic review of syllabus content, and end-to-end Windows and hosted testing.
