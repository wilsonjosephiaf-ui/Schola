/* Connect validated local content packs to the existing topic view and local progress store. */
(function (root) {
  'use strict';
  if (!root || !root.document) return;
  const library = root.ScholaContentLibrary;
  const renderer = root.ScholaContentRenderer;
  const packs = root.SCHOLA_CONTENT_PACKS;
  if (!library || !renderer || !Array.isArray(packs)) {
    root.SCHOLA_CONTENT_INTEGRATION_STATUS = { ready: false, reason: 'Content library assets are unavailable; original lesson renderer remains active.' };
    return;
  }
  let index;
  try { index = library.indexContentPacks(packs); }
  catch (error) {
    root.SCHOLA_CONTENT_INTEGRATION_STATUS = { ready: false, reason: String(error && error.message || error) };
    return;
  }
  const originalRenderChapter = root.renderChapter;
  if (typeof originalRenderChapter !== 'function') {
    root.SCHOLA_CONTENT_INTEGRATION_STATUS = { ready: false, reason: 'Original lesson renderer was not found; fallback remains active.' };
    return;
  }
  function topicIdFor(subject, indexValue) {
    const subjectManifest = root.SCHOLA_CURRICULUM_MANIFEST && root.SCHOLA_CURRICULUM_MANIFEST.subjects && root.SCHOLA_CURRICULUM_MANIFEST.subjects[subject];
    const topic = subjectManifest && Array.isArray(subjectManifest.topics) ? subjectManifest.topics[indexValue] : null;
    return topic && topic.id || null;
  }
  function getPack(topicId) { return topicId ? library.getTopicContent(index, topicId) : null; }
  function questionFor(topicId, questionId) {
    const pack = getPack(topicId);
    return pack && pack.practiceQuestions.find(item => item.id === questionId) || null;
  }
  function readState(key) {
    try { const value = root.localStorage.getItem('s4v3_' + key); return value ? JSON.parse(value) : {}; }
    catch (_) { return {}; }
  }
  function writeState(key, value) {
    try {
      root.localStorage.setItem('s4v3_' + key, JSON.stringify(value));
      if (typeof root.scholaCloudLocalChange === 'function') root.scholaCloudLocalChange();
      return true;
    } catch (_) { return false; }
  }
  function refreshTopicProgress(chapter) {
    if (!chapter) return;
    const topicId = chapter.getAttribute('data-content-topic');
    const pack = getPack(topicId);
    const target = chapter.querySelector('[data-pack-progress]');
    if (!pack || !target) return;
    const progress = readState('contentQuestionProgress');
    const entries = pack.practiceQuestions.map(q => progress[topicId + '|' + q.id]).filter(Boolean);
    const scored = entries.filter(entry => Number(entry.maxMarks || 0) > 0);
    const earned = scored.reduce((sum, entry) => sum + Number(entry.earnedMarks || 0), 0);
    const available = scored.reduce((sum, entry) => sum + Number(entry.maxMarks || 0), 0);
    target.textContent = `Saved or answered ${entries.length} of ${pack.practiceQuestions.length} activities • ${earned}/${available} auto-marked marks. Extended responses are self-reviewed.`;
    const reviews = readState('contentFlashcardReviews');
    pack.flashcards.forEach((_, cardIndex) => {
      const state = reviews[topicId + '|' + cardIndex];
      const status = chapter.querySelector(`[data-card-status="${cardIndex}"]`);
      if (status && state) status.textContent = state.rating === 'known' ? 'Marked known' : 'Marked for review';
    });
  }
  function recordQuestion(chapter, question, response, correct) {
    const topicId = chapter.getAttribute('data-content-topic');
    const progress = readState('contentQuestionProgress');
    const key = topicId + '|' + question.id;
    const previous = progress[key] || {};
    progress[key] = {
      status: correct ? 'correct' : 'review',
      answer: String(response == null ? '' : response).slice(0, 180),
      earnedMarks: correct ? question.marks : 0,
      maxMarks: question.marks,
      attempts: Number(previous.attempts || 0) + 1,
      updatedAt: new Date().toISOString()
    };
    writeState('contentQuestionProgress', progress);
    refreshTopicProgress(chapter);
  }
  function feedbackFor(questionEl, question, correct) {
    const feedback = questionEl.querySelector(`[data-feedback-for="${question.id}"]`);
    if (!feedback) return;
    feedback.textContent = correct
      ? `Correct — ${question.marks}/${question.marks} marks. ${question.explanation}`
      : `Review this answer. Expected answer: ${question.expectedAnswer}. ${question.explanation}`;
    feedback.classList.toggle('is-correct', !!correct);
    feedback.classList.toggle('is-review', !correct);
    let reset = feedback.querySelector('button[data-sch-action="reset-question"]');
    if (!reset) {
      reset = root.document.createElement('button');
      reset.type = 'button'; reset.textContent = 'Try again'; reset.setAttribute('data-sch-action', 'reset-question');
      reset.setAttribute('data-question-id', question.id);
      feedback.appendChild(root.document.createTextNode(' ')); feedback.appendChild(reset);
    }
  }
  function submitMCQ(chapter, questionEl, question, optionIndex) {
    const correct = Number(optionIndex) === Number(question.correctOptionIndex);
    recordQuestion(chapter, question, question.options[Number(optionIndex)], correct);
    questionEl.querySelectorAll('[data-sch-action="mcq"]').forEach(button => {
      button.disabled = true;
      if (Number(button.getAttribute('data-option-index')) === Number(question.correctOptionIndex)) button.classList.add('is-answer');
    });
    feedbackFor(questionEl, question, correct);
  }
  function submitExtended(chapter, questionEl, question) {
    const input = questionEl.querySelector(`[data-sch-response-for="${question.id}"]`);
    const response = input ? input.value.trim() : '';
    const feedback = questionEl.querySelector(`[data-feedback-for="${question.id}"]`);
    if (!response) { if (feedback) feedback.textContent = 'Write a response before saving.'; if (input) input.focus(); return; }
    const topicId = chapter.getAttribute('data-content-topic');
    const progress = readState('contentQuestionProgress');
    const key = topicId + '|' + question.id;
    const previous = progress[key] || {};
    progress[key] = { status: 'saved-for-self-review', answer: response.slice(0, 5000), earnedMarks: 0, maxMarks: 0, attempts: Number(previous.attempts || 0) + 1, updatedAt: new Date().toISOString() };
    writeState('contentQuestionProgress', progress);
    refreshTopicProgress(chapter);
    if (feedback) feedback.textContent = `Draft saved on this device. Review it against the criteria shown above. ${question.explanation}`;
  }
  function submitShort(chapter, questionEl, question) {
    const input = questionEl.querySelector(`[data-sch-answer-for="${question.id}"]`);
    const response = input ? input.value.trim() : '';
    if (!response) {
      const feedback = questionEl.querySelector(`[data-feedback-for="${question.id}"]`);
      if (feedback) feedback.textContent = 'Enter an answer before checking it.';
      if (input) input.focus();
      return;
    }
    const correct = renderer.isAnswerCorrect(response, question);
    recordQuestion(chapter, question, response, correct);
    if (input) input.disabled = true;
    const button = questionEl.querySelector('[data-sch-action="short-check"]');
    if (button) button.disabled = true;
    feedbackFor(questionEl, question, correct);
  }
  function handleClick(event) {
    const button = event.target && event.target.closest ? event.target.closest('[data-sch-action]') : null;
    if (!button) return;
    const action = button.getAttribute('data-sch-action');
    const chapter = button.closest('.sch-content-chapter');
    if (!chapter) return;
    const topicId = chapter.getAttribute('data-content-topic');
    if (action === 'card-rate') {
      const cardIndex = Number(button.getAttribute('data-card-index'));
      if (!Number.isInteger(cardIndex) || cardIndex < 0) return;
      const reviews = readState('contentFlashcardReviews');
      reviews[topicId + '|' + cardIndex] = { rating: button.getAttribute('data-rating') === 'known' ? 'known' : 'again', reviewedAt: new Date().toISOString() };
      writeState('contentFlashcardReviews', reviews);
      const status = chapter.querySelector(`[data-card-status="${cardIndex}"]`);
      if (status) status.textContent = reviews[topicId + '|' + cardIndex].rating === 'known' ? 'Marked known' : 'Marked for review';
      return;
    }
    const questionId = button.getAttribute('data-question-id');
    const question = questionFor(topicId, questionId);
    const questionEl = button.closest('.sch-content-question');
    if (!question || !questionEl) return;
    if (action === 'hint') {
      const hint = questionEl.querySelector(`[data-hint-for="${questionId}"]`);
      if (!hint) return;
      hint.hidden = !hint.hidden;
      button.textContent = hint.hidden ? 'Show hint' : 'Hide hint';
      button.setAttribute('aria-expanded', String(!hint.hidden));
    } else if (action === 'mcq') {
      if (button.disabled) return;
      submitMCQ(chapter, questionEl, question, button.getAttribute('data-option-index'));
    } else if (action === 'short-check') {
      if (button.disabled) return;
      submitShort(chapter, questionEl, question);
    } else if (action === 'save-extended') {
      submitExtended(chapter, questionEl, question);
    } else if (action === 'reset-question') {
      const input = questionEl.querySelector(`[data-sch-answer-for="${questionId}"]`);
      if (input) { input.disabled = false; input.value = ''; }
      questionEl.querySelectorAll('[data-sch-action="mcq"]').forEach(option => { option.disabled = false; option.classList.remove('is-answer'); });
      const check = questionEl.querySelector('[data-sch-action="short-check"]');
      if (check) check.disabled = false;
      const feedback = questionEl.querySelector(`[data-feedback-for="${questionId}"]`);
      if (feedback) feedback.textContent = '';
      button.remove();
    }
  }
  root.SCHOLA_CONTENT_INDEX = index;
  root.renderChapter = function (subject, unit, unitIndex) {
    const topicId = topicIdFor(subject, unitIndex);
    const pack = topicId ? getPack(topicId) : null;
    if (pack) return renderer.renderMathPack(pack);
    return originalRenderChapter(subject, unit, unitIndex);
  };
  const originalRenderSubjectPage = root.renderSubjectPage;
  if (typeof originalRenderSubjectPage === 'function') {
    root.renderSubjectPage = function (...args) {
      const result = originalRenderSubjectPage.apply(this, args);
      const container = root.document.getElementById('subjectPageContent');
      if (container) container.querySelectorAll('.sch-content-chapter').forEach(refreshTopicProgress);
      return result;
    };
  }
  root.document.addEventListener('click', handleClick);
  root.SCHOLA_CONTENT_INTEGRATION_STATUS = {
    ready: true,
    loadedPackCount: index.size,
    integratedSubjects: Array.from(new Set(packs.map(pack => pack.subject))),
    fallback: 'Existing lesson renderer remains active for subjects/topics without a structured pack.',
    progressStorage: 'Existing Schola backup-compatible s4v3_ local storage namespace.'
  };
  const style = root.document.createElement('style');
  style.id = 'schola-structured-content-styles';
  style.textContent = `
    .sch-content-chapter{max-width:100%;overflow-wrap:anywhere}
    .sch-content-banner p{margin-top:8px;font-size:13px}
    .sch-content-section{background:var(--panel,#fff);border:1px solid var(--line,#e5e7eb);border-radius:14px;padding:16px;margin:12px 0}
    .sch-content-section h3{margin:0 0 10px;font-size:17px}
    .sch-content-section p,.sch-content-section li{line-height:1.72}
    .sch-content-mathtext{font-family:Cambria Math,STIX Two Math,Georgia,serif;white-space:normal;overflow-wrap:anywhere}
    .sch-content-vocabulary{display:flex;gap:6px;flex-wrap:wrap}
    .sch-content-keyword{display:inline-block;background:#edf1ff;color:#2348aa;border-radius:8px;padding:6px 9px;font-size:13px}
    .sch-content-example{background:#f5f8f5;border-left:4px solid #16834a;border-radius:10px;padding:14px;margin:12px 0}
    .sch-content-example h4{margin:0 0 9px}
    .sch-content-mistake{background:#fff9ed;border:1px solid #f0dfbd;border-radius:10px;padding:12px;margin:9px 0}
    .sch-content-mistake p{margin:5px 0 10px}
    .sch-content-card{border:1px solid var(--line,#ddd);border-radius:10px;padding:11px;margin:8px 0;background:var(--surface,#fff)}
    .sch-content-card summary{cursor:pointer;font-weight:650;line-height:1.5}
    .sch-content-card-answer{padding-top:9px}
    .sch-content-card-actions,.sch-content-answer-row,.sch-content-options{display:flex;gap:8px;flex-wrap:wrap;margin-top:8px}
    .sch-content-card-actions button,.sch-content-answer-row button,.sch-content-option,.sch-content-hint-toggle,.sch-content-feedback button{border:1px solid var(--line,#d5d9e2);border-radius:9px;padding:8px 11px;background:var(--surface,#fff);cursor:pointer}
    .sch-content-card-actions button:hover,.sch-content-option:hover{border-color:var(--blue,#315bd6)}
    .sch-content-card-status{font-size:12px;color:var(--muted,#666);align-self:center}
    .sch-content-question{border:1px solid var(--line,#ddd);border-radius:12px;padding:13px;margin:12px 0}
    .sch-content-question-head{display:flex;justify-content:space-between;gap:10px;color:var(--muted,#666);font-size:12px}
    .sch-content-answer-label{display:block;margin-top:10px;font-size:13px}
    .sch-content-answer-row input{flex:1;min-width:160px;border:1px solid var(--line,#ccc);border-radius:9px;padding:9px}
    .sch-content-question textarea{display:block;width:100%;min-height:120px;border:1px solid var(--line,#ccc);border-radius:9px;padding:10px;font:inherit;resize:vertical}
    .sch-content-rubric{font-size:13px;background:#f4f6fb;border-radius:8px;padding:9px}
    .sch-content-hint{background:#fff8e8;border-radius:8px;padding:9px}
    .sch-content-feedback{margin-top:10px;padding:9px;border-radius:8px;line-height:1.6}
    .sch-content-feedback.is-correct{background:#eaf7ef;color:#145b32}
    .sch-content-feedback.is-review{background:#fff4e8;color:#75451c}
    .sch-content-option.is-answer{border-color:#16834a;background:#eaf7ef}
    .sch-content-option:disabled,.sch-content-answer-row button:disabled{opacity:.65;cursor:default}
    .sch-content-progress{font-size:12px;color:var(--muted,#666);margin:8px 0}
    .sch-content-source,.sch-content-disclaimer{font-size:12px;color:var(--muted,#666);line-height:1.6}
    .sch-content-disclaimer{border-top:1px solid var(--line,#e5e7eb);padding-top:12px}
    @media(max-width:640px){.sch-content-section{padding:12px}.sch-content-section h3{font-size:16px}.sch-content-answer-row{flex-direction:column}.sch-content-answer-row button{align-self:flex-start}}
  `;
  root.document.head.appendChild(style);
})(typeof window !== 'undefined' ? window : null);
