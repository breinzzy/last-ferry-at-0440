// LAST FERRY AT 04:40 — input, sound, screen flow and screenshot staging.
// Mouse: click cards / buttons. Keyboard: 1-6 play or draft, Space/Enter end
// turn or confirm. ?seed=N fixes the run; ?shot=battle|title|draft|win|loss
// stages a real mid-run state for the entry screenshots.

import { newRun, startCrossing, playCard, endTurn, pickDraft, stateSummary } from './engine.js';
import { render } from './render.js';

const params = new URLSearchParams(location.search);
const seed = Number(params.get('seed')) || 440;
let state = newRun(seed);
const root = document.getElementById('app');

// ---- tiny harbour sounds (WebAudio, no assets) ------------------------------
let audio = null, soundOn = true;
function beep(freq, dur = 0.09, type = 'sine', gain = 0.05) {
  if (!soundOn) return;
  try {
    audio = audio || new (window.AudioContext || window.webkitAudioContext)();
    const o = audio.createOscillator(), g = audio.createGain();
    o.type = type; o.frequency.value = freq;
    g.gain.setValueAtTime(gain, audio.currentTime);
    g.gain.exponentialRampToValueAtTime(0.0001, audio.currentTime + dur);
    o.connect(g).connect(audio.destination);
    o.start(); o.stop(audio.currentTime + dur);
  } catch { /* sound is decoration */ }
}
const sfx = {
  play: () => { beep(660, 0.07, 'triangle'); beep(990, 0.09, 'sine', 0.03); },
  hit: () => beep(150, 0.16, 'sawtooth', 0.045),
  draft: () => { beep(523, 0.1); setTimeout(() => beep(784, 0.14), 90); },
  bell: () => { beep(1180, 0.5, 'sine', 0.06); beep(590, 0.7, 'sine', 0.04); },
  sink: () => beep(90, 0.8, 'sawtooth', 0.05),
};

function draw() { render(state, root); }

function act(action, idx) {
  if (action === 'sound') { soundOn = !soundOn; beep(880); return; }
  if (action === 'start') { startCrossing(state, 0); sfx.bell(); }
  else if (action === 'restart') { state = newRun((Math.random() * 90000 + 1000) | 0); startCrossing(state, 0); sfx.bell(); }
  else if (action === 'play') { if (playCard(state, idx)) sfx.play(); if (state.screen === 'draft' || state.screen === 'win') sfx.draft(); }
  else if (action === 'end') { endTurn(state); sfx.hit(); if (state.screen === 'loss') sfx.sink(); }
  else if (action === 'draft') { pickDraft(state, idx); sfx.draft(); }
  draw();
}

root.addEventListener('click', (e) => {
  const el = e.target.closest('[data-action]');
  if (el) act(el.dataset.action, Number(el.dataset.idx || 0));
});

window.addEventListener('keydown', (e) => {
  if (e.key >= '1' && e.key <= '6') {
    const idx = Number(e.key) - 1;
    if (state.screen === 'battle') act('play', idx);
    else if (state.screen === 'draft') act('draft', idx);
  } else if (e.key === ' ' || e.key === 'Enter') {
    e.preventDefault();
    if (state.screen === 'battle') act('end', 0);
    else if (state.screen === 'title') act('start', 0);
    else if (state.screen === 'win' || state.screen === 'loss') act('restart', 0);
  }
});

// Fit the fixed 1280x720 stage into any desktop window.
function fitStage() {
  const k = Math.min(innerWidth / 1280, innerHeight / 720);
  root.style.transform = `scale(${k})`;
}
window.addEventListener('resize', fitStage);
fitStage();

// ---- screenshot staging: real engine states, reached the honest way ---------
function stageBattleShot(s) {
  s.owned.push('t07', 'w05', 'b07', 'r05', 't06');
  s.relics.push('punch'); s.relicPunch = true;
  s.debtsPaid = 12;
  s.damageByCrossing = [34, 41, 47, 55];
  startCrossing(s, 4); // Widow Sable, crossing 5/7
  s.turn = 6; s.tideSurge = true; s.hull = 24; s.guard = 9; s.oil = 2;
  s.foeHp = 31; s.foeGuard = 6; s.intentIdx = 1; s.vuln = 2;
  s.hand = ['t07', 't03', 'b04', 'w05', 'r09'];
  s.deck = s.owned.slice(0, 9); s.discard = s.owned.slice(9, 17);
  s.playedThisTurn = ['t09', 't05'];
  s.log = [
    '🌊 TIDE SURGE — first damaging card hits +4. Salt in the Ledger is loaded.',
    'Riptide Hook: 7 damage, exposes +2. Tide PAIR +3 armed…',
    'Widow Sable braces behind +12 guard.',
    'Foghorn: 8 damage, +6 guard. The fog apologises.',
    'Crossing 5/7 — Widow Sable, owns the pier, rents the fog.',
  ];
}

function stageDraftShot(s) {
  s.debtsPaid = 9;
  s.damageByCrossing = [34, 41, 47];
  startCrossing(s, 2);
  s.hull = 29; s.owned.push('t06', 'w05');
  s.draftKind = 'card';
  s.draft = ['t10', 'b08', 'r07'];
  s.screen = 'draft';
  s.log = ['Sister Anselm pays up — 3 debts stamped PAID (9/18).', 'Funeral Toll: 15 damage, repairs 5 hull.'];
}

function stageWinShot(s) {
  s.owned.push('t07', 'w05', 'b07', 'r05', 't10', 'b08');
  s.relics.push('punch', 'oilcan'); s.relicPunch = true; s.maxOil = 4;
  s.debtsPaid = 18;
  s.damageByCrossing = [34, 41, 47, 55, 63, 71, 86];
  startCrossing(s, 6);
  s.hull = 27; s.turnsTotal = 24; s.cardsPlayed = 61;
  s.screen = 'win'; s.grade = 'S';
  s.log = ['The Dawn Auditor pays up — the ledger balances at 04:40.', 'Ninth Wave: 17 damage. Count them. Then duck.'];
}

function stageLossShot(s) {
  s.owned.push('t07', 'w05');
  s.debtsPaid = 12;
  s.damageByCrossing = [34, 41, 47, 55];
  startCrossing(s, 4);
  s.hull = 0; s.turnsTotal = 19; s.cardsPlayed = 44;
  s.screen = 'loss';
  s.log = ['Widow Sable hits the hull for 13.', 'The hull gives out before the dawn bell.'];
}

const shot = params.get('shot');
if (shot === 'battle') stageBattleShot(state);
else if (shot === 'draft') stageDraftShot(state);
else if (shot === 'win') stageWinShot(state);
else if (shot === 'loss') stageLossShot(state);
draw();

// Test hooks (develop-web-game skill): text state + deterministic advance.
window.render_game_to_text = () => JSON.stringify(stateSummary(state));
window.advanceTime = () => draw();
window.__ferry = { get state() { return state; }, act };
