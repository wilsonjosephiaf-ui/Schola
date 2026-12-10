const test = require("node:test");
const assert = require("node:assert/strict");
const client = require("../app/schola-ai-client.js");

test("AI endpoint requires HTTPS except for localhost development", () => {
  assert.equal(client.validateEndpoint("https://schola.example/.netlify/functions/tutor"), "https://schola.example/.netlify/functions/tutor");
  assert.equal(client.validateEndpoint("http://localhost:8888/.netlify/functions/tutor"), "http://localhost:8888/.netlify/functions/tutor");
  assert.throws(() => client.validateEndpoint("http://schola.example/tutor"), /HTTPS/i);
  assert.throws(() => client.validateEndpoint("https://user:pass@schola.example/tutor"), /credentials/i);
  assert.throws(() => client.validateEndpoint("not a url"), /valid HTTPS/i);
});

test("tutor payload validates required fields, intent and input limits", () => {
  assert.deepEqual(client.validateTutorPayload({
    subject: "Biology", topic: "Cell structure", intent: "teach", question: "Explain this", notes: "Core notes"
  }), {
    subject: "Biology", topic: "Cell structure", intent: "teach", question: "Explain this", notes: "Core notes"
  });
  assert.throws(() => client.validateTutorPayload({ subject: "", topic: "Cell structure" }), /valid subject/i);
  assert.throws(() => client.validateTutorPayload({ subject: "Biology", topic: "Cell structure", intent: "admin" }), /activity/i);
  assert.throws(() => client.validateTutorPayload({ subject: "Biology", topic: "Cell structure", question: "x".repeat(3001) }), /3,000/i);
  assert.throws(() => client.validateTutorPayload({ subject: "Biology", topic: "Cell structure", notes: "x".repeat(5001) }), /topic notes/i);
});

test("AI client posts only the validated learning request and returns the answer", async () => {
  let captured;
  const result = await client.askTutor("https://schola.example/.netlify/functions/tutor", {
    subject: "Chemistry", topic: "Rates of reaction", intent: "simple", question: "Why does heat increase rate?", notes: "Higher temperature increases particle kinetic energy."
  }, {
    timeoutMs: 500,
    fetchImpl: async (url, options) => {
      captured = { url, options, body: JSON.parse(options.body) };
      return { ok: true, json: async () => ({ answer: "Particles move faster and collide more often.", model: "gpt-6.2-sol" }) };
    }
  });
  assert.equal(captured.url, "https://schola.example/.netlify/functions/tutor");
  assert.equal(captured.options.method, "POST");
  assert.equal(captured.options.headers["Content-Type"], "application/json");
  assert.equal(captured.body.subject, "Chemistry");
  assert.equal(result.answer, "Particles move faster and collide more often.");
  assert.equal(result.model, "gpt-6.2-sol");
});

test("AI client surfaces server errors and malformed responses", async () => {
  await assert.rejects(
    client.askTutor("https://schola.example/tutor", { subject: "Biology", topic: "Cells" }, {
      fetchImpl: async () => ({ ok: false, status: 503, json: async () => ({ error: "Service not configured" }) })
    }),
    /Service not configured/
  );
  await assert.rejects(
    client.askTutor("https://schola.example/tutor", { subject: "Biology", topic: "Cells" }, {
      fetchImpl: async () => ({ ok: true, json: async () => ({ answer: "" }) })
    }),
    /did not return a tutor answer/i
  );
});

test("AI client translates request timeout into a learner-friendly message", async () => {
  await assert.rejects(
    client.askTutor("https://schola.example/tutor", { subject: "Biology", topic: "Cells" }, {
      timeoutMs: 10,
      fetchImpl: async () => { const error = new Error("aborted"); error.name = "AbortError"; throw error; }
    }),
    /too long to respond/i
  );
});

test("default endpoint is only inferred for HTTPS-hosted Schola", () => {
  assert.equal(client.getDefaultEndpoint({ protocol: "https:", origin: "https://schola.netlify.app" }), "https://schola.netlify.app/.netlify/functions/tutor");
  assert.equal(client.getDefaultEndpoint({ protocol: "file:", origin: "null" }), "");
});
