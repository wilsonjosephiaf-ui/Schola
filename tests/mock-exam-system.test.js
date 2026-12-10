const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const bank = require('../app/schola-mock-question-bank.js');
const engine = require('../app/schola-mock-engine.js');

const subjects = ['Mathematics', 'Biology', 'Chemistry', 'English', 'Computing Science'];
const counts = Object.fromEntries(subjects.map(s => [s, bank.filter(q => q.subject === s).length]));

test('normalized question bank has stable unique IDs and complete required metadata', () => {
  assert.equal(bank.length, 815);
  assert.equal(new Set(bank.map(q => q.id)).size, bank.length);
  for (const q of bank) {
    for (const key of ['id','subject','topic','topicId','subtopic','difficulty','questionType','marks','question','correctAnswer','stepByStepExplanation']) assert.ok(q[key] !== undefined && q[key] !== '', `${q.id} missing ${key}`);
    assert.ok(['multiple-choice','numeric','short-answer'].includes(q.questionType));
    assert.ok(['easy','medium','challenging'].includes(q.difficulty));
    assert.ok(Number.isInteger(q.marks) && q.marks > 0);
    if (q.subject === 'Mathematics') assert.equal(typeof q.calculatorAllowed, 'boolean');
    if (q.questionType === 'multiple-choice') {
      assert.ok(Array.isArray(q.options) && q.options.length >= 2);
      assert.ok(Number.isInteger(q.correctOptionIndex) && q.correctOptionIndex >= 0 && q.correctOptionIndex < q.options.length);
    }
  }
});

test('every subject has at least 100 questions for two full attempts', () => {
  for (const s of subjects) assert.ok(counts[s] >= 100, `${s} has ${counts[s]}`);
});

test('Mathematics calculator flags create separate 50-question-capable pools', () => {
  const nc = engine.filterPaper(bank, 'Mathematics', 'mathematics-non-calculator');
  const calc = engine.filterPaper(bank, 'Mathematics', 'mathematics-calculator');
  assert.ok(nc.length >= 100);
  assert.ok(calc.length >= 100);
  assert.ok(nc.every(q => q.calculatorAllowed === false));
  assert.ok(calc.every(q => q.calculatorAllowed === true));
});

test('generator creates a 50-question subject-balanced paper with unique IDs', () => {
  for (const subject of subjects) {
    const paper = engine.generateExam({ bank, subject, paper: subject === 'Mathematics' ? 'mathematics-non-calculator' : 'subject', count: 50, random: () => 0.42 });
    assert.equal(paper.questions.length, 50);
    assert.equal(new Set(paper.questions.map(q => q.id)).size, 50);
    assert.ok(Object.keys(paper.topicCounts).length > 1);
    assert.equal(paper.subject, subject);
  }
});

test('two consecutive 50-question attempts do not repeat within any subject or Mathematics paper', () => {
  const modes = subjects.map(subject => subject === 'Mathematics'
    ? ['mathematics-non-calculator', 'mathematics-calculator']
    : ['subject']);
  for (let i = 0; i < subjects.length; i += 1) {
    for (const mode of modes[i]) {
      const subject = subjects[i];
      const first = engine.generateExam({ bank, subject, paper: mode, count: 50, random: () => 0.17 });
      const history = engine.recordAttempt({}, first);
      const second = engine.generateExam({ bank, subject, paper: mode, count: 50, history, random: () => 0.83 });
      assert.equal(second.recycledQuestionIds.length, 0, `${subject} ${mode}`);
      assert.equal(new Set([...first.questions, ...second.questions].map(q => q.id)).size, 100);
    }
  }
});

test('non-repeating history selects unseen questions before recycling', () => {
  const subset = bank.filter(q => q.subject === 'English');
  const first = engine.generateExam({ bank: subset, subject: 'English', count: 50, random: () => 0.31 });
  const history = engine.recordAttempt({}, first);
  const second = engine.generateExam({ bank: subset, subject: 'English', count: 10, history, random: () => 0.73 });
  assert.equal(second.recycledQuestionIds.length, 0);
  assert.equal(new Set([...first.questions, ...second.questions].map(q => q.id)).size, 60);
});

test('pool exhaustion fallback recycles only after unseen questions are exhausted', () => {
  const subset = bank.filter(q => q.subject === 'English');
  const first = engine.generateExam({ bank: subset, subject: 'English', count: 50, random: () => 0.2 });
  const history1 = engine.recordAttempt({}, first);
  const second = engine.generateExam({ bank: subset, subject: 'English', count: 50, history: history1, random: () => 0.8 });
  const history2 = engine.recordAttempt(history1, second);
  assert.equal(second.recycledQuestionIds.length, 0);
  const third = engine.generateExam({ bank: subset, subject: 'English', count: 50, history: history2, random: () => 0.6 });
  assert.equal(third.recycledQuestionIds.length, 30);
  assert.equal(third.questions.length, 50);
});

test('paper mode validation prevents calculator leakage', () => {
  assert.throws(() => engine.filterPaper(bank, 'Biology', 'mathematics-calculator'), /Only Mathematics/);
  assert.throws(() => engine.filterPaper(bank, 'Mathematics', 'subject'), /Choose a Mathematics paper/);
});

test('MCQ, numeric tolerance and written responses are scored safely', () => {
  const mcq = bank.find(q => q.questionType === 'multiple-choice');
  assert.equal(engine.markResponse(mcq, mcq.correctOptionIndex).status, 'correct');
  const numeric = { questionType: 'numeric', correctAnswer: '12.5 cm', requiredUnit: 'cm', marks: 2, tolerance: 0.01 };
  assert.equal(engine.markResponse(numeric, '12.504 cm').earned, 2);
  assert.equal(engine.markResponse(numeric, '12.504').earned, 0);
  assert.equal(engine.markResponse(numeric, '13 cm').earned, 0);
  const structured = { questionType: 'short-answer', correctAnswer: 'mitosis', acceptedAnswers: ['cell division'], marks: 1, autoMarkable: true };
  assert.equal(engine.markResponse(structured, 'CELL DIVISION').earned, 1);
  const written = { questionType: 'short-answer', correctAnswer: 'a developed explanation', marks: 3, autoMarkable: false };
  assert.equal(engine.markResponse(written, 'My explanation').status, 'review-required');
});

test('attempt history update does not mutate existing history', () => {
  const exam = engine.generateExam({ bank, subject: 'Biology', count: 5, random: () => 0.4 });
  const before = { 'subject:Biology': ['old-id'] };
  const after = engine.recordAttempt(before, exam);
  assert.deepEqual(before['subject:Biology'], ['old-id']);
  assert.ok(after['subject:Biology'].includes('old-id'));
  assert.equal(after['subject:Biology'].length, 6);
});

test('question bank JSON and browser module are synchronized', () => {
  const json = JSON.parse(fs.readFileSync(path.join(__dirname, '../content/mock-exams/national5/question-bank.json'), 'utf8'));
  assert.equal(json.questions.length, bank.length);
  assert.equal(json.schemaVersion, 1);
  const html = fs.readFileSync(path.join(__dirname, '../app/index.html'), 'utf8');
  assert.ok(html.includes('schola-mock-question-bank.js'));
  assert.ok(html.includes('schola-mock-engine.js'));
});
