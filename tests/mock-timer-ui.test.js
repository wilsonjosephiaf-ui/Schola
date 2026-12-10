const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const timer = require('../app/schola-mock-timer.js');
const root = path.join(__dirname, '..');

test('timer uses an absolute end timestamp and formats remaining time', () => {
  const start = 1_000_000;
  const state = timer.create(60, start);
  assert.equal(timer.remainingMs(state, start + 30_000), 3_570_000);
  assert.equal(timer.format(3_599_000), '59:59');
});

test('pause and resume preserve remaining time without counting paused duration', () => {
  const state = timer.create(60, 1000);
  const paused = timer.pause(state, 11_000);
  assert.equal(paused.paused, true);
  assert.equal(timer.remainingMs(paused, 900_000), 3_590_000);
  const resumed = timer.resume(paused, 900_000);
  assert.equal(resumed.paused, false);
  assert.equal(resumed.endsAt, 4_490_000);
});

test('10-minute and 1-minute warnings fire once and expiry is detected', () => {
  const state = timer.create(60, 0);
  const warning10 = timer.warnings(state, 3_000_000);
  assert.deepEqual(warning10.events, ['10-minute-warning']);
  const warning1 = timer.warnings(warning10.state, 3_540_000);
  assert.deepEqual(warning1.events, ['1-minute-warning']);
  const expired = timer.warnings(warning1.state, 3_600_000);
  assert.equal(expired.expired, true);
  assert.deepEqual(expired.events, []);
});

test('timer rejects invalid duration and does not expire while paused', () => {
  assert.throws(() => timer.create(0), /duration/);
  const paused = timer.pause(timer.create(60, 0), 1_000);
  assert.equal(timer.warnings(paused, 10_000_000).expired, false);
});

test('UI includes question palette, flagging, recovery, warnings, reports and subject shortcuts', () => {
  const ui = fs.readFileSync(path.join(root, 'app/schola-mock-ui.js'), 'utf8');
  const html = fs.readFileSync(path.join(root, 'app/index.html'), 'utf8');
  for (const token of ['schMockPalette','toggleFlag','mockActiveAttempt','beforeunload','10-minute-warning','1 minute remaining','renderReport','mockExamHistory','subjectMockShortcut','data-history-index','data-review-topic']) assert.ok(ui.includes(token), token);
  assert.ok(html.includes('schola-mock-timer.js'));
  assert.ok(html.includes('schola-mock-ui.js'));
});
