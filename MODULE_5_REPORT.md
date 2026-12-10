# Module 5 — Secure AI Tutor Integration

Status: BUILT AND AUTOMATED-TESTED; DEPLOYMENT CONFIGURATION REQUIRED  
Release target: Schola 1.4.1

## Changes

- Added `app/schola-ai-client.js` with HTTPS endpoint validation, input limits, timeout handling and response validation.
- Added `app/schola-ai-integration.js` to connect the existing tutor UI to the live service and retain the local guided tutor as a fallback.
- Updated the tutor panel with a secure service URL field, connection status, topic selection and a personal-data warning.
- The renderer stores only the service URL; it never requests or stores an OpenAI API key.
- Added `netlify/functions/tutor.mjs`, a server-side Netlify function using the OpenAI Responses API.
- The API key is read from the server environment variable `OPENAI_API_KEY`.
- The function validates origin, HTTP method, request size, subject, topic, question length and tutor intent; it has timeout handling, controlled provider errors and a best-effort per-instance rate limiter.
- The Responses request uses `store: false`, a capped output length and a National 5 tutor instruction set.
- Added `netlify.toml`, `.env.example`, `.gitignore` and `docs/AI_TUTOR_SETUP.md`.
- Default model is `gpt-6.2-sol`, configurable with `OPENAI_MODEL`.

## Security and deployment limitations

- The endpoint is not yet deployed and no API key was supplied. Therefore no live OpenAI call has been made.
- The rate limiter is in-memory per function instance and is not a durable global quota.
- CORS allow-listing is not authentication. The current endpoint is suitable for private prototype testing only until student authentication, durable per-user quotas and abuse controls are added.
- API Platform usage is billed separately from ChatGPT Go.
- OpenAI's Sign in with ChatGPT / plan-sharing feature is limited to participating partner apps. Schola has not been approved; the docs explain the partner-interest route. This release therefore uses the separately billed API integration.
- The app sends the learner's question and selected topic notes to the configured endpoint. Students are warned not to submit personal information.

## Verification

- 43/43 automated tests passed.
- Tests use mocked network responses and verify endpoint validation, payload limits, timeout, fallback, CORS, origin allow-list, desktop `null` origin, request size, missing key, model selection, `store: false`, rate limit and provider error handling.
- JavaScript and Netlify function syntax checks pass.
- No API key is present in the renderer or `.env.example`.

**[MODULE 5 BUILT]**  
**[MODULE 5 TESTED & APPROVED — DEPLOYMENT CONFIGURATION PENDING]**
