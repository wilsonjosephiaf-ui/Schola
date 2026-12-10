/* Schola National 5 mock examination engine — deterministic, offline and profile-local. */
(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  if (root) root.ScholaMockEngine = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';
  const SUBJECTS = ['Mathematics', 'Biology', 'Chemistry', 'English', 'Computing Science'];
  const PAPER_MODES = ['mathematics-non-calculator', 'mathematics-calculator', 'subject'];

  function shuffle(items, random = Math.random) {
    const out = [...items];
    for (let i = out.length - 1; i > 0; i -= 1) {
      const j = Math.floor(random() * (i + 1));
      [out[i], out[j]] = [out[j], out[i]];
    }
    return out;
  }
  function paperKey(subject, paper) {
    return subject === 'Mathematics' ? paper : `subject:${subject}`;
  }
  function filterPaper(bank, subject, paper = 'subject') {
    if (!SUBJECTS.includes(subject)) throw new Error('Choose a valid Schola subject.');
    if (subject === 'Mathematics') {
      if (!['mathematics-non-calculator', 'mathematics-calculator'].includes(paper)) throw new Error('Choose a Mathematics paper.');
      return bank.filter(q => q.subject === subject && q.calculatorAllowed === (paper === 'mathematics-calculator'));
    }
    if (paper !== 'subject') throw new Error('Only Mathematics has calculator and non-calculator papers.');
    return bank.filter(q => q.subject === subject);
  }
  function balancedSelect(candidates, count, random = Math.random) {
    const groups = new Map();
    shuffle(candidates, random).forEach(q => {
      const key = q.topicId || q.topic || 'unmapped';
      if (!groups.has(key)) groups.set(key, []);
      groups.get(key).push(q);
    });
    const topicKeys = shuffle([...groups.keys()], random);
    const chosen = [];
    while (chosen.length < count) {
      let added = false;
      for (const key of topicKeys) {
        const group = groups.get(key);
        if (group.length && chosen.length < count) { chosen.push(group.pop()); added = true; }
      }
      if (!added) break;
    }
    return chosen;
  }
  function generateExam({ bank, subject, paper = 'subject', count = 50, history = {}, random = Math.random }) {
    if (!Array.isArray(bank)) throw new TypeError('The mock question bank must be an array.');
    if (!Number.isInteger(count) || count < 1 || count > 100) throw new Error('Question count must be between 1 and 100.');
    const pool = filterPaper(bank, subject, paper);
    if (pool.length < count) throw new Error(`The ${subject} question pool has ${pool.length} questions; ${count} are required.`);
    const key = paperKey(subject, paper);
    const seen = new Set(Array.isArray(history[key]) ? history[key] : []);
    const unseen = pool.filter(q => !seen.has(q.id));
    const recycled = pool.filter(q => seen.has(q.id));
    const firstPass = balancedSelect(unseen, Math.min(count, unseen.length), random);
    const recycledCount = count - firstPass.length;
    const secondPass = recycledCount ? balancedSelect(recycled, recycledCount, random) : [];
    const questions = shuffle([...firstPass, ...secondPass], random);
    if (questions.length !== count || new Set(questions.map(q => q.id)).size !== count) throw new Error('Could not create a unique examination paper.');
    return {
      subject, paper, count, questions,
      poolSize: pool.length, unseenPoolSize: unseen.length,
      recycledQuestionIds: secondPass.map(q => q.id),
      topicCounts: questions.reduce((acc, q) => { const k = q.topic || q.topicId; acc[k] = (acc[k] || 0) + 1; return acc; }, {})
    };
  }
  function recordAttempt(history, exam) {
    const next = JSON.parse(JSON.stringify(history || {}));
    const key = paperKey(exam.subject, exam.paper);
    const ids = new Set(Array.isArray(next[key]) ? next[key] : []);
    exam.questions.forEach(q => ids.add(q.id));
    next[key] = [...ids];
    return next;
  }
  function normalize(value) {
    return String(value == null ? '' : value).toLowerCase().trim()
      .replace(/[−–]/g, '-').replace(/[£$,]/g, '').replace(/\s+/g, '').replace(/[°]/g, '');
  }
  function numericValue(value) {
    const match = String(value == null ? '' : value).replace(/,/g, '').match(/[-+]?(?:\d+\.?\d*|\.\d+)(?:e[-+]?\d+)?/i);
    return match ? Number(match[0]) : NaN;
  }
  function markResponse(question, response) {
    const raw = response == null ? '' : String(response).trim();
    if (question.questionType === 'multiple-choice') {
      const correct = Number(response) === question.correctOptionIndex || normalize(response) === normalize(question.correctAnswer);
      return { status: correct ? 'correct' : 'incorrect', earned: correct ? question.marks : 0, total: question.marks, autoMarked: true };
    }
    if (question.questionType === 'numeric') {
      const expected = numericValue(question.correctAnswer), actual = numericValue(raw);
      const tolerance = Number.isFinite(question.tolerance) ? question.tolerance : 1e-9;
      const unitsMatch = !question.requiredUnit || normalize(raw).endsWith(normalize(question.requiredUnit));
      const correct = raw !== '' && Number.isFinite(expected) && Number.isFinite(actual) && Math.abs(actual - expected) <= tolerance && unitsMatch;
      return { status: correct ? 'correct' : 'incorrect', earned: correct ? question.marks : 0, total: question.marks, autoMarked: true };
    }
    if (!raw) return { status: 'unanswered', earned: 0, total: question.marks, autoMarked: false, requiresReview: true };
    const accepted = [question.correctAnswer, ...(question.acceptedAnswers || [])].filter(Boolean);
    const exact = accepted.some(answer => normalize(answer) === normalize(raw));
    return { status: exact && question.autoMarkable ? 'correct' : 'review-required', earned: exact && question.autoMarkable ? question.marks : 0, total: question.marks, autoMarked: Boolean(question.autoMarkable), requiresReview: !question.autoMarkable };
  }
  function scoreExam(questions, responses) {
    let earned = 0, total = 0, autoEarned = 0, autoTotal = 0;
    const results = questions.map((q, index) => {
      const response = responses && responses[index] !== undefined ? responses[index] : '';
      const result = markResponse(q, response);
      total += result.total;
      if (result.autoMarked) { autoTotal += result.total; autoEarned += result.earned; earned += result.earned; }
      return { questionId: q.id, topic: q.topic, response, ...result, explanation: q.stepByStepExplanation };
    });
    return { earned, total, percentage: total ? Math.round(earned / total * 100) : 0, autoEarned, autoTotal, results, requiresHumanReview: results.some(r => r.requiresReview) };
  }
  return Object.freeze({ SUBJECTS, PAPER_MODES, shuffle, filterPaper, generateExam, recordAttempt, markResponse, scoreExam, paperKey });
});
