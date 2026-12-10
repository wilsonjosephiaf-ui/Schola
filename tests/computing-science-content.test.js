const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const library = require('../app/schola-content-library.js');
const renderer = require('../app/schola-content-renderer.js');
const root = path.join(__dirname, '..');
const manifest = JSON.parse(fs.readFileSync(path.join(root, 'app', 'curriculum-manifest.json'), 'utf8'));
const topics = manifest.subjects['Computing Science'].topics;
const dir = path.join(root, 'content', 'national5', 'computing-science');
const packs = topics.map(topic => JSON.parse(fs.readFileSync(path.join(dir, `${topic.id}.json`), 'utf8')));

test('all 13 existing National 5 Computing Science topics have exactly one structured pack', () => {
  assert.equal(packs.length, 13);
  const index=library.indexContentPacks(packs);
  assert.equal(index.size,13);
  for (const topic of topics) assert.ok(library.getTopicContent(index,topic.id));
});

test('Computing Science pack IDs, titles and qualification match the manifest', () => {
  for(let i=0;i<topics.length;i++){
    assert.equal(packs[i].topicId,topics[i].id);
    assert.equal(packs[i].topicTitle,topics[i].title);
    assert.equal(packs[i].subject,'Computing Science');
    assert.equal(packs[i].qualification,'Scottish National 5');
  }
});

test('all Computing Science packs pass the Stage 1 validator and remain draft', () => {
  for(const pack of packs){
    assert.deepEqual(library.validateContentPack(pack),{valid:true,errors:[]},pack.topicId);
    assert.equal(pack.authorship.reviewStatus,'draft');
    assert.equal(pack.authorship.officialSpecificationVerified,false);
    assert.equal(pack.curriculumAlignment.status,'draft_mapping_for_reviewer');
  }
});

test('each Computing Science pack includes teaching, examples, flashcards and mixed practice', () => {
  for(const pack of packs){
    assert.ok(pack.learningObjectives.length>=3,pack.topicId);
    assert.ok(pack.keyVocabulary.length>=5,pack.topicId);
    assert.ok(pack.teachingSections.length>=4,pack.topicId);
    assert.ok(pack.workedExamples.length>=2,pack.topicId);
    assert.ok(pack.commonMistakes.length>=4,pack.topicId);
    assert.ok(pack.flashcards.length>=5,pack.topicId);
    assert.ok(pack.practiceQuestions.some(q=>q.type==='mcq'),pack.topicId);
    assert.ok(pack.practiceQuestions.some(q=>q.type==='short-answer'),pack.topicId);
    for(const q of pack.practiceQuestions){
      assert.ok(q.id&&q.question&&q.expectedAnswer&&q.hint&&q.explanation,pack.topicId);
      assert.ok(Number.isInteger(q.marks)&&q.marks>0,pack.topicId);
      if(q.type==='mcq') assert.equal(q.options[q.correctOptionIndex],q.expectedAnswer);
    }
  }
});

test('code examples include Python, SQL, HTML, CSS and JavaScript', () => {
  const examples=packs.flatMap(p=>p.codeExamples||[]);
  assert.ok(examples.some(x=>x.language==='python'));
  assert.ok(examples.some(x=>x.language==='sql'));
  assert.ok(examples.some(x=>x.language==='html'));
  assert.ok(examples.some(x=>x.language==='css'));
  assert.ok(examples.some(x=>x.language==='javascript'));
});

test('syntax highlighter marks keywords, strings, numbers and comments', () => {
  const py=renderer.highlightCode('def greet(name):\n    # welcome\n    return "Hello"','python');
  assert.match(py,/tok-keyword/);
  assert.match(py,/tok-string/);
  assert.match(py,/tok-comment/);
  const sql=renderer.highlightCode('SELECT score FROM Pupil WHERE score > 70;','sql');
  assert.match(sql,/tok-keyword/);
  assert.match(sql,/tok-number/);
});

test('HTML code examples are escaped and CSS ID selectors are not mistaken for comments', () => {
  const html=renderer.highlightCode('<h1>Welcome</h1>','html');
  assert.match(html,/&lt;h1&gt;/);
  assert.doesNotMatch(html,/<h1>/);
  const css=renderer.highlightCode('#main { color: red; }','css');
  assert.doesNotMatch(css,/tok-comment/);
});

test('Computing Science lessons render syntax-highlighted code examples', () => {
  for(const pack of packs){
    const html=renderer.renderMathPack(pack);
    assert.ok(html.includes(`data-content-topic="${pack.topicId}"`));
    if((pack.codeExamples||[]).length){
      assert.match(html,/Code examples/);
      assert.match(html,/sch-content-code/);
      assert.match(html,/tok-keyword/);
    }
  }
});

test('Computing Science code examples cover core Python, SQL and web implementation techniques', () => {
  const examples=packs.flatMap(p=>p.codeExamples||[]);
  assert.ok(examples.length>=9);
  assert.ok(examples.some(x=>x.language==='python'&&/while/.test(x.code)));
  assert.ok(examples.some(x=>x.language==='python'&&/random\.randint/.test(x.code)));
  assert.ok(examples.some(x=>x.language==='sql'&&/JOIN/.test(x.code)));
  assert.ok(examples.some(x=>x.language==='javascript'&&/onmouseover/.test(x.code)&&/onmouseout/.test(x.code)));
});

test('renderer highlights code snippets without executing or injecting them into the page', () => {
  const pack=packs.find(p=>p.topicId==='computing-science-html-css-and-javascript');
  const html=renderer.renderMathPack(pack);
  assert.match(html,/tok-tag/);
  assert.match(html,/tok-keyword/);
  assert.doesNotMatch(html,/<h1>/);
  assert.match(html,/&lt;h1&gt;/);
});

test('all Computing Science code example language labels are supported by the renderer', () => {
  const supported=new Set(['python','sql','html','css','javascript']);
  for(const pack of packs) for(const example of pack.codeExamples||[]) assert.ok(supported.has(example.language),example.language);
});
