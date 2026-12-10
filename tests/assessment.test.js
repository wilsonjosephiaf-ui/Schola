const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const assessment = require("../app/schola-assessment.js");

const root = path.join(__dirname, "..");
const html = fs.readFileSync(path.join(root, "app", "index.html"), "utf8");
function readDataAndQuiz() {
  const dataMatch = html.match(/const DATA=(\{[\s\S]*?\}), QUIZ=/);
  const quizMatch = html.match(/, QUIZ=(\[[\s\S]*?\]), TOPICS=/);
  assert.ok(dataMatch && quizMatch);
  return { data: JSON.parse(dataMatch[1]), quiz: JSON.parse(quizMatch[1]) };
}

test("all 50 MCQs map explicitly to an existing topic in the correct subject", () => {
  const { data, quiz } = readDataAndQuiz();
  assert.equal(quiz.length, 50);
  for (const question of quiz) {
    assert.ok(data[question.subject], "known subject for " + question.id);
    assert.ok(Number.isInteger(question.topicIndex), "explicit topic index for " + question.id);
    assert.ok(data[question.subject].units[question.topicIndex], "topic index exists for " + question.id);
  }
});

test("mock settings accept supported selections and reject invalid values", () => {
  const subjects = ["Mathematics", "Biology"];
  const terms = ["Term 1 – Foundation", "Term 2 – Build and apply", "Term 3 – Consolidate"];
  assert.deepEqual(
    assessment.validateMockSettings({ subject: "Biology", term: "All", count: "20", duration: "30" }, subjects, terms),
    { subject: "Biology", term: "All", count: 20, duration: 30 }
  );
  assert.throws(() => assessment.validateMockSettings({ subject: "Unknown", term: "All", count: 10, duration: 30 }, subjects, terms), /valid subject/i);
  assert.throws(() => assessment.validateMockSettings({ subject: "Biology", term: "Term 9", count: 10, duration: 30 }, subjects, terms), /valid term/i);
  assert.throws(() => assessment.validateMockSettings({ subject: "Biology", term: "All", count: 999, duration: 30 }, subjects, terms), /10, 20 or 30/i);
  assert.throws(() => assessment.validateMockSettings({ subject: "Biology", term: "All", count: 10, duration: 7 }, subjects, terms), /time limit/i);
});

test("topic resolver rejects absent and out-of-range topic metadata", () => {
  const units = [{ title: "One" }, { title: "Two" }];
  assert.equal(assessment.resolveTopic({ topicIndex: 1 }, units).title, "Two");
  assert.equal(assessment.resolveTopic({ topicIndex: 2 }, units), null);
  assert.equal(assessment.resolveTopic({}, units), null);
});

test("Fisher-Yates shuffle preserves every item and uses injected randomness", () => {
  const shuffled = assessment.shuffle([1, 2, 3, 4], () => 0);
  assert.deepEqual([...shuffled].sort(), [1, 2, 3, 4]);
  assert.deepEqual(shuffled, [2, 3, 4, 1]);
  assert.deepEqual(assessment.shuffle("not an array"), []);
});

test("mock scoring calculates mixed MCQ and written marks with safe bounds", () => {
  const questions = [
    { type: "mcq", marks: 1, correct: 1 },
    { type: "written", marks: 2 },
    { type: "written", marks: 2 }
  ];
  const result = assessment.scoreMock(questions, {
    0: { choice: 1 },
    1: { selfMark: 1 },
    2: { selfMark: 9 }
  });
  assert.deepEqual(result, { earned: 4, total: 5, pct: 80 });
});

test("mock scoring treats invalid and unanswered responses as zero and rejects empty exams", () => {
  assert.deepEqual(
    assessment.scoreMock([{ type: "mcq", marks: 1, correct: 0 }, { type: "written", marks: 2 }], { 0: { choice: 8 }, 1: { selfMark: -1 } }),
    { earned: 0, total: 3, pct: 0 }
  );
  assert.throws(() => assessment.scoreMock([], {}), /no examination questions/i);
});

test("renderer uses explicit question mapping and guards scoring/input handlers", () => {
  assert.match(html, /ScholaAssessment\.resolveTopic\(q,DATA\[s\]\.units\)/);
  assert.match(html, /validateMockSettings/);
  assert.match(html, /Complete the written-response self-marking/);
  assert.match(html, /Only \"\+actualCount\+\" questions are currently available/);
  assert.match(html, /q\.type!=="written"\|\|!Number\.isInteger\(mark\)/);
  assert.match(html, /schola-assessment\.js/);
});
