const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");

const root = path.join(__dirname, "..");
const integration = fs.readFileSync(path.join(root, "app", "schola-ai-integration.js"), "utf8");
const html = fs.readFileSync(path.join(root, "app", "index.html"), "utf8");
const clientSource = fs.readFileSync(path.join(root, "app", "schola-ai-client.js"), "utf8");

function harness({ endpoint = "", askTutor = async () => ({ answer: "Live explanation", model: "test-model" }) } = {}) {
  const values = new Map(endpoint ? [["schola_ai_endpoint", endpoint]] : []);
  const nodes = {
    tutorSubject: { value: "Biology" },
    tutorTopic: { value: "0" },
    tutorIntent: { value: "teach" },
    tutorQuestion: { value: "Explain the cell membrane" },
    tutorEndpoint: { value: endpoint },
    tutorAnswer: { textContent: "", style: {}, setAttribute() {}, removeAttribute() {} },
    tutorConnectionStatus: { textContent: "" },
    askTutorBtn: { disabled: false, setAttribute() {}, removeAttribute() {} }
  };
  const window = {
    ScholaAIClient: {
      getDefaultEndpoint: () => "",
      validateEndpoint: value => {
        if (!value.startsWith("https://")) throw new Error("HTTPS required");
        return value;
      },
      askTutor
    },
    location: { protocol: "file:", origin: "null" },
    askLocalTutor: () => { window.localFallbackCalled = true; nodes.tutorAnswer.textContent = "Local guidance"; },
    localFallbackCalled: false
  };
  const localStorage = {
    getItem: key => values.get(key) ?? null,
    setItem: (key, value) => values.set(key, value),
    removeItem: key => values.delete(key)
  };
  const document = { getElementById: id => nodes[id] || null };
  const context = { window, document, localStorage, DATA: { Biology: { units: [{ title: "Cell structure", note: "Membrane note", tip: "Tip", recall: "Recall" }] } }, console };
  vm.runInNewContext(integration, context);
  return { window, nodes, values };
}

test("AI tutor falls back to built-in guidance when no live endpoint is configured", async () => {
  const h = harness();
  await h.window.askLocalTutor();
  assert.equal(h.window.localFallbackCalled, true);
  assert.match(h.nodes.tutorConnectionStatus.textContent, /built-in guided tutor mode/i);
});

test("AI tutor uses the live client and writes its answer as text, not HTML", async () => {
  let request;
  const h = harness({
    endpoint: "https://schola.example/.netlify/functions/tutor",
    askTutor: async (endpoint, payload) => { request = { endpoint, payload }; return { answer: "<b>Step-by-step explanation</b>", model: "test-model" }; }
  });
  await h.window.askLocalTutor();
  assert.equal(request.payload.subject, "Biology");
  assert.equal(request.payload.topic, "Cell structure");
  assert.match(request.payload.notes, /Membrane note/);
  assert.equal(h.nodes.tutorAnswer.textContent, "<b>Step-by-step explanation</b>");
  assert.match(h.nodes.tutorConnectionStatus.textContent, /Live AI tutor connected/);
  assert.equal(h.window.localFallbackCalled, false);
});

test("AI tutor falls back locally when the live service fails", async () => {
  const h = harness({
    endpoint: "https://schola.example/.netlify/functions/tutor",
    askTutor: async () => { throw new Error("Service unavailable"); }
  });
  await h.window.askLocalTutor();
  assert.equal(h.window.localFallbackCalled, true);
  assert.match(h.nodes.tutorConnectionStatus.textContent, /Live AI is unavailable/);
});

test("AI endpoint save validates HTTPS and stores only the endpoint, never an API key", () => {
  const h = harness();
  h.nodes.tutorEndpoint.value = "https://schola.example/.netlify/functions/tutor";
  h.window.saveScholaAIEndpoint();
  assert.equal(h.values.get("schola_ai_endpoint"), "https://schola.example/.netlify/functions/tutor");
  h.nodes.tutorEndpoint.value = "http://remote.example/tutor";
  h.window.saveScholaAIEndpoint();
  assert.match(h.nodes.tutorConnectionStatus.textContent, /HTTPS required/);
});

test("renderer includes AI endpoint controls but never requests an API key", () => {
  assert.match(html, /Secure Schola AI service URL/);
  assert.match(html, /saveScholaAIEndpoint/);
  assert.match(html, /schola-ai-client\.js/);
  assert.match(html, /schola-ai-integration\.js/);
  assert.doesNotMatch(html, /id="openaiApiKey"/i);
  assert.doesNotMatch(clientSource, /OPENAI_API_KEY/);
});
