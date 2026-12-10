const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const library = require('../app/schola-content-library.js');
const renderer = require('../app/schola-content-renderer.js');
const root = path.join(__dirname, '..');
const manifest = JSON.parse(fs.readFileSync(path.join(root, 'app', 'curriculum-manifest.json'), 'utf8'));
const topics = manifest.subjects.Chemistry.topics;
const dir = path.join(root, 'content', 'national5', 'chemistry');
const packs = topics.map(topic => JSON.parse(fs.readFileSync(path.join(dir, `${topic.id}.json`), 'utf8')));

test('all 14 existing National 5 Chemistry topics have exactly one structured pack', () => {
  assert.equal(packs.length, 14);
  const index = library.indexContentPacks(packs);
  assert.equal(index.size, 14);
  for (const topic of topics) assert.ok(library.getTopicContent(index, topic.id));
});

test('Chemistry pack IDs, titles and qualification match the manifest', () => {
  for (let i=0;i<topics.length;i++) {
    assert.equal(packs[i].topicId, topics[i].id);
    assert.equal(packs[i].topicTitle, topics[i].title);
    assert.equal(packs[i].subject, 'Chemistry');
    assert.equal(packs[i].qualification, 'Scottish National 5');
  }
});

test('all Chemistry packs pass the Stage 1 validator and remain draft', () => {
  for (const pack of packs) {
    assert.deepEqual(library.validateContentPack(pack), {valid:true, errors:[]}, pack.topicId);
    assert.equal(pack.authorship.reviewStatus, 'draft');
    assert.equal(pack.authorship.officialSpecificationVerified, false);
    assert.equal(pack.curriculumAlignment.status, 'draft_mapping_for_reviewer');
    assert.match(pack.curriculumAlignment.specification, /June 2026 version 5\.0/);
  }
});

test('each Chemistry pack includes teaching, worked examples, flashcards and mixed practice', () => {
  for (const pack of packs) {
    assert.ok(pack.learningObjectives.length >= 3, pack.topicId);
    assert.ok(pack.keyVocabulary.length >= 5, pack.topicId);
    assert.ok(pack.teachingSections.length >= 4, pack.topicId);
    assert.ok(pack.workedExamples.length >= 2, pack.topicId);
    assert.ok(pack.commonMistakes.length >= 4, pack.topicId);
    assert.ok(pack.flashcards.length >= 5, pack.topicId);
    assert.ok(pack.practiceQuestions.some(q=>q.type==='mcq'), pack.topicId);
    assert.ok(pack.practiceQuestions.some(q=>q.type==='short-answer'), pack.topicId);
    for (const q of pack.practiceQuestions) {
      assert.ok(q.id && q.question && q.expectedAnswer && q.hint && q.explanation, pack.topicId);
      assert.ok(Number.isInteger(q.marks) && q.marks > 0, pack.topicId);
      if (q.type==='mcq') assert.equal(q.options[q.correctOptionIndex], q.expectedAnswer);
    }
  }
});

test('Chemistry question IDs are unique across the subject', () => {
  const ids = packs.flatMap(p=>p.practiceQuestions.map(q=>q.id));
  assert.equal(new Set(ids).size, ids.length);
});

test('key chemical formulae and calculations are represented correctly', () => {
  const get = (slug) => packs.find(p=>p.topicId===`chemistry-${slug}`);
  assert.ok(get('rates-of-reaction').workedExamples.some(e=>e.answer==='Rate = 2 cm³ s⁻¹.'));
  assert.ok(get('formulae-and-reacting-quantities').workedExamples.some(e=>e.answer==='n = 1 mol.'));
  assert.ok(get('fertilisers').teachingSections.some(s=>s.body.includes('N₂(g) + 3H₂(g) ⇌ 2NH₃(g)')));
  assert.ok(get('nuclear-chemistry').workedExamples.some(e=>e.answer.includes('²³⁴₉₀Th')));
  assert.ok(get('energy-from-fuels').workedExamples.some(e=>e.answer==='Eₕ = 4180 J.'));
});

test('practical-analysis topic includes apparatus and test techniques', () => {
  const pack = getPack('chemical-analysis');
  assert.ok(pack.apparatusAndTechniques.some(x=>/burette/i.test(x)));
  assert.ok(pack.apparatusAndTechniques.some(x=>/filtration/i.test(x)));
  assert.ok(pack.apparatusAndTechniques.some(x=>/flame tests/i.test(x)));
  assert.ok(pack.apparatusAndTechniques.some(x=>/precipitation/i.test(x)));
});

function getPack(slug) { return packs.find(p=>p.topicId===`chemistry-${slug}`); }

test('Chemistry structured lessons render with subject, flashcards and question-bank controls', () => {
  for (const pack of packs) {
    const html=renderer.renderMathPack(pack);
    assert.ok(html.includes(`data-content-topic="${pack.topicId}"`));
    assert.ok(html.includes('Chemistry • 1.0.0'));
    assert.ok(html.includes('Flashcards — active recall'));
    assert.ok(html.includes('Topic question bank'));
  }
});
