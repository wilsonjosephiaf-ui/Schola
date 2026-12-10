/* Integrated Schola 50-question mock examination experience. */
(function (root) {
  'use strict';
  const $ = id => root.document.getElementById(id);
  const engine = root.ScholaMockEngine, timer = root.ScholaMockTimer, bank = root.SCHOLA_MOCK_QUESTION_BANK || [];
  if (!engine || !timer || !bank.length || !$('mock')) return;
  const subjects = engine.SUBJECTS;
  const esc = value => String(value == null ? '' : value).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const profile = () => String(read('studentName', 'student')).trim().toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'student';
  const key = name => `s4v3_${name}_${profile()}`;
  function read(name, fallback) { try { const value = root.localStorage.getItem('s4v3_' + name); return value == null ? fallback : JSON.parse(value); } catch (_) { return fallback; } }
  function write(name, value) { root.localStorage.setItem('s4v3_' + name, JSON.stringify(value)); if (typeof root.scholaCloudLocalChange === 'function') root.scholaCloudLocalChange(); }
  function readProfile(name, fallback) { try { const value = root.localStorage.getItem(key(name)); return value == null ? fallback : JSON.parse(value); } catch (_) { return fallback; } }
  function writeProfile(name, value) { root.localStorage.setItem(key(name), JSON.stringify(value)); if (typeof root.scholaCloudLocalChange === 'function') root.scholaCloudLocalChange(); }
  const byId = new Map(bank.map(q => [q.id, q]));
  let active = null, interval = null, lastWarning = '';

  function injectStyles() {
    if ($('schola-mock-v2-styles')) return;
    const style=root.document.createElement('style');style.id='schola-mock-v2-styles';style.textContent=`
      .mockHubHead,.mockExamTop{display:flex;justify-content:space-between;align-items:center;gap:20px;flex-wrap:wrap;margin-bottom:18px}
      .mockEyebrow{font-size:11px;letter-spacing:.12em;font-weight:800;color:#53658a}.mockHubCount,.mockTimerCard{background:#f1f4fa;border:1px solid #dfe5ef;border-radius:16px;padding:14px 20px;display:grid;gap:3px;min-width:120px}.mockHubCount b{font-size:28px}.mockHubCount span,.mockTimerCard span,.mockTimerCard small{font-size:11px;color:#64748b}.mockSetupV2{padding:22px;margin:18px 0}.mockSetupGrid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:16px}.mockSetupGrid label,.mockMarkCard label{display:block;font-weight:700;margin-bottom:7px}.mockSetupGrid select,.mockMarkCard select{width:100%;padding:11px;border:1px solid #ccd4e2;border-radius:10px;background:#fff;font:inherit}.mockSpecNote,.mockPoolNote,.mockCalculatorBanner,.mockWarning{padding:12px 14px;border-radius:10px;margin:14px 0;background:#eef3ff;color:#243b68}.mockPoolNote{background:#f5f6f8;color:#526071;font-size:13px}.mockSetupV2>button{margin:8px 8px 0 0}.mockTimerCard b{font-size:29px;font-variant-numeric:tabular-nums}.mockTimerCard b.urgent{color:#b42318}.mockExamLayout{display:grid;grid-template-columns:minmax(190px,245px) minmax(0,1fr);gap:18px}.mockQuestionPalette,.mockQuestionMain,.mockSubmittedHead,.mockReportHero{background:#fff;border:1px solid #e1e6ef;border-radius:16px;padding:18px;min-width:0}.mockPalette{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:7px;margin:13px 0}.mockPaletteItem{border:1px solid #d4dbe6;background:#f5f6f8;border-radius:8px;padding:9px 0;font-weight:700;cursor:pointer}.mockPaletteItem.answered{background:#dff4e8;border-color:#9bcdb0}.mockPaletteItem.flagged{background:#fff0cc;border-color:#e8bd61}.mockPaletteItem.current{outline:3px solid #536fc0;outline-offset:1px}.mockLegend{display:flex;gap:8px;align-items:center;flex-wrap:wrap;font-size:10px;color:#667085}.mockLegend span{width:9px;height:9px;border-radius:50%;display:inline-block}.answeredDot{background:#57a779}.flaggedDot{background:#e2ae39}.unansweredDot{background:#c5ccd6}.mockQuestionHeader{display:flex;justify-content:space-between;color:#68758a;font-size:12px;font-weight:800;letter-spacing:.05em}.mockQuestionMain h3{font-size:20px;line-height:1.55;margin:18px 0 22px;white-space:pre-wrap;overflow-wrap:anywhere;font-family:Cambria Math,Georgia,serif}.mockChoiceList{display:grid;gap:10px}.mockChoice{width:100%;text-align:left;border:1px solid #d7deea;background:#fff;border-radius:10px;padding:13px;cursor:pointer;font:inherit}.mockChoice.selected{background:#eaf0ff;border-color:#657ec4}.mockAnswerInput{display:block;width:100%;max-width:100%;box-sizing:border-box;border:1px solid #cbd4e1;border-radius:10px;padding:12px;font:inherit;margin:8px 0 15px}.mockQuestionActions,.mockRunnerFooter,.mockReportActions{display:flex;align-items:center;gap:10px;flex-wrap:wrap;margin-top:20px}.mockQuestionActions span{flex:1}.mockRunnerFooter{justify-content:flex-end;border-top:1px solid #e5e9f0;padding-top:15px}.mockRunnerFooter #schMockAnswered{margin-right:auto;color:#667085;font-size:12px}.mockWarning{background:#fff2d8;color:#8a4b08;font-weight:700}.mockCalculatorBanner{background:#fff2d8;color:#80520c;font-weight:700}.mockMarkCard,.mockReviewDetail,.mockHistoryRow{border:1px solid #e1e6ef;border-radius:12px;padding:14px;margin:10px 0;background:#fff}.mockMarkCard details{background:#f6f7f9;padding:10px;border-radius:8px;margin:10px 0}.mockMarkCard select{max-width:240px}.mockAutoScore{font-size:18px;margin-top:10px}.mockReportHero{background:#f3f6fc;text-align:center;padding:25px;margin-bottom:20px}.mockReportScore{display:flex;justify-content:center;align-items:center;gap:20px;font-size:23px;font-weight:700;margin:12px}.mockReportScore strong{font-size:42px;color:#254c9a}.mockTopicRow{display:grid;grid-template-columns:minmax(140px,1fr) minmax(80px,1fr) 130px;gap:12px;align-items:center;padding:9px 0;border-bottom:1px solid #e8ebf0;font-size:13px}.mockTopicRow>div{height:9px;border-radius:10px;background:#edf0f4;overflow:hidden}.mockTopicRow i{display:block;height:100%;background:#4c83bd}.mockWeakTopics>div{padding:10px;background:#fff8e9;border-radius:9px;margin:7px 0;display:flex;justify-content:space-between;gap:10px;flex-wrap:wrap}.mockReviewDetail summary,.mockMarkCard summary{cursor:pointer;font-weight:700}.mockHistoryRow{display:flex;justify-content:space-between;gap:10px;flex-wrap:wrap}.subjectMockShortcut{margin:0 0 14px}
      @media(max-width:760px){.mockSetupGrid{grid-template-columns:1fr}.mockExamLayout{grid-template-columns:1fr}.mockQuestionPalette{order:2}.mockPalette{grid-template-columns:repeat(10,minmax(0,1fr))}.mockTopicRow{grid-template-columns:1fr}.mockTopicRow>div{width:100%}.mockHubHead{align-items:flex-start}}
    `;root.document.head.appendChild(style);
  }
  function renderShell() {
    injectStyles();
    $('mock').innerHTML = `
      <div class="mockHubHead"><div><span class="mockEyebrow">SCHOLA ASSESSMENT CENTRE</span><h1>Mock examinations</h1><p class="muted">Original National 5 practice papers, generated from your topic question bank. These are not official past papers.</p></div><div class="mockHubCount"><b>${bank.length}</b><span>question pool</span></div></div>
      <div class="mockSetup mockSetupV2" id="mockSetupV2">
        <div class="mockSetupGrid">
          <div><label for="schMockSubject">Subject</label><select id="schMockSubject" class="secondary">${subjects.map(s=>`<option value="${esc(s)}">${esc(s)}</option>`).join('')}</select></div>
          <div id="schMathPaperWrap"><label for="schMathPaper">Mathematics paper</label><select id="schMathPaper" class="secondary"><option value="mathematics-non-calculator">Paper 1 — Non-calculator</option><option value="mathematics-calculator">Paper 2 — Calculator</option></select></div>
          <div><label for="schMockDuration">Time allowed</label><select id="schMockDuration" class="secondary"><option value="60">60 minutes</option><option value="75" selected>75 minutes</option><option value="90">90 minutes</option></select></div>
        </div>
        <div class="mockSpecNote" id="schMockRules"></div>
        <div class="mockPoolNote" id="schMockPoolInfo"></div>
        <button class="primary" id="schMockStart">Start 50-question examination</button>
        <button class="secondary" id="schMockResume" hidden>Resume saved examination</button>
      </div>
      <div id="schMockRunner" hidden></div>
      <div id="schMockReport" hidden></div>`;
    $('schMockSubject').addEventListener('change', updateSetup);
    $('schMathPaper').addEventListener('change', updateSetup);
    $('schMockStart').addEventListener('click', startExam);
    $('schMockResume').addEventListener('click', resumeExam);
    updateSetup();
    const saved = readProfile('mockActiveAttempt', null);
    if (saved && saved.status === 'in-progress') $('schMockResume').hidden = false;
  }
  function selectedPaper() { return $('schMockSubject').value === 'Mathematics' ? $('schMathPaper').value : 'subject'; }
  function updateSetup() {
    const subject = $('schMockSubject').value, paper = selectedPaper();
    $('schMathPaperWrap').hidden = subject !== 'Mathematics';
    const pool = engine.filterPaper(bank, subject, paper);
    const nc = subject === 'Mathematics' && paper === 'mathematics-non-calculator';
    $('schMockRules').innerHTML = subject === 'Mathematics'
      ? `<b>${nc ? 'Calculator not permitted' : 'Calculator permitted'}</b> — ${nc ? 'Use no calculator for this paper. Questions are filtered to calculatorAllowed = false.' : 'A calculator may be used. Questions are filtered to calculatorAllowed = true.'}`
      : `<b>${esc(subject)} full-course paper</b> — 50 questions selected across mapped topics. Written responses may require self-marking.`;
    $('schMockPoolInfo').textContent = `${pool.length} available questions • Up to ${Math.floor(pool.length / 50)} complete 50-question paper(s) before any question needs to be reused.`;
    const saved = readProfile('mockActiveAttempt', null);
    $('schMockResume').hidden = !(saved && saved.status === 'in-progress' && saved.subject === subject && saved.paper === paper);
  }
  function startExam() {
    const subject = $('schMockSubject').value, paper = selectedPaper(), duration = Number($('schMockDuration').value);
    const history = readProfile('mockQuestionHistory', {});
    let generated;
    try { generated = engine.generateExam({ bank, subject, paper, count: 50, history }); }
    catch (error) { root.alert(error.message); return; }
    const now = Date.now();
    const timerState = timer.create(duration, now);
    active = { attemptId: `mock-${now}-${Math.random().toString(36).slice(2,8)}`, status: 'in-progress', subject, paper, durationMinutes: duration, questionIds: generated.questions.map(q=>q.id), answers: {}, flagged: [], currentIndex: 0, timer: timerState, startedAt: now, topicCounts: generated.topicCounts, recycledQuestionIds: generated.recycledQuestionIds };
    // Questions count as attempted when the paper is launched, including an abandoned attempt.
    writeProfile('mockQuestionHistory', engine.recordAttempt(history, generated));
    saveActive(); renderRunner(); startClock();
  }
  function saveActive() { if (active) writeProfile('mockActiveAttempt', active); }
  function questions() { return active ? active.questionIds.map(id=>byId.get(id)).filter(Boolean) : []; }
  function resumeExam() {
    const saved = readProfile('mockActiveAttempt', null);
    if (!saved || saved.status !== 'in-progress') { root.alert('There is no recoverable examination.'); return; }
    active = saved;
    if (timer.remainingMs(active.timer) <= 0 && !active.timer.paused) { submitExam(true); return; }
    $('mockSetupV2').hidden = true; $('schMockReport').hidden = true; $('schMockRunner').hidden = false;
    renderRunner(); startClock();
  }
  function renderRunner() {
    const qs = questions();
    if (qs.length !== 50) { root.alert('The saved examination could not be restored because its question list is incomplete.'); return; }
    $('mockSetupV2').hidden = true; $('schMockReport').hidden = true; $('schMockRunner').hidden = false;
    $('schMockRunner').innerHTML = `<div class="mockExamTop"><div><span class="mockEyebrow">${esc(active.subject.toUpperCase())} • ${active.subject==='Mathematics'?(active.paper==='mathematics-calculator'?'PAPER 2 — CALCULATOR':'PAPER 1 — NON-CALCULATOR'):'FULL COURSE'}</span><h2>50-question mock examination</h2><p id="schMockExamMeta" class="muted"></p></div><div class="mockTimerCard"><span>TIME REMAINING</span><b id="schMockTimer">--:--</b><small id="schMockTimerState"></small></div></div>
      <div id="schMockWarning" class="mockWarning" role="alert" hidden></div>
      ${active.subject==='Mathematics'?`<div class="mockCalculatorBanner">${active.paper==='mathematics-calculator'?'Calculator permitted — Paper 2':'No calculator permitted — Paper 1'}</div>`:''}
      <div class="mockExamLayout"><aside class="mockQuestionPalette"><b>Question navigator</b><div id="schMockPalette" class="mockPalette"></div><div class="mockLegend"><span class="answeredDot"></span> Answered <span class="flaggedDot"></span> Flagged <span class="unansweredDot"></span> Unanswered</div></aside>
      <main class="mockQuestionMain"><div class="mockQuestionHeader"><span id="schMockQuestionNumber"></span><span id="schMockQuestionMarks"></span></div><h3 id="schMockQuestionText"></h3><div id="schMockQuestionInput"></div><div class="mockQuestionActions"><button class="secondary" id="schMockFlag">Flag for review</button><span></span><button class="secondary" id="schMockPrev">Previous</button><button class="primary" id="schMockNext">Next question</button></div></main></div>
      <div class="mockRunnerFooter"><span id="schMockAnswered"></span><button class="secondary" id="schMockPause">Pause examination</button><button class="primary" id="schMockSubmit">Submit examination</button></div>`;
    $('schMockPrev').addEventListener('click',()=>move(-1)); $('schMockNext').addEventListener('click',()=>move(1));
    $('schMockFlag').addEventListener('click',toggleFlag); $('schMockPause').addEventListener('click',pauseExam);
    if(active.timer.paused){$('schMockPause').textContent='Resume examination';$('schMockPause').onclick=resumePaused;}
    $('schMockSubmit').addEventListener('click',()=>{if(root.confirm('Submit this examination now? You will not be able to change answers.'))submitExam(false);});
    renderQuestion(); renderPalette();
  }
  function renderPalette() {
    const qs=questions(); $('schMockPalette').innerHTML=qs.map((q,i)=>{
      const answered=hasAnswer(q),flagged=active.flagged.includes(q.id);
      const cls=flagged?'flagged':answered?'answered':'unanswered';
      return `<button type="button" class="mockPaletteItem ${cls} ${i===active.currentIndex?'current':''}" data-index="${i}" aria-label="Question ${i+1}, ${flagged?'flagged':answered?'answered':'unanswered'}">${i+1}</button>`;
    }).join('');
    $('schMockPalette').querySelectorAll('button').forEach(b=>b.addEventListener('click',()=>{saveCurrentInput();active.currentIndex=Number(b.dataset.index);saveActive();renderQuestion();renderPalette();}));
    $('schMockAnswered').textContent=`${qs.filter(hasAnswer).length} of 50 answered • ${active.flagged.length} flagged`;
  }
  function hasAnswer(q) { const a=active.answers[q.id]; return Boolean(a && String(a.value == null ? '' : a.value).trim()); }
  function saveCurrentInput() {
    const q=questions()[active.currentIndex], input=$('schMockAnswer'); if(!q||!input)return;
    active.answers[q.id]={value:input.value}; saveActive();
  }
  function renderQuestion() {
    const qs=questions(), i=active.currentIndex, q=qs[i], saved=active.answers[q.id]||{};
    $('schMockExamMeta').textContent=`Question ${i+1} of 50 • ${qs.filter(hasAnswer).length} answered • ${active.durationMinutes} minutes`;
    $('schMockQuestionNumber').textContent=`QUESTION ${i+1} / 50 • ${esc(q.topic)}`;
    $('schMockQuestionMarks').textContent=`${q.marks} ${q.marks===1?'mark':'marks'}`;
    $('schMockQuestionText').textContent=q.question;
    if(q.questionType==='multiple-choice') {
      $('schMockQuestionInput').innerHTML=`<div class="mockChoiceList">${q.options.map((o,n)=>`<button type="button" class="mockChoice ${String(saved.value)===String(n)?'selected':''}" data-choice="${n}"><b>${String.fromCharCode(65+n)}.</b> ${esc(o)}</button>`).join('')}</div>`;
      $('schMockQuestionInput').querySelectorAll('[data-choice]').forEach(b=>b.addEventListener('click',()=>{active.answers[q.id]={value:b.dataset.choice};saveActive();renderQuestion();renderPalette();}));
    } else {
      const label=q.questionType==='numeric'?'Enter your numerical answer':'Write your answer';
      $('schMockQuestionInput').innerHTML=`<label for="schMockAnswer">${label}</label>${q.questionType==='numeric'?`<input id="schMockAnswer" class="mockAnswerInput" inputmode="decimal" value="${esc(saved.value||'')}" placeholder="Enter answer">`:`<textarea id="schMockAnswer" class="mockAnswerInput" rows="5" maxlength="5000" placeholder="Type your response">${esc(saved.value||'')}</textarea>`}`;
      $('schMockAnswer').addEventListener('input',()=>{active.answers[q.id]={value:$('schMockAnswer').value};saveActive();renderPalette();});
    }
    $('schMockPrev').disabled=i===0; $('schMockNext').textContent=i===49?'Review paper':'Next question';
    $('schMockFlag').textContent=active.flagged.includes(q.id)?'Remove flag':'Flag for review';
  }
  function move(direction) { saveCurrentInput(); const next=active.currentIndex+direction; if(next<0)return; if(next>=50){active.currentIndex=49;}else active.currentIndex=next; saveActive();renderQuestion();renderPalette(); }
  function toggleFlag() { const id=questions()[active.currentIndex].id; active.flagged=active.flagged.includes(id)?active.flagged.filter(x=>x!==id):[...active.flagged,id]; saveActive();renderQuestion();renderPalette(); }
  function startClock() { if(interval)clearInterval(interval); updateClock(); if(active && !active.timer.paused) interval=setInterval(updateClock,1000); }
  function updateClock() {
    if(!active||active.status!=='in-progress')return;
    const left=timer.remainingMs(active.timer), state=active.timer.paused?{state:active.timer,events:[],expired:false}:timer.warnings(active.timer);
    active.timer=state.state;
    $('schMockTimer').textContent=timer.format(left);
    $('schMockTimer').classList.toggle('urgent',left<=60000);
    $('schMockTimerState').textContent=active.timer.paused?'Paused':'Running';
    if(state.events.length) {
      const event=state.events[0];
      $('schMockWarning').hidden=false;
      $('schMockWarning').textContent=event==='10-minute-warning'?'10 minutes remaining. Check unanswered and flagged questions.':'1 minute remaining. Prepare to submit your answers.';
      if(lastWarning!==event){lastWarning=event;root.alert($('schMockWarning').textContent);}
      saveActive();
    }
    if(state.expired){submitExam(true);return;}
  }
  function pauseExam() {
    if(!active||active.timer.paused)return;
    active.timer=timer.pause(active.timer); saveActive(); if(interval){clearInterval(interval);interval=null;}
    $('schMockTimerState').textContent='Paused'; $('schMockPause').textContent='Resume examination';
    $('schMockPause').onclick=resumePaused;
  }
  function resumePaused() {
    if(!active||!active.timer.paused)return;
    active.timer=timer.resume(active.timer);saveActive();$('schMockPause').textContent='Pause examination';$('schMockPause').onclick=pauseExam;startClock();
  }
  function submitExam(timeUp) {
    if(!active||active.status!=='in-progress')return;
    saveCurrentInput(); if(interval){clearInterval(interval);interval=null;}
    active.status='submitted';active.submittedAt=Date.now();active.timeTakenSeconds=Math.round((active.timer.durationSeconds*1000-timer.remainingMs(active.timer))/1000);active.timeUp=Boolean(timeUp);saveActive();
    renderSelfMark();
  }
  function renderSelfMark() {
    const qs=questions();
    const manual=qs.map((q,i)=>({q,i})).filter(x=>x.q.questionType==='short-answer');
    const auto=engine.scoreExam(qs,qs.map(q=>active.answers[q.id]?.value??''));
    $('schMockRunner').innerHTML=`<div class="mockSubmittedHead"><span class="mockEyebrow">EXAMINATION SUBMITTED</span><h2>${active.timeUp?'Time expired':'Your answers have been submitted'}</h2><p>Multiple-choice and numerical items are marked automatically. Please self-mark the short-answer responses against the guidance below.</p><div class="mockAutoScore">Automatic score: <b>${auto.autoEarned} / ${auto.autoTotal}</b></div></div>
      ${manual.length?`<h3>Short-answer self-marking</h3><p class="muted">Award only the marks supported by your response. For English extended responses, use the rubric as a self-review aid; this is not an objective automatic grade.</p>${manual.map(({q,i})=>`<article class="mockMarkCard"><b>Question ${i+1} • ${esc(q.topic)} • ${q.marks} marks</b><p>${esc(q.question)}</p><p><b>Your response</b><br>${esc(active.answers[q.id]?.value||'No response entered.')}</p><details><summary>Reveal expected answer and explanation</summary><p>${esc(q.correctAnswer)}</p><p>${esc(q.stepByStepExplanation)}</p>${q.markingGuidance?`<p>${esc(q.markingGuidance)}</p>`:''}</details><label for="mockMark-${i}">Marks awarded</label><select id="mockMark-${i}" data-manual-mark="${esc(q.id)}"><option value="">Select marks</option>${Array.from({length:q.marks+1},(_,n)=>`<option value="${n}">${n}</option>`).join('')}</select></article>`).join('')}`:''}
      <button class="primary" id="schMockFinalize" ${manual.length?'disabled':''}>Generate performance report</button>`;
    $('schMockFinalize').addEventListener('click',finalizeReport);
    $('schMockRunner').querySelectorAll('[data-manual-mark]').forEach(el=>el.addEventListener('change',()=>{active.manualMarks=active.manualMarks||{};active.manualMarks[el.dataset.manualMark]=Number(el.value);saveActive();$('schMockFinalize').disabled=manual.some(({q})=>active.manualMarks[q.id]===undefined);}));
    if(!manual.length)$('schMockFinalize').disabled=false;
  }
  function finalizeReport() {
    const qs=questions(), responses=qs.map(q=>active.answers[q.id]?.value??''), score=engine.scoreExam(qs,responses);
    let earned=score.earned,total=score.total;
    qs.forEach(q=>{if(q.questionType==='short-answer')earned+=Math.max(0,Math.min(q.marks,Number(active.manualMarks?.[q.id])||0));});
    const topicMap={};
    const review=qs.map((q,i)=>{
      let got=0; if(q.questionType==='short-answer')got=Math.max(0,Math.min(q.marks,Number(active.manualMarks?.[q.id])||0));
      else got=score.results[i].earned;
      const topic=q.topic||q.topicId;topicMap[topic]??={earned:0,total:0,attempted:0,topicId:q.topicId,subject:q.subject};topicMap[topic].earned+=got;topicMap[topic].total+=q.marks;topicMap[topic].attempted++;
      return {questionId:q.id,subject:q.subject,topic,question:q.question,response:active.answers[q.id]?.value??'',correctAnswer:q.correctAnswer,explanation:q.stepByStepExplanation,marks:q.marks,earned:got,questionType:q.questionType};
    });
    const topicBreakdown=Object.entries(topicMap).map(([topic,v])=>({topic,...v,percentage:Math.round(v.earned/v.total*100)}));
    const weakTopics=topicBreakdown.filter(x=>x.percentage<60).sort((a,b)=>a.percentage-b.percentage).slice(0,5);
    const pct=Math.round(earned/Math.max(1,total)*100);
    const result={attemptId:active.attemptId,subject:active.subject,paper:active.paper,qualification:'Scottish National 5',questionCount:50,earned,total,percentage:pct,gradeBand:pct>=80?'Strong understanding':pct>=60?'On track':pct>=40?'Developing understanding':'More revision recommended',durationMinutes:active.durationMinutes,timeTakenSeconds:active.timeTakenSeconds,completedAt:new Date().toISOString(),timeUp:active.timeUp,topicBreakdown,weakTopics,questionReview:review,recycledQuestionIds:active.recycledQuestionIds||[]};
    const history=readProfile('mockExamHistory',[]);history.push(result);writeProfile('mockExamHistory',history.slice(-100));
    const oldResults=read('mockResults',[]);oldResults.push({subject:active.subject,pct,date:result.completedAt.slice(0,10),source:'mock',attemptId:active.attemptId,paper:active.paper});write('mockResults',oldResults.slice(-300));
    writeProfile('mockActiveAttempt',null); active=null;
    renderReport(result);
  }
  function renderReport(r) {
    $('schMockRunner').hidden=true;$('schMockReport').hidden=false;
    const mins=Math.floor(r.timeTakenSeconds/60),secs=r.timeTakenSeconds%60;
    $('schMockReport').innerHTML=`<div class="mockReportHero"><span class="mockEyebrow">POST-EXAM PERFORMANCE REPORT</span><h2>${esc(r.subject)} ${r.paper==='mathematics-calculator'?'— Paper 2 (Calculator)':r.paper==='mathematics-non-calculator'?'— Paper 1 (Non-calculator)':''}</h2><div class="mockReportScore">${r.earned} / ${r.total}<strong>${r.percentage}%</strong></div><b>${esc(r.gradeBand)}</b><p>${r.questionCount} questions • ${mins}m ${String(secs).padStart(2,'0')}s used • ${r.timeUp?'Submitted automatically when time expired':'Submitted by student'}</p></div>
      <h3>Topic performance</h3><div class="mockTopicBreakdown">${r.topicBreakdown.map(t=>`<div class="mockTopicRow"><span>${esc(t.topic)}</span><div><i style="width:${t.percentage}%"></i></div><b>${t.earned}/${t.total} (${t.percentage}%)</b></div>`).join('')}</div>
      ${r.weakTopics.length?`<h3>Recommended revision</h3><div class="mockWeakTopics">${r.weakTopics.map(t=>`<div><b>${esc(t.topic)}</b><span>${t.percentage}% — revisit this lesson and its flashcards.</span><button type="button" class="secondary" data-review-topic="${esc(t.topicId)}">Review lesson</button></div>`).join('')}</div>`:''}
      <h3>Question-by-question review</h3><div class="mockQuestionReviews">${r.questionReview.map((q,i)=>`<details class="mockReviewDetail"><summary>Q${i+1} • ${q.earned}/${q.marks} marks • ${esc(q.topic)}</summary><p>${esc(q.question)}</p><p><b>Your answer:</b> ${esc(q.response||'No response')}</p><p><b>Expected answer:</b> ${esc(q.correctAnswer)}</p><p><b>Explanation:</b> ${esc(q.explanation)}</p></details>`).join('')}</div>
      <div class="mockReportActions"><button class="primary" id="schMockAgain">Start another paper</button><button class="secondary" id="schMockHistory">View exam history</button></div>`;
    $('schMockAgain').addEventListener('click',()=>{active=null;$('schMockReport').hidden=true;$('mockSetupV2').hidden=false;updateSetup();});
    $('schMockHistory').addEventListener('click',renderHistory);
    $('schMockReport').querySelectorAll('[data-review-topic]').forEach(button=>button.addEventListener('click',()=>{
      const manifest=root.SCHOLA_CURRICULUM_MANIFEST,subject=r.subject,topic=manifest?.subjects?.[subject]?.topics?.find(t=>t.id===button.dataset.reviewTopic);
      if(topic&&typeof root.openSubject==='function')root.openSubject(subject,topic.index);
    }));
  }
  function renderHistory() {
    const history=readProfile('mockExamHistory',[]);
    $('schMockReport').innerHTML=`<h2>Previous mock examinations</h2>${history.length?history.slice().reverse().map((x,i)=>`<article class="mockHistoryRow"><div><b>${esc(x.subject)} • ${x.percentage}%</b><span>${esc(x.completedAt.slice(0,10))} • ${x.earned}/${x.total} marks • ${x.questionCount} questions</span></div><button type="button" class="secondary" data-history-index="${history.length-1-i}">Review report</button></article>`).join(''):'<p>No completed mock examinations yet.</p>'}<button class="secondary" id="schMockBackReport">Back to latest report</button>`;
    $('schMockBackReport').addEventListener('click',()=>{const last=history[history.length-1];if(last)renderReport(last);});
    $('schMockReport').querySelectorAll('[data-history-index]').forEach(button=>button.addEventListener('click',()=>renderReport(history[Number(button.dataset.historyIndex)])));
  }
  function renderMockHub() { renderShell(); }
  const originalShowView=root.showView;
  if(typeof originalShowView==='function')root.showView=function(view){originalShowView(view);if(view==='mock')renderMockHub();};
  // Add a direct mock-exam entry point to each subject page after its normal render.
  const originalRenderSubject=root.renderSubjectPage;
  if(typeof originalRenderSubject==='function')root.renderSubjectPage=function(...args){const result=originalRenderSubject.apply(this,args);const container=$('subjectPageContent');if(container&&!container.querySelector('.subjectMockShortcut')){const subject=String(args[0]||'');if(subjects.includes(subject)){const b=root.document.createElement('button');b.className='primary subjectMockShortcut';b.textContent='Take a 50-question mock exam';b.addEventListener('click',()=>{root.showView('mock');const s=$('schMockSubject');if(s){s.value=subject;updateSetup();}});container.prepend(b);}}return result;};
  root.addEventListener('beforeunload',e=>{if(active&&active.status==='in-progress'){saveCurrentInput();e.preventDefault();e.returnValue='An examination is in progress. Your answers are saved and can be resumed.';}});
  // Initialise when the mock view is first opened; retain the existing shell until then.
  root.addEventListener('DOMContentLoaded',()=>{});
  root.ScholaMockUI={renderMockHub,renderReport};
})(typeof window!=='undefined'?window:globalThis);
