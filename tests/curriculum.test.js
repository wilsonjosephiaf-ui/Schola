const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");

const root = path.join(__dirname, "..");
const manifest = JSON.parse(fs.readFileSync(path.join(root, "app", "curriculum-manifest.json"), "utf8"));
const html = fs.readFileSync(path.join(root, "app", "index.html"), "utf8");

function readData() {
  const match = html.match(/const DATA=(\{[\s\S]*?\}), QUIZ=/);
  assert.ok(match, "DATA object must remain embedded in the existing renderer");
  return JSON.parse(match[1]);
}

test("curriculum manifest contains all five existing National 5 subjects", () => {
  assert.deepEqual(Object.keys(manifest.subjects).sort(), [
    "Biology", "Chemistry", "Computing Science", "English", "Mathematics"
  ]);
});

test("manifest contains exactly the existing 67 mapped topics with matching titles", () => {
  const data = readData();
  let total = 0;
  for (const [subject, course] of Object.entries(data)) {
    const entries = manifest.subjects[subject].topics;
    assert.equal(entries.length, course.units.length, subject + " topic count");
    entries.forEach((topic, index) => {
      assert.equal(topic.index, index);
      assert.equal(topic.title, course.units[index].title);
      assert.equal(topic.mappingStatus, "mapped_unverified");
      assert.equal(topic.reviewStatus, "not_reviewed");
    });
    total += entries.length;
  }
  assert.equal(total, 67);
});

test("every subject has a dated official course source and specification edition", () => {
  for (const [subject, course] of Object.entries(manifest.subjects)) {
    assert.match(course.officialCoursePage, /^https:\/\/www\.sqa\.org\.uk\/sqa\/\d+\.html$/);
    assert.ok(course.specification.length > 10, subject + " specification edition");
    assert.equal(course.lastChecked, "2026-12-10");
  }
});

test("curriculum manifest is loaded by the offline renderer and official sources are visible", () => {
  assert.match(html, /curriculum-manifest\.js/);
  assert.match(html, /SCHOLA_CURRICULUM_MANIFEST/);
  assert.match(html, /Official course specifications and resources/);
  assert.match(html, /Reviewer name \(parent or teacher\)/);
});
