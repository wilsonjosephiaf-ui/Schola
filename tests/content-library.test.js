const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const library = require('../app/schola-content-library.js');
const packPath = path.join(__dirname, '..', 'content', 'national5', 'mathematics', 'mathematics-surds-and-indices.json');
const pack = JSON.parse(fs.readFileSync(packPath, 'utf8'));

test('starter National 5 content pack is structurally valid', () => {
  assert.deepEqual(library.validateContentPack(pack), { valid: true, errors: [] });
});
test('content pack remains clearly marked as draft and not officially verified', () => {
  assert.equal(pack.authorship.reviewStatus, 'draft');
  assert.equal(pack.authorship.officialSpecificationVerified, false);
});
test('content pack links to the existing v1.4.1 topic ID', () => {
  const manifest = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'app', 'curriculum-manifest.json'), 'utf8'));
  assert.equal(manifest.subjects.Mathematics.topics[0].id, pack.topicId);
});
test('index retrieves content by topic ID', () => {
  const index = library.indexContentPacks([pack]);
  assert.equal(library.getTopicContent(index, pack.topicId).contentId, pack.contentId);
  assert.equal(library.getTopicContent(index, 'missing-topic'), null);
});
test('index rejects duplicate topic packs', () => {
  assert.throws(() => library.indexContentPacks([pack, pack]), /Duplicate content pack/);
});
test('validator rejects falsely verified content without review status', () => {
  const invalid = structuredClone(pack);
  invalid.authorship.officialSpecificationVerified = true;
  invalid.authorship.reviewStatus = 'draft';
  assert.equal(library.validateContentPack(invalid).valid, false);
});
test('validator rejects malformed flashcards and practice questions', () => {
  const invalid = structuredClone(pack);
  invalid.flashcards[0].front = '';
  invalid.practiceQuestions[0].marks = 0;
  const result = library.validateContentPack(invalid);
  assert.equal(result.valid, false);
  assert.ok(result.errors.some(x => x.includes('flashcards[0]')));
  assert.ok(result.errors.some(x => x.includes('practiceQuestions[0]')));
});
