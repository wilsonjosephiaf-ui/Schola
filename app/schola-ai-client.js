(function (root, factory) {
  const api = factory();
  if (typeof module === "object" && module.exports) module.exports = api;
  if (root) root.ScholaAIClient = api;
})(typeof window !== "undefined" ? window : globalThis, function () {
  "use strict";

  const MAX_QUESTION_CHARS = 3000;
  const MAX_NOTES_CHARS = 5000;
  const REQUEST_TIMEOUT_MS = 30000;

  function validateEndpoint(value) {
    if (typeof value !== "string" || !value.trim()) {
      throw new Error("Enter your Schola AI service URL first.");
    }
    let url;
    try { url = new URL(value.trim()); }
    catch (_) { throw new Error("Enter a valid HTTPS AI service URL."); }
    const localHost = ["localhost", "127.0.0.1", "::1"].includes(url.hostname);
    if (url.protocol !== "https:" && !(localHost && url.protocol === "http:")) {
      throw new Error("For security, Schola AI must use HTTPS. HTTP is allowed only for localhost testing.");
    }
    if (url.username || url.password) throw new Error("Do not include credentials in the AI service URL.");
    return url.href;
  }

  function validateTutorPayload(payload) {
    if (!payload || typeof payload !== "object") throw new Error("Tutor request is invalid.");
    const question = String(payload.question || "").trim();
    const subject = String(payload.subject || "").trim();
    const topic = String(payload.topic || "").trim();
    const notes = String(payload.notes || "").trim();
    const intent = String(payload.intent || "teach");
    if (!subject || subject.length > 80) throw new Error("Choose a valid subject.");
    if (!topic || topic.length > 160) throw new Error("Choose a valid topic.");
    if (question.length > MAX_QUESTION_CHARS) throw new Error("Your question is too long. Please keep it under 3,000 characters.");
    if (notes.length > MAX_NOTES_CHARS) throw new Error("The topic notes exceed the safe request limit.");
    if (!["simple", "why", "hard", "teach"].includes(intent)) throw new Error("Choose a valid tutor activity.");
    return {
      question: question || "Please teach me this topic and check my understanding.",
      subject, topic, notes, intent
    };
  }

  async function askTutor(endpoint, payload, options = {}) {
    const safeEndpoint = validateEndpoint(endpoint);
    const request = validateTutorPayload(payload);
    const fetchImpl = options.fetchImpl || (typeof fetch === "function" ? fetch.bind(globalThis) : null);
    if (!fetchImpl) throw new Error("This device does not support secure network requests.");
    const controller = new AbortController();
    const timeout = Number.isFinite(options.timeoutMs) ? options.timeoutMs : REQUEST_TIMEOUT_MS;
    const timer = setTimeout(() => controller.abort(), timeout);
    try {
      const response = await fetchImpl(safeEndpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(request),
        signal: controller.signal
      });
      let body;
      try { body = await response.json(); }
      catch (_) { throw new Error("The Schola AI service returned an unreadable response."); }
      if (!response.ok) throw new Error(body && body.error ? String(body.error) : "The Schola AI service is temporarily unavailable.");
      if (!body || typeof body.answer !== "string" || !body.answer.trim()) {
        throw new Error("The Schola AI service did not return a tutor answer.");
      }
      return { answer: body.answer.slice(0, 12000), model: typeof body.model === "string" ? body.model : "configured AI model" };
    } catch (error) {
      if (error && error.name === "AbortError") throw new Error("The AI tutor took too long to respond. Please try again.");
      throw error;
    } finally {
      clearTimeout(timer);
    }
  }

  function getDefaultEndpoint(locationObject) {
    const loc = locationObject || (typeof location !== "undefined" ? location : null);
    if (!loc || loc.protocol !== "https:") return "";
    return new URL("/.netlify/functions/tutor", loc.origin).href;
  }

  return Object.freeze({
    MAX_QUESTION_CHARS, MAX_NOTES_CHARS, REQUEST_TIMEOUT_MS,
    validateEndpoint, validateTutorPayload, askTutor, getDefaultEndpoint
  });
});
