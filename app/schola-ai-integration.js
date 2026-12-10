(function () {
  "use strict";
  const client = window.ScholaAIClient;
  if (!client) throw new Error("Schola AI client did not load.");

  const status = message => {
    const node = document.getElementById("tutorConnectionStatus");
    if (node) node.textContent = message;
  };
  const localEndpoint = () => {
    try { return localStorage.getItem("schola_ai_endpoint") || client.getDefaultEndpoint(window.location); }
    catch (_) { return client.getDefaultEndpoint(window.location); }
  };

  window.saveScholaAIEndpoint = function () {
    const field = document.getElementById("tutorEndpoint");
    const value = (field?.value || "").trim();
    if (!value) {
      try { localStorage.removeItem("schola_ai_endpoint"); } catch (_) {}
      status("Live AI endpoint cleared. Schola will use its built-in guided tutor.");
      return;
    }
    try {
      const safe = client.validateEndpoint(value);
      localStorage.setItem("schola_ai_endpoint", safe);
      if (field) field.value = safe;
      status("Secure AI endpoint saved on this device. Ask a question to test the connection.");
    } catch (error) {
      status(error.message || "The AI endpoint URL is invalid.");
    }
  };

  const localTutor = window.askLocalTutor;
  if (typeof localTutor !== "function") throw new Error("The built-in Schola tutor is unavailable.");

  window.askLocalTutor = async function () {
    const subjectField = document.getElementById("tutorSubject");
    const topicField = document.getElementById("tutorTopic");
    const intentField = document.getElementById("tutorIntent");
    const questionField = document.getElementById("tutorQuestion");
    const output = document.getElementById("tutorAnswer");
    const button = document.getElementById("askTutorBtn");
    const subject = subjectField?.value || "";
    const index = Number(topicField?.value);
    const unit = typeof DATA !== "undefined" && DATA[subject] ? DATA[subject].units[index] : null;
    const endpoint = (document.getElementById("tutorEndpoint")?.value || localEndpoint()).trim();

    if (!endpoint) {
      status("Built-in guided tutor mode: configure a secure HTTPS AI endpoint to enable live AI.");
      return localTutor.apply(this, arguments);
    }
    if (!unit) {
      status("Choose a valid subject and topic before asking the tutor.");
      return;
    }

    if (button) { button.disabled = true; button.setAttribute("aria-busy", "true"); }
    if (output) { output.textContent = "Schola is preparing your explanation…"; output.style.whiteSpace = "pre-wrap"; }
    status("Connecting to the secure Schola AI service…");

    try {
      const result = await client.askTutor(endpoint, {
        subject,
        topic: unit.title,
        intent: intentField?.value || "teach",
        question: questionField?.value || "",
        notes: [unit.note, unit.tip, unit.recall].filter(Boolean).join("\n")
      });
      if (output) {
        output.textContent = result.answer;
        output.style.whiteSpace = "pre-wrap";
      }
      status("Live AI tutor connected • " + result.model + ". Check important facts against your course specification and teacher guidance.");
    } catch (error) {
      status("Live AI is unavailable: " + (error.message || "connection error") + " Showing Schola's built-in topic guidance instead.");
      localTutor.apply(this, arguments);
    } finally {
      if (button) { button.disabled = false; button.removeAttribute("aria-busy"); }
    }
  };
})();
