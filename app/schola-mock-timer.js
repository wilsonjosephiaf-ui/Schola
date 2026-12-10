/* Wall-clock based timer primitives. State is serialisable for recovery after reload. */
(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  if (root) root.ScholaMockTimer = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';
  function create(durationMinutes, now = Date.now()) {
    if (!Number.isFinite(durationMinutes) || durationMinutes < 1 || durationMinutes > 180) throw new Error('Timer duration must be between 1 and 180 minutes.');
    return { durationSeconds: Math.round(durationMinutes * 60), startedAt: now, endsAt: now + durationMinutes * 60000, paused: false, pausedRemainingMs: null, warning10Shown: false, warning1Shown: false };
  }
  function remainingMs(state, now = Date.now()) {
    if (!state || !Number.isFinite(state.endsAt)) return 0;
    if (state.paused) return Math.max(0, Number(state.pausedRemainingMs) || 0);
    return Math.max(0, state.endsAt - now);
  }
  function pause(state, now = Date.now()) {
    if (!state || state.paused) return state;
    return { ...state, paused: true, pausedRemainingMs: remainingMs(state, now), pausedAt: now };
  }
  function resume(state, now = Date.now()) {
    if (!state || !state.paused) return state;
    const remaining = Math.max(0, Number(state.pausedRemainingMs) || 0);
    return { ...state, paused: false, endsAt: now + remaining, pausedRemainingMs: null, pausedAt: null };
  }
  function format(ms) {
    const total = Math.ceil(Math.max(0, ms) / 1000);
    return `${String(Math.floor(total / 60)).padStart(2, '0')}:${String(total % 60).padStart(2, '0')}`;
  }
  function warnings(state, now = Date.now()) {
    const left = remainingMs(state, now);
    const events = [];
    const next = { ...state };
    if (!next.warning10Shown && left <= 600000 && left > 60000) { events.push('10-minute-warning'); next.warning10Shown = true; }
    if (!next.warning1Shown && left <= 60000 && left > 0) { events.push('1-minute-warning'); next.warning1Shown = true; }
    return { state: next, events, expired: left <= 0 && !next.paused };
  }
  return Object.freeze({ create, remainingMs, pause, resume, format, warnings });
});
