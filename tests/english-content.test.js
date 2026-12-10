const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const library = require('../app/schola-content-library.js');
const renderer = require('../app/schola-content-renderer.js');
const root = path.join(__dirname, '..');
const manifest = JSON.parse(fs.readFileSync(path.join(root, 'app', 'curriculum-manifest.json'), 'utf8'));
const topics = manifest.subjects.English.topics;
const dir = path.join(root, 'content', 'national5', 'english');
const packs = topics.map(topic => JSON.parse(fs.readFileSync(path.join(dir, `${topic.id}.json`), 'utf8')));

test('all 10 existing National 5 English topics have exactly one structured pack', () => {
  assert.equal(packs.length, 10);
  const index = library.indexContentPacks(packs);
  assert.equal(index.size, 10);
  for (const topic of topics) assert.ok(library.getTopicContent(index, topic.id));
});

test('English pack IDs, titles and qualification match the existing manifest', () => {
  for (let i=0;i<topics.length;i++) {
    assert.equal(packs[i].topicId, topics[i].id);
    assert.equal(packs[i].topicTitle, topics[i].title);
    assert.equal(packs[i].subject, 'English');
    assert.equal(packs[i].qualification, 'Scottish National 5');
  }
});

test('all English packs pass the Stage 1 validator and remain draft', () => {
  for (const pack of packs) {
    assert.deepEqual(library.validateContentPack(pack), {valid:true, errors:[]}, pack.topicId);
    assert.equal(pack.authorship.reviewStatus, 'draft');
    assert.equal(pack.authorship.officialSpecificationVerified, false);
    assert.equal(pack.curriculumAlignment.status, 'draft_mapping_for_reviewer');
    assert.match(pack.curriculumAlignment.specification, /September 2025 version 6\.0/);
  }
});

test('each English pack includes teaching, examples, flashcards, MCQ, short-answer and extended response', () => {
  for (const pack of packs) {
    assert.ok(pack.learningObjectives.length >= 3, pack.topicId);
    assert.ok(pack.keyVocabulary.length >= 5, pack.topicId);
    assert.ok(pack.teachingSections.length >= 4, pack.topicId);
    assert.ok(pack.workedExamples.length >= 2, pack.topicId);
    assert.ok(pack.commonMistakes.length >= 4, pack.topicId);
    assert.ok(pack.flashcards.length >= 5, pack.topicId);
    assert.ok(pack.practiceQuestions.some(q=>q.type==='mcq'), pack.topicId);
    assert.ok(pack.practiceQuestions.some(q=>q.type==='short-answer'), pack.topicId);
    assert.ok(pack.practiceQuestions.some(q=>q.type==='extended-response'), pack.topicId);
    for (const q of pack.practiceQuestions) {
      assert.ok(q.id && q.question && q.expectedAnswer && q.hint && q.explanation, pack.topicId);
      assert.ok(Number.isInteger(q.marks) && q.marks > 0, pack.topicId);
      if (q.type==='mcq') assert.equal(q.options[q.correctOptionIndex], q.expectedAnswer);
      if (q.type==='extended-response') assert.match(q.markingGuidance,/Self-review/);
    }
  }
});

test('English packs do not claim to cover a specific Scottish set text', () => {
  const pack = packs.find(p=>p.topicId==='english-scottish-set-text-poetry-prose-or-drama');
  assert.ok(pack.selfCheckReport.limitations.some(x=>/exact text selected by their centre/i.test(x)));
  assert.ok(pack.teachingSections.some(s=>/current official Scottish set-text list/i.test(s.body)));
});

test('English extended responses render as saved drafts for self-review, not auto-marked answers', () => {
  const pack = packs.find(p=>p.topicId==='english-discursive-writing');
  const html=renderer.renderMathPack(pack);
  assert.match(html,/data-sch-action="save-extended"/);
  assert.match(html,/data-sch-response-for=/);
  assert.match(html,/Self-review criteria/);
});

test('English renderer creates a complete lesson for every mapped topic', () => {
  for (const pack of packs) {
    const html=renderer.renderMathPack(pack);
    assert.ok(html.includes(`data-content-topic="${pack.topicId}"`));
    assert.ok(html.includes('English • 1.0.0'));
    assert.ok(html.includes('Learning objectives'));
    assert.ok(html.includes('Worked examples'));
  }
});

test('extended English responses save locally for self-review without claiming automatic marks', () => {
  const vm = require('node:vm');
  const source = fs.readFileSync(path.join(root, 'app', 'schola-content-integration.js'), 'utf8');
  const saved = new Map();
  const fakeDocument = {
    head: { appendChild() {} }, createElement() { return {id:'',textContent:''}; },
    createTextNode(value) { return {textContent:value}; },
    addEventListener(type, handler) { this.clickHandler=handler; }, getElementById() { return null; }
  };
  const context = {
    document: fakeDocument,
    localStorage: {getItem(k){return saved.has(k)?saved.get(k):null;},setItem(k,v){saved.set(k,v);}},
    ScholaContentLibrary: library, ScholaContentRenderer: renderer,
    SCHOLA_CONTENT_PACKS: packs, SCHOLA_CURRICULUM_MANIFEST: manifest,
    renderChapter(){return 'legacy';}
  };
  context.window=context;
  vm.runInNewContext(source,context);
  const pack=packs.find(p=>p.topicId==='english-discursive-writing');
  const question=pack.practiceQuestions.find(q=>q.type==='extended-response');
  const input={value:'A developed response with a clear point and supporting example.'};
  const feedback={textContent:''};
  const progressPanel={textContent:''};
  const questionEl={querySelector(selector){if(selector.includes('data-sch-response-for'))return input;if(selector.includes('data-feedback-for'))return feedback;return null;}};
  const chapter={getAttribute(){return pack.topicId;},querySelector(selector){return selector.includes('data-pack-progress')?progressPanel:null;}};
  const button={getAttribute(k){return ({'data-sch-action':'save-extended','data-question-id':question.id})[k];},closest(selector){return selector==='.sch-content-chapter'?chapter:selector==='.sch-content-question'?questionEl:null;}};
  fakeDocument.clickHandler({target:{closest(){return button;}}});
  const state=JSON.parse(saved.get('s4v3_contentQuestionProgress'));
  const record=state[pack.topicId+'|'+question.id];
  assert.equal(record.status,'saved-for-self-review');
  assert.equal(record.maxMarks,0);
  assert.equal(record.earnedMarks,0);
  assert.equal(record.answer,input.value);
  assert.match(feedback.textContent,/Draft saved on this device/);
});
