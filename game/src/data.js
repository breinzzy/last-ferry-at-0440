// LAST FERRY AT 04:40 — cast, card pool and relics.
// 7 crossings, 42 cards, 6 passengers, 18 debts, 1 dawn deadline.
// You are the night ticket-clerk of the last ferry. Each passenger owes three
// debts; beat them at cards and the debts are stamped PAID, lose and the hull
// gives out before the 04:40 dawn bell. The seventh crossing is the Dawn
// Auditor, who collects whatever is still owing.

export const SUITS = {
  Tide: { icon: '≋', color: '#2fb7c9', dark: '#0d4a5c', combo: 'Tide pair: +3 damage. Tide trio: +7 and draw 1.' },
  Wind: { icon: '≫', color: '#9fd66e', dark: '#33511f', combo: 'Wind pair: +3 damage. Wind trio: +7 and draw 1.' },
  Bell: { icon: '◉', color: '#f2b544', dark: '#6b4310', combo: 'Bell pair: +3 guard. Bell trio: +7 guard and draw 1.' },
  Rope: { icon: '∿', color: '#e07a5f', dark: '#5f2b1d', combo: 'Rope pair: +3 guard. Rope trio: +7 guard and draw 1.' },
};

// kind drives the card art scene; numbers are the whole effect, printed on the card.
function card(id, name, suit, cost, kind, fx, rarity, starter, note) {
  return { id, name, suit, cost, kind, fx, rarity, starter: !!starter, note };
}

export const CARDS = [
  // ---- Tide: damage that flows around guard ---------------------------------
  card('t01', 'Harbour Slap', 'Tide', 1, 'wave', { dmg: 6 }, 'common', 1, 'Cold water, warm regards.'),
  card('t02', 'Undertow', 'Tide', 1, 'wave', { dmg: 5, draw: 1 }, 'common', 1, 'It pulls the next card up.'),
  card('t03', 'Salt in the Ledger', 'Tide', 2, 'wave', { dmg: 11 }, 'common', 1, 'Ink runs. So do debtors.'),
  card('t04', 'Breakwater', 'Tide', 1, 'wall', { blk: 8 }, 'common', 1, 'Stone remembers every storm.'),
  card('t05', 'Moonpool', 'Tide', 1, 'pool', { heal: 5 }, 'common', 0, 'Drink where the moon fell in.'),
  card('t06', 'Riptide Hook', 'Tide', 2, 'hook', { dmg: 9, vuln: 2 }, 'rare', 0, 'Next hit lands +2 harder.'),
  card('t07', 'Drowned Bell Toll', 'Tide', 3, 'bell', { dmg: 17 }, 'rare', 0, 'Heard only by the owing.'),
  card('t08', 'Ebb and Answer', 'Tide', 2, 'wave', { dmg: 8, blk: 6 }, 'rare', 0, 'The sea replies in kind.'),
  card('t09', 'Glass Eel', 'Tide', 0, 'eel', { dmg: 3 }, 'common', 1, 'Free, slippery, gone.'),
  card('t10', 'Ninth Wave', 'Tide', 3, 'wave', { dmg: 13, draw: 2 }, 'epic', 0, 'Count them. Then duck.'),
  card('t11', 'Tide Table', 'Tide', 1, 'chart', { draw: 2 }, 'rare', 0, 'Tomorrow, printed early.'),
  // ---- Wind: cheap, fast, draws ---------------------------------------------
  card('w01', 'Dockside Gust', 'Wind', 1, 'gust', { dmg: 6 }, 'common', 1, 'Hats off, literally.'),
  card('w02', 'Paper Kite', 'Wind', 0, 'kite', { draw: 1 }, 'common', 1, 'A debt note, flying home.'),
  card('w03', 'Sailcloth Snap', 'Wind', 2, 'sail', { dmg: 12 }, 'common', 1, 'Canvas cracks like a whip.'),
  card('w04', 'Crosswind', 'Wind', 1, 'gust', { dmg: 4, blk: 5 }, 'common', 1, 'Lean into it.'),
  card('w05', 'Gull Ambush', 'Wind', 2, 'gull', { dmg: 7, draw: 1 }, 'rare', 0, 'They only want your chips.'),
  card('w06', 'Storm Lantern', 'Wind', 1, 'lantern', { oil: 1, draw: 1 }, 'rare', 0, 'Burns brighter in a gale.'),
  card('w07', 'Cyclone Ticket', 'Wind', 3, 'cyclone', { dmg: 16, vuln: 2 }, 'epic', 0, 'One way. No refunds.'),
  card('w08', 'Trade Wind', 'Wind', 1, 'sail', { blk: 6, draw: 1 }, 'common', 0, 'Fair weather, fair price.'),
  card('w09', 'Whistle Down', 'Wind', 2, 'gust', { dmg: 10, heal: 3 }, 'rare', 0, 'The crew sings back.'),
  card('w10', 'Jetstream', 'Wind', 2, 'cyclone', { dmg: 9, oil: 1 }, 'rare', 0, 'Arrive before you left.'),
  card('w11', 'First Light Breeze', 'Wind', 1, 'kite', { heal: 4, draw: 1 }, 'common', 0, 'Dawn, rehearsing.'),
  // ---- Bell: guard, healing, the harbour clock ------------------------------
  card('b01', 'Handbell', 'Bell', 1, 'bell', { blk: 7 }, 'common', 1, 'Last boarding call.'),
  card('b02', 'Ticket Punch', 'Bell', 1, 'punch', { dmg: 6 }, 'common', 1, 'Click. Paid. Click. Paid.'),
  card('b03', 'Chapel Chime', 'Bell', 2, 'bell', { heal: 9 }, 'common', 1, 'Someone is praying for the hull.'),
  card('b04', 'Foghorn', 'Bell', 2, 'horn', { dmg: 8, blk: 6 }, 'common', 1, 'The fog apologises.'),
  card('b05', 'Brass Clapper', 'Bell', 1, 'bell', { dmg: 5, blk: 4 }, 'common', 1, 'Small bell, big opinion.'),
  card('b06', 'Vigil Candle', 'Bell', 1, 'candle', { heal: 4, draw: 1 }, 'rare', 0, 'Kept lit for late boats.'),
  card('b07', 'Harbour Clock', 'Bell', 2, 'clock', { oil: 1, blk: 8 }, 'rare', 0, 'It owes you an hour.'),
  card('b08', 'Funeral Toll', 'Bell', 3, 'bell', { dmg: 15, heal: 5 }, 'epic', 0, 'For debts, not people.'),
  card('b09', 'Sanctuary Bell', 'Bell', 2, 'bell', { blk: 14 }, 'rare', 0, 'Nothing crosses this sound.'),
  card('b10', 'Alarm Bell', 'Bell', 1, 'bell', { dmg: 7, vuln: 1 }, 'common', 0, 'Wake the whole pier.'),
  // ---- Rope: knots, anchors, holding the line -------------------------------
  card('r01', 'Mooring Line', 'Rope', 1, 'rope', { blk: 8 }, 'common', 1, 'Tied fast against the night.'),
  card('r02', 'Anchor Drop', 'Rope', 2, 'anchor', { dmg: 12 }, 'common', 1, 'Gravity, delivered.'),
  card('r03', 'Sailor Knot', 'Rope', 0, 'knot', { blk: 4 }, 'common', 1, 'Tied in one breath.'),
  card('r04', 'Cargo Hook', 'Rope', 1, 'hook', { dmg: 7 }, 'common', 1, 'Mind your toes.'),
  card('r05', 'Net and Haul', 'Rope', 2, 'net', { dmg: 8, draw: 1 }, 'rare', 0, 'Whatever the river kept.'),
  card('r06', 'Tar and Oakum', 'Rope', 1, 'hull', { heal: 6, blk: 3 }, 'common', 1, 'Patch it before dawn.'),
  card('r07', 'Winch Crew', 'Rope', 2, 'winch', { dmg: 10, blk: 5 }, 'rare', 0, 'Heave. Together. Heave.'),
  card('r08', 'Hangman Knot', 'Rope', 2, 'knot', { dmg: 9, vuln: 2 }, 'rare', 0, 'For the debt, never the debtor.'),
  card('r09', 'Golden Hawser', 'Rope', 3, 'rope', { blk: 16, heal: 4 }, 'epic', 0, 'Woven from paid-off years.'),
  card('r10', 'Life Ring', 'Rope', 1, 'ring', { heal: 5, blk: 4 }, 'common', 0, 'Thrown, not earned.'),
];

export const CARD_BY_ID = Object.fromEntries(CARDS.map((c) => [c.id, c]));
export const STARTER_DECK = CARDS.filter((c) => c.starter).map((c) => c.id);
export const DRAFT_POOL = CARDS.filter((c) => !c.starter).map((c) => c.id);

export const RELICS = [
  { id: 'oilcan', name: 'Brass Oilcan', icon: '🛢', text: '+1 lantern oil every turn.', apply: (s) => { s.maxOil += 1; } },
  { id: 'hullplate', name: 'Copper Hull Plate', icon: '▦', text: '+10 max hull, repair 10 now.', apply: (s) => { s.maxHull += 10; s.hull += 10; } },
  { id: 'punch', name: 'Golden Ticket Punch', icon: '✂', text: 'First card each turn deals +3 damage.', apply: (s) => { s.relicPunch = true; } },
  { id: 'compass', name: 'Debt Compass', icon: '🧭', text: 'Draw +1 card every turn.', apply: (s) => { s.handSize += 1; } },
  { id: 'bellrope', name: 'Bell Rope', icon: '🔔', text: 'Suit combos are twice as strong.', apply: (s) => { s.relicCombo = true; } },
  { id: 'kettle', name: 'Crew Kettle', icon: '🫖', text: 'Repair 4 hull after every crossing.', apply: (s) => { s.relicKettle = true; } },
];

// intent pattern: atk = damage to hull, guard = shield, charge = next atk +6, mend = heal
export const PASSENGERS = [
  {
    name: 'Marta Vane', title: 'the fishwife who owes the tide', hp: 38, hue: '#e07a5f', hat: 'scarf',
    debts: ['3 crates of mackerel', 'a borrowed net', 'one wedding ring'],
    quote: '“I owe the tide three crates, clerk. Win them off me.”',
    paid: '“Stamp them paid. The tide can wait its turn.”',
    intents: [{ k: 'atk', v: 11 }, { k: 'guard', v: 6 }, { k: 'atk', v: 13 }],
    hand: ['Net and Haul', 'Mooring Line', 'Glass Eel', 'Cargo Hook'],
  },
  {
    name: 'Old Tomas', title: 'lighthouse keeper, retired twice', hp: 48, hue: '#f2b544', hat: 'cap',
    debts: ['40 litres of lamp oil', 'a lens, cracked', 'one kept secret'],
    quote: '“Forty years I kept the light. Tonight it keeps me.”',
    paid: '“Paid in full. Mind the rocks, clerk.”',
    intents: [{ k: 'guard', v: 8 }, { k: 'atk', v: 12 }, { k: 'charge', v: 8 }, { k: 'atk', v: 14 }],
    hand: ['Storm Lantern', 'Handbell', 'Vigil Candle', 'Foghorn'],
  },
  {
    name: 'Sister Anselm', title: 'runs the harbour chapel', hp: 56, hue: '#cfd8dc', hat: 'veil',
    debts: ['a roof of slate', '12 christening bells', 'one unanswered prayer'],
    quote: '“The chapel roof leaks on the choir, clerk. Play.”',
    paid: '“Bless this boat. And its stubborn clerk.”',
    intents: [{ k: 'mend', v: 6 }, { k: 'atk', v: 13 }, { k: 'guard', v: 10 }, { k: 'atk', v: 15 }],
    hand: ['Chapel Chime', 'Sanctuary Bell', 'Handbell', 'Alarm Bell'],
  },
  {
    name: 'Captain Rook', title: 'smuggler of very legal tea', hp: 66, hue: '#9fd66e', hat: 'tricorn',
    debts: ['9 chests of tea', 'a forged manifest', 'one parrot (deceased)'],
    quote: '“Every chest declared, clerk. Eventually. Your move.”',
    paid: '“Fair game. The parrot would have cheated.”',
    intents: [{ k: 'atk', v: 14 }, { k: 'atk', v: 12 }, { k: 'charge', v: 8 }, { k: 'atk', v: 17 }],
    hand: ['Sailcloth Snap', 'Cargo Hook', 'Gull Ambush', 'Anchor Drop'],
  },
  {
    name: 'Widow Sable', title: 'owns the pier, rents the fog', hp: 76, hue: '#b388eb', hat: 'widow',
    debts: ['the pier itself', '7 years of fog rent', 'one husband (returned)'],
    quote: '“I own this pier, clerk. Tonight I rent your luck.”',
    paid: '“Paid. The fog is yours until dawn.”',
    intents: [{ k: 'guard', v: 12 }, { k: 'atk', v: 16 }, { k: 'mend', v: 8 }, { k: 'atk', v: 18 }],
    hand: ['Golden Hawser', 'Sanctuary Bell', 'Funeral Toll', 'Mooring Line'],
  },
  {
    name: 'The Twins Ferro', title: 'one ticket, two passengers', hp: 86, hue: '#2fb7c9', hat: 'twins',
    debts: ['one ticket (shared)', 'two matching coats', 'a single shadow'],
    quote: '“We play as one, clerk.” “One.” “Mostly.”',
    paid: '“Stamped.” “Stamped.” “See you at dawn.”',
    intents: [{ k: 'atk', v: 13 }, { k: 'atk', v: 13 }, { k: 'guard', v: 10 }, { k: 'charge', v: 9 }, { k: 'atk', v: 19 }],
    hand: ['Cyclone Ticket', 'Jetstream', 'Crosswind', 'Paper Kite'],
  },
  {
    name: 'The Dawn Auditor', title: 'collects whatever is still owing', hp: 106, hue: '#ffd97a', hat: 'auditor',
    debts: ['every unpaid minute', 'the 04:40 bell', 'your name in the ledger'],
    quote: '“04:40, clerk. Let us see what the night owes.”',
    paid: '“Balanced. The ferry may sail into morning.”',
    intents: [{ k: 'atk', v: 17 }, { k: 'guard', v: 14 }, { k: 'charge', v: 10 }, { k: 'atk', v: 21 }, { k: 'mend', v: 10 }],
    hand: ['Ninth Wave', 'Funeral Toll', 'Golden Hawser', 'Cyclone Ticket'],
  },
];

export const ROUTE = ['Marta’s Pier', 'Lighthouse Steps', 'Chapel Landing', 'Tea Wharf', 'Widow’s Pier', 'Twin Jetty', 'Dawn Gate'];
export const CLOCK_START = 23 * 60 + 10; // 23:10, last ferry out
export const CLOCK_END = 4 * 60 + 40; // 04:40, dawn bell
