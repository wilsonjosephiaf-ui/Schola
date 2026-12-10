const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const library = require('../app/schola-content-library.js');
const root = path.join(__dirname, '..');
const manifest = JSON.parse(fs.readFileSync(path.join(root, 'app', 'curriculum-manifest.json'), 'utf8'));
const dir = path.join(root, 'content', 'national5', 'mathematics');
const topics = manifest.subjects.Mathematics.topics;
const packs = topics.map(topic => JSON.parse(fs.readFileSync(path.join(dir, `${topic.id}.json`), 'utf8')));

test('all 14 mapped National 5 Mathematics topics have exactly one structured content pack', () => {
  assert.equal(packs.length, 14);
  const index = library.indexContentPacks(packs);
  assert.equal(index.size, topics.length);
  for (const topic of topics) assert.ok(library.getTopicContent(index, topic.id));
});

test('every Mathematics pack matches its stable manifest topic ID and title', () => {
  for (let i = 0; i < topics.length; i++) {
    assert.equal(packs[i].topicId, topics[i].id);
    assert.equal(packs[i].topicTitle, topics[i].title);
    assert.equal(packs[i].subject, 'Mathematics');
    assert.equal(packs[i].qualification, 'Scottish National 5');
  }
});

test('all Mathematics packs pass the Stage 1 content-library validator', () => {
  for (const pack of packs) assert.deepEqual(library.validateContentPack(pack), { valid: true, errors: [] }, pack.topicId);
});

test('all Mathematics packs remain draft and not officially verified', () => {
  for (const pack of packs) {
    assert.equal(pack.authorship.reviewStatus, 'draft');
    assert.equal(pack.authorship.officialSpecificationVerified, false);
    assert.equal(pack.curriculumAlignment.status, 'draft_mapping_for_reviewer');
  }
});

test('each Mathematics pack has substantive teaching, worked examples, flashcards and questions', () => {
  for (const pack of packs) {
    assert.ok(pack.learningObjectives.length >= 3, pack.topicId);
    assert.ok(pack.keyVocabulary.length >= 4, pack.topicId);
    assert.ok(pack.teachingSections.length >= 4, pack.topicId);
    assert.ok(pack.workedExamples.length >= 3, pack.topicId);
    assert.ok(pack.commonMistakes.length >= 3, pack.topicId);
    assert.ok(pack.flashcards.length >= 6, pack.topicId);
    assert.ok(pack.practiceQuestions.length >= 4, pack.topicId);
    for (const example of pack.workedExamples) {
      assert.ok(example.prompt && Array.isArray(example.steps) && example.steps.length >= 2 && example.answer && example.check, pack.topicId);
    }
  }
});

test('all question and flashcard IDs are unique across Mathematics', () => {
  const questionIds = packs.flatMap(p => p.practiceQuestions.map(q => q.id));
  assert.equal(new Set(questionIds).size, questionIds.length);
  for (const pack of packs) {
    for (const q of pack.practiceQuestions) {
      assert.ok(q.id && q.question && q.expectedAnswer && q.explanation);
      assert.ok(Number.isInteger(q.marks) && q.marks > 0);
    }
  }
});

test('specification mapping identifies the May 2023 version 3.0 source without claiming approval', () => {
  for (const pack of packs) {
    assert.match(pack.curriculumAlignment.specification, /May 2023, version 3\.0/);
    assert.match(pack.curriculumAlignment.sourceUrl, /n5-course-spec-mathematics\.pdf/);
  }
});

test('key worked numerical results in the new Mathematics packs are internally consistent', () => {
  const byId = Object.fromEntries(packs.map(p => [p.topicId, p]));
  const get = (topic, prompt) => byId[topic].workedExamples.find(e => e.prompt === prompt);
  assert.equal(get('mathematics-fractions-percentages-and-finance', 'A jacket costs £80 and is reduced by 15%. Find the sale price.').steps.at(-1), 'Multiply the original price by 0.85: £80 × 0.85 = £68.');
  assert.equal(get('mathematics-completing-the-square', 'Solve x² + 4x − 5 = 0 by completing the square.').steps.at(-1), 'Therefore x = 1 or x = −5.');
  assert.equal(get('mathematics-pythagoras-and-3d-problems', 'Find the space diagonal of a cuboid measuring 3 cm by 4 cm by 12 cm.').steps.at(-1), 'Space diagonal = √(5² + 12²) = √169 = 13 cm.');
  assert.equal(get('mathematics-trigonometry-and-bearings', 'Find the third side c when a=5 cm, b=7 cm and included angle C=60°.').steps.at(-1), 'c = √39 ≈ 6.24 cm.');
});

test('the Mathematics content index lists every mapped topic exactly once', () => {
  const index = JSON.parse(fs.readFileSync(path.join(dir, 'index.json'), 'utf8'));
  assert.equal(index.topicCount, topics.length);
  assert.deepEqual(index.packs.map(p => p.topicId), topics.map(t => t.id));
});

const contentRenderer = require('../app/schola-content-renderer.js');

test('structured lesson renderer creates a complete lesson for each Mathematics pack', () => {
  for (const pack of packs) {
    const html = contentRenderer.renderMathPack(pack);
    assert.match(html, new RegExp(`data-content-topic="${pack.topicId}"`));
    assert.match(html, /Learning objectives/);
    assert.match(html, /Worked examples/);
    assert.match(html, /Common mistakes and corrections/);
    assert.match(html, /Draft learning content/);
  }
});

test('structured lesson renderer escapes content rather than interpreting it as HTML', () => {
  const copy = structuredClone(packs[0]);
  copy.topicTitle = '<img src=x onerror=alert(1)>';
  copy.teachingSections[0].body = '<script>alert(1)</script>';
  const html = contentRenderer.renderMathPack(copy);
  assert.ok(!html.includes('<img src=x'));
  assert.ok(!html.includes('<script>alert'));
  assert.ok(html.includes('&lt;img src=x onerror=alert(1)&gt;'));
  assert.ok(html.includes('&lt;script&gt;alert(1)&lt;/script&gt;'));
});

test('structured renderer rejects a pack without a subject or teaching sections', () => {
  assert.throws(() => contentRenderer.renderMathPack({ subject: 'Biology' }), /valid structured Schola content pack/);
});

test('browser integration replaces Mathematics lessons and preserves fallback for other subjects', () => {
  const vm = require('node:vm');
  const integrationSource = fs.readFileSync(path.join(root, 'app', 'schola-content-integration.js'), 'utf8');
  const fakeDocument = { head: { appendChild(node) { this.lastStyle = node; } }, createElement() { return { id: '', textContent: '' }; }, addEventListener(type, handler) { this.clickHandler = handler; }, getElementById() { return null; } };
  const biologyPacks = manifest.subjects.Biology.topics.map(topic => JSON.parse(fs.readFileSync(path.join(root, 'content', 'national5', 'biology', `${topic.id}.json`), 'utf8')));
  const chemistryPacks = manifest.subjects.Chemistry.topics.map(topic => JSON.parse(fs.readFileSync(path.join(root, 'content', 'national5', 'chemistry', `${topic.id}.json`), 'utf8')));
  const englishPacks = manifest.subjects.English.topics.map(topic => JSON.parse(fs.readFileSync(path.join(root, 'content', 'national5', 'english', `${topic.id}.json`), 'utf8')));
  const computingPacks = manifest.subjects['Computing Science'].topics.map(topic => JSON.parse(fs.readFileSync(path.join(root, 'content', 'national5', 'computing-science', `${topic.id}.json`), 'utf8')));
  const allPacks = [...packs, ...biologyPacks, ...chemistryPacks, ...englishPacks, ...computingPacks];
  const context = {
    document: fakeDocument,
    ScholaContentLibrary: library,
    ScholaContentRenderer: contentRenderer,
    SCHOLA_CONTENT_PACKS: allPacks,
    SCHOLA_CURRICULUM_MANIFEST: manifest,
    renderChapter(subject, unit, index) { return `legacy:${subject}:${index}`; },
    renderSubjectPage(subject) { this.renderedSubject = subject; return 'subject-rendered'; }
  };
  context.window = context;
  vm.runInNewContext(integrationSource, context, { filename: 'schola-content-integration.js' });
  const mathHtml = context.renderChapter('Mathematics', {}, 0);
  assert.ok(mathHtml.includes('data-content-topic="mathematics-surds-and-indices"'));
  assert.ok(context.renderChapter('Biology', {}, 0).includes('data-content-topic="biology-cell-structure"'));
  assert.ok(context.renderChapter('Chemistry', {}, 0).includes('data-content-topic="chemistry-rates-of-reaction"'));
  assert.ok(context.renderChapter('English', {}, 0).includes('data-content-topic="english-understanding-explicit-and-implicit-meaning"'));
  assert.ok(context.renderChapter('Computing Science', {}, 0).includes('data-content-topic="computing-science-development-process-and-analysis"'));
  assert.equal(context.renderChapter('History', {}, 0), 'legacy:History:0');
  assert.equal(context.SCHOLA_CONTENT_INTEGRATION_STATUS.ready, true);
  assert.equal(context.SCHOLA_CONTENT_INTEGRATION_STATUS.loadedPackCount, 67);
  assert.ok(fakeDocument.head.lastStyle.textContent.includes('.sch-content-chapter'));
  assert.equal(context.renderSubjectPage('Mathematics'), 'subject-rendered');
  assert.equal(context.renderedSubject, 'Mathematics');
});

test('each topic has a validated MCQ and short-answer practice, with hints and explanations', () => {
  for (const pack of packs) {
    assert.ok(pack.practiceQuestions.some(q => q.type === 'mcq'), pack.topicId);
    assert.ok(pack.practiceQuestions.some(q => q.type === 'short-answer'), pack.topicId);
    for (const q of pack.practiceQuestions) {
      assert.ok(q.hint && q.explanation, `${pack.topicId}:${q.id}`);
      if (q.type === 'mcq') {
        assert.ok(Array.isArray(q.options) && q.options.length >= 3);
        assert.ok(Number.isInteger(q.correctOptionIndex));
        assert.ok(q.correctOptionIndex >= 0 && q.correctOptionIndex < q.options.length);
      }
    }
  }
});

test('answer normalisation accepts common presentation differences without ignoring units', () => {
  assert.equal(contentRenderer.isAnswerCorrect('  1 / 8 ', { expectedAnswer: '1/8' }), true);
  assert.equal(contentRenderer.isAnswerCorrect('£688', { expectedAnswer: '688' }), true);
  assert.equal(contentRenderer.isAnswerCorrect('67.4°', { expectedAnswer: '≈67.4°' }), true);
  assert.equal(contentRenderer.isAnswerCorrect('15 m', { expectedAnswer: '15 cm' }), false);
});

test('lesson renderer exposes interactive flashcards, hints, MCQ and short-answer controls', () => {
  for (const pack of packs) {
    const html = contentRenderer.renderMathPack(pack);
    assert.match(html, /Flashcards — active recall/);
    assert.match(html, /Topic question bank/);
    assert.match(html, /data-sch-action="card-rate"/);
    assert.match(html, /data-sch-action="hint"/);
    assert.match(html, /data-sch-action="mcq"/);
    assert.match(html, /data-sch-action="short-check"/);
  }
});

test('content integration records flashcard ratings and question scores in existing backup-compatible storage', () => {
  const vm = require('node:vm');
  const integrationSource = fs.readFileSync(path.join(root, 'app', 'schola-content-integration.js'), 'utf8');
  const saved = new Map();
  const fakeDocument = {
    head: { appendChild() {} },
    createElement() { return { id: '', textContent: '', setAttribute() {}, appendChild() {} }; },
    createTextNode(value) { return { textContent: value }; },
    addEventListener(type, handler) { this.clickHandler = handler; },
    getElementById() { return null; }
  };
  const context = {
    document: fakeDocument,
    localStorage: { getItem(k) { return saved.has(k) ? saved.get(k) : null; }, setItem(k,v) { saved.set(k,v); } },
    scholaCloudLocalChange() {},
    ScholaContentLibrary: library,
    ScholaContentRenderer: contentRenderer,
    SCHOLA_CONTENT_PACKS: packs,
    SCHOLA_CURRICULUM_MANIFEST: manifest,
    renderChapter(subject, unit, index) { return `legacy:${subject}:${index}`; },
    renderSubjectPage(subject) { this.renderedSubject = subject; return 'subject-rendered'; }
  };
  context.window = context;
  vm.runInNewContext(integrationSource, context);

  const pack = packs[0];
  const mcq = pack.practiceQuestions.find(q => q.type === 'mcq');
  const optionButtons = mcq.options.map((_, i) => ({ disabled: false, attrs: { 'data-option-index': String(i) }, classList: { add() {} }, getAttribute(k) { return this.attrs[k]; } }));
  const progressPanel = { textContent: '' };
  const feedback = { textContent: '', classList: { toggle() {} }, querySelector() { return null; }, appendChild() {} };
  const questionEl = { querySelector(selector) { return selector.includes('data-feedback-for') ? feedback : null; }, querySelectorAll() { return optionButtons; } };
  const chapter = { getAttribute() { return pack.topicId; }, querySelector(selector) { return selector.includes('data-pack-progress') ? progressPanel : null; } };
  const mcqButton = { disabled: false, getAttribute(k) { return ({ 'data-sch-action': 'mcq', 'data-question-id': mcq.id, 'data-option-index': '0' })[k]; }, closest(selector) { return selector === '.sch-content-chapter' ? chapter : selector === '.sch-content-question' ? questionEl : null; } };
  fakeDocument.clickHandler({ target: { closest() { return mcqButton; } } });
  const questionProgress = JSON.parse(saved.get('s4v3_contentQuestionProgress'));
  assert.equal(questionProgress[pack.topicId + '|' + mcq.id].status, 'correct');
  assert.equal(questionProgress[pack.topicId + '|' + mcq.id].earnedMarks, mcq.marks);
  assert.match(progressPanel.textContent, /Saved or answered 1 of/);

  const cardButton = { getAttribute(k) { return ({ 'data-sch-action': 'card-rate', 'data-card-index': '0', 'data-rating': 'known' })[k]; }, closest(selector) { return selector === '.sch-content-chapter' ? chapter : null; } };
  fakeDocument.clickHandler({ target: { closest() { return cardButton; } } });
  const cardProgress = JSON.parse(saved.get('s4v3_contentFlashcardReviews'));
  assert.equal(cardProgress[pack.topicId + '|0'].rating, 'known');
});

test('local content registry is loaded in curriculum order and all integration scripts are included', () => {
  const vm = require('node:vm');
  const registrySource = fs.readFileSync(path.join(root, 'app', 'schola-content-packs.js'), 'utf8');
  const registryContext = {};
  registryContext.window = registryContext;
  vm.runInNewContext(registrySource, registryContext);
  const biologyTopics = manifest.subjects.Biology.topics;
  const chemistryTopics = manifest.subjects.Chemistry.topics;
  const englishTopics = manifest.subjects.English.topics;
  const computingTopics = manifest.subjects['Computing Science'].topics;
  assert.equal(registryContext.SCHOLA_CONTENT_PACKS.length, topics.length + biologyTopics.length + chemistryTopics.length + englishTopics.length + computingTopics.length);
  assert.deepEqual(Array.from(registryContext.SCHOLA_CONTENT_PACKS, p => p.topicId), [...topics, ...biologyTopics, ...chemistryTopics, ...englishTopics, ...computingTopics].map(t => t.id));
  const html = fs.readFileSync(path.join(root, 'app', 'index.html'), 'utf8');
  const order = ['schola-content-library.js', 'schola-content-packs.js', 'schola-content-renderer.js', 'schola-content-integration.js'].map(file => html.indexOf(file));
  assert.ok(order.every(i => i >= 0));
  assert.ok(order.every((value, i) => i === 0 || value > order[i - 1]));
});
