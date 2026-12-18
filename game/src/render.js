// LAST FERRY AT 04:40 — rendering. Layered SVG harbour scene (dawn-teal sky,
// ferry, lanterns, passenger silhouette), big readable cards with a small
// painted scene each, dense HUD: route, clock, hull, oil, intent, combo, log.

import { SUITS, CARDS, CARD_BY_ID, RELICS, PASSENGERS, ROUTE } from './data.js';
import { currentIntent, clockLabel } from './engine.js';

const esc = (t) => String(t).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

export function fxText(c) {
  const f = c.fx, parts = [];
  if (f.dmg) parts.push(`⚔ ${f.dmg} damage`);
  if (f.blk) parts.push(`▦ ${f.blk} guard`);
  if (f.heal) parts.push(`✚ repair ${f.heal}`);
  if (f.draw) parts.push(`🂠 draw ${f.draw}`);
  if (f.oil) parts.push(`🏮 +${f.oil} oil`);
  if (f.vuln) parts.push(`◎ expose +${f.vuln}`);
  return parts.join(' · ');
}

const KIND_SYMBOL = {
  wave: '≋', wall: '▦', pool: '◍', hook: '⚓', bell: '🔔', eel: '∿', chart: '✦',
  gust: '≫', kite: '◇', sail: '⛵', gull: '🕊', lantern: '🏮', cyclone: '🌀',
  punch: '✂', horn: '📯', candle: '🕯', clock: '🕰', rope: '∿', anchor: '⚓',
  knot: '∞', net: '▩', hull: '⛴', winch: '⚙', ring: '◎',
};

// A small painted scene per card: gradient sky, moon, pier skyline, water,
// and the card's emblem — tinted by suit so hands read at a glance.
export function cardArt(c, w = 132, h = 74) {
  const suit = SUITS[c.suit];
  const gid = `g${c.id}`;
  return `<svg class="art" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" aria-hidden="true">
    <defs><linearGradient id="${gid}" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#123a4d"/><stop offset=".62" stop-color="${suit.dark}"/>
      <stop offset="1" stop-color="#0a2233"/></linearGradient></defs>
    <rect width="${w}" height="${h}" fill="url(#${gid})"/>
    <circle cx="${w - 22}" cy="16" r="8" fill="#ffe9b8" opacity=".92"/>
    <circle cx="18" cy="12" r="1.6" fill="#fff"/><circle cx="44" cy="8" r="1.2" fill="#fff"/>
    <circle cx="${w / 2}" cy="10" r="1.4" fill="#fff"/>
    <path d="M0 ${h - 26} L14 ${h - 34} L26 ${h - 26} L40 ${h - 38} L54 ${h - 26} L${w} ${h - 30} L${w} ${h - 18} L0 ${h - 18} Z" fill="#071826" opacity=".85"/>
    <rect x="8" y="${h - 30}" width="3" height="12" fill="#071826"/><circle cx="9.5" cy="${h - 32}" r="3" fill="#ffb84d"/>
    <path d="M0 ${h - 14} Q ${w / 4} ${h - 20} ${w / 2} ${h - 14} T ${w} ${h - 14} L${w} ${h} L0 ${h} Z" fill="${suit.color}" opacity=".5"/>
    <path d="M0 ${h - 7} Q ${w / 4} ${h - 12} ${w / 2} ${h - 7} T ${w} ${h - 7}" stroke="#dff6ff" fill="none" opacity=".7"/>
    <circle cx="${w / 2}" cy="${h / 2 - 4}" r="21" fill="#0b2436" stroke="${suit.color}" stroke-width="2.5"/>
    <text x="${w / 2}" y="${h / 2 + 5}" text-anchor="middle" font-size="24" fill="${suit.color}">${KIND_SYMBOL[c.kind] || suit.icon}</text>
  </svg>`;
}

export function cardHtml(c, opts = {}) {
  const suit = SUITS[c.suit];
  const afford = opts.oil === undefined || c.cost <= opts.oil;
  return `<button class="card rarity-${c.rarity} ${afford ? '' : 'unaffordable'} ${opts.small ? 'small' : ''}"
      ${opts.action ? `data-action="${opts.action}" data-idx="${opts.idx}"` : 'disabled'}
      style="--suit:${suit.color};--suit-dark:${suit.dark}" title="${esc(c.name)} — ${esc(fxText(c))}">
    <span class="cost" title="lantern oil cost">${c.cost}</span>
    <span class="suit-badge">${suit.icon} ${c.suit}</span>
    ${cardArt(c, opts.small ? 96 : 132, opts.small ? 54 : 74)}
    <span class="card-name">${esc(c.name)}</span>
    <span class="card-fx">${esc(fxText(c))}</span>
    <span class="card-note">${esc(c.note)}</span>
    <span class="rarity">${c.rarity}${opts.key ? ` · key ${opts.key}` : ''}</span>
  </button>`;
}

function foeCardHtml(name) {
  const c = CARDS.find((x) => x.name === name) || CARDS[0];
  const suit = SUITS[c.suit];
  return `<div class="foe-card" style="--suit:${suit.color}" title="${esc(c.name)}">
    <b>${c.cost}</b><span>${suit.icon}</span><small>${esc(c.name)}</small><em>${esc(fxText(c))}</em></div>`;
}

// Detailed passenger portrait across the table: painted bust with skin,
// hair, coat, scarf/brooch, a fan of held cards and a lantern — hat and
// rim-light per character so each crossing reads as a different person.
export function foeFigure(foe) {
  const hats = {
    scarf: '<path d="M62 52 Q100 6 138 52 L146 76 Q100 58 54 76Z" fill="#7a3b2e"/><path d="M134 66 q20 34 8 72 l-18 -6 q8 -34 0 -58Z" fill="#7a3b2e"/><circle cx="100" cy="34" r="7" fill="#f2b544"/>',
    cap: '<path d="M60 54 Q100 18 140 54 L162 62 L140 72 Q100 58 60 72 L38 62Z" fill="#4a3a1c"/><rect x="84" y="30" width="32" height="10" rx="4" fill="#f2b544"/>',
    veil: '<path d="M58 36 Q100 4 142 36 L150 118 Q100 100 50 118Z" fill="#2b3138" opacity=".96"/><path d="M70 60 Q100 48 130 60 L132 104 Q100 94 68 104Z" fill="#454e59" opacity=".55"/>',
    tricorn: '<path d="M36 62 Q100 16 164 62 Q132 80 100 72 Q68 80 36 62Z" fill="#24351f"/><circle cx="100" cy="44" r="9" fill="#f2b544"/><path d="M92 44 h16 M100 36 v16" stroke="#24351f" stroke-width="3"/>',
    widow: '<path d="M50 56 Q100 8 150 56 L172 66 Q100 48 28 66Z" fill="#1d1626"/><path d="M56 62 q-8 58 10 92 l14 -8 q-14 -40 -12 -76Z" fill="#1d1626" opacity=".85"/><path d="M144 62 q8 58 -10 92 l-14 -8 q14 -40 12 -76Z" fill="#1d1626" opacity=".7"/><circle cx="100" cy="30" r="6" fill="#b388eb"/>',
    twins: '<path d="M40 56 Q66 24 92 56Z" fill="#17303c"/><path d="M108 56 Q134 24 160 56Z" fill="#17303c"/>',
    auditor: '<rect x="62" y="2" width="76" height="48" rx="5" fill="#33270f"/><rect x="44" y="48" width="112" height="10" rx="4" fill="#33270f"/><circle cx="100" cy="26" r="11" fill="#ffd97a"/><path d="M100 18 v8 l6 4" stroke="#33270f" stroke-width="3" fill="none"/>',
  };
  const twin = foe.hat === 'twins';
  const face = (cx) => `
    <ellipse cx="${cx}" cy="82" rx="27" ry="32" fill="#e8b98d"/>
    <path d="M${cx - 27} 74 Q${cx} 44 ${cx + 27} 74 Q${cx + 20} 56 ${cx} 54 Q${cx - 20} 56 ${cx - 27} 74Z" fill="#3a2a1c"/>
    <circle cx="${cx - 10}" cy="80" r="3.2" fill="#241a10"/><circle cx="${cx + 10}" cy="80" r="3.2" fill="#241a10"/>
    <path d="M${cx - 15} 71 q5 -3 10 0 M${cx + 5} 71 q5 -3 10 0" stroke="#3a2a1c" stroke-width="2.4" fill="none"/>
    <path d="M${cx} 82 q3 8 -1 12" stroke="#c98d5a" stroke-width="2" fill="none"/>
    <path d="M${cx - 9} 104 Q${cx} 109 ${cx + 9} 104" stroke="#8a4b3a" stroke-width="2.6" fill="none"/>
    <circle cx="${cx - 18}" cy="94" r="5" fill="#e07a5f" opacity=".45"/><circle cx="${cx + 18}" cy="94" r="5" fill="#e07a5f" opacity=".45"/>`;
  return `<svg class="foe-figure" viewBox="0 0 200 230" aria-hidden="true">
    <ellipse cx="100" cy="222" rx="92" ry="10" fill="#000" opacity=".5"/>
    <path d="M14 230 Q22 142 74 122 L126 122 Q178 142 186 230Z" fill="#1d2f3d" stroke="${foe.hue}" stroke-width="2.5"/>
    <path d="M74 122 L100 176 L126 122 L112 118 L100 140 L88 118Z" fill="#f4e8cf"/>
    <path d="M88 118 L100 140 L112 118 L104 112 L96 112Z" fill="${foe.hue}"/>
    <circle cx="100" cy="158" r="8" fill="#ffb84d" stroke="#ffe9b8" stroke-width="2"/>
    <path d="M30 168 q30 14 52 8 M170 168 q-30 14 -52 8" stroke="${foe.hue}" stroke-width="3" fill="none" opacity=".7"/>
    ${twin ? face(66) + face(134) : face(100)}
    ${hats[foe.hat] || ''}
    <g transform="rotate(-16 46 186)"><rect x="28" y="152" width="38" height="56" rx="6" fill="#f7ecd2" stroke="${foe.hue}" stroke-width="2.5"/><text x="47" y="186" text-anchor="middle" font-size="20" fill="#7a4a12">≋</text></g>
    <g transform="rotate(14 156 186)"><rect x="137" y="152" width="38" height="56" rx="6" fill="#f7ecd2" stroke="${foe.hue}" stroke-width="2.5"/><text x="156" y="186" text-anchor="middle" font-size="20" fill="#7a4a12">◉</text></g>
    <circle cx="100" cy="196" r="11" fill="#ffb84d"/><circle cx="100" cy="196" r="22" fill="#ffb84d" opacity=".25"/>
    <rect x="93" y="180" width="14" height="7" rx="2" fill="#7a4a12"/>
  </svg>`;
}

// Layered harbour: dawn-teal sky, skyline, ferry with lit windows, lanterns, water.
export function harbourScene(s) {
  const dawn = Math.min(1, (s.crossing + 1) / 7);
  return `<svg class="scene" viewBox="0 0 760 430" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
    <defs>
      <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="#0b2e42"/><stop offset=".55" stop-color="#14586b"/>
        <stop offset=".82" stop-color="${dawn > 0.6 ? '#e8906a' : '#3d8b96'}"/><stop offset="1" stop-color="#f2b544"/>
      </linearGradient>
      <linearGradient id="sea" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="#175263"/><stop offset="1" stop-color="#071c2a"/>
      </linearGradient>
    </defs>
    <rect width="760" height="300" fill="url(#sky)"/>
    <circle cx="648" cy="66" r="30" fill="#ffeec4"/><circle cx="636" cy="58" r="26" fill="#14586b" opacity=".55"/>
    ${Array.from({ length: 42 }, (_, i) => `<circle cx="${(i * 173) % 760}" cy="${(i * 67) % 170 + 12}" r="${1 + (i % 3) * 0.6}" fill="#fff" opacity="${0.35 + (i % 5) * 0.12}"/>`).join('')}
    <path d="M0 252 L60 252 L60 206 L96 206 L96 252 L150 252 L150 188 L176 168 L202 188 L202 252 L286 252 L286 216 L340 216 L340 252 L470 252 L470 196 L520 196 L520 252 L760 252 L760 300 L0 300Z" fill="#0a2233"/>
    <rect x="158" y="120" width="16" height="80" fill="#0a2233"/><circle cx="166" cy="112" r="9" fill="#ffd97a"/>
    <path d="M166 112 L330 170 L330 196 Z" fill="#ffd97a" opacity=".16"/>
    ${Array.from({ length: 26 }, (_, i) => `<rect x="${(i * 97) % 730 + 12}" y="${222 + (i % 3) * 12}" width="7" height="9" fill="#ffb84d" opacity="${0.5 + (i % 4) * 0.14}"/>`).join('')}
    <rect y="298" width="760" height="132" fill="url(#sea)"/>
    <g>
      <path d="M120 348 L420 348 L388 392 L168 392 Z" fill="#122b3a" stroke="#2fb7c9" stroke-width="2"/>
      <rect x="176" y="306" width="190" height="44" rx="6" fill="#1a3a4d" stroke="#f2b544"/>
      ${Array.from({ length: 7 }, (_, i) => `<rect x="${192 + i * 25}" y="318" width="16" height="18" rx="3" fill="#ffd97a"/>`).join('')}
      <rect x="330" y="268" width="18" height="42" fill="#122b3a"/><path d="M339 268 q26 -16 44 -4 q-24 4 -44 12Z" fill="#e07a5f"/>
      <circle cx="150" cy="330" r="7" fill="#ffb84d"/><circle cx="150" cy="330" r="17" fill="#ffb84d" opacity=".28"/>
      <circle cx="402" cy="330" r="7" fill="#ffb84d"/><circle cx="402" cy="330" r="17" fill="#ffb84d" opacity=".28"/>
      <text x="270" y="378" text-anchor="middle" font-size="17" fill="#dff6ff" font-family="Georgia">S.S. LAST FERRY · 04:40</text>
    </g>
    ${Array.from({ length: 18 }, (_, i) => `<path d="M${(i * 131) % 720} ${318 + (i % 6) * 17} q22 -7 44 0" stroke="#9fd8e8" fill="none" opacity=".35"/>`).join('')}
    <path d="M90 120 q10 -9 20 0 q10 -9 20 0 M560 96 q9 -8 18 0 q9 -8 18 0 M640 150 q8 -7 16 0 q8 -7 16 0" stroke="#dff6ff" fill="none" stroke-width="2.4" opacity=".75"/>
    <ellipse cx="200" cy="286" rx="230" ry="17" fill="#dff6ff" opacity=".13"/>
    <ellipse cx="560" cy="306" rx="260" ry="15" fill="#dff6ff" opacity=".11"/>
    <g><rect x="26" y="300" width="7" height="104" fill="#122b3a"/><circle cx="30" cy="292" r="11" fill="#ffb84d"/><circle cx="30" cy="292" r="26" fill="#ffb84d" opacity=".3"/><rect x="20" y="276" width="20" height="8" rx="3" fill="#122b3a"/></g>
    <g><rect x="726" y="300" width="7" height="104" fill="#122b3a"/><circle cx="730" cy="292" r="11" fill="#ffb84d"/><circle cx="730" cy="292" r="26" fill="#ffb84d" opacity=".3"/><rect x="720" y="276" width="20" height="8" rx="3" fill="#122b3a"/></g>
    <path d="M0 430 L760 430 L760 404 Q380 384 0 404Z" fill="#2a1c12"/>
    <path d="M0 408 Q380 388 760 408" stroke="#f2b544" fill="none" opacity=".5"/>
  </svg>`;
}

export function routeMap(s) {
  return `<div class="route">${ROUTE.map((stop, i) => `
    <div class="stop ${i < s.crossing || s.screen === 'win' ? 'done' : i === s.crossing ? 'here' : ''}">
      <span class="dot">${i < s.crossing || s.screen === 'win' ? '✓' : i + 1}</span>
      <small>${esc(stop)}</small></div>${i < 6 ? '<div class="leg"></div>' : ''}`).join('')}
  </div>`;
}

function bar(v, max, cls) {
  return `<span class="bar ${cls}"><i style="width:${Math.max(0, Math.min(100, (v / max) * 100))}%"></i></span>`;
}

export function hud(s) {
  return `<header class="hud">
    <div class="hud-title">⛴ LAST FERRY <b>04:40</b></div>
    <div class="hud-stat">Crossing <b>${Math.min(7, s.crossing + 1)}/7</b></div>
    <div class="hud-stat clock">🕰 ${clockLabel(s)} <small>→ dawn 04:40</small></div>
    <div class="hud-stat">Hull <b>${s.hull}/${s.maxHull}</b> ${bar(s.hull, s.maxHull, 'hull')}</div>
    <div class="hud-stat">▦ guard <b>${s.guard}</b></div>
    <div class="hud-stat oil">🏮 oil <b>${'●'.repeat(s.oil)}${'○'.repeat(Math.max(0, s.maxOil - s.oil))}</b></div>
    <div class="hud-stat">Debts paid <b>${s.debtsPaid}/18</b></div>
    <div class="hud-stat">🂠 deck ${s.deck.length} · discard ${s.discard.length}</div>
    ${s.tideSurge ? '<div class="hud-stat surge">🌊 TIDE SURGE +4</div>' : ''}
    <button class="mini" data-action="sound" title="toggle sound">🔊</button>
  </header>`;
}

function comboTracker(s) {
  const counts = {};
  for (const id of s.playedThisTurn) counts[CARD_BY_ID[id].suit] = (counts[CARD_BY_ID[id].suit] || 0) + 1;
  return Object.entries(SUITS).map(([name, suit]) => {
    const n = counts[name] || 0;
    return `<div class="combo ${n >= 2 ? 'active' : ''}" style="--suit:${suit.color}">
      <span>${suit.icon} ${name}</span><b>${'●'.repeat(n)}${'○'.repeat(Math.max(0, 3 - n))}</b>
      <small>${n >= 3 ? 'TRIO! +7 & draw' : n === 2 ? 'PAIR! +3' : 'pair +3 · trio +7'}</small></div>`;
  }).join('');
}

export function renderBattle(s) {
  const foe = s.foe, intent = currentIntent(s);
  return `${hud(s)}${routeMap(s)}
  <main class="battle">
    <aside class="panel foe-panel">
      <h2 style="color:${foe.hue}">${esc(foe.name)}</h2>
      <p class="foe-title">${esc(foe.title)}</p>
      <div class="foe-hp">HP <b>${Math.max(0, s.foeHp)}/${foe.hp}</b> ${bar(Math.max(0, s.foeHp), foe.hp, 'foe')}</div>
      <div class="intent">Next: <b>${esc(intent.label)}</b>${s.foeGuard ? ` · ▦ ${s.foeGuard}` : ''}${s.vuln ? ` · ◎ exposed +${s.vuln}` : ''}</div>
      <p class="quote">${esc(foe.quote)}</p>
      <h3>Debts owing</h3>
      <ul class="debts">${foe.debts.map((d) => `<li>${esc(d)}</li>`).join('')}</ul>
      <p class="hint">Win → all 3 stamped <b>PAID</b>.${s.relics.length ? ` Relics: ${s.relics.map((id) => { const r = RELICS.find((x) => x.id === id); return `${r.icon} ${esc(r.name)}`; }).join(' · ')}` : ''}</p>
    </aside>
    <section class="table">
      ${harbourScene(s)}
      <div class="foe-hand"><span class="foe-hand-label">${esc(foe.name)}’s hand</span>
        <div class="foe-cards">${foe.hand.map(foeCardHtml).join('')}</div></div>
      <div class="table-centre">
        <div class="played-pile">${s.playedThisTurn.length
          ? s.playedThisTurn.map((id, i) => `<span class="played-card" style="--suit:${SUITS[CARD_BY_ID[id].suit].color};transform:rotate(${(i - 1) * 9}deg)">${SUITS[CARD_BY_ID[id].suit].icon}<small>${esc(CARD_BY_ID[id].name)}</small></span>`).join('')
          : '<span class="played-empty">the table is empty — play a card</span>'}</div>
        ${s.tideSurge ? '<div class="surge-banner">🌊 TIDE SURGE · first damaging card +4</div>' : ''}
      </div>
      <div class="foe-stage">${foeFigure(foe)}</div>
      <div class="turn-banner">Turn ${s.turn} · your move, clerk — click a card or press 1–${s.hand.length}, Space ends turn</div>
    </section>
    <aside class="panel side-panel">
      <h3>Suit combos this turn</h3>${comboTracker(s)}
      <h3>Harbour log</h3>
      <ul class="log">${s.log.slice(0, 4).map((l) => `<li>${esc(l)}</li>`).join('')}</ul>
      <h3>Rules in one breath</h3>
      <p class="rules">Spend 🏮 oil to play cards. Guard blocks the telegraphed intent.
      Same-suit <b>pair +3</b>, <b>trio +7 & draw</b>. Win a crossing → draft 1 of 3.
      Hull 0 before 04:40 = the ferry never sails.</p>
    </aside>
  </main>
  <footer class="hand-row">
    <div class="hand">${s.hand.map((id, i) => cardHtml(CARD_BY_ID[id], { action: 'play', idx: i, oil: s.oil, key: i + 1 })).join('')}</div>
    <button class="end-turn" data-action="end">End turn ⏎<small>${esc(intent.label)}</small></button>
  </footer>`;
}

export function renderTitle(s) {
  return `<main class="title-screen">
    <div class="title-scene">${harbourScene(s)}</div>
    <div class="title-card">
      <p class="kicker">7 crossings · 42 cards · 6 passengers · 18 debts · 1 dawn deadline</p>
      <h1>LAST FERRY<br><span>AT 04:40</span></h1>
      <p class="lede">You are the night ticket-clerk. Six passengers owe eighteen debts,
      and every one of them would rather play cards than pay. Beat them crossing by
      crossing, draft your deck stronger, and face the <b>Dawn Auditor</b> at 04:40 —
      or the hull gives out and the ferry never sails.</p>
      <div class="title-rules">
        <span>🏮 3 lantern oil a turn</span><span>🂠 hand of 5</span>
        <span>≋ ≫ ◉ ∿ suit combos</span><span>⚔ intents telegraphed</span>
        <span>🎴 draft 1 of 3</span><span>🔔 relics every 2nd crossing</span>
      </div>
      <button class="big-btn" data-action="start">🎟 Punch the first ticket — start crossing 1</button>
      <p class="controls">Mouse: click cards · Keyboard: 1–6 play, Space end turn, Enter confirm · Seed ${s.seed}</p>
    </div>
    <aside class="title-cast">
      <h3>Tonight’s passengers</h3>
      ${PASSENGERS.slice(0, 6).map((p, i) => `<div class="cast-row"><b style="color:${p.hue}">${i + 1}. ${esc(p.name)}</b>
        <span>${esc(p.title)}</span><small>owes: ${p.debts.map(esc).join(' · ')}</small></div>`).join('')}
      <div class="cast-row auditor"><b>7. The Dawn Auditor</b><span>collects whatever is still owing</span>
        <small>owes: every unpaid minute · the 04:40 bell · your name in the ledger</small></div>
    </aside>
  </main>`;
}

function damageChart(s) {
  const max = Math.max(30, ...s.damageByCrossing.filter(Boolean));
  return `<div class="chart">${PASSENGERS.map((p, i) => {
    const v = s.damageByCrossing[i] || 0;
    return `<div class="chart-col"><span>${v || '—'}</span>
      <i style="height:${Math.max(4, (v / max) * 62)}px" class="${v ? '' : 'empty'}"></i>
      <small>${i + 1}. ${esc(p.name.split(' ').slice(-1)[0])}</small></div>`;
  }).join('')}</div>`;
}

export function renderDraft(s) {
  const foe = s.foe;
  const choices = s.draftKind === 'relic'
    ? s.draft.map((id, i) => { const r = RELICS.find((x) => x.id === id); return `
      <button class="relic-card" data-action="draft" data-idx="${i}">
        <span class="relic-icon">${r.icon}</span><b>${esc(r.name)}</b><p>${esc(r.text)}</p>
        <small>relic · key ${i + 1}</small></button>`; }).join('')
    : s.draft.map((id, i) => cardHtml(CARD_BY_ID[id], { action: 'draft', idx: i, key: i + 1 })).join('');
  return `${hud(s)}${routeMap(s)}
  <main class="draft-screen">
    <section class="debrief panel">
      <h2>✓ Crossing ${s.crossing + 1} cleared — ${esc(foe.name)} pays up</h2>
      <p class="quote">${esc(foe.paid)}</p>
      <ul class="debts paid">${foe.debts.map((d) => `<li>${esc(d)} <b>PAID</b></li>`).join('')}</ul>
      <h3>Recorder — damage dealt per crossing</h3>${damageChart(s)}
      <p class="hint">Hull ${s.hull}/${s.maxHull} · debts paid ${s.debtsPaid}/18 · deck ${s.owned.length} cards · clock ${clockLabel(s)} → 04:40</p>
      <ul class="log">${s.log.slice(0, 3).map((l) => `<li>${esc(l)}</li>`).join('')}</ul>
    </section>
    <section class="draft-pick">
      <h2>${s.draftKind === 'relic' ? '🔔 Choose a relic for the boat' : '🎴 Draft 1 of 3 cards into your deck'}</h2>
      <p class="hint">${s.draftKind === 'relic' ? 'Relics last the whole run.' : 'Rarity and suit set-bonuses matter: pairs +3, trios +7 & draw.'}
      Next: <b>${esc(PASSENGERS[s.crossing + 1].name)}</b>, ${esc(PASSENGERS[s.crossing + 1].title)} (HP ${PASSENGERS[s.crossing + 1].hp}).</p>
      <div class="draft-row">${choices}</div>
    </section>
  </main>`;
}

export function renderEnd(s, won) {
  const unpaid = PASSENGERS.slice(0, 6).flatMap((p, i) => (i < s.crossing || won ? [] : p.debts.map((d) => `${p.name}: ${d}`)));
  return `${hud(s)}${routeMap(s)}
  <main class="end-screen ${won ? 'win' : 'loss'}">
    <div class="end-scene">${harbourScene(s)}</div>
    <section class="end-card panel">
      ${won
        ? `<p class="kicker">04:40 · the dawn bell rings · every debt stamped</p>
           <h1>⛴ THE FERRY SAILS<br>INTO MORNING</h1>
           <div class="grade">GRADE <b>${s.grade}</b></div>
           <p class="quote">“Balanced. The ferry may sail into morning.” — The Dawn Auditor</p>`
        : `<p class="kicker">${clockLabel(s)} · the hull gives out · the bell never rings</p>
           <h1>🌊 THE LAST FERRY<br>NEVER SAILS</h1>
           <p class="quote">Sunk on crossing ${s.crossing + 1} against ${esc(s.foe.name)}. ${unpaid.length} debts go down unpaid.</p>`}
      <div class="end-stats">
        <span>Crossings <b>${won ? 7 : s.crossing}/7</b></span>
        <span>Debts paid <b>${s.debtsPaid}/18</b></span>
        <span>Hull <b>${s.hull}/${s.maxHull}</b></span>
        <span>Turns <b>${s.turnsTotal}</b></span>
        <span>Cards played <b>${s.cardsPlayed}</b></span>
        <span>Deck <b>${s.owned.length} cards</b></span>
        <span>Relics <b>${s.relics.length}</b></span>
        <span>Seed <b>${s.seed}</b></span>
      </div>
      <h3>Recorder — damage dealt per crossing</h3>${damageChart(s)}
      ${won ? '' : `<h3>Still owing</h3><ul class="debts unpaid">${unpaid.slice(0, 6).map((d) => `<li>${esc(d)}</li>`).join('')}</ul>`}
      <ul class="log">${s.log.slice(0, 3).map((l) => `<li>${esc(l)}</li>`).join('')}</ul>
      <button class="big-btn" data-action="restart">${won ? '🎟 Work another night (new seed)' : '🎟 Punch a new ticket — try again'}</button>
      <p class="controls">Enter = restart · 7 crossings · 42 cards · 6 passengers · 18 debts · 1 dawn deadline</p>
    </section>
  </main>`;
}

export function render(s, root) {
  root.innerHTML =
    s.screen === 'title' ? renderTitle(s)
    : s.screen === 'battle' ? renderBattle(s)
    : s.screen === 'draft' ? renderDraft(s)
    : renderEnd(s, s.screen === 'win');
}
