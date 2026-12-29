// The Seaview as a hotel sim: the manager's office and everything in it.
//  - Hotel level and XP: everything you do earns XP, and each level unlocks something new.
//  - The team: named staff in six jobs (housekeeper, bellhop, concierge, chef, entertainer, gardener).
//    Each has energy that work uses up; tired staff rest in the staff room by themselves and come back
//    when they are full. Cheer one on for a boost. Staff level up as they work, and take a small share
//    of every bill as wages.
//  - Room prices: cosy deals, standard or luxury.
//  - The ballroom: clients ask for parties, galas, weddings, conferences and a seasonal ball. Read what
//    they would love, pick the decor, food and music, and the closer you get the better it pays.
//  - Regular guests: six cows who keep coming back, each with a wish for her room and a little story.
//  - Turn-down service: when a special guest leaves, make the room up perfectly in the right order.
//  - A daily ledger, and hotel awards to claim.
import { dressupOf } from './costumes.js?v=202612290234';
import { G, save, changed, dayKey } from './game.js?v=202612290234';
import { COWS } from './data.js?v=202612290234';
import { cowSVG } from './art.js?v=202612290234';
import { esc, money, ico, openModal, closeModal, toast, confetti } from './ui.js?v=202612290234';
import { play } from './audio.js?v=202612290234';
import { inner } from './hotelart.js?v=202612290234';
import { HS, hotelSeason } from './hotelseason.js?v=202612290234';
import { buildPlace, openPetSpa, RESTAURANT, TOUR_DESK, PET_SPA } from './hotelplus.js?v=202612290234';
import { hs, AMEN, LOST, ROOM_TYPES, buyExtra, redrawHotel } from './hotel.js?v=202612290234';

const MIN = 60000;
const rnd = (n) => Math.floor(Math.random() * n);
const pick = (a) => a[rnd(a.length)];
const cowOf = (id) => COWS.find((c) => c.id === id) || dressupOf(id) || COWS[0];
const cowPic = (id, mood = 'happy') => `<svg viewBox="0 0 100 112">${inner(cowSVG(cowOf(id), mood))}</svg>`;
export const simNews = []; // level-ups and finished events, for the hotel screen to show

// ---------- hotel level ----------
export const MAX_LEVEL = 20;
export const xpFor = (l) => Math.round(60 * Math.pow(l, 1.6)); // XP to go from level l to l + 1
export const UNLOCKS = {
  2: { icon: '🏷️', text: 'Room prices (in the office)' },
  3: { icon: '💌', text: 'Regular guests start coming back' },
  4: { icon: '💃', text: 'The ballroom: host parties and galas' },
  5: { icon: '🍳', text: 'Hire a chef' },
  6: { icon: '🎻', text: 'Hire an entertainer' },
  7: { icon: '💒', text: 'Weddings in the ballroom' },
  8: { icon: '🌻', text: 'Hire a gardener' },
  9: { icon: '☕', text: 'A coffee machine for the staff room' },
  10: { icon: '🎤', text: 'Seaside conferences in the ballroom' },
  12: { icon: '👥', text: 'A second hire for every job' },
  14: { icon: '🎆', text: 'The seasonal ball in the ballroom' },
  16: { icon: '✨', text: 'Every stay pays 10% more' },
  20: { icon: '🗝️', text: 'The golden key: every stay pays 25% more' },
};
export function sim(h) {
  if (h.simV) return h;
  h.simV = 1;
  // Old hotels start with XP for the stays they have already hosted, and keep their staff.
  h.xp = Math.min(totalXp(15), (h.stays || 0) * 6); h.lvlSeen = levelOf(h.xp).lvl;
  h.team = []; h.price = 'standard'; h.led = null; h.regs = {}; h.awards = {}; h.ev = { inbox: [], cur: null, done: 0, perfect: 0, next: 0 }; h.sroom = {};
  for (const role of ['maid', 'bellhop', 'concierge']) if (h.extras && h.extras[role]) h.team.push(newMember(h, role));
  return h;
}
const totalXp = (l) => { let t = 0; for (let i = 1; i < l; i++) t += xpFor(i); return t; };
export function levelOf(xp) {
  let lvl = 1; let left = xp;
  while (lvl < MAX_LEVEL && left >= xpFor(lvl)) { left -= xpFor(lvl); lvl += 1; }
  return { lvl, into: left, need: lvl < MAX_LEVEL ? xpFor(lvl) : 0 };
}
export const hotelLevel = (h) => levelOf(h.xp || 0).lvl;
export function addXP(s, n) {
  const h = hs(s); const before = hotelLevel(h);
  h.xp = (h.xp || 0) + Math.round(n);
  const after = hotelLevel(h);
  for (let l = before + 1; l <= after; l++) { s.hearts += 5 * l; changed('hearts'); simNews.push({ level: l }); }
}
export const levelPay = (h) => { const l = hotelLevel(h); return l >= 20 ? 1.25 : l >= 16 ? 1.1 : 1; };

// ---------- the ledger ----------
const LED0 = () => ({ stays: 0, count: 0, tips: 0, events: 0, wages: 0 });
export function ledger(h) {
  const day = dayKey();
  if (!h.led || h.led.day !== day) h.led = { day, d: LED0(), prev: h.led ? h.led.d : LED0() };
  return h.led;
}
export const ledgerAdd = (h, key, n) => { ledger(h).d[key] += n; };

// ---------- prices ----------
export const PRICES = [
  { id: 'cosy', name: 'Cosy deals', icon: '🏷️', pay: 0.85, arrive: 0.7, text: 'Stays pay 15% less, but guests arrive 30% sooner.' },
  { id: 'standard', name: 'Standard', icon: '⚖️', pay: 1, arrive: 1, text: 'The usual prices.' },
  { id: 'luxury', name: 'Luxury', icon: '💎', pay: 1.3, arrive: 1.4, text: 'Stays pay 30% more, but guests arrive 40% slower and expect more: reviews are half a star lower unless your rating is 4½ or better.' },
];
export const priceOf = (h) => (hotelLevel(h) >= 2 && PRICES.find((p) => p.id === h.price)) || PRICES[1];

// ---------- the team ----------
export const ROLES = [
  { id: 'maid', name: 'Housekeeper', icon: '🧹', lvl: 1, per: 10, hire: [3000000, 9000000], names: ['Bubbles', 'Suds'], cows: ['peach', 'strawberry'], what: 'Tidies each room by herself a couple of minutes after a guest leaves.' },
  { id: 'bellhop', name: 'Bellhop', icon: '🧳', lvl: 1, per: 8, hire: [5000000, 12000000], names: ['Pip', 'Dash'], cows: ['banana', 'toybox'], what: 'Checks in guests who have waited a minute, into the best room free.' },
  { id: 'concierge', name: 'Concierge', icon: '🎩', lvl: 1, per: 12, hire: [7000000, 15000000], names: ['Clover', 'Monty'], cows: ['blueberry', 'cocoa'], what: 'Answers room-service bells that ring for more than 2 minutes (for a slightly smaller tip).' },
  { id: 'chef', name: 'Chef', icon: '🍳', lvl: 5, per: 10, hire: [6000000, 14000000], names: ['Butterbean', 'Saffron'], cows: ['matcha', 'katrina'], what: 'Sends up a dinner tray to each guest: reviews get half a star more.' },
  { id: 'fun', name: 'Entertainer', icon: '🎻', lvl: 6, per: 6, hire: [8000000, 16000000], names: ['Melody', 'Fiddle'], cows: ['eevee', 'weewoo'], what: 'Plays music in the lobby: waiting guests are twice as patient, and check-ins give double XP.' },
  { id: 'gardener', name: 'Gardener', icon: '🌻', lvl: 8, per: 15, hire: [4000000, 10000000], names: ['Fern', 'Bramble'], cows: ['strawberry', 'cocoa'], what: 'Does one of the day\'s seasonal jobs outside every half hour (points for the postcard).' },
];
export const roleOf = (id) => ROLES.find((r) => r.id === id);
export const STAFF_XP = [0, 10, 25, 45, 70]; // jobs done for levels 1 to 5
export const WAGE = 0.02; // each member takes 2% of every bill, and half a percent more per level
export const SROOM = [
  { id: 'sofa', name: 'Squishy sofa', icon: '🛋️', cost: 2000000, lvl: 1, what: 'Staff rest 30% faster.' },
  { id: 'coffee', name: 'Coffee machine', icon: '☕', cost: 4000000, lvl: 9, what: 'Work tires staff out 20% less.' },
  { id: 'radio', name: 'Radio & snacks', icon: '📻', cost: 6000000, lvl: 12, what: 'Staff earn XP 50% faster.' },
];
function newMember(h, role) {
  const R = roleOf(role); const n = h.team.filter((m) => m.role === role).length;
  return { id: `${role}${n}`, role, name: R.names[n] || R.names[0], cow: R.cows[n] || R.cows[0], lvl: 1, xp: 0, en: 100, rest: false, cheer: 0 };
}
export const maxHires = (h) => (hotelLevel(h) >= 12 ? 2 : 1);
export const hasRole = (h, role) => h.team.some((m) => m.role === role);
const restMins = (h) => (h.sroom.sofa ? 28 : 40);
export const wageShare = (h) => h.team.reduce((t, m) => t + WAGE + 0.005 * (m.lvl - 1), 0);
// A member of that job with the energy for one more task (the busiest gets a rest first).
export function work(h, role) {
  const R = roleOf(role);
  const m = h.team.filter((x) => x.role === role && !x.rest).sort((a, b) => b.en - a.en)[0];
  if (!m) return null;
  const cost = R.per * (1 - 0.08 * (m.lvl - 1)) * (h.sroom.coffee ? 0.8 : 1);
  if (m.en < cost) { m.rest = true; return null; }
  m.en -= cost; m.xp += h.sroom.radio ? 1.5 : 1;
  while (m.lvl < 5 && m.xp >= STAFF_XP[m.lvl]) m.lvl += 1;
  if (m.en < cost * 0.9) m.rest = true;
  return m;
}
export const onDuty = (h, role) => h.team.some((m) => m.role === role && !m.rest);
export function tickTeam(h, from, now) {
  const mins = Math.max(0, (now - from) / MIN);
  for (const m of h.team) {
    if (m.rest) { m.en = Math.min(100, m.en + (100 / restMins(h)) * mins); if (m.en >= 100) m.rest = false; }
  }
}

// ---------- regular guests ----------
export const REGULARS = [
  { id: 'prof', cow: 'matcha', name: 'Professor Sage', icon: '🖋️', wish: 'top', wishText: 'a room on the top floor, where it is quiet enough to write',
    story: ['She is writing a mystery set in a seaside hotel. "Purely imaginary, of course."', 'Chapter 12 has a glass lift in it. She took a lot of notes on yours.', 'The book is finished, and she has dedicated it to you!'], gift: 'a signed copy of Mystery at the Seaview' },
  { id: 'surf', cow: 'banana', name: 'Sunny', icon: '🏄', wish: 'sea', wishText: 'a sea-view room, so he can check the waves from bed',
    story: ['Sunny surfs at dawn, every day, whatever the weather.', 'He is teaching the calves on the beach to bodyboard.', 'He won the Bay surf contest and brought you the trophy to show!'], gift: 'a tiny surfboard for the lobby' },
  { id: 'gran', cow: 'cocoa', name: 'Granny Moo', icon: '🧶', wish: 'lamp', wishText: 'a room with a reading lamp, for her knitting',
    story: ['Granny Moo has stayed at the Seaview every year since she was a calf.', 'She is knitting a scarf for every member of your staff.', 'She says the Seaview is better than it has ever been.'], gift: 'a knitted cushion in the hotel colours' },
  { id: 'star', cow: 'katrina', name: 'Katrina Starr', icon: '🎤', wish: 'grand', wishText: 'a suite, a honeymoon suite or the penthouse, darling',
    story: ['Katrina is a famous singer, travelling in disguise. The disguise is sunglasses.', 'She sang to the guests in the lobby last night. Everyone cried.', 'Her new song is called "Seaview Nights". It is about your hotel!'], gift: 'a signed gold record' },
  { id: 'twins', cow: 'weewoo', name: 'The Weewoo twins', icon: '👯', wish: 'twin', wishText: 'a twin room (they always share)',
    story: ['The twins finish each other\'s sentences, and each other\'s sundaes.', 'They drew a map of every room in the hotel.', 'They want to run a hotel just like yours when they grow up.'], gift: 'a crayon drawing of the hotel' },
  { id: 'paint', cow: 'eevee', name: 'Pip Palette', icon: '🎨', wish: 'season', wishText: 'a room in this season\'s decor, so she can paint it',
    story: ['Pip paints the view from her window every visit.', 'She has painted the hotel in two seasons now. Two to go!', 'Her paintings of the Seaview are hanging in the Bay gallery.'], gift: 'a painting of the hotel in all four seasons' },
];
export const regOf = (id) => REGULARS.find((r) => r.id === id);
export const REG_MAX = 5;
// Now and then a regular steps off the shuttle instead of a new guest (once a day each).
export function regularGuest(s, now, staying) {
  const h = hs(s); if (hotelLevel(h) < 3 || Math.random() > 0.14) return null;
  const day = dayKey();
  const free = REGULARS.filter((r) => (h.regs[r.id] || {}).day !== day && !staying.includes(r.id));
  if (!free.length) return null;
  const R = pick(free); const st = h.regs[R.id] || (h.regs[R.id] = { f: 0, day: '' }); st.day = day;
  return R;
}
export function regularStay(s, g, met) {
  const h = hs(s); const R = regOf(g.reg); const st = h.regs[R.id] || (h.regs[R.id] = { f: 0, day: '' });
  if (!met || st.f >= REG_MAX) return null;
  st.f += 1; addXP(s, 10);
  let story = null;
  if (st.f === 1) story = R.story[0]; else if (st.f === 3) story = R.story[1];
  else if (st.f === REG_MAX) { story = R.story[2]; s.hearts += 25; changed('hearts'); }
  return { R, f: st.f, story };
}

// ---------- the ballroom ----------
export const BALLROOM_COST = 5000000;
export const EVENTS = [
  { id: 'birthday', name: 'Birthday party', icon: '🎂', lvl: 4, mins: 20, pay: 600000 },
  { id: 'gala', name: 'Book club gala', icon: '📚', lvl: 4, mins: 30, pay: 900000 },
  { id: 'wedding', name: 'Wedding party', icon: '💒', lvl: 7, mins: 60, pay: 3000000 },
  { id: 'conf', name: 'Seaside conference', icon: '🎤', lvl: 10, mins: 45, pay: 2500000 },
  { id: 'ball', name: 'Seasonal ball', icon: '🎆', lvl: 14, mins: 60, pay: 5000000 },
];
const BALL_NAME = { spring: 'Blossom ball', summer: 'Midsummer ball', fall: 'Harvest ball', winter: 'Snowflake ball' };
export const evName = (e) => (e.id === 'ball' ? BALL_NAME[hotelSeason()] : e.name);
export const PLAN = {
  decor: [
    { id: 'balloons', name: 'Balloons', icon: '🎈', hint: 'lots of colour bobbing about' },
    { id: 'flowers', name: 'Flowers', icon: '💐', hint: 'something that smells lovely' },
    { id: 'lights', name: 'Fairy lights', icon: '✨', hint: 'anything that twinkles' },
    { id: 'bunting', name: 'Bunting', icon: '🎏', hint: 'something that flaps in the sea breeze' },
    { id: 'candles', name: 'Candles', icon: '🕯️', hint: 'a soft, warm glow' },
  ],
  food: [
    { id: 'cake', name: 'Big cake', icon: '🎂', hint: 'something with candles on top' },
    { id: 'sandwich', name: 'Sandwiches', icon: '🥪', hint: 'neat little bites' },
    { id: 'icecream', name: 'Ice cream', icon: '🍨', hint: 'something cold and sweet' },
    { id: 'cheese', name: 'Cheese board', icon: '🧀', hint: 'something fancy to nibble' },
    { id: 'cookies', name: 'Cookies', icon: '🍪', hint: 'something freshly baked' },
  ],
  music: [
    { id: 'quartet', name: 'String quartet', icon: '🎻', hint: 'music that sounds very grand' },
    { id: 'dj', name: 'DJ', icon: '🎧', hint: 'something to dance to all night' },
    { id: 'piano', name: 'Piano', icon: '🎹', hint: 'a tinkly tune' },
    { id: 'brass', name: 'Brass band', icon: '🎺', hint: 'a big oom-pah sound' },
    { id: 'karaoke', name: 'Karaoke', icon: '🎤', hint: 'everyone singing along' },
  ],
};
export const PLAN_COST = 0.06; // each choice costs 6% of what the event pays
const CAT_NAME = { decor: 'Decor', food: 'Food', music: 'Music' };
export const evOf = (id) => EVENTS.find((e) => e.id === id) || EVENTS[0];
export const ballroomOpen = (h) => !!h.extras.ballroom;
export function tickEvents(s, h, now) {
  const ev = h.ev; const out = [];
  if (!ballroomOpen(h)) return out;
  ev.inbox = ev.inbox.filter((q) => now - q.at < 24 * 60 * MIN);
  if (!ev.next) ev.next = now;
  while (ev.next <= now) {
    if (ev.inbox.length < 3) {
      const open = EVENTS.filter((e) => e.lvl <= hotelLevel(h));
      const E = pick(open);
      ev.inbox.push({ id: `${E.id}-${ev.next}`, type: E.id, cow: pick(COWS).id, at: ev.next, prefs: { decor: pick(PLAN.decor).id, food: pick(PLAN.food).id, music: pick(PLAN.music).id } });
    }
    ev.next += 75 * MIN;
    if (now - ev.next > 12 * 60 * MIN) ev.next = now + 75 * MIN;
  }
  if (ev.cur && now >= ev.cur.end) out.push(finishEvent(s, h));
  return out;
}
const matches = (q, picks) => ['decor', 'food', 'music'].filter((c) => q.prefs[c] === picks[c]).length;
function finishEvent(s, h) {
  const c = h.ev.cur; const E = evOf(c.type); const n = matches(c, c.picks);
  const pay = Math.round(E.pay * (0.5 + 0.3 * n) * levelPay(h) / 1000) * 1000;
  h.till += pay; ledgerAdd(h, 'events', pay);
  h.ev.done += 1; if (n === 3) h.ev.perfect += 1;
  s.hearts += 3 * n; changed('hearts'); addXP(s, 15 * (n + 1));
  h.ev.cur = null;
  const res = { event: E, n, pay, cow: c.cow };
  simNews.push(res);
  return res;
}
function inviteText(q) {
  const E = evOf(q.type); const P = (c) => PLAN[c].find((x) => x.id === q.prefs[c]).hint;
  return `"Hello! For my ${evName(E).toLowerCase()} I would love ${P('decor')}, ${P('food')} to eat, and ${P('music')}."`;
}
export function openBallroom() {
  const s = G.state; const h = hs(s); const now = Date.now();
  if (!ballroomOpen(h)) {
    const lv = hotelLevel(h); const ok = lv >= 4;
    const m = openModal(`<h2>💃 The ballroom</h2><div class="sv-amen-big sv-ball-big">${ballPic(h, null)}</div>
      <p style="text-align:center">A grand ballroom for parties, galas, weddings and balls. Clients ask for an event, you plan the decor, food and music to match what they would love, and the closer you get, the better it pays.</p>
      <div class="btns sv-stack">${ok ? `<button class="pill go" id="brGo" ${s.money < BALLROOM_COST ? 'disabled' : ''}>Build it: ${ico('coin')} ${money(BALLROOM_COST)}</button>` : '<span class="secret-tag">Opens at hotel level 4</span>'}<button class="pill" id="brClose">Close</button></div>`);
    m.querySelector('#brClose').onclick = closeModal;
    const go = m.querySelector('#brGo');
    if (go) go.onclick = () => { const s2 = G.state; const h2 = hs(s2); if (ballroomOpen(h2) || s2.money < BALLROOM_COST) return; s2.money -= BALLROOM_COST; h2.extras.ballroom = Date.now(); h2.ev.next = Date.now(); play('yay'); confetti(80); save(); changed('money'); redrawHotel(true); openBallroom(); toast('💃 The ballroom is open! Your first client is already asking about a party.'); };
    return;
  }
  tickEvents(s, h, now);
  const c = h.ev.cur;
  const cur = c ? `<div class="sv-evcur"><b>${evOf(c.type).icon} ${esc(evName(evOf(c.type)))}</b> for ${esc(cowOf(c.cow).name)} is on now: ${['decor', 'food', 'music'].map((k) => PLAN[k].find((x) => x.id === c.picks[k]).icon).join(' ')}<br><small>Ends in ${Math.max(1, Math.ceil((c.end - now) / MIN))} min. It pays into the front desk till.</small></div>` : '';
  const inbox = h.ev.inbox.map((q, i) => { const E = evOf(q.type); return `<div class="row"><svg class="mall-cow" viewBox="0 0 100 112">${inner(cowSVG(cowOf(q.cow)))}</svg><div class="grow"><div class="name">${E.icon} ${esc(evName(E))} · ${esc(cowOf(q.cow).name)}</div><div class="sub">${esc(inviteText(q))}<br>Pays up to ${money(Math.round(E.pay * 1.4 * levelPay(h) / 1000) * 1000)} · ${E.mins} min</div></div><button class="buy" data-plan="${i}" ${c ? 'disabled' : ''}>Plan</button></div>`; }).join('') || `<p class="hint" style="text-align:center">No requests right now. A new client writes about every 75 minutes.</p>`;
  const m = openModal(`<h2>💃 The ballroom</h2><div class="sv-amen-big sv-ball-big">${ballPic(h, c)}</div>${cur}
    <div class="swatch-head">📨 Event requests</div>${inbox}
    <p class="hint" style="text-align:center">${h.ev.done} events hosted · ${h.ev.perfect} perfect. Match all three wishes for a perfect event.</p>
    <div class="btns"><button class="pill" id="brClose">Close</button></div>`);
  m.querySelector('#brClose').onclick = closeModal;
  m.querySelectorAll('[data-plan]').forEach((b) => { b.onclick = () => openPlan(+b.dataset.plan); });
}
function openPlan(i, picks = {}) {
  const s = G.state; const h = hs(s); const q = h.ev.inbox[i]; if (!q) return;
  const E = evOf(q.type); const each = Math.round(E.pay * PLAN_COST / 1000) * 1000;
  const all = ['decor', 'food', 'music'].every((k) => picks[k]);
  const m = openModal(`<h2>${E.icon} Plan the ${esc(evName(E).toLowerCase())}</h2>
    <div class="ho-svc-cow">${cowPic(q.cow)}<span class="bg-intro-say">${esc(cowOf(q.cow).name)}: ${esc(inviteText(q))}</span></div>
    ${['decor', 'food', 'music'].map((k) => `<div class="swatch-head">${CAT_NAME[k]}</div><div class="sv-plan">${PLAN[k].map((x) => `<button class="ho-titem ${picks[k] === x.id ? 'on' : ''}" data-k="${k}" data-v="${x.id}"><span>${x.icon}</span><small>${esc(x.name)}</small></button>`).join('')}</div>`).join('')}
    <p class="hint" style="text-align:center">Each choice costs ${money(each)}. Every wish you match makes it pay more, with hearts and XP too.</p>
    <div class="btns sv-stack"><button class="pill go" id="plGo" ${!all || s.money < each * 3 ? 'disabled' : ''}>Host it: ${ico('coin')} ${money(each * 3)}</button><button class="pill" id="plBack">Back</button></div>`);
  m.querySelector('#plBack').onclick = openBallroom;
  m.querySelectorAll('[data-k]').forEach((b) => { b.onclick = () => { play('tap'); openPlan(i, { ...picks, [b.dataset.k]: b.dataset.v }); }; });
  m.querySelector('#plGo').onclick = () => {
    const s2 = G.state; const h2 = hs(s2); const q2 = h2.ev.inbox[i]; if (!q2 || h2.ev.cur || s2.money < each * 3) return;
    s2.money -= each * 3; h2.ev.inbox.splice(i, 1); const now = Date.now();
    h2.ev.cur = { ...q2, picks: { ...picks }, start: now, end: now + E.mins * MIN };
    play('yay'); confetti(40); save(); changed('money'); closeModal(); redrawHotel(true);
    toast(`💃 The ${esc(evName(E).toLowerCase())} has begun! It ends in ${E.mins} minutes.`, 3000);
  };
}
// Little drawing of the ballroom for the popups (the big one on the tower comes from hotel.js).
let ballArt = () => '';
export const setBallArt = (f) => { ballArt = f; };
const ballPic = (h, c) => ballArt(c, true);
export const eventPicks = (c) => (c ? ['decor', 'food', 'music'].reduce((o, k) => ({ ...o, [k]: c.picks[k] }), {}) : null);

// ---------- turn-down service (a quick game when a special guest leaves) ----------
const TURN = [
  { id: 'sheets', name: 'Fresh sheets', icon: '🧺' }, { id: 'pillow', name: 'Plump pillows', icon: '🛏️' },
  { id: 'flowers', name: 'Flowers', icon: '🌷' }, { id: 'choc', name: 'Chocolate', icon: '🍫' },
  { id: 'towel', name: 'Towel swan', icon: '🦢' }, { id: 'robe', name: 'Fluffy robe', icon: '🥋' },
];
export function openTurnDown(done) {
  const order = [...TURN].sort(() => Math.random() - 0.5).slice(0, 4);
  const buttons = [...TURN].sort(() => Math.random() - 0.5);
  let step = 0; let left = 9; let over = false;
  const m = openModal(`<h2>✨ Turn-down service</h2><p style="text-align:center">A special guest just left. Make the room up perfectly, in this order, before the timer runs out:</p>
    <div class="sv-turn-order">${order.map((x, i) => `<span data-o="${i}">${x.icon}<small>${esc(x.name)}</small></span>`).join('')}</div>
    <div class="sv-turn-time"><span id="tdBar"></span></div>
    <div class="ho-trolley sv-trolley">${buttons.map((x) => `<button class="ho-titem" data-t="${x.id}"><span>${x.icon}</span><small>${esc(x.name)}</small></button>`).join('')}</div>
    <div class="btns"><button class="pill" id="tdSkip">Just tidy it</button></div>`);
  const bar = m.querySelector('#tdBar');
  const end = (ok) => { if (over) return; over = true; clearInterval(t); closeModal(); done(ok); };
  const t = setInterval(() => { left -= 0.1; if (bar) bar.style.width = `${Math.max(0, left / 9) * 100}%`; if (left <= 0) end(false); }, 100);
  m.querySelector('#tdSkip').onclick = () => end(false);
  m.querySelectorAll('[data-t]').forEach((b) => { b.onclick = () => {
    if (over) return;
    if (b.dataset.t !== order[step].id) { b.classList.add('bg-shake'); play('tap'); setTimeout(() => b.classList.remove('bg-shake'), 400); left -= 1; return; }
    m.querySelector(`[data-o="${step}"]`).classList.add('ok'); b.disabled = true; play('pat'); step += 1;
    if (step >= order.length) end(true);
  }; });
}

// ---------- awards ----------
export const AWARDS = [
  { id: 'stays50', icon: '🧳', name: 'Busy season', text: 'Host 50 stays', hearts: 20, ok: (h) => h.stays >= 50 },
  { id: 'stays250', icon: '🏨', name: 'Full house', text: 'Host 250 stays', hearts: 50, ok: (h) => h.stays >= 250 },
  { id: 'vip10', icon: '🌟', name: 'Rare company', text: 'Host 10 VIP or celebrity stays', hearts: 30, ok: (h) => Object.values(h.vips).reduce((t, n) => t + n, 0) >= 10 },
  { id: 'types', icon: '🔑', name: 'Every kind of room', text: 'Build all 6 kinds of room', hearts: 30, ok: (h) => ROOM_TYPES.every((t) => h.rooms.some((r) => r.type === t.id)) },
  { id: 'amen', icon: '🏊', name: 'All the extras', text: 'Open every amenity and the ballroom', hearts: 40, ok: (h) => AMEN.every((a) => h.extras[a.id]) && ballroomOpen(h) },
  { id: 'team4', icon: '👔', name: 'Dream team', text: 'Have 4 staff on the team', hearts: 25, ok: (h) => h.team.length >= 4 },
  { id: 'star5', icon: '🎓', name: 'Star of the staff', text: 'Train a member of staff to level 5', hearts: 30, ok: (h) => h.team.some((m) => m.lvl >= 5) },
  { id: 'events5', icon: '💃', name: 'Party planner', text: 'Host 5 ballroom events', hearts: 25, ok: (h) => h.ev.done >= 5 },
  { id: 'perfect', icon: '🎉', name: 'Perfect party', text: 'Host a perfect event (all 3 wishes matched)', hearts: 25, ok: (h) => h.ev.perfect >= 1 },
  { id: 'regular', icon: '💌', name: 'Old friends', text: 'Get a regular guest to 5 hearts', hearts: 30, ok: (h) => Object.values(h.regs).some((r) => r.f >= REG_MAX) },
  { id: 'lost', icon: '🧸', name: 'Finders keepers', text: 'Fill the lost & found', hearts: 20, ok: (h) => LOST.every((x) => h.lost[x.id]) },
  { id: 'lvl10', icon: '📈', name: 'Seasoned manager', text: 'Reach hotel level 10', hearts: 40, ok: (h) => hotelLevel(h) >= 10 },
  { id: 'trophy', icon: '🏆', name: 'All year round', text: 'Earn a rooftop trophy', hearts: 30, ok: (h) => h.trophies.length >= 1 },
  { id: 'palace', icon: '👑', name: 'Five-star palace', text: 'Earn all five hotel stars', hearts: 60, ok: (h) => h.grade >= 5 },
];
export const awardsReady = (h) => AWARDS.filter((a) => !h.awards[a.id] && a.ok(h)).length;

// ---------- the manager's office ----------
const TABS = [['hotel', '📈 Hotel'], ['team', '👔 Team'], ['guests', '💌 Regulars'], ['awards', '🏆 Awards'], ['build', '🏗️ Build']];
export function openOffice(tab = 'hotel') {
  const s = G.state; const h = hs(s); const L = levelOf(h.xp || 0);
  let body = '';
  if (tab === 'hotel') {
    const led = ledger(h); const row = (k, n) => `<div><span>${k}</span><b>${money(n)}</b></div>`;
    const next = Object.entries(UNLOCKS).filter(([l]) => +l > L.lvl).slice(0, 3);
    body = `<div class="sv-lvl"><b>Hotel level ${L.lvl}</b>${L.need ? `<div class="sv-xpbar"><span style="width:${(L.into / L.need) * 100}%"></span></div><small>${L.into} / ${L.need} XP to level ${L.lvl + 1}</small>` : '<small>The top level!</small>'}</div>
      <p class="hint" style="text-align:center">Every check-in, stay, room-service tray, tidy room, seasonal job and event earns XP. Each new level gives hearts.</p>
      ${next.length ? `<div class="swatch-head">Coming up</div><ul class="sv-reqs">${next.map(([l, u]) => `<li><span>${u.icon}</span>${esc(u.text)} <small>Level ${l}</small></li>`).join('')}</ul>` : ''}
      <div class="swatch-head">📒 Today's ledger</div>
      <div class="sv-ledger">${row(`Stays (${led.d.count})`, led.d.stays)}${row('Room-service tips', led.d.tips)}${row('Ballroom events', led.d.events)}${row('Staff wages', -led.d.wages)}<div class="tot"><span>Profit today</span><b>${money(led.d.stays + led.d.tips + led.d.events - led.d.wages)}</b></div></div>
      <p class="hint" style="text-align:center">Yesterday's profit: ${money(led.prev.stays + led.prev.tips + led.prev.events - led.prev.wages)}</p>
      <div class="swatch-head">🏷️ Room prices</div>
      ${L.lvl >= 2 ? PRICES.map((p) => `<div class="row ${priceOf(h).id === p.id ? 'sv-on' : ''}"><div class="sv-xicon">${p.icon}</div><div class="grow"><div class="name">${esc(p.name)}</div><div class="sub">${esc(p.text)}</div></div>${priceOf(h).id === p.id ? '<span class="secret-tag">Now</span>' : `<button class="buy" data-price="${p.id}">Set</button>`}</div>`).join('') : '<p class="hint" style="text-align:center">🔒 Reach hotel level 2 to set your own prices.</p>'}`;
  } else if (tab === 'team') {
    const members = h.team.map((m) => { const R = roleOf(m.role); const cheerOk = Date.now() - (m.cheer || 0) > 60 * MIN && m.en < 100; return `<div class="row sv-member"><div class="sv-mcow">${cowPic(m.cow, m.rest ? 'sleepy' : 'happy')}</div><div class="grow"><div class="name">${R.icon} ${esc(m.name)} <small>${esc(R.name)} · ${'★'.repeat(m.lvl)}${'☆'.repeat(5 - m.lvl)}</small></div><div class="sv-enbar ${m.rest ? 'rest' : ''}"><span style="width:${m.en}%"></span></div><div class="sub">${m.rest ? '☕ Resting in the staff room' : '💪 On duty'} · ${Math.round(m.en)}% energy${m.lvl < 5 ? ` · ${Math.floor(m.xp)}/${STAFF_XP[m.lvl]} jobs to the next star` : ''}</div></div><button class="buy" data-cheer="${m.id}" ${cheerOk ? '' : 'disabled'}>📣 Cheer</button></div>`; }).join('') || '<p class="hint" style="text-align:center">No staff yet. Hire your first below!</p>';
    const hires = ROLES.map((R) => {
      const n = h.team.filter((m) => m.role === R.id).length; const cost = R.hire[n] || 0; const lock = hotelLevel(h) < R.lvl; const full = n >= maxHires(h);
      return `<div class="row ${lock ? 'dim' : ''}"><div class="sv-xicon">${R.icon}</div><div class="grow"><div class="name">${esc(R.name)} ${n ? `<small>(${n} on the team)</small>` : ''}</div><div class="sub">${esc(R.what)}</div></div>${lock ? `<span class="secret-tag">Level ${R.lvl}</span>` : full ? `<span class="hint">${n >= 2 ? 'Full' : 'More at level 12'}</span>` : `<button class="buy" data-hire="${R.id}" ${s.money < cost ? 'disabled' : ''}>${ico('coin')} ${money(cost)}</button>`}</div>`;
    }).join('');
    body = `<p class="hint" style="text-align:center">Work uses up energy. Tired staff rest in the staff room by themselves and come back when they are full. Cheer one on for +30 energy (once an hour each). Staff earn stars as they work, and each takes ${Math.round(WAGE * 100)}% of every bill as wages (a little more per star). Wages now: ${Math.round(wageShare(h) * 1000) / 10}%.</p>
      <div class="swatch-head">Your team</div>${members}
      <div class="swatch-head">Hire</div>${hires}`;
  } else if (tab === 'guests') {
    const lock = hotelLevel(h) < 3;
    body = lock ? '<p style="text-align:center">🔒 Regular guests start coming back at hotel level 3.</p>' : `<p class="hint" style="text-align:center">Regulars come back again and again, about once a day each. Give one the room she wishes for and she likes you a little more, with a bit more of her story. At 5 hearts she brings you something special and 25 ${ico('heart')}.</p>` + REGULARS.map((R) => { const st = h.regs[R.id] || { f: 0 }; const lines = R.story.filter((_, i) => st.f >= [1, 3, 5][i]); return `<div class="row sv-reg"><svg class="mall-cow" viewBox="0 0 100 112">${inner(cowSVG(cowOf(R.cow)))}</svg><div class="grow"><div class="name">${R.icon} ${esc(R.name)} <small class="sv-reghearts">${'♥'.repeat(st.f)}${'♡'.repeat(REG_MAX - st.f)}</small></div><div class="sub">Wishes for ${esc(R.wishText)}.${lines.map((l) => `<br>💬 ${esc(l)}`).join('')}${st.f >= REG_MAX ? `<br>🎁 Gave you ${esc(R.gift)}.` : ''}</div></div></div>`; }).join('');
  } else if (tab === 'awards') {
    body = `<div class="sv-awards">${AWARDS.map((a) => { const got = h.awards[a.id]; const ok = a.ok(h); return `<div class="sv-award ${got ? 'got' : ok ? 'ready' : ''}"><span>${got || ok ? a.icon : '🔒'}</span><b>${esc(a.name)}</b><small>${esc(a.text)}</small>${got ? '<em>✓</em>' : ok ? `<button class="pill small go" data-award="${a.id}">+${a.hearts} ${ico('heart')}</button>` : `<em>+${a.hearts} ♥</em>`}</div>`; }).join('')}</div>`;
  } else {
    const row = (x, owned, lockLvl) => `<div class="row ${lockLvl ? 'dim' : ''}"><div class="sv-xicon">${x.icon}</div><div class="grow"><div class="name">${esc(x.name)}</div><div class="sub">${esc(x.what)}</div></div>${owned ? '<span class="secret-tag">Open ✓</span>' : lockLvl ? `<span class="secret-tag">Level ${lockLvl}</span>` : `<button class="buy" data-${x.sroom ? 'sroom' : 'ex'}="${x.id}" ${s.money < x.cost ? 'disabled' : ''}>${ico('coin')} ${money(x.cost)}</button>`}</div>`;
    body = `<div class="swatch-head">Amenities</div>${AMEN.map((x) => row(x, !!h.extras[x.id], 0)).join('')}
      ${row({ id: 'ballroom', name: 'Ballroom', icon: '💃', cost: BALLROOM_COST, what: 'Host parties, galas, weddings, conferences and balls.' }, ballroomOpen(h), hotelLevel(h) < 4 ? 4 : 0).replace('data-ex="ballroom"', 'data-ballroom="1"')}
      ${[['restaurant', '🍽️', 'Restaurant', RESTAURANT, 'Guests order dinner to their rooms; cook it for big tips.'], ['tourdesk', '🗺️', 'Excursions desk', TOUR_DESK, 'Send guests on trips for souvenirs and better reviews.'], ['petspa', '🐾', 'Pet spa', PET_SPA, 'Guests with pets pay 20% more and review higher.']].map(([id, icon, name, P, what]) => row({ id, icon, name, cost: P.cost, what }, !!h.extras[id], hotelLevel(h) < P.lvl ? P.lvl : 0).replace(`data-ex="${id}"`, `data-place="${id}"`)).join('')}
      <div class="swatch-head">Staff room</div>${SROOM.map((x) => row({ ...x, sroom: true }, !!h.sroom[x.id], hotelLevel(h) < x.lvl ? x.lvl : 0)).join('')}
      <p class="hint" style="text-align:center">The front desk till has ${money(h.till)} waiting · ${money(h.earned)} collected so far.</p>`;
  }
  const dot = awardsReady(h);
  const m = openModal(`<h2>🗂️ Manager's office</h2>
    <div class="sv-otabs">${TABS.map(([id, name]) => `<button class="pill small ${tab === id ? 'pink' : ''} ${id === 'awards' && dot ? 'sv-dot' : ''}" data-tab="${id}">${name}</button>`).join('')}</div>
    ${body}
    <div class="btns"><button class="pill" id="ofClose">Close</button></div>`);
  m.querySelector('#ofClose').onclick = closeModal;
  m.querySelectorAll('[data-tab]').forEach((b) => { b.onclick = () => { play('tap'); openOffice(b.dataset.tab); }; });
  m.querySelectorAll('[data-price]').forEach((b) => { b.onclick = () => { hs().price = b.dataset.price; play('tap'); save(); openOffice('hotel'); }; });
  m.querySelectorAll('[data-cheer]').forEach((b) => { b.onclick = () => {
    const mem = hs().team.find((x) => x.id === b.dataset.cheer); if (!mem) return;
    mem.en = Math.min(100, mem.en + 30); mem.cheer = Date.now(); if (mem.en > 30) mem.rest = false;
    play('yay'); save(); toast(`📣 ${esc(mem.name)} feels great! Back to work with a spring in her step.`); redrawHotel(true); openOffice('team');
  }; });
  m.querySelectorAll('[data-hire]').forEach((b) => { b.onclick = () => {
    const s2 = G.state; const h2 = hs(s2); const R = roleOf(b.dataset.hire); const n = h2.team.filter((x) => x.role === R.id).length; const cost = R.hire[n];
    if (n >= maxHires(h2) || hotelLevel(h2) < R.lvl || s2.money < cost) return;
    s2.money -= cost; const mem = newMember(h2, R.id); h2.team.push(mem); h2.extras[R.id] = h2.extras[R.id] || Date.now();
    play('yay'); confetti(50); save(); changed('money'); redrawHotel(true); openOffice('team');
    toast(`🎉 ${R.icon} <b>${esc(mem.name)}</b> the ${esc(R.name.toLowerCase())} joined the team!`);
  }; });
  m.querySelectorAll('[data-award]').forEach((b) => { b.onclick = () => {
    const s2 = G.state; const h2 = hs(s2); const a = AWARDS.find((x) => x.id === b.dataset.award); if (!a || h2.awards[a.id] || !a.ok(h2)) return;
    h2.awards[a.id] = Date.now(); s2.hearts += a.hearts; changed('hearts'); play('yay'); confetti(60); save(); redrawHotel(true); openOffice('awards');
    toast(`🏆 <b>${esc(a.name)}</b>! +${a.hearts} ${ico('heart')}`);
  }; });
  m.querySelectorAll('[data-ex]').forEach((b) => { b.onclick = () => { buyExtra(b.dataset.ex, true); openOffice('build'); }; });
  m.querySelectorAll('[data-ballroom]').forEach((b) => { b.onclick = openBallroom; });
  m.querySelectorAll('[data-place]').forEach((b) => { b.onclick = () => (b.dataset.place === 'petspa' ? openPetSpa() : buildPlace(b.dataset.place)); });
  m.querySelectorAll('[data-sroom]').forEach((b) => { b.onclick = () => {
    const s2 = G.state; const h2 = hs(s2); const x = SROOM.find((y) => y.id === b.dataset.sroom); if (!x || h2.sroom[x.id] || s2.money < x.cost || hotelLevel(h2) < x.lvl) return;
    s2.money -= x.cost; h2.sroom[x.id] = Date.now(); play('yay'); confetti(40); save(); changed('money'); redrawHotel(true); openOffice('build');
    toast(`${x.icon} A <b>${esc(x.name.toLowerCase())}</b> for the staff room!`);
  }; });
}
export function levelUpCard(l) {
  play('yay'); confetti(120);
  const u = UNLOCKS[l];
  const m = openModal(`<h2>📈 Hotel level ${l}!</h2><div class="sea-hero" style="background:#fff3b0">${u ? u.icon : '⭐'}</div>
    <p style="text-align:center">The Seaview is growing! You get <b>${5 * l}</b> ${ico('heart')}.</p>
    ${u ? `<p style="text-align:center"><b>New:</b> ${esc(u.text)}.</p>` : ''}
    <div class="btns"><button class="pill go" id="luOk">Hooray!</button></div>`);
  m.querySelector('#luOk').onclick = closeModal;
}
export const seasonName = () => HS[hotelSeason()].name;
