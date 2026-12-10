# Changelog

## 1.4.1 — Reliability and accessibility hardening

- Fixed manual study logging and removed automatic study-timer startup.
- Escaped saved planner and mock-answer content before HTML rendering.
- Added validated local progress backup export/import.
- Added local storage failure messaging.
- Added keyboard focus styling and accessible navigation labels.
- Restricted Electron top-level navigation to the local application page.
- Corrected Windows build version output and use of `npm ci`.
- Added Node.js automated tests.

## 1.5.0 — Option A structured Mathematics learning release (development)
- Preserved the v1.4.1 source as the immutable baseline and continued in a separate v1.5 work copy.
- Retained the Stage 1 offline content-pack schema and validator.
- Added structured original content for all 14 mapped National 5 Mathematics topics, aligned provisionally to the May 2023 specification, version 3.0.
- Added 95 teaching sections, 80 worked examples, 154 flashcards and 117 topic-linked practice questions.
- Added local Mathematics lesson rendering, vocabulary, examples, misconceptions and draft curriculum references.
- Added interactive flashcard review, MCQ and short-answer checking, hints, feedback, marks and local progress persistence.
- Added original structured content for all 16 mapped National 5 Biology topics, including practical techniques, examples, flashcards and questions.
- Added original structured content for all 14 mapped National 5 Chemistry topics, including formulae, calculations, reactions and practical analysis.
- Added original structured content for all 10 mapped National 5 English topics, including RUAE, critical reading, writing and spoken-language skills.
- Added saved extended-response writing activities for self-review without automatic grading.
- Added original structured content for all 13 mapped National 5 Computing Science topics, including Python, SQL, HTML, CSS and JavaScript examples.
- Added local syntax highlighting with HTML escaping for code examples.
- Expanded the local content registry and renderer integration to all five National 5 subjects (67 topic packs).
- Preserved the original lesson renderer as fallback if a structured content pack is unavailable or invalid.
- Added QA tests for schema, topic mapping, renderer safety, integration, scoring and saved progress.
- No ChatGPT Go account integration, live API calls, API keys or additional AI usage charges are required for Option A.
- This remains a development release: Higher mappings, independent teacher review and Windows GUI/installer validation are outstanding.
