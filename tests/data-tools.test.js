const test = require("node:test");
const assert = require("node:assert/strict");
const tools = require("../app/schola-data-tools.js");

class MemoryStorage {
  constructor(seed = {}) { this.data = new Map(Object.entries(seed)); }
  get length() { return this.data.size; }
  key(index) { return [...this.data.keys()][index] ?? null; }
  getItem(key) { return this.data.has(key) ? this.data.get(key) : null; }
  setItem(key, value) { this.data.set(String(key), String(value)); }
  removeItem(key) { this.data.delete(key); }
}

test("backup exports only Schola progress keys and preserves JSON values", () => {
  const storage = new MemoryStorage({
    "s4v3_done": JSON.stringify({ Biology: [0, 1] }),
    "s4v3_studentName": JSON.stringify("Student"),
    "schola_google_client_id": "public-client-id"
  });
  const backup = tools.createBackup(storage, "2026-12-10T12:00:00.000Z");
  assert.equal(backup.format, tools.FORMAT);
  assert.deepEqual(Object.keys(backup.data).sort(), ["s4v3_done", "s4v3_studentName"]);
  assert.equal(JSON.parse(backup.data.s4v3_studentName), "Student");
});

test("backup validation rejects unsupported keys and malformed stored JSON", () => {
  const invalidKey = { format: tools.FORMAT, schemaVersion: 1, app: tools.APP_NAME, data: { "api_key": '"secret"' } };
  assert.throws(() => tools.validateBackup(invalidKey), /unsupported data key/i);
  const invalidJson = { format: tools.FORMAT, schemaVersion: 1, app: tools.APP_NAME, data: { "s4v3_notes": "{broken" } };
  assert.throws(() => tools.validateBackup(invalidJson), /corrupted progress data/i);
});

test("backup validation rejects wrong schema and oversized data", () => {
  assert.throws(() => tools.validateBackup({ format: tools.FORMAT, schemaVersion: 99, app: tools.APP_NAME, data: {} }), /not supported/i);
  const huge = "x".repeat(tools.MAX_BACKUP_BYTES + 1);
  assert.throws(() => tools.validateBackup({ format: tools.FORMAT, schemaVersion: 1, app: tools.APP_NAME, data: { "s4v3_notes": JSON.stringify(huge) } }), /invalid value|10 MB/i);
});

test("restore merges completed topics and imports matching values", () => {
  const storage = new MemoryStorage({
    "s4v3_done": JSON.stringify({ Biology: [0], Chemistry: [1] }),
    "s4v3_notes_Biology": JSON.stringify("old notes")
  });
  const backup = {
    format: tools.FORMAT, schemaVersion: 1, app: tools.APP_NAME,
    data: {
      "s4v3_done": JSON.stringify({ Biology: [1], Mathematics: [2] }),
      "s4v3_notes_Biology": JSON.stringify("restored notes")
    }
  };
  const result = tools.restoreBackup(storage, backup);
  assert.equal(result.imported, 2);
  assert.deepEqual(JSON.parse(storage.getItem("s4v3_done")), {
    Biology: [0, 1], Chemistry: [1], Mathematics: [2]
  });
  assert.equal(JSON.parse(storage.getItem("s4v3_notes_Biology")), "restored notes");
});

test("restore rejects a malformed backup without changing existing progress", () => {
  const storage = new MemoryStorage({ "s4v3_done": JSON.stringify({ Biology: [0] }) });
  const before = storage.getItem("s4v3_done");
  assert.throws(() => tools.restoreBackup(storage, {
    format: tools.FORMAT, schemaVersion: 1, app: tools.APP_NAME,
    data: { "s4v3_done": "{broken" }
  }));
  assert.equal(storage.getItem("s4v3_done"), before);
});

test("HTML escaping protects stored student text", () => {
  assert.equal(tools.escapeHtml('<img src=x onerror="alert(1)">'), "&lt;img src=x onerror=&quot;alert(1)&quot;&gt;");
});

test("export refuses corrupted local progress instead of creating a misleading backup", () => {
  const storage = new MemoryStorage({ "s4v3_planner": "{broken" });
  assert.throws(() => tools.createBackup(storage), /corrupted/i);
});

test("restore can repair a corrupted local entry using a valid backup", () => {
  const storage = new MemoryStorage({ "s4v3_notes_Biology": "{broken" });
  const backup = {
    format: tools.FORMAT, schemaVersion: 1, app: tools.APP_NAME,
    data: { "s4v3_notes_Biology": JSON.stringify("recovered notes") }
  };
  tools.restoreBackup(storage, backup);
  assert.equal(JSON.parse(storage.getItem("s4v3_notes_Biology")), "recovered notes");
});
