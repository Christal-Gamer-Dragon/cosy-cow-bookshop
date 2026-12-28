// Buttercup Hospital: a cosy hospital to run in Buttercup Bay. Cows come in with silly ailments (trumpet
// hiccups, glitter itch, a swallowed squeaker). You check them over with the doctor's tools, match what you
// find against the notebook, then make them better with your own hooves. Every ailment has its own care plan of
// four or five steps (mix the syrup, pour it, wind a bandage...), and a last check with the tools; the newer
// steps live in hospitalcare.js. Then they are tucked up in the ward for a few minutes,
// where they may ring for something, and they leave a thank-you card when they go home.
// Rooms, beds and staff make it grow, and ten hospital levels bring new ailments. Nothing ever goes wrong for
// a patient: a slip only costs a star. Everything is saved, and beds and staff carry on while you are away.
import { G, save, changed, earn, dayKey } from './game.js?v=202612280205';
import { COWS } from './data.js?v=202612280205';
import { cowSVG } from './art.js?v=202612280205';
import { esc, money, ico, toast, confetti, burstAt, openModal, closeModal, modalOpen } from './ui.js?v=202612280205';
import { play } from './audio.js?v=202612280205';
import { friendClub, isRegular } from './friends.js?v=202612280205';
import { bs, lvlOf, hospitalStarPay } from './bay.js?v=202612280205';
import { hotelSeason, HS } from './hotelseason.js?v=202612280205';
import { CARE, PLASTER_AT } from './hospitalcare.js?v=202612280205';
import { TOOLS, toolOf, FINDS, AILMENTS, ailOf, findingOf, STEPS, WASHES, NEEDS, COMFORTS, BED_WISHES, CAST_COLORS, CAST_STICKERS, ROOMS, BED_COST, STAFF, LEVEL_UP_HEARTS, MAX_LEVEL, xpFor } from './hospitaldata.js?v=202612280205';
import { plasterAt, toolSVG, findSVG, lookSVG, comfortSVG, stickerAt, stickerSVG, hospitalSVG, cowAt, badge, heart, star, flower } from './hospitalart.js?v=202612280205';

export const HOSP_NAME = 'Buttercup Hospital';
export const PATIENTS_A_DAY = 8;
const SEATS = 4;
const BED_MINS = 10;
const WISH_AT = 0.4; // how far through her nap a patient may ring the bell
const DOC_MINS = 30; const DOC_MAX = 24;
const NEW_AILMENT = 5; // hearts for the first time you cure something
const BOOK_HEARTS = 100;
const O = '#6b4a3f';
const rnd = (n) => Math.floor(Math.random() * n);
const pick = (l) => l[rnd(l.length)];
const shuffle = (l) => { const a = l.slice(); for (let i = a.length - 1; i > 0; i--) { const j = rnd(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; };

// ---------- state: s.bay.hosp ----------
export function ho(s = G.state) {
  const b = bs(s); const h = b.hosp || (b.hosp = {});
  h.xp = h.xp || 0; h.next = h.next || 1; h.wait = h.wait || []; h.beds = h.beds || [null, null]; h.rooms = h.rooms || {}; h.staff = h.staff || {};
  h.book = h.book || {}; h.cards = h.cards || []; h.healed = h.healed || 0; h.stars3 = h.stars3 || 0; h.jar = h.jar || 0; h.jarN = h.jarN || 0;
  h.day = h.day || { key: '', n: 0, em: 0, seen: 0 };
  if (h.day.key !== dayKey()) h.day = { key: dayKey(), n: 0, em: 0, seen: 0 };
  return h;
}
export function levelInfo(xp) { let l = 1; let left = xp; while (l < MAX_LEVEL && left >= xpFor(l)) { left -= xpFor(l); l++; } return { l, have: left, need: l < MAX_LEVEL ? xpFor(l) : 0 }; }
const level = (h) => levelInfo(h.xp).l;
const perDay = (h) => PATIENTS_A_DAY + (h.staff.fern ? 4 : 0);
export const paidLeft = (s = G.state) => { const h = ho(s); return Math.max(0, perDay(h) - h.day.n); };
export const HOSP_GOAL = 3;
export const seenToday = (s = G.state) => ho(s).day.seen;
const canMeet = (h, a) => a.lvl <= level(h) && (!a.room || h.rooms[a.room]) && (!a.season || a.season === hotelSeason());
const starPay = (s) => hospitalStarPay(s) * (ho(s).rooms.pharm ? 1.2 : 1);
const cowOf = (id) => COWS.find((c) => c.id === id) || COWS[0];
const cowPic = (id, mood = 'normal', extra = '') => `<svg viewBox="-4 -6 108 120" class="hsp-cowpic">${cowAt(cowSVG(cowOf(id), mood), 0, 0, 100, extra)}</svg>`;

function newPatient(h, em = 0) {
  const list = AILMENTS.filter((a) => canMeet(h, a)); const busy = h.wait.map((p) => p.a);
  // New ailments and this season's come up more often, and the waiting room rarely has two the same.
  const pool = list.filter((a) => !busy.includes(a.id)); const from = pool.length ? pool : list;
  const w = from.map((a) => (h.book[a.id] ? 1 : 2.5) + (a.season ? 0.8 : 0)); let x = Math.random() * w.reduce((a, b) => a + b, 0);
  const a = from.find((_, i) => (x -= w[i]) < 0) || from[0];
  // The notebook page to choose from: the right answer and up to three others, lookalikes first.
  const like = (b) => TOOLS.reduce((n, t) => n + (b.find[t.id] && b.find[t.id] === a.find[t.id] ? 1 : 0), 0);
  const others = shuffle(list.filter((b) => b !== a)).sort((b, c) => like(c) - like(b)).slice(0, 3);
  const inside = [...h.wait, ...h.beds.filter(Boolean)].map((p) => p.cow);
  const cows = COWS.filter((c) => !c.rare && !inside.includes(c.id)); const cow = pick(cows.length ? cows : COWS);
  return { id: h.next++, cow: cow.id, a: a.id, say: rnd(a.say.length), em, f: {}, no: [], c: shuffle([a, ...others]).map((b) => b.id) };
}
function fillSeats(h) {
  while (h.wait.length < SEATS - 1) h.wait.push(newPatient(h));
  // The ambulance calls twice a day, once you have found your feet.
  if (!h.amb && h.day.em < 2 && level(h) >= 2 && Date.now() - (h.emT || 0) > 20 * 60000) { h.day.em += 1; h.emT = Date.now(); h.amb = newPatient(h, 1); }
}
// Beds, bells and the staff, caught up to now.
export function tickHosp(s = G.state, now = Date.now()) {
  if (!lvlOf(s, 'hospital')) return;
  const h = ho(s);
  h.beds.forEach((b, i) => {
    if (!b) return;
    if (h.staff.poppy) { if (b.wish && !b.got && now >= bellAt(b)) giveWish(s, b, true); if (now >= b.end) sendHome(s, i, true); }
  });
  if (h.staff.barley) {
    if (!h.docT) h.docT = now;
    const n = Math.floor((now - h.docT) / (DOC_MINS * 60000));
    if (n > 0) { h.docT += n * DOC_MINS * 60000; const add = Math.max(0, Math.min(n, DOC_MAX - h.jarN)); h.jarN += add; h.jar += add * starPay(s); h.docSeen = (h.docSeen || 0) + add; }
  }
}
const bellAt = (b) => b.t + (b.end - b.t) * WISH_AT;
const ringing = (b, now = Date.now()) => !!(b && b.wish && !b.got && now >= bellAt(b) && now < b.end);
const rested = (b, now = Date.now()) => !!(b && now >= b.end);
// How many things are waiting for you, for the dot on the bay map.
export function hospNeeds(s = G.state) {
  if (!lvlOf(s, 'hospital')) return 0; tickHosp(s); const h = ho(s);
  return h.beds.filter((b) => rested(b) || ringing(b)).length + (h.jarN >= DOC_MAX ? 1 : 0) + (h.amb ? 1 : 0);
}
function giveWish(s, b, byNurse) { b.got = 1; s.hearts += 1; if (!byNurse) b.love = 1; }
function sendHome(s, i, byNurse) {
  const h = ho(s); const b = h.beds[i]; if (!b) return null;
  const coins = Math.round((starPay(s) * (b.paid ? 0.5 : 0.05) * (b.love ? 1.5 : 1)) / 100) * 100;
  if (byNurse) h.jar += coins; else earn(coins);
  if (b.paid) s.hearts += 1;
  h.beds[i] = null; addCard(h, b);
  return { coins, b };
}
function addCard(h, b) { h.cards.unshift({ cow: b.cow, a: b.a, k: b.k || 'heart', t: Date.now() }); h.cards.length = Math.min(24, h.cards.length); }
function addXP(s, n) {
  const h = ho(s); const before = level(h); h.xp += n; const now = level(h); if (now <= before) return null;
  s.hearts += LEVEL_UP_HEARTS * (now - before);
  return { l: now, fresh: AILMENTS.filter((a) => a.lvl > before && a.lvl <= now && !a.season) };
}

// ---------- the screen ----------
let wrap = null; let onLeave = null; let timer = null; let sig = ''; let mode = 'home';
const $w = (q) => wrap.querySelector(q);
export function closeHospital() {
  if (!wrap) return; clearInterval(timer); timer = null; wrap.remove(); wrap = null; mode = 'home';
  save(); changed('money'); const cb = onLeave; onLeave = null; if (cb) cb();
}
export function openHospital(leave) {
  const s = G.state; if (wrap || !lvlOf(s, 'hospital')) return;
  onLeave = leave || null; const h = ho(s); const home0 = h.cards[0] && h.cards[0].t; tickHosp(s); fillSeats(h);
  wrap = document.createElement('div'); wrap.className = 'hsp-wrap';
  wrap.innerHTML = '<div class="hsp-top"><button class="pill small" id="hspBack"></button><div class="hsp-title"></div><div class="hsp-money"></div></div><div class="hsp-body" id="hspBody"></div>';
  document.body.appendChild(wrap); save(); home();
  timer = setInterval(() => { if (mode === 'home' && !modalOpen()) { tickHosp(); fillSeats(ho()); drawHouse(); } }, 1000);
  if (!h.seen) { h.seen = 1; save(); welcome(); } else if (h.staff.poppy && h.cards[0] && h.cards[0].t !== home0) toast('💌 Poppy waved some patients home while you were out. Their cards are on the board.', 3600);
}
function frame(title, back, onBack) {
  $w('.hsp-title').textContent = title; const b = $w('#hspBack'); b.textContent = back; b.onclick = onBack; purse();
  const body = $w('#hspBody'); body.scrollTop = 0; return body;
}
function purse() { $w('.hsp-money').innerHTML = `${ico('coin')} ${money(G.state.money)}`; }
function welcome() {
  const m = openModal(`<h2>Welcome, Doctor!</h2><div class="hsp-hello">${cowPic('strawberry', 'happy', lookSVG('hiccup'))}</div>
    <ol class="hsp-how"><li><i>${toolSVG('steth')}</i><span><b>Check her over.</b> Pick a tool and tap the glowing spot.</span></li>
    <li><i>${comfortSVG('book')}</i><span><b>Look in the notebook.</b> Pick the ailment that fits what you found.</span></li>
    <li><i>${comfortSVG('bottle')}</i><span><b>Make her better.</b> Follow the care plan: mix syrups, wind bandages, net butterflies.</span></li>
    <li><i>${comfortSVG('blanket')}</i><span><b>Tuck her in.</b> She naps in the ward, then goes home and leaves you a card.</span></li></ol>
    <p class="hint" style="text-align:center">Nobody ever gets worse here. Take all the time you like.</p>
    <div class="btns"><button class="pill go" id="hspOk">See my first patient</button></div>`);
  m.querySelector('#hspOk').onclick = () => { closeModal(); if (wrap) exam(ho().wait[0]); };
}

function home() {
  mode = 'home'; sig = '';
  const body = frame(HOSP_NAME, '‹ Bay', closeHospital); body.className = 'hsp-body';
  body.innerHTML = `<div class="hsp-stat"><button class="hsp-lvl" id="hspLvl"></button><button class="hsp-jar" id="hspJar"></button></div><div class="hsp-house" id="hspHouse"></div>
    <nav class="hsp-nav"><button data-tab="rooms"><i>${roomIcon}</i>Rooms</button><button data-tab="team"><i>${nurseIcon}</i>Team</button><button data-tab="book"><i>${comfortSVG('book')}</i>Notebook</button><button data-tab="cards"><i>${cardIcon}</i>Cards</button></nav>`;
  $w('.hsp-nav').onclick = (e) => { const b = e.target.closest('[data-tab]'); if (!b) return; play('tap'); ({ rooms: roomsCard, team: teamCard, book: bookCard, cards: cardsCard })[b.dataset.tab](); };
  $w('#hspLvl').onclick = () => { play('tap'); bookCard(); };
  $w('#hspJar').onclick = () => {
    const s = G.state; const h = ho(s); const n = Math.floor(h.jar); if (n < 1) { toast(h.staff.barley || h.staff.poppy ? 'The thank-you jar is empty for now.' : 'Hire Dr Barley or Nurse Poppy, and they will fill this jar while you are away.', 2800); return; }
    earn(n); h.jar = 0; h.jarN = 0; play('coin'); burstAt($w('#hspJar'), 'star', 8); save(); changed('money'); purse(); sig = ''; drawHouse(); toast(`${ico('coin')} <b>${money(n)}</b> from the thank-you jar!`);
  };
  $w('#hspHouse').onclick = (e) => {
    const el = e.target.closest('[data-wait], [data-bed], [data-buybed], [data-room], [data-amb], [data-go], [data-cards]'); if (!el) return; const d = el.dataset; const h = ho();
    if (d.wait) { play('pop'); exam(h.wait[+d.wait]); } else if (d.amb) { play('bell'); exam(h.amb); } else if (d.go) { play('pop'); exam(h.amb || h.wait[0]); } else if (d.bed) tapBed(+d.bed); else if (d.cards) cardsCard(); else roomsCard();
  };
  drawHouse();
}
const roomIcon = `<svg viewBox="0 0 48 48"><path d="M7 22 L24 8 L41 22 V41 H7Z" fill="#ffe3ec" stroke="${O}" stroke-width="2.4" stroke-linejoin="round"/><path d="M4 24 L24 7 L44 24" fill="none" stroke="${O}" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"/>${badge(24, 28, 18)}</svg>`;
const nurseIcon = `<svg viewBox="0 0 48 48"><path d="M7 30 Q10 12 24 12 Q38 12 41 30 Q24 24 7 30Z" fill="#fff" stroke="${O}" stroke-width="2.4" stroke-linejoin="round"/>${badge(24, 21, 14)}<path d="M9 33 Q24 27 39 33" fill="none" stroke="#ff9fb8" stroke-width="4" stroke-linecap="round"/></svg>`;
const cardIcon = `<svg viewBox="0 0 48 48"><rect x="7" y="9" width="34" height="30" rx="4" fill="#fffaf0" stroke="${O}" stroke-width="2.4" transform="rotate(-6 24 24)"/>${heart(24, 24, 18, '#ff7d9c', O)}</svg>`;
const CARD_COLS = ['#ffd3df', '#d6ecfb', '#fff0b8', '#d8f3e4', '#e8daf9', '#ffe1cc'];
const SHORT = (n) => (n >= 1e6 ? `$${n / 1e6}M` : `$${n / 1000}K`);
// The staff wear little nurse caps, and the doctor his head mirror.
const cap = `<path d="M33 19 Q35 5 50 5 Q65 5 67 19 Q50 13 33 19Z" fill="#fff" stroke="${O}" stroke-width="2.2" stroke-linejoin="round"/>${heart(50, 12, 9, '#ff7d9c')}`;
const coat = `<path d="M31 78 Q26 96 30 102 H44 L50 84 L56 102 H70 Q74 96 69 78 Q50 86 31 78Z" fill="#fff" stroke="${O}" stroke-width="2.2" stroke-linejoin="round"/><path d="M40 80 Q42 92 50 92 Q58 92 60 80" fill="none" stroke="#a9a0f0" stroke-width="2.6"/><circle cx="50" cy="93" r="3.4" fill="#e9eef5" stroke="${O}" stroke-width="1.4"/><path d="M26 27 Q50 17 74 27" fill="none" stroke="#8d8a94" stroke-width="3"/><circle cx="50" cy="21" r="6" fill="#e9eef5" stroke="${O}" stroke-width="1.8"/>`;
const staffSVG = (id, mood = 'happy') => { const m = STAFF.find((x) => x.id === id); return cowSVG({ ...m, id: `hsp-${id}` }, mood).replace(/<\/svg>\s*$/, `${id === 'barley' ? coat : cap}</svg>`); };

function drawHouse() {
  if (!wrap || mode !== 'home') return; const s = G.state; const h = ho(s); const now = Date.now(); const L = levelInfo(h.xp); const left = paidLeft(s);
  const hour = new Date().getHours(); const night = hour >= 20 || hour < 6;
  const v = {
    night, season: hotelSeason(), amb: !!h.amb, rooms: h.rooms, cards: h.cards.slice(0, 6).map((c, i) => CARD_COLS[(c.a.length + i) % 6]),
    wait: h.wait.map((p) => ({ ...p, label: `${cowOf(p.cow).name}, waiting` })),
    beds: Array.from({ length: 6 }, (_, i) => { const b = h.beds[i]; const own = i < h.beds.length; return { own, ...(b ? { id: b.cow, p: Math.min(1, Math.round(((now - b.t) / (b.end - b.t)) * 15) / 15), bub: rested(b, now) ? 'home' : ringing(b, now) ? 'bell' : '', label: `${cowOf(b.cow).name} in bed` } : {}) }; }),
    sale: Object.fromEntries(ROOMS.map((r) => [r.id, { id: r.id, name: r.name, price: SHORT(r.cost) }])), staff: {},
  };
  const k = JSON.stringify([v.night, v.season, v.amb, h.rooms, h.cards.length, h.wait.map((p) => p.id), v.beds, Object.keys(h.staff), L, left, Math.floor(h.jar)]);
  if (k === sig) return; sig = k;
  v.wait = v.wait.map((p) => ({ ...p, cow: cowSVG(cowOf(p.cow), 'normal'), look: lookSVG(p.a) }));
  v.beds = v.beds.map((b) => (b.id ? { ...b, cow: cowSVG(cowOf(b.id), b.bub ? 'happy' : 'sleepy') } : b));
  v.staff.temp = cowSVG({ id: 'hsp-temp', base: '#fffaf3', spot: '#c9b3e8', snout: '#ffd0dc', acc: 'bow' }, 'happy');
  for (const m of STAFF) if (h.staff[m.id]) v.staff[m.id] = staffSVG(m.id);
  $w('#hspHouse').innerHTML = hospitalSVG(v);
  $w('#hspLvl').innerHTML = `<b>Level ${L.l}</b><span class="hsp-bar"><i style="width:${L.need ? (L.have / L.need) * 100 : 100}%"></i></span><small>${left ? `${left} paid patient${left === 1 ? '' : 's'} left today` : 'All paid visits done today'}</small>`;
  $w('#hspJar').innerHTML = `${ico('coin')}<span><b>${money(h.jar)}</b><small>Thank-you jar</small></span>`; $w('#hspJar').classList.toggle('full', h.jar >= 1);
  purse();
}

// ---------- the ward ----------
function tapBed(i) {
  const s = G.state; const h = ho(s); const b = h.beds[i]; if (!b) return; const c = cowOf(b.cow); const now = Date.now();
  if (rested(b, now)) {
    const r = sendHome(s, i); play('yay'); save(); changed('money'); changed('hearts'); sig = ''; drawHouse();
    const m = openModal(`<h2>All better!</h2><div class="hsp-hello">${cowPic(b.cow, 'happy', stickerAt(b.k || 'heart', 50, 92, 9))}</div>${cardHTML(h.cards[0], true)}
      <div class="van-haul"><span>${ico('coin')} <b>+${money(r.coins)}</b></span>${b.paid ? `<span>${ico('heart')} <b>+1</b></span>` : ''}</div>
      <div class="btns"><button class="pill go" id="hspBye">Bye-bye, ${esc(c.name)}!</button></div>`);
    m.querySelector('#hspBye').onclick = closeModal; return;
  }
  if (ringing(b, now)) {
    const opts = shuffle([b.wish, ...shuffle(Object.keys(BED_WISHES).filter((k) => k !== b.wish)).slice(0, 3)]);
    const m = openModal(`<h2>Ding ding!</h2><div class="hsp-hello">${cowPic(b.cow, 'normal')}</div><p style="text-align:center"><b>${esc(c.name)}:</b> "Could I have ${BED_WISHES[b.wish]}, please?"</p>
      <div class="hsp-picks four">${opts.map((k) => `<button data-w="${k}">${comfortSVG(k)}<b>${COMFORTS[k]}</b></button>`).join('')}</div>`);
    m.querySelectorAll('[data-w]').forEach((el) => { el.onclick = () => {
      if (b.got) return;
      if (el.dataset.w !== b.wish) { el.classList.add('no'); play('tap'); return; }
      giveWish(G.state, b); play('pat'); burstAt(el, 'heart', 8); save(); changed('hearts'); sig = ''; closeModal(); drawHouse(); toast(`${ico('heart')} "Just what I wanted!" +1 heart, and a bigger thank-you later.`);
    }; }); return;
  }
  const mins = Math.max(1, Math.ceil((b.end - now) / 60000)); play('tap');
  toast(`Shh! <b>${esc(c.name)}</b> is getting over ${esc(ailOf(b.a).name.toLowerCase().replace(/^(the|lost) /, (x) => (x === 'lost ' ? 'losing ' : x)))}. Ready to go home in about ${mins} minute${mins === 1 ? '' : 's'}.`, 2800);
}

// ---------- the exam room ----------
// The stage: the room behind, the exam table, and the cow drawn from (50, 30) so her own box is 100 x 112.
const CX = 50; const CY = 30;
const inside = (x) => `<g transform="translate(${CX} ${CY})">${x}</g>`;
const roomBack = () => `<rect x="-300" y="-200" width="800" height="600" fill="#e6f7ee"/><path d="M-300 122 H500 V400 H-300Z" fill="#d3e8ea"/><path d="M-300 118 H500 V124 H-300Z" fill="#fff"/><path d="M-300 121 H500" stroke="${O}" stroke-width="1" opacity=".4"/>
  ${[[12, 14], [44, 4], [170, 8], [150, 30], [28, 62], [176, 70], [8, 100], [160, 104], [30, -18], [92, -26], [150, -14], [62, -44], [176, -40]].map(([x, y]) => heart(x, y, 7, '#d2efe0')).join('')}
  <g transform="translate(17 14)"><rect width="30" height="40" rx="3" fill="#fff" stroke="${O}" stroke-width="1.6"/><g font-family="Sour Gummy, sans-serif" font-weight="800" fill="${O}" text-anchor="middle"><text x="15" y="14" font-size="13">M</text><text x="15" y="24" font-size="9">O O</text><text x="15" y="31" font-size="6">M O O</text><text x="15" y="36.4" font-size="4">M O O O O</text></g></g>
  <path d="M184 122 V44 q0 -12 -12 -12" fill="none" stroke="${O}" stroke-width="2.6"/><path d="M178 27 h-14 l-6 13 h20Z" fill="#ffd36e" stroke="${O}" stroke-width="1.8" stroke-linejoin="round"/><path d="M158 40 L128 118 H190 L178 40Z" fill="#fff6c4" opacity=".3"/>`;
const table = `<rect x="22" y="134" width="156" height="16" rx="7" fill="#ff9fb8" stroke="${O}" stroke-width="2.4"/><path d="M28 139 H172" stroke="#fff" stroke-width="2.4" opacity=".6" stroke-linecap="round"/><path d="M38 150 V400 M162 150 V400" stroke="${O}" stroke-width="5"/><path d="M38 151 V400 M162 151 V400" stroke="#e9eef5" stroke-width="2.2"/>`;
const stage = (cow, { front = '', table: tb = true } = {}) => `<svg class="hsp-scene" viewBox="16 4 168 160" preserveAspectRatio="xMidYMid meet">${roomBack()}${tb ? table : ''}<g class="hsp-cow">${cow}</g><g class="hsp-front">${front}</g></svg>`;
const bigCow = (id, mood, extra = '') => cowAt(cowSVG(cowOf(id), mood), CX, CY, 100, extra);
// Where a finger is, in the cow's box.
const cowPt = (svg, e) => { const q = new DOMPoint(e.clientX, e.clientY).matrixTransform(svg.getScreenCTM().inverse()); return [q.x - CX, q.y - CY]; };

function ticket(p, text, cls = '') { return `<div class="hsp-ticket ${cls}"><div class="hsp-face">${cowPic(p.cow, 'normal')}</div><p><b>${esc(cowOf(p.cow).name)}</b>${p.em ? '<em>Ambulance</em>' : ''}<br>${text}</p></div>`; }
const bubbleSay = (t) => { const el = document.createElement('div'); el.className = 'hsp-say'; el.textContent = t; $w('#hspStage').appendChild(el); };
const toHome = () => { play('tap'); save(); home(); };

function exam(p) {
  if (!p) return; const s = G.state; const h = ho(s); const a = ailOf(p.a); mode = 'exam'; let tool = ''; let busy = false;
  if (p.ok) { treat(p); return; }
  const tools = TOOLS.filter((t) => !t.room || h.rooms[t.room]);
  const body = frame('Check-up', '‹ Ward', toHome); body.className = 'hsp-body fit';
  body.innerHTML = `${ticket(p, `"${esc(a.say[p.say])}"`)}
    <div class="hsp-stage" id="hspStage">${stage(bigCow(p.cow, 'normal', lookSVG(p.a)))}<div class="hsp-found" id="hspFound"></div><div class="hsp-tip" id="hspTip"></div></div>
    <div class="hsp-tools n${tools.length}" id="hspTools">${tools.map((t) => `<button data-t="${t.id}">${toolSVG(t.id)}<b>${t.short}</b></button>`).join('')}</div>
    <h3 class="hsp-h">Doctor's notebook <small>Which one fits?</small></h3><div class="hsp-notes" id="hspNotes"></div>`;
  const used = () => Object.keys(p.f);
  const tip = () => { $w('#hspTip').textContent = tool ? `${toolOf(tool).tip}: tap the glowing spot` : used().length ? 'Use another tool, or pick from the notebook' : 'Pick a tool to start'; };
  const ring = () => { const [x, y] = toolOf(tool).at; $w('.hsp-front').innerHTML = inside(`<g data-hit="1" class="hsp-ring"><circle cx="${x}" cy="${y}" r="17" fill="transparent"/><circle cx="${x}" cy="${y}" r="11" fill="#fff6a8" fill-opacity=".5" stroke="#f2a93c" stroke-width="2.6" stroke-dasharray="5 4"/></g>`); };
  const draw = () => {
    $w('#hspFound').innerHTML = used().map((t) => { const f = findingOf(a, t); return `<span class="${f === 'ok' ? '' : 'odd'}">${findSVG(t, f)}<b>${esc(FINDS[t][f])}</b></span>`; }).join('');
    wrap.querySelectorAll('[data-t]').forEach((b) => { b.classList.toggle('on', b.dataset.t === tool); b.classList.toggle('used', !!p.f[b.dataset.t]); });
    $w('#hspNotes').innerHTML = p.c.map((id) => { const x = ailOf(id); return `<button data-a="${id}" class="${p.no.includes(id) ? 'no' : ''}"><b>${esc(x.name)}</b><span>${Object.entries(x.find).map(([t, f]) => { const hit = p.f[t] ? (findingOf(a, t) === f ? 'yes' : 'not') : ''; return `<i class="${hit}">${toolSVG(t)}${hit === 'yes' ? '✓ ' : hit === 'not' ? '✕ ' : ''}${esc(FINDS[t][f])}</i>`; }).join('')}</span></button>`; }).join('');
    tip();
  };
  const useTool = () => {
    if (!tool || busy) return; busy = true; const t = tool; const [x, y] = toolOf(t).at; play('tap');
    // The tool goes to her, then its little window pops up big before it joins the others.
    $w('.hsp-front').innerHTML = inside(`<svg x="${x - 13}" y="${y - 13}" width="30" height="30" viewBox="0 0 48 48" class="hsp-using">${toolSVG(t).replace(/^<svg[^>]*>|<\/svg>$/g, '')}</svg>`);
    const here = body.firstChild; const f = findingOf(a, t);
    setTimeout(() => { if (!here.isConnected) return; const el = document.createElement('div'); el.className = `hsp-window ${t === 'lens' ? 'round' : ''}`; el.innerHTML = `${findSVG(t, f)}<b>${esc(FINDS[t][f])}</b>`; $w('#hspStage').appendChild(el); play(f === 'ok' ? 'pat' : 'chime');
      setTimeout(() => { if (!here.isConnected) return; el.remove(); p.f[t] = 1; tool = ''; busy = false; $w('.hsp-front').innerHTML = ''; save(); draw(); }, 1250); }, 650);
  };
  $w('#hspTools').onclick = (e) => { const b = e.target.closest('[data-t]'); if (!b || busy) return; if (p.f[b.dataset.t]) { toast(`${esc(toolOf(b.dataset.t).name)}: <b>${esc(FINDS[b.dataset.t][findingOf(a, b.dataset.t)].toLowerCase())}</b>.`, 1600); return; } tool = b.dataset.t; play('tap'); ring(); draw(); };
  $w('#hspStage').onclick = (e) => { if (e.target.closest('[data-hit]')) useTool(); else if (!tool && !busy && e.target.closest('.hsp-cow')) { play('pat'); burstAt($w('#hspStage'), 'heart', 3); } };
  $w('#hspNotes').onclick = (e) => {
    const b = e.target.closest('[data-a]'); if (!b || busy) return; const id = b.dataset.a;
    if (!used().length) { play('tap'); toast('Have a look with a tool first, Doctor!', 1800); return; }
    if (p.no.includes(id)) return;
    if (id !== p.a) { p.no.push(id); save(); play('moo'); draw(); const x = ailOf(id); const odd = Object.entries(x.find).find(([t, f]) => findingOf(a, t) !== f); const extra = Object.entries(a.find).find(([t, f]) => findingOf(x, t) !== f && p.f[t]);
      toast(`Hmm, not that one. ${odd ? `${esc(x.name)} would show <b>${esc(FINDS[odd[0]][odd[1]].toLowerCase())}</b>` : `It wouldn't explain <b>${esc(FINDS[(extra || Object.entries(a.find)[0])[0]][(extra || Object.entries(a.find)[0])[1]].toLowerCase())}</b>`}.`, 3000); return; }
    busy = true; p.ok = 1; p.step = 0; p.sc = []; save(); play('yay'); b.classList.add('win'); burstAt(b, 'star', 10); bubbleSay(`That's it! ${a.name}!`);
    const here = body.firstChild; setTimeout(() => { if (here.isConnected) treat(p); }, 1000);
  };
  draw();
}

// ---------- making her better ----------
const RUB_AT = { frost: [[37, 104], [63, 104], [38, 94], [62, 94]], daisy: [[24, 56], [76, 58], [40, 82], [62, 90], [50, 38], [36, 96]], prickle: [[32, 82], [30, 92], [68, 82], [70, 92]], glitter: [[22, 42], [78, 50], [38, 82], [64, 92], [50, 28], [70, 74], [30, 70]], knots: [[32, 26], [50, 18], [68, 26], [18, 76], [42, 34]], rainbow: [[24, 56], [77, 58], [38, 84], [63, 91], [50, 32]], pollen: [[22, 48], [78, 46], [50, 24], [36, 84], [66, 90], [50, 60]], sunny: [[43, 64], [57, 64], [50, 58], [26, 64], [74, 64]] };
const blotch = (id, x, y, i) => ({
  daisy: () => flower(x, y, 6), prickle: () => `<circle cx="${x}" cy="${y}" r="5.5" fill="#ff9a9a" opacity=".85"/><path d="M${x - 2} ${y} h4 M${x} ${y - 2} v4" stroke="#fff" stroke-width="1.4"/>`,
  glitter: () => star(x, y, 6, ['#ffd36e', '#ff9fc6', '#9fd8f0', '#c6a8f0'][i % 4], 1), knots: () => `<path d="M${x - 6} ${y + 4} c-6 -12 20 -12 10 0 s-16 -4 -4 -9 s14 6 8 9" fill="none" stroke="#a87448" stroke-width="2.4" stroke-linecap="round"/>`,
  frost: () => `<path d="M${x - 8} ${y - 4} q8 -4 16 0 l-1 8 l-3 -3 l-3 5 l-3 -5 l-4 4Z" fill="#bfe6fb" stroke="${O}" stroke-width="1.3" stroke-linejoin="round"/>`,
  rainbow: () => ['#ff9f9f', '#ffd36e', '#9fdc9a', '#8fc9f0', '#c3a8f0'].map((c, k) => `<circle cx="${x}" cy="${y}" r="${7 - k * 1.4}" fill="${c}"/>`).join('') + `<circle cx="${x}" cy="${y}" r="7" fill="none" stroke="${O}" stroke-width="1.1"/>`,
  pollen: () => `<circle cx="${x}" cy="${y}" r="6.5" fill="#ffe57a" stroke="#d9a92e" stroke-width="1.5" stroke-dasharray="1.8 2"/>`, sunny: () => `<ellipse cx="${x}" cy="${y}" rx="8" ry="6" fill="#ff6a5e" opacity=".6"/>`,
}[id] || (() => ''))();
// What is left on a spot after each round of cleaning up.
const sore = (x, y) => `<circle cx="${x}" cy="${y}" r="6" fill="#ff9a9a" opacity=".75"/><circle cx="${x}" cy="${y}" r="2.6" fill="#ff7d86" opacity=".7"/>`;
const suds = (x, y) => `<g fill="#fff" stroke="${O}" stroke-width="1"><circle cx="${x - 4}" cy="${y + 1}" r="4.4"/><circle cx="${x + 4}" cy="${y + 2}" r="5"/><circle cx="${x}" cy="${y - 3}" r="4.6" fill="#eafaff"/></g>`;
const drops = (x, y) => [[-4, 0], [3, -3], [4, 5]].map(([a, b]) => `<path d="M${x + a} ${y + b - 5} q-4 6 0 8 q4 -2 0 -8Z" fill="#a9dcf5" stroke="${O}" stroke-width="1"/>`).join('');
const dusty = (x, y) => `<ellipse cx="${x}" cy="${y}" rx="8" ry="5.5" fill="#c9b6a4" opacity=".65"/>`;
const LEFT_ON = { soap: [null, suds, drops], cream: [null, sore], brush: [null, dusty], balm: [null, sore] };
const HAND = { cream: `<g transform="rotate(-24)"><rect x="-6" y="-24" width="12" height="20" rx="3" fill="#bfe8d6" stroke="${O}" stroke-width="1.8"/><rect x="-4" y="-5" width="8" height="5" rx="1.6" fill="#fff" stroke="${O}" stroke-width="1.6"/></g><path d="M-6 3 q0 -5 5 -4 q3 -4 7 0 q4 3 0 6 q-6 4 -12 -2Z" fill="#fff" stroke="${O}" stroke-width="1.3"/>`,
  soap: `<rect x="-13" y="-9" width="26" height="16" rx="6" fill="#ffe08a" stroke="${O}" stroke-width="1.8"/><circle cx="-7" cy="8" r="4" fill="#fff" stroke="${O}" stroke-width="1"/><circle cx="2" cy="10" r="5" fill="#eafaff" stroke="${O}" stroke-width="1"/><circle cx="10" cy="7" r="3.6" fill="#fff" stroke="${O}" stroke-width="1"/>`,
  shower: `<path d="M6 -10 Q22 -26 30 -40" fill="none" stroke="${O}" stroke-width="7" stroke-linecap="round"/><path d="M6 -10 Q22 -26 30 -40" fill="none" stroke="#e9eef5" stroke-width="3.6" stroke-linecap="round"/><path d="M-12 -4 L4 -16 Q12 -8 8 2Z" fill="#a9d3f3" stroke="${O}" stroke-width="1.8" stroke-linejoin="round"/><path d="M-9 3 l-4 7 M-3 5 l-3 8 M3 6 l-1 8" stroke="#5fb0e8" stroke-width="2.2" stroke-linecap="round"/>`,
  towel: `<path d="M-13 -11 Q0 -16 13 -10 L15 9 Q0 15 -14 10Z" fill="#ffd3df" stroke="${O}" stroke-width="1.8" stroke-linejoin="round"/><path d="M-13 3 Q0 8 14 2" stroke="#fff" stroke-width="3" fill="none"/>${heart(0, -5, 8, '#ff7d9c')}`,
  cotton: `<g fill="#fff" stroke="${O}" stroke-width="1.6"><circle cx="-5" cy="2" r="6"/><circle cx="5" cy="3" r="6.4"/><circle cx="0" cy="-5" r="6.6"/></g><circle cx="0" cy="0" r="5" fill="#fff"/>`,
  cloth: `<path d="M-12 -8 L2 -13 L14 -5 L10 10 L-6 12 L-14 4Z" fill="#ffe08a" stroke="${O}" stroke-width="1.8" stroke-linejoin="round"/><path d="M-6 -3 L6 4 M2 -8 L9 -1" stroke="#fff" stroke-width="2" stroke-linecap="round"/>`,
  brush: `<path d="M8 -6 L26 -20" stroke="${O}" stroke-width="8" stroke-linecap="round"/><path d="M8 -6 L26 -20" stroke="#ff9fb8" stroke-width="4.4" stroke-linecap="round"/><ellipse cx="0" cy="0" rx="13" ry="7" fill="#ff9fb8" stroke="${O}" stroke-width="1.8" transform="rotate(-24)"/><path d="M-8 6 v5 M-3 6 v6 M2 5 v6 M7 2 v6" stroke="${O}" stroke-width="1.8" stroke-linecap="round"/>` };
// Bandages by where they go: how many turns, and the shape of each.
const WRAP = { crack: 'hoof', knots: 'tail', dizzy: 'head', snowed: 'head', acorn: 'head' };
function bandage(where, n) {
  const w = `stroke="${O}" stroke-width="1.5" stroke-linejoin="round"`; let g = '';
  if (where === 'head') for (let i = 0; i < n; i++) g += `<path d="M${22 + i * 0.6} ${34 - i * 3.2} Q50 ${23 - i * 3.2} ${78 - i * 0.6} ${34 - i * 3.2} l-1 -6 Q50 ${16 - i * 3.2} ${23 + i * 0.6} ${28 - i * 3.2}Z" fill="${i % 2 ? '#fff' : '#fbf1e6'}" ${w}/>`;
  if (where === 'hoof') for (let i = 0; i < n; i++) g += `<rect x="${53.4 - (i % 2)}" y="${105 - i * 2.6}" width="18.5" height="4.6" rx="2.2" fill="${i % 2 ? '#fff' : '#fbf1e6'}" ${w}/>`;
  if (where === 'tail') { for (let i = 0; i < Math.min(n, 4); i++) g += `<rect x="13" y="${84 - i * 3}" width="11" height="4.4" rx="2" fill="${i % 2 ? '#ffd3df' : '#ff9fb8'}" ${w}/>`; if (n >= 6) g += `<path d="M18 74 l-10 -6 v12Z M18 74 l10 -6 v12Z" fill="#ff7d9c" ${w}/><circle cx="18" cy="74" r="2.8" fill="#ffd3df" ${w}/>`; }
  return n >= 6 && where !== 'tail' ? `${g}${where === 'head' ? heart(66, 22, 9, '#ff7d9c', O) : heart(62.6, 98, 7, '#ff7d9c', O)}` : g;
}
const castSmall = (c) => `<path d="M53 94 q9 -4 18 0 l1 12 q-10 5 -20 0Z" fill="${c.c}" stroke="${O}" stroke-width="2"/>${c.st.slice(0, 3).map(([k], i) => stickerAt(k, 57 + i * 5.4, 101, 4)).join('')}`;
const specs = (c) => `<g fill="#dff4ff" fill-opacity=".45" stroke="${c}" stroke-width="3.4"><circle cx="35" cy="53" r="12"/><circle cx="65" cy="53" r="12"/><path d="M47 52 q3 -3 6 0 M23 51 l-6 -3 M77 51 l6 -3" fill="none" stroke-linecap="round"/></g>`;
// What she is wearing so far from the steps already done.
function worn(p, upto) {
  const a = ailOf(p.a); let g = '';
  a.do.slice(0, upto).forEach((k) => { if (k === 'wrap' && !p.cast) g += bandage(WRAP[p.a], 6); if (k === 'cast' && p.cast) g += castSmall(p.cast); if (k === 'plaster' && p.pl) g += p.pl.map((q, i) => plasterAt(q, ...PLASTER_AT[p.a][i], i)).join(''); if (k === 'focus') g += specs(p.specs || '#ff7d9c'); });
  return g;
}
// The step that takes each ailment's look away. Until then she still shows it.
const CURES = { hiccup: 'pour', daisy: 'pluck', prickle: 'pluck', sniffle: 'gauge', frost: 'rub', lostmoo: 'pour', glitter: 'rub', blur: 'focus', crack: 'set', toy: 'tickle', knots: 'rub', flies: 'catch', giggle: 'pour', dizzy: 'catch', rainbow: 'rub', love: 'catch', bubble: 'tickle', snowed: 'gauge', pollen: 'rub', sunny: 'rub', acorn: 'plaster' };
const DRAWS_IT = ['rub', 'pluck', 'catch', 'plaster']; // these draw what they take away themselves
const showLook = (p, i) => { const a = ailOf(p.a); const n = a.do.indexOf(CURES[p.a]); return i < n || (i === n && !DRAWS_IT.includes(a.do[i])); };

// What she needs, before you start.
function plan(p) {
  const a = ailOf(p.a); mode = 'treat'; const body = frame('Care plan', '‹ Ward', toHome); body.className = 'hsp-body fit';
  body.innerHTML = `${ticket(p, `Dr's orders for <b class="ink">${esc(a.name.replace(/^./, (x) => x.toLowerCase()))}</b>. Do each step with a gentle hoof for a bigger thank-you.`)}
    <ol class="hsp-plan">${a.do.map((k, n) => `<li><i>${n + 1}</i><b>${esc(STEPS[k].name(a))}</b></li>`).join('')}<li><i>★</i><b>A sticker for being brave</b></li></ol>
    <div class="hsp-btns"><button class="pill go hsp-big" id="hspGo">Let's begin</button></div>`;
  $w('#hspGo').onclick = () => { p.plan = 1; save(); play('pop'); treat(p); };
}
function treat(p) {
  const a = ailOf(p.a); mode = 'treat'; const i = p.step || 0; if (i >= a.do.length) { brave(p); return; } if (!p.plan) { plan(p); return; }
  const k = a.do[i]; const S = STEPS[k];
  const body = frame(a.name, '‹ Ward', toHome); body.className = 'hsp-body fit';
  body.innerHTML = `<div class="hsp-steps">${a.do.map((x, n) => `<span class="${n < i ? 'done' : n === i ? 'on' : ''}">${n < i ? '✓' : n + 1}${n === i ? ` ${esc(S.name(a))}` : ''}</span>`).join('')}</div>
    <p class="hsp-ask">${esc(S.how(a))}</p><div class="hsp-stage tall" id="hspStage"></div><div class="hsp-panel" id="hspPanel"></div>`;
  let over = false; const here = body.firstChild; const st = $w('#hspStage');
  const done = (score, say = pick(['Lovely!', 'So gentle!', 'Perfect!', 'That feels better!'])) => {
    if (over || !here.isConnected) return; over = true; p.sc.push(score); p.step = i + 1; save(); play('chime'); burstAt(st, 'heart', 9);
    bubbleSay(say);
    setTimeout(() => { if (here.isConnected) treat(p); }, 1250);
  };
  const look = showLook(p, i) ? lookSVG(p.a) : '';
  const cow = (mood = 'normal', extra = '') => bigCow(p.cow, mood, look + worn(p, i) + extra);
  // For the newer steps: the finger's place on the stage, a place on the cow to burst from, and new words up top.
  const svgPoint = (e) => { const q = cowPt(st.querySelector('.hsp-scene'), e); return [q[0] + CX, q[1] + CY]; };
  const point = (x, y) => { const q = st.querySelector('.hsp-scene').getScreenCTM(); return { getBoundingClientRect: () => ({ left: (x + CX) * q.a + q.e, top: (y + CY) * q.d + q.f, width: 1, height: 1 }) }; };
  const ask = (t) => { body.querySelector('.hsp-ask').textContent = t; };
  (DO[k] || CARE[k])({ p, a, st, panel: $w('#hspPanel'), cow, done, here, live: () => here.isConnected && !over, stage, inside, strokes, meter, fill, svgPoint, point, ask });
}
// Follow a finger over the stage. fn(x, y, dx, dy) in the cow's box, while it is down.
function strokes(st, fn, up = () => {}) {
  let last = null; let id = null; const svg = () => st.querySelector('.hsp-scene');
  st.onpointerdown = (e) => { if (id !== null || e.target.closest('button')) return; id = e.pointerId; try { st.setPointerCapture(id); } catch { /* fine without */ } last = cowPt(svg(), e); fn(last[0], last[1], 0, 0, true); };
  st.onpointermove = (e) => { if (e.pointerId !== id) return; const q = cowPt(svg(), e); fn(q[0], q[1], q[0] - last[0], q[1] - last[1]); last = q; };
  st.onpointerup = st.onpointercancel = (e) => { if (e.pointerId !== id) return; id = null; up(); };
}
const meter = (t) => `<div class="hsp-meter"><span>${t}</span><div class="hsp-bar big"><i id="hspFill"></i></div></div>`;
const fill = (n) => { const el = wrap && $w('#hspFill'); if (el) el.style.width = `${Math.min(100, n * 100)}%`; };

const DO = {
  // Cleaning up goes in rounds: each one takes off what the last left behind.
  rub({ p, a, st, panel, cow, done, live, ask, point }) {
    const at = RUB_AT[p.a]; const rounds = WASHES[a.rub[1]]; const marks = LEFT_ON[a.rub[1]]; let r = 0; let left = []; let spots = []; let foam = 0; let wait = false;
    st.innerHTML = stage(cow(), { front: inside('<g id="hspSpots"></g><g id="hspFoam"></g><g id="hspHand"></g>') });
    const mark = (n, i) => { const [x, y] = at[i]; return n >= rounds.length ? '' : marks[n] ? marks[n](x, y) : CURES[p.a] === 'rub' ? blotch(p.a, x, y, i) : sore(x, y); };
    const start = () => { const [hand, how, name] = rounds[r]; wait = false; left = at.map(() => 1); ask(how || `${a.rub[0]}: rub every spot.`); panel.innerHTML = `${meter(name)}<p class="hsp-small">Part ${r + 1} of ${rounds.length}</p>`; fill(0);
      st.querySelector('#hspSpots').innerHTML = at.map((_, i) => `<g><g class="next" opacity="0">${mark(r + 1, i)}</g><g class="now">${mark(r, i)}</g></g>`).join(''); spots = [...st.querySelectorAll('#hspSpots > g')]; const h = st.querySelector('#hspHand'); h.innerHTML = HAND[hand]; h.setAttribute('transform', 'translate(94 96)'); };
    strokes(st, (x, y, dx, dy) => {
      if (!live()) return; st.querySelector('#hspHand').setAttribute('transform', `translate(${x} ${y})`); const go = Math.hypot(dx, dy); if (!go || wait) return;
      at.forEach(([sx, sy], i) => {
        if (left[i] <= 0 || Math.hypot(x - sx, y - sy) > 14) return; left[i] = Math.max(0, left[i] - go * 0.04); spots[i].querySelector('.now').setAttribute('opacity', left[i] ? 0.25 + left[i] * 0.75 : 0); spots[i].querySelector('.next').setAttribute('opacity', 1 - left[i]);
        if (!left[i]) { play('pop'); burstAt(point(sx, sy), 'sparkle', 5); }
      });
      if (['soap', 'cream'].includes(rounds[r][0]) && (foam += go) > 9) { foam = 0; const f = document.createElementNS('http://www.w3.org/2000/svg', 'circle'); f.setAttribute('cx', x + rnd(9) - 4); f.setAttribute('cy', y + rnd(9) - 4); f.setAttribute('r', 2 + rnd(3)); f.setAttribute('class', 'hsp-foam'); st.querySelector('#hspFoam').appendChild(f); setTimeout(() => f.remove(), 900); }
      const n = left.reduce((t, v) => t + v, 0) / left.length; fill(1 - n); if (n > 0) return;
      r += 1; if (r >= rounds.length) { done(1); return; } wait = true; play('chime'); setTimeout(() => { if (live()) start(); }, 500);
    }); start();
  },
  pluck({ p, st, panel, cow, done, live }) {
    const thorns = [[30, 80, -55], [26, 88, -75], [32, 96, -100], [70, 80, 55], [74, 88, 75], [68, 97, 105]];
    const at = { prickle: thorns, daisy: RUB_AT.daisy.map(([x, y]) => [x, y, 0]), knots: [[30, 24, -40], [52, 14, 10], [72, 26, 50], [18, 74, -70], [66, 92, 60]] }[p.a] || thorns; let left = at.length; let held = null;
    const thing = { daisy: () => `${flower(0, 0, 7)}<circle r="12" fill="transparent"/>`, knots: () => `<path d="M0 6 Q-7 -6 0 -18 Q7 -6 0 6Z" fill="#fff" stroke="${O}" stroke-width="1.5" stroke-linejoin="round"/><path d="M0 10 V-12 M0 -2 l-3 -4 M0 2 l3 -4" stroke="${O}" stroke-width="1.1" stroke-linecap="round"/><circle r="12" cy="-6" fill="transparent"/>` }[p.a] || (() => '<path d="M-2.4 5 L0 -14 L2.4 5Z" fill="#a9825e" stroke="#6b4a3f" stroke-width="1.4" stroke-linejoin="round"/><circle r="11" cy="-4" fill="transparent"/>');
    const put = (el, x, y, r) => el.setAttribute('transform', `translate(${x} ${y}) rotate(${r})`); const mid = p.a === 'daisy' ? 0 : 6;
    st.innerHTML = stage(cow(), { front: inside(at.map(([x, y, r], i) => `<g class="hsp-thorn" data-i="${i}" transform="translate(${x} ${y}) rotate(${r})">${thing()}</g>`).join('')) });
    panel.innerHTML = meter({ daisy: 'Daisies picked', knots: 'Feathers out' }[p.a] || 'Prickles out'); fill(0);
    strokes(st, (x, y, dx, dy, down) => {
      if (!live()) return;
      if (down) { let best = 15; at.forEach(([tx, ty, r], i) => { const el = st.querySelector(`[data-i="${i}"]`); if (!el) return; const t = r * Math.PI / 180; const d = Math.hypot(x - tx - Math.sin(t) * mid, y - ty + Math.cos(t) * mid); if (d < best) { best = d; held = { el, i, x, y }; } }); return; }
      if (!held) return; const [tx, ty, r] = at[held.i]; put(held.el, tx + x - held.x, ty + y - held.y, r);
      if (Math.hypot(x - held.x, y - held.y) > 24) { const el = held.el; held = null; el.removeAttribute('data-i'); el.classList.add('out'); setTimeout(() => el.remove(), 350); play('pop'); left -= 1; fill(1 - left / at.length); if (!left) done(1, p.a === 'daisy' ? 'What a pretty posy!' : 'Ahh! Much better.'); }
    }, () => { if (held) { const [x, y, r] = at[held.i]; put(held.el, x, y, r); held = null; } });
  },
  pour({ a, st, panel, cow, done, live }) {
    const [name, c] = a.syrup; const scores = []; let lvl = 0; let goal = 60; let on = false; let raf = 0; let last = 0; let wait = false;
    const top = (n) => 112 - n * 0.72; // the glass runs from 112 (empty) up to 40 (full)
    st.innerHTML = stage(cow().replace(`x="${CX}"`, 'x="14"'), { front: `<g transform="translate(118 8)"><g id="hspJug" class="hsp-jug"><path d="M20 -4 h16 v8 q11 5 11 15 v18 h-38 v-18 q0 -10 11 -15Z" fill="${c}" stroke="${O}" stroke-width="2.2" stroke-linejoin="round"/><rect x="18" y="-9" width="20" height="8" rx="2.5" fill="#e3b47c" stroke="${O}" stroke-width="2"/><rect x="13" y="15" width="30" height="13" rx="2" fill="#fff" stroke="${O}" stroke-width="1.5"/>${heart(28, 22, 8, '#ff7d9c')}</g>
      <path id="hspStream" d="M28 38 V110" stroke="${c}" stroke-width="6" stroke-linecap="round" opacity="0"/><path d="M6 48 L11 116 Q12 121 18 121 H40 Q46 121 47 116 L52 48" fill="#fff" fill-opacity=".5"/><clipPath id="hspGlass"><path d="M6 40 L11 116 Q12 120 18 120 H40 Q46 120 47 116 L52 40Z"/></clipPath><g clip-path="url(#hspGlass)"><rect id="hspLvl2" x="0" y="112" width="60" height="100" fill="${c}"/></g>
      <path id="hspLine" d="M2 0 H56" stroke="#e0475a" stroke-width="3" stroke-dasharray="6 4" stroke-linecap="round"/><path d="M6 48 L11 116 Q12 121 18 121 H40 Q46 121 47 116 L52 48" fill="none" stroke="${O}" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></g>` });
    panel.innerHTML = '<button class="pill go hsp-big" id="hspPour">Hold to pour</button><p class="hsp-small" id="hspPn">Spoonful 1 of 2</p>';
    const draw = () => { st.querySelector('#hspLvl2').setAttribute('y', top(lvl)); st.querySelector('#hspLine').setAttribute('transform', `translate(0 ${top(goal)})`); };
    const next = () => { lvl = 0; goal = 48 + rnd(38); wait = false; draw(); $w('#hspPn').textContent = `Spoonful ${scores.length + 1} of 2`; };
    const step = (t) => { if (!on || !live()) return; const dt = Math.min(50, t - (last || t)); last = t; lvl = Math.min(100, lvl + dt * 0.042); draw(); if (lvl >= 100) stop(); else raf = requestAnimationFrame(step); };
    const stop = () => {
      if (!on) return; on = false; cancelAnimationFrame(raf); st.querySelector('#hspStream').setAttribute('opacity', 0); st.querySelector('#hspJug').classList.remove('on'); const off = Math.abs(lvl - goal); if (lvl < 8) return;
      wait = true; const sc = off <= 5 ? 1 : off <= 11 ? 0.75 : 0.4; scores.push(sc); play(sc === 1 ? 'chime' : 'pat'); toast(sc === 1 ? 'Right on the line!' : lvl > goal ? 'A little extra. Slurp!' : 'A small sip. That will do!', 1200);
      setTimeout(() => { if (!live()) return; if (scores.length < 2) next(); else done((scores[0] + scores[1]) / 2, `Mmm, ${name.toLowerCase()}!`); }, 900);
    };
    const b = $w('#hspPour'); b.onpointerdown = (e) => { e.preventDefault(); if (wait || on || !live()) return; on = true; last = 0; try { b.setPointerCapture(e.pointerId); } catch { /* fine without */ } st.querySelector('#hspStream').setAttribute('opacity', 1); st.querySelector('#hspJug').classList.add('on'); raf = requestAnimationFrame(step); };
    b.onpointerup = b.onpointercancel = stop; b.oncontextmenu = (e) => e.preventDefault(); next();
  },
  breathe({ st, panel, cow, done, live }) {
    const N = 4; const goal = 30; const scores = []; let t0 = 0; let hold = 0; const PER = 2300;
    st.innerHTML = stage(cow(), { front: inside(`<circle cx="50" cy="60" r="${goal}" fill="none" stroke="${O}" stroke-width="3" stroke-dasharray="6 5"/><circle id="hspAir" cx="50" cy="60" r="70" fill="#ff9fb8" fill-opacity=".16" stroke="#ff5c86" stroke-width="5"/>`) });
    panel.innerHTML = `<button class="pill go hsp-big" id="hspNow">Breathe!</button><div class="hsp-dots">${'<i></i>'.repeat(N)}</div>`;
    const air = st.querySelector('#hspAir'); const body = st.querySelector('.hsp-cow'); let r = 70;
    const loop = (t) => { if (!live()) return; if (!t0) t0 = t; if (t > hold) { const u = ((t - t0) % PER) / PER; r = 72 - u * 66; air.setAttribute('r', r.toFixed(1)); body.style.transform = `scale(${(1 + 0.035 * Math.sin(u * Math.PI)).toFixed(3)})`; } requestAnimationFrame(loop); };
    requestAnimationFrame(loop);
    const tap = () => {
      const now = performance.now(); if (now < hold || !live()) return; const off = Math.abs(r - goal); const sc = off <= 7 ? 1 : off <= 14 ? 0.7 : 0.3;
      const dot = panel.querySelectorAll('.hsp-dots i')[scores.length]; scores.push(sc); dot.className = sc === 1 ? 'a' : sc > 0.5 ? 'b' : 'c'; play(sc === 1 ? 'chime' : 'pat'); hold = now + 550; t0 = hold;
      if (scores.length === N) done(scores.reduce((a, b) => a + b, 0) / N, 'Aaaah. So calm.');
    };
    $w('#hspNow').onpointerdown = (e) => { e.preventDefault(); tap(); }; st.onpointerdown = tap;
  },
  wrap({ p, st, panel, cow, done, live }) {
    const where = WRAP[p.a] || 'head'; let n = 0; let turns = 0; const [hx, hy] = { head: [50, 24], hoof: [62, 100], tail: [18, 78] }[where];
    st.innerHTML = stage(cow(), { front: inside(`<g id="hspBand"></g><g id="hspRoll" transform="translate(${hx + 26} ${hy})"><rect x="-8" y="-9" width="16" height="18" rx="4" fill="#fff" stroke="${O}" stroke-width="1.8"/><ellipse cx="0" cy="-8" rx="8" ry="3.6" fill="#fbf1e6" stroke="${O}" stroke-width="1.6"/><ellipse cx="0" cy="-8" rx="3" ry="1.3" fill="#e3c9b0"/></g>`) });
    panel.innerHTML = meter('Bandage on'); fill(0);
    strokes(st, (x, y, dx) => { if (!live()) return; st.querySelector('#hspRoll').setAttribute('transform', `translate(${x} ${hy + Math.max(-14, Math.min(14, y - hy))})`); n += Math.abs(dx); const k = Math.min(6, Math.floor(n / 62)); fill(n / 372); if (k !== turns) { turns = k; play('page'); st.querySelector('#hspBand').innerHTML = bandage(where, k); if (k === 6) done(1, where === 'tail' ? 'What a pretty bow!' : 'Snug as a bug!'); } });
  },
  cast({ p, st, panel, done, live }) {
    const c = p.cast || (p.cast = { c: CAST_COLORS[0], st: [] }); let k = 'heart';
    const draw = () => {
      st.innerHTML = `<svg class="hsp-scene" viewBox="16 4 168 160" preserveAspectRatio="xMidYMid meet">${roomBack()}<g transform="translate(0 6)"><path d="M62 -70 H138 V30 H62Z" fill="${cowOf(p.cow).base}" stroke="${O}" stroke-width="3"/><path d="M66 -10 q14 12 8 26 q-6 6 -12 2 M138 -4 q-14 4 -16 16" fill="${cowOf(p.cow).spot}" stroke="none"/>
        <path d="M66 132 H134 L130 150 Q100 160 70 150Z" fill="${cowOf(p.cow).spot}" stroke="${O}" stroke-width="3" stroke-linejoin="round"/><path id="hspCast" d="M54 22 Q100 10 146 22 L142 130 Q100 144 58 130Z" fill="${c.c}" stroke="${O}" stroke-width="3" stroke-linejoin="round"/><path d="M55 42 Q100 31 145 42 M57 64 Q100 53 144 64 M57 86 Q100 75 143 86 M58 108 Q100 98 142 108" fill="none" stroke="${O}" stroke-width="1.4" opacity=".22"/>${c.st.map(([q, x, y]) => stickerAt(q, x, y, 13)).join('')}</g></svg>`;
      panel.innerHTML = `<div class="hsp-cast"><div>${CAST_COLORS.map((x) => `<button data-c="${x}" class="${x === c.c ? 'on' : ''}" style="background:${x}" aria-label="Cast colour"></button>`).join('')}</div><div>${CAST_STICKERS.map((x) => `<button data-k="${x}" class="${x === k ? 'on' : ''}" aria-label="${x} sticker">${stickerSVG(x)}</button>`).join('')}<button data-undo="1" aria-label="Peel off the last sticker">↶</button></div></div><button class="pill go hsp-big ${c.st.length < 3 ? 'off' : ''}" id="hspDone">${c.st.length < 3 ? `${3 - c.st.length} more sticker${c.st.length === 2 ? '' : 's'}` : 'All done!'}</button>`;
    };
    st.onclick = (e) => { if (!live()) return; const q = new DOMPoint(e.clientX, e.clientY).matrixTransform(st.querySelector('.hsp-scene').getScreenCTM().inverse()); const y = q.y - 6; if (q.x < 60 || q.x > 140 || y < 26 || y > 130) return; if (c.st.length >= 12) { toast('It is full of stickers!', 1500); return; } c.st.push([k, Math.round(q.x), Math.round(y)]); play('pop'); save(); draw(); };
    panel.onclick = (e) => { const b = e.target.closest('button'); if (!b || !live()) return; if (b.dataset.c) c.c = b.dataset.c; else if (b.dataset.k) k = b.dataset.k; else if (b.dataset.undo) c.st.pop(); else if (c.st.length >= 3) { done(1, 'I love it! Sign it, sign it!'); return; } play('tap'); save(); draw(); };
    draw();
  },
  tickle({ p, st, panel, cow, done, live }) {
    let n = 0; let laugh = 0; st.innerHTML = stage(cow(), { front: inside('<g class="hsp-ring"><circle cx="50" cy="92" r="15" fill="#fff6a8" fill-opacity=".35" stroke="#f2a93c" stroke-width="2.4" stroke-dasharray="5 4"/></g>') });
    panel.innerHTML = meter('Tickle-o-meter'); fill(0); const cowEl = st.querySelector('.hsp-cow');
    strokes(st, (x, y, dx, dy) => {
      if (!live() || Math.hypot(x - 50, y - 90) > 26) return; n += Math.hypot(dx, dy); fill(n / 420);
      if (n - laugh > 70) { laugh = n; cowEl.innerHTML = bigCow(p.cow, 'happy', lookSVG(p.a)); cowEl.classList.remove('hsp-wig'); void cowEl.getBoundingClientRect(); cowEl.classList.add('hsp-wig'); play('pat'); burstAt(cowEl, 'heart', 3); }
      if (n >= 420) { cowEl.innerHTML = bigCow(p.cow, 'happy'); st.querySelector('.hsp-front').innerHTML = inside(p.a === 'toy' ? `<g class="hsp-popout"><g stroke="${O}" stroke-width="1.8" stroke-linejoin="round"><path d="M38 78 q0 -14 14 -14 q2 -12 12 -10 q8 2 5 11 q6 4 2 11 q-3 8 -17 8 q-14 0 -16 -6Z" fill="#ffd36e"/><path d="M69 61 l8 3 l-7 4Z" fill="#ff9e5e"/></g><circle cx="64" cy="60" r="2" fill="${O}"/></g>` : `<g class="hsp-popout" fill="#d9f4fb" fill-opacity=".85" stroke="${O}" stroke-width="1.6"><circle cx="54" cy="70" r="13"/><circle cx="74" cy="60" r="7"/><path d="M46 66 q2 -6 8 -7" stroke="#fff" stroke-width="3" fill="none" stroke-linecap="round"/></g>`); play('yay'); done(1, p.a === 'toy' ? 'SQUEAK! Out it pops!' : 'BLORP! What a bubble!'); }
    });
  },
  focus({ p, st, panel, done, live }) {
    const goal = 20 + rnd(60); const from = goal > 50 ? 4 : 96; let v = from;
    st.innerHTML = `<svg class="hsp-scene" viewBox="16 4 168 160" preserveAspectRatio="xMidYMid meet"><rect x="-300" y="-200" width="800" height="600" fill="#4b3f58"/><rect x="28" y="14" width="144" height="142" rx="14" fill="#fff" stroke="${O}" stroke-width="3"/><g id="hspBlur"><rect x="34" y="20" width="132" height="130" rx="10" fill="#cfeafa"/><path d="M34 112 Q70 92 104 112 T166 108 V140 Q166 150 156 150 H44 Q34 150 34 140Z" fill="#a8dc8f"/><circle cx="148" cy="38" r="10" fill="#ffd36e"/>${cowAt(cowSVG(cowOf(p.cow === 'cocoa' ? 'strawberry' : 'cocoa'), 'happy'), 66, 42, 68)}<text x="58" y="50" font-family="Cherry Bomb One, sans-serif" font-size="20" fill="#e0709a">Moo</text>${flower(48, 132, 7)}${flower(150, 134, 7, '#ff9fb8')}</g></svg>`;
    panel.innerHTML = `<input type="range" min="0" max="100" value="${from}" id="hspFocus" class="hsp-slide" aria-label="Focus"><button class="pill go hsp-big" id="hspClear">That's clear!</button>`;
    const draw = () => { st.querySelector('#hspBlur').style.filter = `blur(${(Math.max(0, Math.abs(v - goal) - 2) * 0.16).toFixed(2)}px)`; };
    $w('#hspFocus').oninput = (e) => { v = +e.target.value; draw(); }; draw(); let sc = 1;
    $w('#hspClear').onclick = () => {
      if (!live()) return; const off = Math.abs(v - goal); if (off > 14) { sc = Math.max(0.4, sc - 0.3); play('tap'); toast('"It is still a bit fuzzy…"', 1500); return; }
      if (off > 6) sc = Math.min(sc, 0.75); play('chime');
      const cols = ['#ff7d9c', '#5fa8d8', '#e0a22e', '#8d6bc8']; p.specs = cols[0]; $w('.hsp-ask').textContent = 'Which frames suit her best?';
      const show = () => { st.innerHTML = stage(bigCow(p.cow, 'normal', specs(p.specs))); panel.innerHTML = `<div class="hsp-cast"><div>${cols.map((c) => `<button data-c="${c}" class="${c === p.specs ? 'on' : ''}" style="background:${c}" aria-label="Frame colour"></button>`).join('')}</div></div><button class="pill go hsp-big" id="hspDone">These ones!</button>`; };
      panel.onclick = (e) => { const b = e.target.closest('button'); if (!b || !live()) return; if (b.dataset.c) { p.specs = b.dataset.c; play('tap'); show(); } else if (b.id === 'hspDone') { save(); done(sc, 'Oh! You have a face!'); } }; show();
    };
  },
  treat({ a, st, panel, cow, done, live }) {
    const good = shuffle(NEEDS[a.need].good).slice(0, 3); const bad = shuffle(Object.keys(COMFORTS).filter((k) => !NEEDS[a.need].good.includes(k) && !(a.need === 'calm' && ['teddy', 'music', 'bottle', 'cocoa', 'socks'].includes(k)) && !(a.need === 'snack' && k === 'water'))).slice(0, 3);
    let sc = 1; const got = []; st.innerHTML = stage(cow());
    panel.innerHTML = `<div class="hsp-picks">${shuffle([...good, ...bad]).map((k) => `<button data-w="${k}">${comfortSVG(k)}<b>${COMFORTS[k]}</b></button>`).join('')}</div>`;
    panel.onclick = (e) => {
      const b = e.target.closest('[data-w]'); if (!b || !live() || b.classList.contains('yes') || b.classList.contains('no')) return; const k = b.dataset.w;
      if (!good.includes(k)) { b.classList.add('no'); sc = Math.max(0.3, sc - 0.35); play('moo'); toast(pick(['She shakes her head.', '"Not that one, please."', '"Maybe later…"']), 1300); return; }
      b.classList.add('yes'); got.push(k); play('pat'); st.querySelector('.hsp-front').innerHTML = got.map((g, i) => `<g class="${i === got.length - 1 ? 'hsp-drop' : ''}"><svg x="${[22, 142, 82][i]}" y="${[98, 98, 118][i]}" width="36" height="36" viewBox="0 0 48 48">${comfortSVG(g).replace(/^<svg[^>]*>|<\/svg>$/g, '')}</svg></g>`).join('');
      if (got.length === 3) done(sc, { cool: 'Ooh, nice and cool.', warm: 'Toasty!', calm: 'I feel so peaceful.', snack: 'Nom nom nom!' }[a.need]);
    };
  },
};

// A sticker for being brave, then the result.
function brave(p) {
  mode = 'treat'; const body = frame('So brave!', '‹ Ward', toHome); body.className = 'hsp-body fit';
  body.innerHTML = `<div class="hsp-steps"><span class="on">A sticker for being brave</span></div><p class="hsp-ask">Every good patient gets a sticker. Which one for ${esc(cowOf(p.cow).name)}?</p><div class="hsp-stage tall" id="hspStage">${stage(bigCow(p.cow, 'happy', worn(p, 9)))}</div>
    <div class="hsp-panel"><div class="hsp-picks four">${CAST_STICKERS.map((k) => `<button data-k="${k}">${stickerSVG(k)}<b>${{ heart: 'Heart', star: 'Star', flower: 'Daisy', moo: 'Moo' }[k]}</b></button>`).join('')}</div></div>`;
  let done = false; body.querySelectorAll('[data-k]').forEach((b) => { b.onclick = () => { if (done) return; done = true; p.k = b.dataset.k; play('pop'); finish(p); }; });
}
function finish(p) {
  const s = G.state; const h = ho(s); const a = ailOf(p.a); if (h.amb !== p && !h.wait.includes(p)) { home(); return; }
  tickHosp(s); const avg = p.sc.reduce((x, y) => x + y, 0) / Math.max(1, p.sc.length);
  const stars = Math.max(1, 3 - (p.no.length ? 1 : 0) - (avg < 0.8 ? 1 : 0)); const paid = paidLeft(s) > 0;
  // Every step done perfectly adds to the thank-you, up to half as much again.
  const neat = p.sc.filter((x) => x === 1).length; const tip = 1 + 0.5 * (neat / Math.max(1, p.sc.length));
  const coins = Math.round((starPay(s) * stars * tip * (paid ? 1 : 0.05) * (p.em ? 2 : 1)) / 100) * 100; let hearts = paid ? 1 + stars + (h.rooms.play ? 1 : 0) + (p.em ? 2 : 0) : 0;
  const first = !h.book[a.id]; const bk = h.book[a.id] || (h.book[a.id] = { n: 0, s3: 0 }); bk.n += 1; if (stars === 3) { bk.s3 += 1; h.stars3 += 1; } if (first) hearts += NEW_AILMENT;
  const full = !h.bookFull && AILMENTS.every((x) => x.season || h.book[x.id]); if (full) { h.bookFull = Date.now(); hearts += BOOK_HEARTS; }
  earn(coins); s.hearts += hearts; h.healed += 1; h.day.seen += 1; if (paid) { h.day.n += 1; if (isRegular(p.cow)) friendClub(p.cow, 2 + stars * 2); }
  if (h.amb === p) h.amb = null; else h.wait = h.wait.filter((x) => x !== p);
  const up = addXP(s, 8 + stars * 6 + neat + (p.em ? 10 : 0)); const i = h.beds.findIndex((b) => !b); const bed = i >= 0;
  const b = { cow: p.cow, a: p.a, k: p.k, paid: paid ? 1 : 0, t: Date.now(), end: Date.now() + (BED_MINS / (h.rooms.roof ? 2 : 1)) * 60000, wish: Math.random() < 0.7 ? pick(Object.keys(BED_WISHES)) : '' };
  if (bed) h.beds[i] = b; else addCard(h, b);
  fillSeats(h); save(); changed('money'); changed('hearts'); mode = 'result';
  const body = frame('All patched up!', '‹ Ward', toHome); body.className = 'hsp-body'; const nx = h.amb || h.wait[0];
  body.innerHTML = `<div class="hsp-stage res ${stars === 3 ? 'gold' : ''}" id="hspStage">${stage(bigCow(p.cow, 'happy', worn(p, 9) + stickerAt(p.k, 50, 90, 9)))}</div>
    <p class="hsp-stars" aria-label="${stars} out of 3 stars">${[0, 1, 2].map((n) => `<b class="${n < stars ? 'got' : ''}" style="animation-delay:${0.2 + n * 0.28}s">${ico('star')}</b>`).join('')}</p>
    <p class="hsp-ask"><b>${stars === 3 ? 'Perfect care, Doctor!' : stars === 2 ? 'Lovely work, Doctor!' : 'She feels better already.'}</b><br>${stars < 3 ? (p.no.length ? 'Pick the right ailment first time for another star.' : 'A steadier hoof earns another star.') : `${esc(a.name)}: all gone.`}<br>${neat} of ${p.sc.length} steps done perfectly: <b>${Math.round((tip - 1) * 100)}% extra</b></p>
    <div class="van-haul"><span>${ico('coin')} <b>+${money(coins)}</b></span>${hearts ? `<span>${ico('heart')} <b>+${hearts}</b></span>` : ''}</div>
    ${first ? `<div class="hsp-news">New in your notebook: <b>${esc(a.name)}</b> (+${NEW_AILMENT} hearts)</div>` : ''}${full ? `<div class="hsp-news">Your notebook is full! <b>+${BOOK_HEARTS} hearts</b></div>` : ''}
    ${up ? `<div class="hsp-news gold"><b>Hospital level ${up.l}!</b> +${LEVEL_UP_HEARTS} hearts${up.fresh.length ? `<br>${up.fresh.map((x) => `${esc(x.name)}${x.room && !h.rooms[x.room] ? ' (needs the X-ray room)' : ''}`).join(' and ')} may turn up now.` : ''}</div>` : ''}
    <p class="hsp-small">${bed ? `She is tucked up in the ward. She'll be ready to go home in ${BED_MINS / (h.rooms.roof ? 2 : 1)} minutes.` : 'The ward is full, so she went home to her own bed and left a card.'} ${paid ? (paidLeft(s) ? `${paidLeft(s)} paid patient${paidLeft(s) === 1 ? '' : 's'} left today.` : 'That was the last paid patient today.') : 'Paid visits are done for today, so this one just tipped.'}</p>
    <div class="hsp-btns"><button class="pill go" id="hspNext">Next patient</button><button class="pill" id="hspWard">See the ward</button></div>`;
  $w('#hspNext').onclick = () => { play('pop'); exam(nx); }; $w('#hspWard').onclick = toHome;
  const here = body.firstChild; for (let n = 0; n < stars; n++) setTimeout(() => { if (here.isConnected) { play('coin'); burstAt(body.querySelectorAll('.hsp-stars b')[n], 'star', 5); } }, 300 + n * 280);
  if (stars === 3 || up) setTimeout(() => { if (here.isConnected) { play('yay'); confetti(up ? 100 : 60); } }, 1200);
}

// ---------- rooms, team, notebook and cards ----------
const buyBtn = (key, c, s) => `<button class="buy" data-buy="${key}" ${s.money < c ? 'disabled' : ''}>${ico('coin')} ${money(c)}</button>`;
function buying(m, again) {
  m.querySelectorAll('[data-buy]').forEach((el) => { el.onclick = () => {
    const s = G.state; const h = ho(s); const [t, id] = el.dataset.buy.split(':'); let c; let say; tickHosp(s);
    if (t === 'room') { const r = ROOMS.find((x) => x.id === id); if (h.rooms[id] || s.money < r.cost) return; c = r.cost; h.rooms[id] = Date.now(); say = `The <b>${esc(r.name)}</b> is open!`; } else if (t === 'bed') { c = BED_COST[h.beds.length]; if (!c || s.money < c) return; h.beds.push(null); say = 'A cosy new bed is in the ward!'; } else { const x = STAFF.find((y) => y.id === id); if (h.staff[id] || s.money < x.cost) return; c = x.cost; h.staff[id] = Date.now(); if (id === 'barley') h.docT = Date.now(); say = `<b>${esc(x.name)}</b> has joined the team!`; }
    s.money -= c; play('yay'); confetti(50); save(); changed('money'); sig = ''; if (mode === 'home') drawHouse(); again(); toast(say, 2600);
  }; });
  m.querySelector('#hspX').onclick = closeModal;
}
const X = '<div class="btns"><button class="pill" id="hspX">Close</button></div>';
const owned = '<span class="secret-tag">Yours ✓</span>';
function roomsCard() {
  const s = G.state; const h = ho(s); const bc = BED_COST[h.beds.length];
  buying(openModal(`<h2>Rooms and beds</h2>
    <div class="row"><div class="hsp-rowpic">${comfortSVG('blanket')}</div><div class="grow"><div class="name">Ward beds <small>${h.beds.length}/6</small></div><div class="sub">One more patient tucked in at a time, each with a thank-you.</div></div>${bc ? buyBtn('bed:1', bc, s) : owned}</div>
    ${ROOMS.map((r) => `<div class="row"><div class="hsp-rowpic">${{ xray: toolSVG('xray'), pharm: comfortSVG('bottle'), play: comfortSVG('teddy'), roof: `<svg viewBox="0 0 24 24">${flower(12, 12, 10, '#ff9fb8')}</svg>` }[r.id]}</div><div class="grow"><div class="name">${esc(r.name)}</div><div class="sub">${esc(h.rooms[r.id] ? r.short : r.what)}</div></div>${h.rooms[r.id] ? owned : buyBtn(`room:${r.id}`, r.cost, s)}</div>`).join('')}${X}`), roomsCard);
}
function teamCard() {
  const s = G.state; const h = ho(s);
  buying(openModal(`<h2>The team</h2>${STAFF.map((x) => `<div class="row"><div class="hsp-rowpic moo">${staffSVG(x.id)}</div><div class="grow"><div class="name">${esc(x.name)} <small>${esc(x.job)}</small></div><div class="sub">${esc(x.what)}</div></div>${h.staff[x.id] ? '<span class="secret-tag">On duty ✓</span>' : buyBtn(`staff:${x.id}`, x.cost, s)}</div>`).join('')}
    ${h.staff.barley ? `<p class="hint" style="text-align:center">Dr Barley has seen ${h.docSeen || 0} patients on his own.</p>` : ''}${X}`), teamCard);
}
function bookCard() {
  const h = ho(); const L = levelInfo(h.xp); const met = AILMENTS.filter((a) => h.book[a.id]).length;
  const m = openModal(`<h2>Doctor's notebook</h2><p style="text-align:center"><b>Hospital level ${L.l}</b>${L.need ? ` · ${L.need - L.have} more points to level ${L.l + 1}` : ' · top level!'}<br>${h.healed} patient${h.healed === 1 ? '' : 's'} cured, ${h.stars3} with perfect care</p>
    <div class="hsp-pages">${AILMENTS.map((a) => { const b = h.book[a.id]; const why = a.season && a.season !== hotelSeason() ? `${HS[a.season].name} only` : a.lvl > L.l ? `Level ${a.lvl}` : a.room && !h.rooms[a.room] ? 'X-ray room' : 'Could turn up any time'; return b ? `<div>${cowPic('strawberry', 'normal', lookSVG(a.id))}<b>${esc(a.name)}</b><small>${Object.entries(a.find).map(([t, f]) => esc(FINDS[t][f])).join(', ')}</small><em>Cured ${b.n}${b.s3 ? ` · ${b.s3} perfect` : ''}</em></div>` : `<div class="un"><span>?</span><b>Not met yet</b><small>${esc(why)}</small></div>`; }).join('')}</div>
    <p class="hint" style="text-align:center">${met} of ${AILMENTS.length} ailments. Each new one gives ${NEW_AILMENT} hearts. Cure every all-year ailment for ${BOOK_HEARTS} more.</p>${X}`);
  m.querySelector('#hspX').onclick = closeModal;
}
function cardHTML(c, big) { const a = ailOf(c.a); return `<div class="hsp-card ${big ? 'big' : ''}" style="background:${CARD_COLS[(c.a.length + c.cow.length) % 6]}"><i>${stickerSVG(c.k)}</i><p>Dear Doctor,<br>${esc(a.thanks)}</p><small>Love, ${esc(cowOf(c.cow).name)}</small></div>`; }
function cardsCard() {
  const h = ho(); const m = openModal(`<h2>Thank-you cards</h2>${h.cards.length ? `<div class="hsp-cards">${h.cards.map((c) => cardHTML(c)).join('')}</div>` : '<p style="text-align:center">No cards yet. Every patient leaves one when she goes home.</p>'}${X}`);
  m.querySelector('#hspX').onclick = closeModal;
}
