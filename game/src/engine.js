// LAST FERRY AT 04:40 — rules engine. Pure state transitions, seeded RNG,
// no DOM: render.js draws whatever this returns, main.js feeds it input.
// Balance rationale (300 seeded greedy-bot runs: 67% wins, losses mostly on
// crossings 6-7): hull 36 vs passenger damage 11-21/turn means an unguarded
// player sinks in ~3 turns; a 1-oil card deals ~6, so 3 oil/turn clears the
// 38 HP Marta in ~2 turns and the 106 HP Auditor in ~6. Suit combos reward
// drafting one suit; the telegraphed intent makes guard timing the decision.

import { CARD_BY_ID, STARTER_DECK, DRAFT_POOL, RELICS, PASSENGERS, CLOCK_START, CLOCK_END } from './data.js';

export function makeRng(seed) {
  let a = seed >>> 0 || 1;
  return () => {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function shuffled(rng, arr) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export function newRun(seed) {
  const rng = makeRng(seed);
  const s = {
    seed, rng, screen: 'title', crossing: 0, turn: 1,
    hull: 36, maxHull: 36, guard: 0, oil: 3, maxOil: 3, handSize: 5,
    deck: [], hand: [], discard: [], owned: [...STARTER_DECK],
    foe: null, foeHp: 0, foeGuard: 0, foeCharge: 0, intentIdx: 0, vuln: 0,
    playedThisTurn: [], firstCardPlayed: false, tideSurge: false,
    relics: [], relicPunch: false, relicCombo: false, relicKettle: false,
    debtsPaid: 0, damageByCrossing: [], damageThisCrossing: 0,
    log: [], draft: null, draftKind: 'card', lastEvent: '', grade: '',
    turnsTotal: 0, cardsPlayed: 0,
  };
  return s;
}

export function clockLabel(s) {
  if (s.screen === 'win') return '04:40';
  const span = (CLOCK_END + 24 * 60 - CLOCK_START) % (24 * 60);
  const progress = Math.min(1, (s.crossing + (s.turn - 1) / 6) / 7);
  const mins = (CLOCK_START + Math.round(span * progress)) % (24 * 60);
  return `${String(Math.floor(mins / 60)).padStart(2, '0')}:${String(mins % 60).padStart(2, '0')}`;
}

function log(s, text) {
  s.log.unshift(text);
  s.log = s.log.slice(0, 6);
  s.lastEvent = text;
}

export function startCrossing(s, idx) {
  s.crossing = idx;
  s.foe = PASSENGERS[idx];
  s.foeHp = s.foe.hp;
  s.foeGuard = 0; s.foeCharge = 0; s.intentIdx = 0; s.vuln = 0;
  s.guard = 0; s.turn = 1; s.damageThisCrossing = 0;
  s.deck = shuffled(s.rng, s.owned);
  s.hand = []; s.discard = [];
  s.screen = 'battle';
  log(s, `Crossing ${idx + 1}/7 — ${s.foe.name}, ${s.foe.title}.`);
  beginTurn(s);
}

export function beginTurn(s) {
  // Tide Surge: every 3rd turn the harbour tide rises — the first damaging
  // card that turn hits +4. Telegraphed in the HUD so players hold a big
  // attack for surge turns instead of spending it early.
  s.tideSurge = s.turn % 3 === 0;
  if (s.tideSurge) log(s, '🌊 TIDE SURGE — first damaging card this turn hits +4.');
  s.oil = s.maxOil;
  s.playedThisTurn = [];
  s.firstCardPlayed = false;
  drawCards(s, s.handSize - s.hand.length > 0 ? s.handSize - s.hand.length : 0);
  if (s.hand.length < s.handSize) drawCards(s, s.handSize - s.hand.length);
}

export function drawCards(s, n) {
  for (let i = 0; i < n; i++) {
    if (s.deck.length === 0) {
      if (s.discard.length === 0) return;
      s.deck = shuffled(s.rng, s.discard);
      s.discard = [];
      log(s, 'Discard shuffled back into the ticket deck.');
    }
    s.hand.push(s.deck.pop());
  }
}

export function currentIntent(s) {
  const base = s.foe.intents[s.intentIdx % s.foe.intents.length];
  if (base.k === 'atk') return { ...base, v: base.v + s.foeCharge, label: `⚔ attacks for ${base.v + s.foeCharge}` };
  if (base.k === 'guard') return { ...base, label: `▦ guards +${base.v}` };
  if (base.k === 'charge') return { ...base, label: `▲ charges +${base.v} (next attack)` };
  return { ...base, label: `✚ mends ${base.v} HP` };
}

function comboBonus(s, suit) {
  const count = s.playedThisTurn.filter((id) => CARD_BY_ID[id].suit === suit).length;
  const mult = s.relicCombo ? 2 : 1;
  if (count === 2) return { amount: 3 * mult, draw: 0, count };
  if (count >= 3) return { amount: 7 * mult, draw: 1, count };
  return { amount: 0, draw: 0, count };
}

export function playCard(s, handIdx) {
  if (s.screen !== 'battle') return false;
  const id = s.hand[handIdx];
  if (!id) return false;
  const c = CARD_BY_ID[id];
  if (c.cost > s.oil) { log(s, `Not enough lantern oil for ${c.name} (needs ${c.cost}).`); return false; }
  s.oil -= c.cost;
  s.hand.splice(handIdx, 1);
  s.discard.push(id);
  s.playedThisTurn.push(id);
  s.cardsPlayed += 1;
  const fx = c.fx;
  const parts = [];
  let dmg = fx.dmg || 0;
  if (dmg && s.relicPunch && !s.firstCardPlayed) { dmg += 3; parts.push('punch +3'); }
  if (dmg && s.tideSurge) { dmg += 4; s.tideSurge = false; parts.push('🌊 tide surge +4'); }
  s.firstCardPlayed = true;
  const combo = comboBonus(s, c.suit);
  if (combo.amount) {
    if (c.suit === 'Tide' || c.suit === 'Wind') { dmg += combo.amount; parts.push(`${c.suit} combo +${combo.amount} dmg`); }
    else { s.guard += combo.amount; parts.push(`${c.suit} combo +${combo.amount} guard`); }
    if (combo.draw) { drawCards(s, combo.draw); parts.push('combo draw 1'); }
  }
  if (dmg) {
    const total = dmg + s.vuln;
    const through = Math.max(0, total - s.foeGuard);
    s.foeGuard = Math.max(0, s.foeGuard - total);
    s.foeHp -= through;
    s.damageThisCrossing += through;
    parts.push(`${through} damage${s.vuln ? ` (incl. +${s.vuln} exposed)` : ''}`);
    s.vuln = 0;
  }
  if (fx.vuln) { s.vuln += fx.vuln; parts.push(`exposes +${fx.vuln}`); }
  if (fx.blk) { s.guard += fx.blk; parts.push(`+${fx.blk} guard`); }
  if (fx.heal) { s.hull = Math.min(s.maxHull, s.hull + fx.heal); parts.push(`repairs ${fx.heal} hull`); }
  if (fx.draw) { drawCards(s, fx.draw); parts.push(`draws ${fx.draw}`); }
  if (fx.oil) { s.oil += fx.oil; parts.push(`+${fx.oil} oil`); }
  log(s, `${c.name}: ${parts.join(', ')}.`);
  if (s.foeHp <= 0) winCrossing(s);
  return true;
}

export function endTurn(s) {
  if (s.screen !== 'battle') return;
  const intent = currentIntent(s);
  if (intent.k === 'atk') {
    const through = Math.max(0, intent.v - s.guard);
    s.guard = Math.max(0, s.guard - intent.v);
    s.hull -= through;
    log(s, `${s.foe.name} hits the hull for ${through}${intent.v > through ? ` (${intent.v - through} guarded)` : ''}.`);
    s.foeCharge = 0;
  } else if (intent.k === 'guard') {
    s.foeGuard += intent.v;
    log(s, `${s.foe.name} braces behind +${intent.v} guard.`);
  } else if (intent.k === 'charge') {
    s.foeCharge += intent.v;
    log(s, `${s.foe.name} charges — next attack +${s.foeCharge}.`);
  } else {
    s.foeHp = Math.min(s.foe.hp, s.foeHp + intent.v);
    log(s, `${s.foe.name} mends ${intent.v} HP.`);
  }
  s.intentIdx += 1;
  s.turn += 1;
  s.turnsTotal += 1;
  s.discard.push(...s.hand);
  s.hand = [];
  if (s.hull <= 0) { s.hull = 0; s.screen = 'loss'; log(s, 'The hull gives out before the dawn bell.'); return; }
  beginTurn(s);
}

function winCrossing(s) {
  s.foeHp = 0;
  s.damageByCrossing[s.crossing] = s.damageThisCrossing;
  if (s.crossing < 6) s.debtsPaid += 3; // 6 passengers x 3 debts = 18; the Auditor collects, not owes
  if (s.relicKettle) s.hull = Math.min(s.maxHull, s.hull + 4);
  log(s, `${s.foe.name} pays up — 3 debts stamped PAID (${s.debtsPaid}/18).`);
  if (s.crossing >= 6) {
    s.screen = 'win';
    s.grade = gradeRun(s);
    return;
  }
  // Decision economy: pick 1 of 3 cards; every second crossing, pick a relic.
  const isRelic = (s.crossing + 1) % 2 === 0;
  s.draftKind = isRelic ? 'relic' : 'card';
  if (isRelic) {
    const avail = RELICS.filter((r) => !s.relics.includes(r.id));
    s.draft = shuffled(s.rng, avail).slice(0, 3).map((r) => r.id);
  } else {
    const pool = DRAFT_POOL.filter((id) => !s.owned.includes(id));
    const weighted = [];
    for (const id of pool) {
      const r = CARD_BY_ID[id].rarity;
      weighted.push(id, ...(r === 'rare' ? [id] : []), ...(r === 'epic' ? [id, id] : []));
    }
    const picks = [];
    while (picks.length < 3 && weighted.length) {
      const id = weighted[Math.floor(s.rng() * weighted.length)];
      if (!picks.includes(id)) picks.push(id);
    }
    s.draft = picks;
  }
  s.screen = 'draft';
}

export function pickDraft(s, idx) {
  if (s.screen !== 'draft' || !s.draft?.[idx]) return;
  const id = s.draft[idx];
  if (s.draftKind === 'relic') {
    const relic = RELICS.find((r) => r.id === id);
    relic.apply(s);
    s.relics.push(id);
    log(s, `Relic taken: ${relic.name} — ${relic.text}`);
  } else {
    s.owned.push(id);
    log(s, `Drafted ${CARD_BY_ID[id].name} (${CARD_BY_ID[id].suit}, ${CARD_BY_ID[id].rarity}) into the deck.`);
  }
  s.draft = null;
  startCrossing(s, s.crossing + 1);
}

export function gradeRun(s) {
  const hullPct = s.hull / s.maxHull;
  if (hullPct > 0.75 && s.turnsTotal <= 26) return 'S';
  if (hullPct > 0.5) return 'A';
  if (hullPct > 0.25) return 'B';
  return 'C';
}

export function stateSummary(s) {
  return {
    game: 'LAST FERRY AT 04:40', screen: s.screen, crossing: `${s.crossing + 1}/7`,
    clock: clockLabel(s), turn: s.turn, hull: `${s.hull}/${s.maxHull}`, guard: s.guard,
    oil: `${s.oil}/${s.maxOil}`, foe: s.foe?.name, foeHp: s.foe ? `${Math.max(0, s.foeHp)}/${s.foe.hp}` : null,
    intent: s.foe ? currentIntent(s).label : null, tideSurge: s.tideSurge, hand: s.hand.map((id) => CARD_BY_ID[id].name),
    deck: s.deck.length, discard: s.discard.length, debtsPaid: `${s.debtsPaid}/18`,
    relics: s.relics, lastEvent: s.lastEvent,
    note: 'Click a card or press 1-6 to play it; Space ends the turn. Same-suit pairs/trios trigger combos.',
  };
}
