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

// Passenger silhouette across the table, hat and rim-light per character.
export function foeFigure(foe) {
  const hats = {
    scarf: '<path d="M70 38 Q100 8 130 38 L136 58 Q100 44 64 58 Z" fill="#3a2430"/><path d="M128 52 q14 26 4 52 l-14 -4 q6 -26 2 -44Z" fill="#3a2430"/>',
    cap: '<path d="M66 44 Q100 16 134 44 L150 50 L134 58 Q100 46 66 58 L50 50 Z" fill="#2c2416"/>',
    veil: '<path d="M64 30 Q100 6 136 30 L142 96 Q100 82 58 96 Z" fill="#22262e" opacity=".94"/>',
    tricorn: '<path d="M48 52 Q100 18 152 52 Q128 66 100 60 Q72 66 48 52Z" fill="#1d2a1a"/><circle cx="100" cy="40" r="7" fill="#f2b544"/>',
    widow: '<path d="M58 46 Q100 10 142 46 L158 54 Q100 40 42 54Z" fill="#17121f"/><path d="M62 52 q-4 44 10 66 l10 -6 q-10 -30 -8 -56Z" fill="#17121f" opacity=".8"/>',
    twins: '<circle cx="72" cy="52" r="24" fill="#14232b"/><circle cx="128" cy="52" r="24" fill="#14232b"/><path d="M48 44 Q72 20 96 44Z" fill="#0f1a21"/><path d="M104 44 Q128 20 152 44Z" fill="#0f1a21"/>',
    auditor: '<rect x="66" y="8" width="68" height="34" rx="4" fill="#241d10"/><rect x="52" y="40" width="96" height="8" rx="3" fill="#241d10"/><circle cx="100" cy="25" r="8" fill="#ffd97a"/>',
  };
  const twin = foe.hat === 'twins';
  return `<svg class="foe-figure" viewBox="0 0 200 190" aria-hidden="true">
    <ellipse cx="100" cy="182" rx="86" ry="10" fill="#000" opacity=".45"/>
    <path d="M28 190 Q34 118 78 104 L122 104 Q166 118 172 190 Z" fill="#16242e" stroke="${foe.hue}" stroke-width="2"/>
    ${twin
      ? '<circle cx="72" cy="72" r="25" fill="#1b2e3a" stroke="' + foe.hue + '"/><circle cx="128" cy="72" r="25" fill="#1b2e3a" stroke="' + foe.hue + '"/>'
      : `<circle cx="100" cy="70" r="30" fill="#1b2e3a" stroke="${foe.hue}" stroke-width="2"/>
         <circle cx="89" cy="68" r="3.4" fill="#ffe9b8"/><circle cx="111" cy="68" r="3.4" fill="#ffe9b8"/>
         <path d="M88 86 Q100 92 112 86" stroke="#ffe9b8" fill="none" stroke-width="2"/>`}
    ${hats[foe.hat] || ''}
    <g transform="rotate(-14 62 140)"><rect x="44" y="112" width="34" height="50" rx="5" fill="#f4e8cf" stroke="${foe.hue}" stroke-width="2"/><text x="61" y="142" text-anchor="middle" font-size="17" fill="#7a4a12">≋</text></g>
    <g transform="rotate(12 140 140)"><rect x="122" y="112" width="34" height="50" rx="5" fill="#f4e8cf" stroke="${foe.hue}" stroke-width="2"/><text x="139" y="142" text-anchor="middle" font-size="17" fill="#7a4a12">◉</text></g>
    <circle cx="100" cy="128" r="9" fill="#ffb84d"/><circle cx="100" cy="128" r="16" fill="#ffb84d" opacity=".25"/>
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
      <p class="hint">Beat ${esc(foe.name.split(' ')[0])} and all 3 are stamped <b>PAID</b>.</p>
      ${s.relics.length ? `<h3>Relics</h3><p class="relics">${s.relics.map((id) => { const r = RELICS.find((x) => x.id === id); return `${r.icon} ${esc(r.name)}`; }).join('<br>')}</p>` : ''}
    </aside>
    <section class="table">
      ${harbourScene(s)}
      <div class="foe-hand"><span class="foe-hand-label">${esc(foe.name)}’s hand</span>
        <div class="foe-cards">${foe.hand.map(foeCardHtml).join('')}</div></div>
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
