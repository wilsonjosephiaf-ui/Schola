# Schola National 5 — reusable content authoring prompt

Create original learning content for Schola using the supplied subject, topic ID, topic title and source material.

Requirements:
1. Follow the supplied official course specification/source for scope. Do not infer unlisted syllabus requirements. Flag uncertainty and provide the exact source section/page where possible.
2. Write in clear, supportive British English for a Scottish National 5 learner. Explain specialist vocabulary.
3. Produce: learning objectives; prerequisite knowledge; sequenced teaching sections; key vocabulary; at least two fully worked examples with every step; common mistakes and corrections; 8–12 active-recall flashcards; 8–12 original practice questions with marks, expected answers and marking guidance; a short revision prompt.
4. Questions must be original. Do not copy or closely paraphrase past papers, commercial question banks, Knowunity uploads or textbook exercises. Do not label questions as official.
5. Check calculations, units, terminology and answer keys. Include a final self-check report and flag any uncertainty for human review.
6. Output valid JSON matching the Schola content-pack structure. Use the exact existing topicId supplied. Set `authorship.reviewStatus` to `draft` and `officialSpecificationVerified` to `false`. Never claim official verification yourself.
7. Do not invent citations. Separate facts supported by supplied sources from explanatory examples you authored.

Input fields:
- Qualification: Scottish National 5
- Academic session: 2026–27 (confirm current session before production)
- Subject: [SUBJECT]
- Topic ID: [EXACT MANIFEST ID]
- Topic title: [EXACT MANIFEST TITLE]
- Official source excerpts/references: [PASTE RELEVANT SOURCE DETAILS]
- Existing Schola note: [PASTE CURRENT NOTE]
