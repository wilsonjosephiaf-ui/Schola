import test from "node:test";
import assert from "node:assert/strict";

const { handler } = await import("../netlify/functions/tutor.mjs");
const ORIGIN = "https://schola-test.netlify.app";
const originalFetch = global.fetch;
const originalEnv = {
  ALLOWED_ORIGINS: process.env.ALLOWED_ORIGINS,
  OPENAI_API_KEY: process.env.OPENAI_API_KEY,
  OPENAI_MODEL: process.env.OPENAI_MODEL,
  SCHOLA_RATE_LIMIT_PER_MINUTE: process.env.SCHOLA_RATE_LIMIT_PER_MINUTE
};

function setEnv(values = {}) {
  process.env.ALLOWED_ORIGINS = values.allowedOrigins ?? ORIGIN;
  process.env.OPENAI_API_KEY = values.apiKey ?? "test-api-key";
  process.env.OPENAI_MODEL = values.model ?? "gpt-6.2-sol";
  process.env.SCHOLA_RATE_LIMIT_PER_MINUTE = String(values.rateLimit ?? 15);
}
function event({ method = "POST", origin = ORIGIN, ip = "192.0.2.1", body } = {}) {
  return {
    httpMethod: method,
    headers: { origin, "x-nf-client-connection-ip": ip },
    body: body === undefined ? JSON.stringify({
      subject: "Biology", topic: "Cell structure", intent: "teach",
      question: "What does the cell membrane do?", notes: "It controls movement into and out of the cell."
    }) : body
  };
}
function restoreEnv() {
  for (const [key, value] of Object.entries(originalEnv)) {
    if (value === undefined) delete process.env[key];
    else process.env[key] = value;
  }
  global.fetch = originalFetch;
}

test("Netlify tutor handles CORS preflight for an allow-listed origin", async () => {
  setEnv();
  const result = await handler(event({ method: "OPTIONS" }));
  assert.equal(result.statusCode, 204);
  assert.equal(result.headers["Access-Control-Allow-Origin"], ORIGIN);
  assert.equal(result.headers["Access-Control-Allow-Methods"], "POST, OPTIONS");
  assert.equal(result.body, "");
  restoreEnv();
});

test("Netlify tutor rejects an unapproved origin before calling the provider", async () => {
  setEnv();
  let called = false;
  global.fetch = async () => { called = true; throw new Error("must not call"); };
  const result = await handler(event({ origin: "https://evil.example" }));
  assert.equal(result.statusCode, 403);
  assert.equal(called, false);
  restoreEnv();
});

test("Netlify tutor validates request body and rejects oversized input", async () => {
  setEnv();
  const badJson = await handler(event({ body: "{" }));
  assert.equal(badJson.statusCode, 400);
  const large = await handler(event({ body: "x".repeat(12_001) }));
  assert.equal(large.statusCode, 413);
  restoreEnv();
});

test("Netlify tutor calls Responses API with server-side key and returns safe text", async () => {
  setEnv();
  let captured;
  global.fetch = async (url, options) => {
    captured = { url, options, body: JSON.parse(options.body) };
    return new Response(JSON.stringify({
      output: [{ type: "message", content: [{ type: "output_text", text: "The membrane controls what enters and leaves the cell." }] }]
    }), { status: 200, headers: { "Content-Type": "application/json" } });
  };
  const result = await handler(event({ ip: "192.0.2.20" }));
  assert.equal(result.statusCode, 200);
  assert.equal(captured.url, "https://api.openai.com/v1/responses");
  assert.equal(captured.options.headers.Authorization, "Bearer test-api-key");
  assert.equal(captured.body.model, "gpt-6.2-sol");
  assert.equal(captured.body.store, false);
  assert.match(captured.body.instructions, /Scottish National 5 students/);
  const payload = JSON.parse(result.body);
  assert.match(payload.answer, /membrane controls/);
  assert.equal(payload.model, "gpt-6.2-sol");
  assert.equal(result.body.includes("test-api-key"), false);
  restoreEnv();
});

test("Netlify tutor reports missing API configuration without exposing secrets", async () => {
  setEnv({ apiKey: "" });
  delete process.env.OPENAI_API_KEY;
  const result = await handler(event({ ip: "192.0.2.21" }));
  assert.equal(result.statusCode, 503);
  assert.match(JSON.parse(result.body).error, /not been configured/i);
  restoreEnv();
});

test("Netlify tutor enforces a per-instance request limit", async () => {
  setEnv({ rateLimit: 1 });
  global.fetch = async () => new Response(JSON.stringify({
    output: [{ type: "message", content: [{ type: "output_text", text: "A short answer." }] }]
  }), { status: 200, headers: { "Content-Type": "application/json" } });
  const first = await handler(event({ ip: "192.0.2.30" }));
  const second = await handler(event({ ip: "192.0.2.30" }));
  assert.equal(first.statusCode, 200);
  assert.equal(second.statusCode, 429);
  restoreEnv();
});

test("Netlify tutor converts provider rate limits to a controlled service error", async () => {
  setEnv();
  global.fetch = async () => new Response(JSON.stringify({ error: { message: "limit" } }), { status: 429 });
  const result = await handler(event({ ip: "192.0.2.40" }));
  assert.equal(result.statusCode, 503);
  assert.match(JSON.parse(result.body).error, /busy|usage limit/i);
  restoreEnv();
});

test("Netlify tutor permits the Electron file origin only when explicitly allow-listed", async () => {
  setEnv({ allowedOrigins: ORIGIN + ",null" });
  global.fetch = async () => new Response(JSON.stringify({
    output: [{ type: "message", content: [{ type: "output_text", text: "Desktop test answer." }] }]
  }), { status: 200, headers: { "Content-Type": "application/json" } });
  const result = await handler(event({ origin: "null", ip: "192.0.2.50" }));
  assert.equal(result.statusCode, 200);
  assert.equal(result.headers["Access-Control-Allow-Origin"], "null");
  restoreEnv();
});

test("Netlify tutor rejects unsupported HTTP methods", async () => {
  setEnv();
  const result = await handler(event({ method: "GET", ip: "192.0.2.51" }));
  assert.equal(result.statusCode, 405);
  restoreEnv();
});
