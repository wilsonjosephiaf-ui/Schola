/* Schola structured lesson, flashcard and question renderer — local/offline. */
(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  if (root) root.ScholaContentRenderer = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';
  function escapeHTML(value) {
    return String(value == null ? '' : value).replace(/[&<>"']/g, ch => ({
      '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
    })[ch]);
  }
  function normalizeAnswer(value) {
    return String(value == null ? '' : value).toLowerCase().trim()
      .replace(/[−–]/g, '-')
      .replace(/[≈~]/g, '')
      .replace(/[£$,]/g, '')
      .replace(/\s+/g, '')
      .replace(/[°]/g, '');
  }
  function isAnswerCorrect(response, question) {
    const candidates = [question && question.expectedAnswer, ...(question && Array.isArray(question.acceptedAnswers) ? question.acceptedAnswers : [])]
      .filter(value => typeof value === 'string' && value.trim());
    const actual = normalizeAnswer(response);
    return actual.length > 0 && candidates.some(value => actual === normalizeAnswer(value));
  }

  function highlightCode(source, language) {
    const lang = String(language || 'text').toLowerCase();
    const keywordSets = {
      python: new Set(['and','as','assert','break','class','continue','def','elif','else','for','from','if','import','in','is','not','or','pass','return','while','True','False','None']),
      javascript: new Set(['const','let','var','function','return','if','else','for','while','new','class','async','await','true','false','null','undefined','try','catch','throw']),
      js: new Set(['const','let','var','function','return','if','else','for','while','new','class','async','await','true','false','null','undefined','try','catch','throw']),
      sql: new Set(['SELECT','FROM','WHERE','AND','OR','NOT','INSERT','INTO','VALUES','UPDATE','SET','DELETE','CREATE','TABLE','PRIMARY','KEY','FOREIGN','REFERENCES','ORDER','BY','ASC','DESC','JOIN','ON','AS','NULL','IS']),
      css: new Set(['color','background-color','font-size','font-family','text-align','margin','padding','display','width','height','border','flex','grid'])
    };
    const keywords = keywordSets[lang] || new Set();
    const comments = ['\\/\\*[\\s\\S]*?\\*\\/', '<!--[\\s\\S]*?-->'];
    if (lang === 'python') comments.push('#[^\\n]*');
    if (lang === 'javascript' || lang === 'js' || lang === 'css') comments.push('\\/\\/[^\\n]*');
    if (lang === 'sql') comments.push('--[^\\n]*');
    const tokenPattern = new RegExp('(' + comments.concat([
      '"(?:\\\\.|[^"\\\\])*"',
      "'(?:\\\\.|[^'\\\\])*'",
      '`(?:\\\\.|[^`\\\\])*`',
      '<\\/?[A-Za-z][^>]*>',
      '\\b\\d+(?:\\.\\d+)?\\b',
      '\\b[A-Za-z_$][\\w$]*\\b'
    ]).join('|') + ')', 'g');
    let output = '', last = 0, match;
    while ((match = tokenPattern.exec(String(source))) !== null) {
      output += escapeHTML(String(source).slice(last, match.index));
      const token = match[0];
      let cls = '';
      if ((lang === 'python' && token.startsWith('#')) || ((lang === 'javascript' || lang === 'js' || lang === 'css') && (token.startsWith('//') || token.startsWith('/*'))) || (lang === 'sql' && token.startsWith('--'))) cls = 'tok-comment';
      else if ((token.startsWith('"') || token.startsWith("'") || token.startsWith('`'))) cls = 'tok-string';
      else if (token.startsWith('<') && token.endsWith('>')) cls = 'tok-tag';
      else if (/^\d/.test(token)) cls = 'tok-number';
      else if (keywords.has(token) || keywords.has(token.toUpperCase())) cls = 'tok-keyword';
      output += cls ? `<span class="${cls}">${escapeHTML(token)}</span>` : escapeHTML(token);
      last = tokenPattern.lastIndex;
    }
    output += escapeHTML(String(source).slice(last));
    return output;
  }
  function renderMathPack(pack) {
    if (!pack || typeof pack.subject !== 'string' || !pack.subject.trim() || !Array.isArray(pack.teachingSections)) {
      throw new TypeError('A valid structured Schola content pack is required.');
    }
    const list = (items, render) => `<ul>${items.map(render).join('')}</ul>`;
    const objectives = list(pack.learningObjectives || [], x => `<li>${escapeHTML(x)}</li>`);
    const prerequisites = list(pack.prerequisiteKnowledge || [], x => `<li>${escapeHTML(x)}</li>`);
    const vocabulary = (pack.keyVocabulary || []).map(x => `<span class="sch-content-keyword" title="${escapeHTML(x.definition)}">${escapeHTML(x.term)}</span>`).join('');
    const sections = pack.teachingSections.map((section, index) => `
      <section class="sch-content-section">
        <h3>${index + 1}. ${escapeHTML(section.heading)}</h3>
        <p class="sch-content-mathtext">${escapeHTML(section.body)}</p>
      </section>`).join('');
    const examples = (pack.workedExamples || []).map((example, index) => `
      <article class="sch-content-example">
        <h4>Worked example ${index + 1}</h4>
        <p><b>Question</b><br>${escapeHTML(example.prompt)}</p>
        <b>Method</b>${list(example.steps || [], step => `<li>${escapeHTML(step)}</li>`)}
        <p><b>Answer</b><br>${escapeHTML(example.answer)}</p>
        <p><b>Check</b><br>${escapeHTML(example.check)}</p>
      </article>`).join('');
    const mistakes = (pack.commonMistakes || []).map(item => `
      <article class="sch-content-mistake"><b>Common mistake</b><p>${escapeHTML(item.mistake)}</p><b>Correction</b><p>${escapeHTML(item.correction)}</p></article>`).join('');
    const codeExamples = (pack.codeExamples || []).map((example, index) => `
      <article class="sch-content-code-example"><h4>${escapeHTML(example.title || `Code example ${index + 1}`)} <span>${escapeHTML(example.language || 'text')}</span></h4>
        <pre class="sch-content-code"><code>${highlightCode(example.code || '', example.language || 'text')}</code></pre>
        <p>${escapeHTML(example.explanation || '')}</p></article>`).join('');
    const flashcards = (pack.flashcards || []).map((card, index) => `
      <details class="sch-content-card" data-card-index="${index}">
        <summary><span>Card ${index + 1}</span> — ${escapeHTML(card.front)}</summary>
        <div class="sch-content-card-answer"><p>${escapeHTML(card.back)}</p>
          <div class="sch-content-card-actions"><button type="button" data-sch-action="card-rate" data-card-index="${index}" data-rating="known">I knew it</button><button type="button" data-sch-action="card-rate" data-card-index="${index}" data-rating="again">Practise again</button><span class="sch-content-card-status" data-card-status="${index}" aria-live="polite"></span></div>
        </div>
      </details>`).join('');
    const questions = (pack.practiceQuestions || []).map((question, index) => {
      const qid = escapeHTML(question.id);
      const questionBody = question.type === 'mcq' && Array.isArray(question.options)
        ? `<div class="sch-content-options">${question.options.map((option, optionIndex) => `<button type="button" class="sch-content-option" data-sch-action="mcq" data-question-id="${qid}" data-option-index="${optionIndex}">${String.fromCharCode(65 + optionIndex)}. ${escapeHTML(option)}</button>`).join('')}</div>`
        : question.type === 'extended-response'
          ? `<label class="sch-content-answer-label" for="sch-response-${qid}">Your draft response</label><textarea id="sch-response-${qid}" rows="6" maxlength="5000" data-sch-response-for="${qid}" placeholder="Write your response here"></textarea><p class="sch-content-rubric"><b>Self-review criteria:</b> ${escapeHTML(question.markingGuidance || 'Check relevance, evidence, structure and clarity.')}</p><button type="button" data-sch-action="save-extended" data-question-id="${qid}">Save draft</button>`
          : `<label class="sch-content-answer-label" for="sch-answer-${qid}">Your answer</label><div class="sch-content-answer-row"><input id="sch-answer-${qid}" type="text" maxlength="180" autocomplete="off" data-sch-answer-for="${qid}" placeholder="Type your answer"><button type="button" data-sch-action="short-check" data-question-id="${qid}">Check answer</button></div>`;
      return `<article class="sch-content-question" data-question-id="${qid}">
        <div class="sch-content-question-head"><b>Question ${index + 1}</b><span>${question.marks} ${question.marks === 1 ? 'mark' : 'marks'}</span></div>
        <p>${escapeHTML(question.question)}</p>
        <button type="button" class="sch-content-hint-toggle" data-sch-action="hint" data-question-id="${qid}" aria-expanded="false">Show hint</button>
        <p class="sch-content-hint" data-hint-for="${qid}" hidden>${escapeHTML(question.hint || 'Identify the relevant rule or formula, then apply it carefully.')}</p>
        ${questionBody}
        <div class="sch-content-feedback" data-feedback-for="${qid}" role="status" aria-live="polite"></div>
      </article>`;
    }).join('');
    const status = pack.authorship && pack.authorship.reviewStatus === 'approved' ? 'Approved for this Schola release' : 'Draft learning content — subject review pending';
    const source = pack.curriculumAlignment && pack.curriculumAlignment.sourceUrl
      ? `<p class="sch-content-source">Draft alignment reference: <a href="${escapeHTML(pack.curriculumAlignment.sourceUrl)}" target="_blank" rel="noopener noreferrer">National 5 Mathematics course specification ↗</a></p>` : '';
    return `<div class="chapter sch-content-chapter" data-content-topic="${escapeHTML(pack.topicId)}" data-content-version="${escapeHTML(pack.contentVersion)}">
      <div class="chapter-banner sch-content-banner"><span class="tag">STRUCTURED LESSON • ${escapeHTML(pack.qualification || 'Scottish National 5')}</span><h2>${escapeHTML(pack.topicTitle)}</h2><p>${escapeHTML(pack.subject)} • ${escapeHTML(pack.contentVersion)} • ${escapeHTML(status)}</p></div>
      <section class="sch-content-section"><h3>Learning objectives</h3>${objectives}</section>
      ${prerequisites ? `<section class="sch-content-section"><h3>Before you begin</h3>${prerequisites}</section>` : ''}
      <section class="sch-content-section"><h3>Key vocabulary</h3><div class="sch-content-vocabulary">${vocabulary}</div></section>
      ${sections}
      <section class="sch-content-section"><h3>Worked examples</h3>${examples}</section>
      ${codeExamples ? `<section class="sch-content-section"><h3>Code examples</h3>${codeExamples}</section>` : ''}
      <section class="sch-content-section"><h3>Common mistakes and corrections</h3>${mistakes}</section>
      <section class="sch-content-section"><h3>Flashcards — active recall</h3><p>Try to answer before opening each card. Record whether you knew it or need another review.</p><div class="sch-content-flashcards">${flashcards}</div></section>
      <section class="sch-content-section"><h3>Topic question bank</h3><p>Use hints if needed. Answers and explanations appear after you check a response. Short answers are checked against the supplied answer; extended responses are saved for self-review against their criteria.</p><div class="sch-content-progress" data-pack-progress="${escapeHTML(pack.topicId)}" aria-live="polite">Your topic practice progress is saved on this device.</div>${questions}</section>
      <section class="sch-content-section"><h3>Independent revision</h3><p>${escapeHTML(pack.revisionPrompt || 'Review the key ideas and practise without notes.')}</p></section>
      ${source}
      <p class="sch-content-disclaimer">This is original Schola learning material. It is not an official past paper or awarding-body publication. Curriculum mapping and teaching depth remain subject to review by a qualified subject reviewer.</p>
    </div>`;
  }
  return Object.freeze({ escapeHTML, normalizeAnswer, isAnswerCorrect, highlightCode, renderMathPack, renderStructuredPack: renderMathPack });
});
