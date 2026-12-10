/* Schola structured content library — v1.5 foundation. No network/API dependency. */
(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  if (root) root.ScholaContentLibrary = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';
  const REQUIRED_ARRAYS = ['learningObjectives', 'keyVocabulary', 'teachingSections', 'workedExamples', 'commonMistakes', 'flashcards', 'practiceQuestions'];
  function validateContentPack(pack) {
    const errors = [];
    if (!pack || typeof pack !== 'object' || Array.isArray(pack)) return { valid: false, errors: ['Content pack must be an object.'] };
    for (const key of ['contentPackVersion', 'subject', 'topicId', 'topicTitle', 'contentId', 'contentVersion', 'authorship']) {
      if (pack[key] === undefined || pack[key] === null || pack[key] === '') errors.push(`Missing required field: ${key}`);
    }
    for (const key of REQUIRED_ARRAYS) {
      if (!Array.isArray(pack[key]) || pack[key].length === 0) errors.push(`${key} must be a non-empty array.`);
    }
    if (pack.authorship && pack.authorship.officialSpecificationVerified === true && pack.authorship.reviewStatus !== 'reviewed') {
      errors.push('Official specification verification requires reviewStatus "reviewed".');
    }
    if (Array.isArray(pack.flashcards)) pack.flashcards.forEach((card, i) => {
      if (!card || typeof card.front !== 'string' || !card.front.trim() || typeof card.back !== 'string' || !card.back.trim()) errors.push(`flashcards[${i}] requires non-empty front and back text.`);
    });
    if (Array.isArray(pack.practiceQuestions)) pack.practiceQuestions.forEach((q, i) => {
      if (!q || typeof q.id !== 'string' || !q.id.trim() || typeof q.question !== 'string' || !q.question.trim() || !Number.isInteger(q.marks) || q.marks < 1) errors.push(`practiceQuestions[${i}] requires an id, question and positive integer marks.`);
    });
    return { valid: errors.length === 0, errors };
  }
  function indexContentPacks(packs) {
    const index = new Map();
    for (const pack of packs || []) {
      const result = validateContentPack(pack);
      if (!result.valid) throw new Error(`Invalid content pack ${pack && pack.contentId ? pack.contentId : '(unknown)'}: ${result.errors.join(' ')}`);
      if (index.has(pack.topicId)) throw new Error(`Duplicate content pack for topic: ${pack.topicId}`);
      index.set(pack.topicId, pack);
    }
    return index;
  }
  function getTopicContent(index, topicId) { return index instanceof Map ? (index.get(topicId) || null) : null; }
  return Object.freeze({ validateContentPack, indexContentPacks, getTopicContent });
});
