# Schola AI Tutor — Integration and Deployment Guide

## What has been built

- `app/schola-ai-client.js`: validates HTTPS endpoints and tutor input, applies request-size limits, timeout handling and response validation.
- `app/schola-ai-integration.js`: connects the existing tutor UI to the secure endpoint and falls back to the built-in guided tutor when live AI is unavailable.
- `netlify/functions/tutor.mjs`: server-side Netlify Function that calls the OpenAI Responses API. The API key is read only from the server environment.
- `netlify.toml`: publishes the offline renderer from `app/` and deploys the `netlify/functions` directory.
- `.env.example`: safe environment-variable template with no credentials.

The default API model is `gpt-6.2-sol`. Change it through the server-side `OPENAI_MODEL` environment variable if needed.

## Deploy the AI service

1. Put the contents of `Schola_Windows_App_Complete` in the root of a private GitHub repository (or configure this folder as the Netlify base directory).
2. Connect the repository to Netlify. The included `netlify.toml` sets the publish directory to `app` and functions directory to `netlify/functions`.
3. In Netlify, open Site configuration / Environment variables and add:
   - `OPENAI_API_KEY` — a project API key created in the OpenAI API Platform.
   - `OPENAI_MODEL` — `gpt-6.2-sol` (optional; this is the default).
   - `ALLOWED_ORIGINS` — the exact deployed site origin, for example `https://your-site.netlify.app`.
   - For the packaged Electron desktop app, add `null` to `ALLOWED_ORIGINS`, separated by a comma, for example `https://your-site.netlify.app,null`.
   - `SCHOLA_RATE_LIMIT_PER_MINUTE` — optional, default 15.
4. Deploy the site.
5. Test the endpoint from the deployed Schola page. For the desktop build, open Grade A Preparation → AI Tutor and paste `https://your-site.netlify.app/.netlify/functions/tutor` into the Secure Schola AI service URL field, then select Save AI connection.
6. Ask a topic question. If the live service is not configured or cannot be reached, Schola will fall back to its built-in guided tutor and show a status message.

## API key and billing

- Never paste an OpenAI API key into the Schola desktop app, HTML, JavaScript, GitHub, or `.env.example`.
- Set the key only as a Netlify environment variable.
- ChatGPT Go subscription usage and API Platform usage have separate billing. The current Netlify proxy uses the OpenAI API, so API usage requires API Platform access and billing/credits.
- The Responses API is used for new integrations. Do not use the retired Assistants API.
- `store: false` is included in the Responses request, but this is not a promise of zero retention under all provider abuse-monitoring or legal policies. Review OpenAI's current API data controls before real student use.

## ChatGPT Go plan-sharing possibility

OpenAI has introduced “Sign in with ChatGPT” and optional ChatGPT-plan usage in a limited set of participating commercial apps. It is not a general-purpose API key and is not automatically available to every independent app. Developers interested in integrating it must use OpenAI's partner/developer interest process and meet the applicable requirements. Schola has not been approved for this programme; therefore this release uses the separately billed API path.

## Security and production limitations

This is an integration-ready prototype, not yet a public multi-student production service.

- The current rate limiter is an in-memory, per-function-instance guard. It is best-effort and is not a durable global limit.
- CORS origin checking is not authentication; non-browser clients can call a public endpoint.
- Before public release, add student authentication, per-user quotas, a durable rate limiter, abuse monitoring, account deletion/retention controls, and a privacy/consent process suitable for the age group and jurisdiction.
- Do not send student names, contact details, school identifiers, sensitive personal data, or confidential school records to the tutor.
- AI answers may be wrong. They must not be represented as official Qualifications Scotland marking or as guaranteed exam predictions.
- The current request sends the selected topic's stored notes and the learner's question. It does not upload files.

## Local automated tests

Run:

```bash
npm test
```

The AI client and Netlify function tests use mocked fetch responses. They do not spend API credits and do not prove that a deployed Netlify endpoint or live API key works.
