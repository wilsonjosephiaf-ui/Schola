# Schola v1.4.1 — Release Notes

## Included
- Reliability and local progress backup improvements.
- Stored-text HTML escaping.
- Keyboard accessibility and Electron navigation hardening.
- Curriculum source manifest for all 67 mapped National 5 topics.
- Explicit topic mappings for all 50 existing MCQs.
- Safer mock examination validation and scoring.
- Optional secure AI tutor connection through a Netlify server-side function.
- Local tutor fallback when live AI is unavailable.
- Automated Node test suite and deployment/QA documentation.

## Important limitations
- The 67 topics are mapped, not yet fully checked against each current official specification outcome.
- The existing 50 MCQs are a starter bank, not a complete examination question bank.
- Written mock responses are self-marked, not machine-marked.
- Live AI requires a deployed Netlify function and an OpenAI API key stored in Netlify environment variables.
- ChatGPT Go plan sharing is not enabled for Schola; OpenAI's Sign in with ChatGPT plan-sharing is currently limited to participating apps and requires partner onboarding.
- No student account system or central student database is included.
- Windows installer creation and end-to-end desktop testing must be completed on Windows.
- This is a controlled testing/private prototype release, not a public production launch.
