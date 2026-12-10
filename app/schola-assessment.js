(function (root, factory) {
  const api = factory();
  if (typeof module === "object" && module.exports) module.exports = api;
  if (root) root.ScholaAssessment = api;
})(typeof window !== "undefined" ? window : globalThis, function () {
  "use strict";

  function validateMockSettings(settings, subjects, terms) {
    const allowedSubjects = ["All subjects", ...subjects];
    const allowedTerms = ["All", ...terms];
    const count = Number(settings && settings.count);
    const duration = Number(settings && settings.duration);
    if (!allowedSubjects.includes(settings && settings.subject)) {
      throw new Error("Choose a valid subject for the practice examination.");
    }
    if (!allowedTerms.includes(settings && settings.term)) {
      throw new Error("Choose a valid term for the practice examination.");
    }
    if (![10, 20, 30].includes(count)) {
      throw new Error("Choose 10, 20 or 30 questions.");
    }
    if (![20, 30, 45, 60].includes(duration)) {
      throw new Error("Choose a supported time limit.");
    }
    return { subject: settings.subject, term: settings.term, count, duration };
  }

  function resolveTopic(question, units) {
    if (!question || !Array.isArray(units) || !Number.isInteger(question.topicIndex)) return null;
    if (question.topicIndex < 0 || question.topicIndex >= units.length) return null;
    return units[question.topicIndex] || null;
  }

  function shuffle(items, random = Math.random) {
    const output = Array.isArray(items) ? [...items] : [];
    for (let i = output.length - 1; i > 0; i -= 1) {
      const j = Math.floor(random() * (i + 1));
      [output[i], output[j]] = [output[j], output[i]];
    }
    return output;
  }

  function scoreMock(questions, responses) {
    if (!Array.isArray(questions) || questions.length === 0) {
      throw new Error("There are no examination questions to score.");
    }
    const answerMap = responses && typeof responses === "object" ? responses : {};
    let total = 0;
    let earned = 0;
    questions.forEach((question, index) => {
      const marks = Number.isInteger(question.marks) && question.marks > 0 ? question.marks : 1;
      total += marks;
      const response = answerMap[index] || {};
      if (question.type === "mcq") {
        if (Number.isInteger(response.choice) && response.choice === question.correct) earned += marks;
      } else if (question.type === "written") {
        const mark = Number.isInteger(response.selfMark) ? response.selfMark : 0;
        earned += Math.min(marks, Math.max(0, mark));
      }
    });
    return { earned, total, pct: Math.round((earned / total) * 100) };
  }

  return Object.freeze({ validateMockSettings, resolveTopic, shuffle, scoreMock });
});
