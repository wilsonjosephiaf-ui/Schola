const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const library = require('../app/schola-content-library.js');
const renderer = require('../app/schola-content-renderer.js');
const root = path.join(__dirname, '..');
const manifest = JSON.parse(fs.readFileSync(path.join(root, 'app', 'curriculum-manifest.json'), 'utf8'));
const topics = manifest.subjects.Biology.topics;
const dir = path.join(root, 'content', 'national5', 'biology');
const packs = topics.map(topic => JSON.parse(fs.readFileSync(path.join(dir, `${topic.id}.json`), 'utf8')));

test('all 16 existing National 5 Biology topics have exactly one structured pack', () => {
  assert.equal(packs.length, 16);
  const index = library.indexContentPacks(packs);
  assert.equal(index.size, 16);
  for (const topic of topics) assert.ok(library.getTopicContent(index, topic.id));
});

test('Biology pack IDs and titles match the existing curriculum manifest', () => {
  for (let i=0;i<topics.length;i++) {
    assert.equal(packs[i].topicId, topics[i].id);
    assert.equal(packs[i].topicTitle, topics[i].title);
    assert.equal(packs[i].subject, 'Biology');
    assert.equal(packs[i].qualification, 'Scottish National 5');
  }
});

test('all Biology packs pass the Stage 1 validator and remain draft', () => {
  for (const pack of packs) {
    assert.deepEqual(library.validateContentPack(pack), {valid:true, errors:[]}, pack.topicId);
    assert.equal(pack.authorship.reviewStatus, 'draft');
    assert.equal(pack.authorship.officialSpecificationVerified, false);
    assert.equal(pack.curriculumAlignment.status, 'draft_mapping_for_reviewer');
    assert.match(pack.curriculumAlignment.specification, /June 2026 version 5\.0/);
  }
});

test('each Biology pack includes structured teaching, examples, flashcards and mixed question types', () => {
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

test('Biology practical methods are represented where required by the course content', () => {
  const plant = packs.find(p=>p.topicId==='biology-transport-in-plants');
  const ecology = packs.find(p=>p.topicId==='biology-ecosystems-and-distribution');
  const enzyme = packs.find(p=>p.topicId==='biology-proteins-and-enzymes');
  const respiration = packs.find(p=>p.topicId==='biology-respiration');
  assert.ok(plant.apparatusAndTechniques.some(x=>/potometer/i.test(x)));
  assert.ok(ecology.apparatusAndTechniques.some(x=>/quadrat/i.test(x)));
  assert.ok(ecology.apparatusAndTechniques.some(x=>/transect/i.test(x)));
  assert.ok(enzyme.apparatusAndTechniques.some(x=>/water bath/i.test(x)));
  assert.ok(respiration.apparatusAndTechniques.some(x=>/respirometer/i.test(x)));
});

test('Biology structured renderer safely renders lessons and flashcards', () => {
  for (const pack of packs) {
    const html = renderer.renderMathPack(pack);
    assert.ok(html.includes(`data-content-topic="${pack.topicId}"`));
    assert.ok(html.includes(`${pack.subject} • ${pack.contentVersion}`));
    assert.ok(html.includes('Flashcards — active recall'));
    assert.ok(html.includes('Topic question bank'));
  }
});

test('Biology question IDs are unique and all MCQ keys are valid', () => {
  const ids = packs.flatMap(pack => pack.practiceQuestions.map(q => q.id));
  assert.equal(new Set(ids).size, ids.length);
  for (const pack of packs) for (const q of pack.practiceQuestions) {
    if (q.type === 'mcq') {
      assert.ok(q.options.length >= 3);
      assert.ok(q.correctOptionIndex >= 0 && q.correctOptionIndex < q.options.length);
      assert.equal(q.options[q.correctOptionIndex], q.expectedAnswer);
    }
  }
});

test('photosynthesis and ecology practical technique coverage is present', () => {
  const photosynthesis = packs.find(p=>p.topicId==='biology-photosynthesis-and-energy');
  const ecology = packs.find(p=>p.topicId==='biology-ecosystems-and-distribution');
  assert.ok(photosynthesis.apparatusAndTechniques.some(x=>/photosynthesis rate/i.test(x)));
  assert.ok(ecology.apparatusAndTechniques.some(x=>/paired-statement key/i.test(x)));
  assert.ok(ecology.apparatusAndTechniques.some(x=>/pH meter/i.test(x)));
});
