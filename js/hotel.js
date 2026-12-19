// The Seaview hotel, run by you. A cut-away hotel with a floor for every level the hotel has on the
// bay map (up to 5 floors, 3 rooms each). Build rooms and decorate them, then:
//  - guest cows arrive in the lobby during the day (even while you are away), each wishing for a kind
//    of room and with a favourite decor theme. Tap a guest, then a free room, to check her in;
//  - she stays for real time (about 20 minutes in a cosy single up to a few hours in the penthouse),
//    and once in her stay she rings for room service: pick the right thing off the trolley for a tip;
//  - when she checks out she pays into the front desk till and writes a review in the guest book.
//    Reviews make the hotel's star rating, and better stars bring guests sooner and VIP rare cows;
//  - the room needs tidying before the next guest. Hire a housekeeper and a bellhop calf to help,
//    and add a pool and a breakfast room;
//  - Check-in rush (the old Front desk game) is still there for busy days.
import { G, save, changed, earn } from './game.js?v=202612190615';
import { COWS, RARE_COWS } from './data.js?v=202612190615';
import { cowSVG } from './art.js?v=202612190615';
import { esc, money, ico, openModal, closeModal, toast, confetti } from './ui.js?v=202612190615';
import { play } from './audio.js?v=202612190615';
import { lvlOf, bs } from './bay.js?v=202612190615';
import { openBayGame, playsLeft } from './baygames.js?v=202612190615';

const O = '#6b4a3f';
const st = (w = 2) => `stroke="${O}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`;
const inner = (svg) => svg.replace(/^<svg[^>]*>|<\/svg>$/g, '');
const MIN = 60000;
const PER_FLOOR = 3;
const LOBBY_CAP = 4;
const SVC_WAIT = 12 * MIN; // how long a room-service bell keeps ringing

// pay: what a stay pays. mins: how long the stay is (a random length between the two).
export const ROOM_TYPES = [
  { id: 'single', name: 'Cosy single', cost: 200000, pay: 25000, mins: [20, 40], wish: 'a cosy single' },
  { id: 'twin', name: 'Twin room', cost: 500000, pay: 50000, mins: [30, 60], wish: 'a twin room for two' },
  { id: 'family', name: 'Family room', cost: 1200000, pay: 100000, mins: [40, 80], wish: 'a family room (the calves are coming too!)' },
  { id: 'suite', name: 'Sea-view suite', cost: 2500000, pay: 180000, mins: [60, 120], wish: 'a sea-view suite', sea: true },
  { id: 'honey', name: 'Honeymoon suite', cost: 4000000, pay: 260000, mins: [60, 150], wish: 'the honeymoon suite' },
  { id: 'pent', name: 'Penthouse', cost: 8000000, pay: 500000, mins: [90, 180], wish: 'the penthouse, nothing less', top: true },
];
export const THEMES = [
  { id: 'plain', name: 'Fresh linen', cost: 0, wall: '#fffaf3', wall2: '#f3ebe0', bed: '#ffffff', icon: '🤍' },
  { id: 'beach', name: 'Beach hut', cost: 150000, wall: '#dff4ff', wall2: '#bfe6fa', bed: '#ffe9a8', icon: '🐚' },
  { id: 'rose', name: 'Rose garden', cost: 150000, wall: '#ffe3ec', wall2: '#ffc9dc', bed: '#ff9fbf', icon: '🌹' },
  { id: 'starry', name: 'Starry night', cost: 250000, wall: '#4a4a8a', wall2: '#3a3a72', bed: '#c6a8f0', icon: '⭐' },
  { id: 'cottage', name: 'Country cottage', cost: 250000, wall: '#f4ecd8', wall2: '#e6d8b8', bed: '#9fdcc4', icon: '🌼' },
  { id: 'candy', name: 'Candy stripe', cost: 400000, wall: '#fff0f6', wall2: '#ffd6e8', bed: '#a9dcf5', icon: '🍬' },
];
export const SERVICE = [
  { id: 'breakfast', name: 'Breakfast tray', icon: '🥞' }, { id: 'towels', name: 'Fresh towels', icon: '🧺' },
  { id: 'pillow', name: 'Extra pillow', icon: '🛏️' }, { id: 'cocoa', name: 'Hot cocoa', icon: '☕' },
  { id: 'flowers', name: 'Flowers', icon: '💐' }, { id: 'paper', name: 'Morning paper', icon: '📰' },
];
export const EXTRAS = [
  { id: 'maid', kind: 'staff', name: 'Housekeeper Bubbles', cost: 3000000, what: 'Tidies every room by herself a couple of minutes after a guest leaves.' },
  { id: 'bellhop', kind: 'staff', name: 'Bellhop calf Pip', cost: 5000000, what: 'Checks guests in by himself after they have waited a minute, into the best room free.' },
  { id: 'pool', kind: 'amen', name: 'Rooftop pool', cost: 4000000, what: 'Every guest loves a swim: reviews get half a star more.' },
  { id: 'brunch', kind: 'amen', name: 'Breakfast room', cost: 2500000, what: 'Room-service tips are doubled.' },
  { id: 'spa', kind: 'amen', name: 'Hotel spa corner', cost: 6000000, what: 'Guests stay relaxed: they wait twice as long in the lobby and pay 15% more.' },
];

// ---------- state ----------
export function hs(s = G.state) {
  const b = bs(s); const h = b.hotel || (b.hotel = {});
  h.rooms = h.rooms || []; h.lobby = h.lobby || []; h.reviews = h.reviews || []; h.extras = h.extras || {}; h.vips = h.vips || {};
  h.till = h.till || 0; h.earned = h.earned || 0; h.stays = h.stays || 0; h.nextAt = h.nextAt || 0; h.t = h.t || 0;
  if (!h.started) { h.started = Date.now(); h.rooms.push({ slot: 0, type: 'single', theme: 'plain', guest: null, dirty: false }); h.nextAt = Date.now() + 15000; }
  return h;
}
export const floorsOpen = (s = G.state) => Math.max(1, lvlOf(s, 'hotel'));
const roomAt = (h, slot) => h.rooms.find((r) => r.slot === slot);
const typeOf = (id) => ROOM_TYPES.find((t) => t.id === id);
const themeOf = (id) => THEMES.find((t) => t.id === id) || THEMES[0];
const isSea = (slot) => slot % PER_FLOOR === PER_FLOOR - 1; // the right-hand room on each floor looks over the sea
const floorOf = (slot) => Math.floor(slot / PER_FLOOR);
export function hotelStars(s = G.state) {
  const r = hs(s).reviews.slice(0, 20);
  if (!r.length) return 3;
  return Math.round((r.reduce((t, x) => t + x.stars, 0) / r.length) * 2) / 2;
}
const arriveEvery = (s) => Math.max(70, 330 - 45 * hotelStars(s)) * 1000;
const patience = (s) => (hs(s).extras.spa ? 30 : 15) * MIN;
const vipChance = (s) => Math.max(0, (hotelStars(s) - 3) * 0.06);

// ---------- guests ----------
const rnd = (n) => Math.floor(Math.random() * n);
const pick = (a) => a[rnd(a.length)];
function newGuest(s, now) {
  const h = hs(s);
  const built = [...new Set(h.rooms.map((r) => r.type))];
  // Wishes lean towards rooms you have, with now and then a wish for one you could build.
  const pool = ROOM_TYPES.filter((t) => built.includes(t.id) || Math.random() < 0.15);
  const type = pick(pool.length ? pool : ROOM_TYPES.slice(0, 1)).id;
  const vip = Math.random() < vipChance(s);
  const cow = vip ? pick(RARE_COWS).id : pick(COWS).id;
  return { cow, vip, type, fav: pick(THEMES.slice(1)).id, at: now };
}
const cowOf = (id) => [...COWS, ...RARE_COWS].find((c) => c.id === id) || COWS[0];
const cowArt = (id, mood = 'happy') => `<svg viewBox="0 0 100 112">${inner(cowSVG(cowOf(id), mood))}</svg>`;

export function checkIn(gi, slot, s = G.state, now = Date.now()) {
  const h = hs(s); const g = h.lobby[gi]; const r = roomAt(h, slot);
  if (!g || !r || r.guest || r.dirty) return false;
  const t = typeOf(r.type);
  const mins = t.mins[0] + Math.random() * (t.mins[1] - t.mins[0]);
  const until = now + mins * MIN;
  r.guest = { ...g, in: now, until, svc: { item: pick(SERVICE).id, at: now + (0.2 + Math.random() * 0.5) * mins * MIN, done: false }, tips: 0, waited: now - g.at };
  h.lobby.splice(gi, 1);
  return true;
}
// The best free room for a guest: her wish first, then the room that pays most.
function bestRoom(h, g) {
  const free = h.rooms.filter((r) => !r.guest && !r.dirty);
  if (!free.length) return null;
  return free.find((r) => r.type === g.type && r.theme === g.fav) || free.find((r) => r.type === g.type) || free.sort((a, b) => typeOf(b.type).pay - typeOf(a.type).pay)[0];
}
export function stayStars(s, r) {
  const h = hs(s); const g = r.guest;
  let stars = 3 + (r.type === g.type ? 1 : -1) + (r.theme === g.fav ? 1 : 0) + (g.svc.done ? 1 : 0) - (g.waited > 10 * MIN ? 1 : 0) + (h.extras.pool ? 0.5 : 0) + (g.pampered ? 0.5 : 0);
  return Math.max(1, Math.min(5, Math.round(stars * 2) / 2));
}
export function stayPay(s, r, stars) {
  const h = hs(s); const g = r.guest; const t = typeOf(r.type);
  return Math.round(t.pay * (0.6 + 0.1 * stars) * (g.vip ? 3 : 1) * (r.theme === g.fav ? 1.2 : 1) * (h.extras.spa ? 1.15 : 1) / 100) * 100;
}
const REVIEW_LINES = {
  5: ['Perfect in every way. I am telling the whole herd!', 'Best night\'s sleep of my life. Five hooves up!', 'The room was exactly what I wished for. Dreamy!'],
  4: ['Lovely stay, friendly staff, comfy bed.', 'Such a pretty room. I would come back!', 'Very cosy. The sea air was wonderful.'],
  3: ['A nice enough stay.', 'Clean and comfy. Nothing to moo about.', 'Pleasant. Room was fine.'],
  2: ['Not quite the room I asked for.', 'I waited a long time in the lobby.', 'It was all right, I suppose.'],
  1: ['Not the room I wanted at all. Hmph.', 'I rang and rang and nobody came.', 'I expected more from a seaside hotel.'],
};
function checkOut(s, r, now) {
  const h = hs(s); const stars = stayStars(s, r); const pay = stayPay(s, r, stars);
  const g = r.guest;
  h.till += pay + g.tips; h.stays += 1;
  if (g.vip) h.vips[g.cow] = (h.vips[g.cow] || 0) + 1;
  h.reviews.unshift({ cow: g.cow, vip: g.vip, stars, text: pick(REVIEW_LINES[Math.floor(stars)]), room: r.type, at: now, pay: pay + g.tips });
  h.reviews = h.reviews.slice(0, 30);
  r.guest = null; r.dirty = now;
  return { stars, pay: pay + g.tips, vip: g.vip };
}

// Catch the hotel up to now: guests arrive, stays end, the staff do their jobs.
export function tickHotel(s = G.state, now = Date.now()) {
  if (!lvlOf(s, 'hotel')) return [];
  const h = hs(s); const out = [];
  const from = h.t || now; h.t = now;
  // Arrivals (the lobby holds a few, then the rest find another hotel).
  while (h.nextAt <= now) {
    if (h.lobby.length < LOBBY_CAP) h.lobby.push(newGuest(s, h.nextAt));
    h.nextAt += arriveEvery(s) * (0.7 + Math.random() * 0.6);
    if (now - h.nextAt > 6 * 60 * MIN) h.nextAt = now; // a long time away: just fill the lobby
  }
  // Guests who waited too long leave.
  h.lobby = h.lobby.filter((g) => now - g.at < patience(s) || (out.push({ left: g.cow }), false));
  for (const r of h.rooms) {
    if (r.guest && now >= r.guest.until) out.push(checkOut(s, r, Math.min(now, r.guest.until)));
    if (r.dirty && h.extras.maid && now - r.dirty > 2 * MIN) r.dirty = false;
    if (r.guest && !r.guest.svc.done && now > r.guest.svc.at + SVC_WAIT) r.guest.svc.missed = true;
  }
  if (h.extras.bellhop) {
    for (let i = 0; i < h.lobby.length; i++) {
      const g = h.lobby[i]; if (now - g.at < MIN) continue;
      const r = bestRoom(h, g); if (!r) break;
      checkIn(i, r.slot, s, Math.max(g.at + MIN, from)); i--;
    }
  }
  return out;
}
const svcRinging = (r, now = Date.now()) => r.guest && !r.guest.svc.done && !r.guest.svc.missed && now >= r.guest.svc.at;
export function hotelNeeds(s = G.state) {
  if (!lvlOf(s, 'hotel')) return 0;
  tickHotel(s); const h = hs(s);
  return h.lobby.length + h.rooms.filter((r) => svcRinging(r) || r.dirty).length;
}

// ---------- the hotel screen ----------
let wrap = null; let timer = null; let sel = null;
const fmtLeft = (ms) => { const m = Math.max(1, Math.ceil(ms / MIN)); return m >= 60 ? `${Math.floor(m / 60)}h ${m % 60}m` : `${m}m`; };
const starStr = (n) => '★'.repeat(Math.floor(n)) + (n % 1 ? '½' : '') + '☆'.repeat(5 - Math.ceil(n));
function bedSVG(type, th) {
  const T = themeOf(th);
  const bed = (x, w, c = T.bed) => `<rect x="${x}" y="40" width="${w}" height="14" rx="3" fill="${c}" ${st(1.6)}/><rect x="${x}" y="30" width="${w * 0.35}" height="10" rx="3" fill="#fff" ${st(1.4)}/><rect x="${x - 2}" y="26" width="4" height="30" rx="2" fill="#b4835a" ${st(1.2)}/>`;
  const art = {
    single: bed(26, 46),
    twin: bed(10, 34) + bed(56, 34),
    family: bed(8, 50) + `<rect x="64" y="22" width="30" height="34" rx="2" fill="none" ${st(1.4)}/>${bed(66, 26)}<path d="M66 38 H94" ${st(1.2)}/>`,
    suite: bed(36, 56) + `<path d="M6 54 V40 Q6 34 12 34 H26 Q32 34 32 40 V54Z" fill="${T.bed}" ${st(1.5)}/>`,
    honey: bed(24, 56) + `<path d="M52 18 C44 10 38 18 52 26 C66 18 60 10 52 18Z" fill="#ff8fb1" ${st(1.2)}/>`,
    pent: `<path d="M18 20 Q52 4 86 20" fill="none" stroke="#ffd36e" stroke-width="3"/><path d="M20 20 V54 M84 20 V54" stroke="#ffd36e" stroke-width="2"/>` + bed(22, 62) + `<circle cx="96" cy="26" r="3" fill="#ffd36e"/>`,
  }[type] || bed(26, 46);
  return `<svg viewBox="0 14 104 44" class="ho-bed">${art}</svg>`;
}
function roomTile(s, h, slot, now) {
  const f = floorOf(slot); const sea = isSea(slot);
  if (f >= floorsOpen(s)) return `<div class="ho-room locked"><small>🔒 Expand the hotel on the bay map to add this floor</small></div>`;
  const r = roomAt(h, slot);
  if (!r) return `<button class="ho-room empty" data-slot="${slot}"><b>＋</b><small>Build a room${sea ? '<br>🌊 sea view' : ''}</small></button>`;
  const T = themeOf(r.theme); const t = typeOf(r.type);
  const g = r.guest; const ring = svcRinging(r, now);
  const match = sel != null && h.lobby[sel] && !g && !r.dirty;
  const good = match && r.type === h.lobby[sel].type;
  let inside = `<span class="ho-win ${sea ? 'sea' : ''}"></span>${bedSVG(r.type, r.theme)}`;
  if (g) inside += `<span class="ho-guest">${cowArt(g.cow)}</span><span class="ho-left">${fmtLeft(g.until - now)}</span>${ring ? `<span class="ho-bell">${SERVICE.find((x) => x.id === g.svc.item).icon}</span>` : ''}${g.vip ? '<span class="ho-vip">VIP</span>' : ''}`;
  if (r.dirty) inside += '<span class="ho-dust">✨🧹</span>';
  return `<button class="ho-room ${g ? 'busy' : ''} ${r.dirty ? 'dirty' : ''} ${ring ? 'ring' : ''} ${match ? (good ? 'good' : 'ok') : ''}" data-slot="${slot}" style="--wall:${T.wall};--wall2:${T.wall2}"><span class="ho-tag">${esc(t.name)}${sea ? ' 🌊' : ''}</span>${inside}</button>`;
}
function hotelHTML(s) {
  const h = hs(s); const now = Date.now(); const F = 5;
  let floors = '';
  if (floorsOpen(s) < F) floors += `<div class="ho-floor off ho-next"><small>🔒 Floor ${floorsOpen(s) + 1}: expand the hotel on the bay map to build up</small></div>`;
  for (let f = floorsOpen(s) - 1; f >= 0; f--) {
    floors += `<div class="ho-floor"><span class="ho-fnum">${f + 1}</span>${[0, 1, 2].map((c) => roomTile(s, h, f * PER_FLOOR + c, now)).join('')}</div>`;
  }
  const lobby = h.lobby.map((g, i) => { const t = typeOf(g.type); const T = themeOf(g.fav); const wait = Math.max(0, 1 - (now - g.at) / patience(s)); return `<button class="ho-lguest ${sel === i ? 'sel' : ''}" data-g="${i}">${g.vip ? '<span class="ho-vip">VIP</span>' : ''}<span class="ho-lcow">${cowArt(g.cow, wait < 0.3 ? 'normal' : 'happy')}</span><span class="ho-wish"><b>${esc(t.name)}</b><small>loves ${T.icon}</small></span><i class="ht-pat"><span style="width:${wait * 100}%"></span></i></button>`; }).join('') || '<p class="ho-quiet">The lobby is quiet. The next guest is on her way!</p>';
  return `<div class="ho-sky"><div class="ho-roof"><span>SEAVIEW HOTEL</span><b>${starStr(hotelStars(s))}</b>${h.extras.pool ? '<i class="ho-pool">🏊 pool</i>' : ''}</div>${floors}
    <div class="ho-lobby"><div class="ho-desk">🛎️ Lobby</div><div class="ho-lguests">${lobby}</div></div></div>`;
}
function hint(s) {
  const h = hs(s);
  if (sel != null && h.lobby[sel]) return `Now tap a free room for <b>${esc(cowOf(h.lobby[sel].cow).name)}</b>. She wished for ${esc(typeOf(h.lobby[sel].type).wish)}. Glowing rooms are a match.`;
  if (h.lobby.length) return 'Tap a guest in the lobby, then a free room, to check her in.';
  if (h.rooms.some((r) => svcRinging(r))) return 'A room is ringing! Tap it to bring room service.';
  if (h.rooms.some((r) => r.dirty)) return 'Tap a room with sparkles to tidy it for the next guest.';
  return 'Tap a free room to decorate it, or an empty spot to build a new room.';
}
function draw() {
  if (!wrap) return; const s = G.state;
  const out = tickHotel(s);
  for (const o of out) if (o.stars) toast(`${o.vip ? '🌟 A VIP guest' : '🧳 A guest'} checked out: ${starStr(o.stars)} and ${money(o.pay)} in the till.`, 3000);
  const h = hs(s);
  if (sel != null && !h.lobby[sel]) sel = null;
  const sc = wrap.querySelector('#hoScroll'); const top = sc.scrollTop;
  sc.innerHTML = hotelHTML(s); sc.scrollTop = top;
  wrap.querySelector('#hoHint').innerHTML = hint(s);
  const t = wrap.querySelector('#hoTill'); t.innerHTML = `${ico('coin')} <b>${money(h.till)}</b><small>Collect</small>`; t.disabled = h.till < 1;
  const rb = wrap.querySelector('#hoRush'); rb.innerHTML = `🛎️ Rush<small>${playsLeft('hotel') ? `${playsLeft('hotel')} left` : 'for fun'}</small>`;
}
export function closeHotel() { if (!wrap) return; clearInterval(timer); timer = null; wrap.remove(); wrap = null; sel = null; save(); changed('money'); }
export function openHotel() {
  const s = G.state; hs(s);
  if (wrap) { draw(); return; }
  wrap = document.createElement('div'); wrap.className = 'ho-wrap';
  wrap.innerHTML = `<div class="bay-top"><button class="pill small" id="hoBack">‹ Bay</button><div class="bay-title ho-title">Seaview hotel</div><button class="bay-till" id="hoTill"></button></div>
    <p class="ho-hint" id="hoHint"></p><div class="ho-scroll" id="hoScroll"></div>
    <div class="ho-bar"><button class="pill small" id="hoRush"></button><button class="pill small" id="hoBook">📖 Guest book</button><button class="pill small" id="hoStaff">👔 Staff & extras</button></div>`;
  document.body.appendChild(wrap);
  wrap.querySelector('#hoBack').onclick = closeHotel;
  wrap.querySelector('#hoTill').onclick = () => { const h = hs(); const n = Math.floor(h.till); if (n < 1) return; earn(n); h.earned += n; h.till -= n; play('coin'); save(); changed('money'); toast(`💰 Collected <b>${money(n)}</b> from the front desk.`); draw(); };
  wrap.querySelector('#hoRush').onclick = () => openBayGame('hotel');
  wrap.querySelector('#hoBook').onclick = openBook;
  wrap.querySelector('#hoStaff').onclick = openExtras;
  wrap.querySelector('#hoScroll').addEventListener('click', onTap);
  draw();
  const sc = wrap.querySelector('#hoScroll'); sc.scrollTop = sc.scrollHeight;
  timer = setInterval(draw, 1000);
  if (!hs(s).welcomed) { hs(s).welcomed = 1; save(); welcome(); }
}
function welcome() {
  const m = openModal(`<h2>🏨 Welcome to the Seaview!</h2><div class="bay-hero">${cowArt('strawberry')}</div>
    <p style="text-align:center">You run the hotel now! Your first room, a cosy single, is ready on the first floor.</p>
    <ul class="kn-pitch"><li>🛎️ Guests arrive in the lobby. Tap a guest, then a free room, to check her in. The room she wished for (and her favourite decor) makes her happiest.</li><li>🔔 Once in her stay she rings for room service. Tap the room and pick the right thing off the trolley for a tip.</li><li>🧳 When she checks out, she pays into the front desk till and writes a review. Good reviews bring more guests, and VIP rare cows.</li><li>🧹 Tidy the room for the next guest, build more rooms, and expand the hotel on the bay map for more floors.</li></ul>
    <div class="btns"><button class="pill go" id="hwOk">Let's go!</button></div>`);
  m.querySelector('#hwOk').onclick = closeModal;
}
function onTap(e) {
  const s = G.state; const h = hs(s); const now = Date.now();
  const gEl = e.target.closest('[data-g]');
  if (gEl) { const i = +gEl.dataset.g; sel = sel === i ? null : i; play('tap'); draw(); return; }
  const rEl = e.target.closest('[data-slot]'); if (!rEl) return;
  const slot = +rEl.dataset.slot; const r = roomAt(h, slot);
  if (!r) { openBuild(slot); return; }
  if (sel != null && h.lobby[sel] && !r.guest && !r.dirty) {
    const g = h.lobby[sel]; const name = cowOf(g.cow).name;
    if (checkIn(sel, slot, s, now)) {
      sel = null; play('coin'); save();
      toast(r.type === g.type ? `🗝️ <b>${esc(name)}</b> checked in. Just what she wished for!${r.theme === g.fav ? ' And she loves the decor!' : ''}` : `🗝️ <b>${esc(name)}</b> checked in, though it isn't quite the room she wanted.`, 2800);
      draw();
    }
    return;
  }
  if (r.dirty) { r.dirty = false; play('pat'); if (Math.random() < 0.3) { s.hearts += 1; changed('hearts'); toast('🧹 Spotless! You found a heart under the bed.'); } save(); draw(); return; }
  if (svcRinging(r, now)) { openService(slot); return; }
  openRoom(slot);
}
function openService(slot) {
  const s = G.state; const h = hs(s); const r = roomAt(h, slot); const g = r.guest;
  const want = SERVICE.find((x) => x.id === g.svc.item);
  const m = openModal(`<h2>🔔 Room service</h2><div class="ho-svc-cow">${cowArt(g.cow)}<span class="bg-intro-say">${esc(cowOf(g.cow).name)}: "Could I have ${want.name === 'Flowers' ? 'some flowers' : `a ${want.name.toLowerCase()}`}, please?"</span></div>
    <p style="text-align:center">Pick it off the trolley:</p>
    <div class="ho-trolley">${SERVICE.map((x) => `<button class="ho-titem" data-it="${x.id}"><span>${x.icon}</span><small>${esc(x.name)}</small></button>`).join('')}</div>
    <div class="btns"><button class="pill" id="svClose">Later</button></div>`);
  m.querySelector('#svClose').onclick = closeModal;
  m.querySelectorAll('[data-it]').forEach((b) => { b.onclick = () => {
    const r2 = roomAt(hs(), slot); const g2 = r2 && r2.guest; if (!g2 || g2.svc.done) { closeModal(); return; }
    if (b.dataset.it !== g2.svc.item) { b.classList.add('bg-shake'); play('tap'); setTimeout(() => b.classList.remove('bg-shake'), 400); return; }
    const tip = Math.round(typeOf(r2.type).pay * 0.12 * (hs().extras.brunch ? 2 : 1) * (g2.vip ? 2 : 1) / 100) * 100;
    g2.svc.done = true; g2.tips += tip; play('yay'); save();
    closeModal(); toast(`💝 ${esc(cowOf(g2.cow).name)} loved it! A ${money(tip)} tip goes on her bill.`); draw();
  }; });
}
function openRoom(slot) {
  const s = G.state; const h = hs(s); const r = roomAt(h, slot); const t = typeOf(r.type); const g = r.guest; const now = Date.now();
  r.owned = r.owned || [r.theme];
  const info = g ? `<div class="ho-svc-cow">${cowArt(g.cow)}<span class="bg-intro-say"><b>${esc(cowOf(g.cow).name)}</b>${g.vip ? ' 🌟 VIP' : ''} is staying here for ${fmtLeft(g.until - now)} more.<br>Wished for: ${esc(typeOf(g.type).name)} ${r.type === g.type ? '✓' : '✗'} · Loves: ${themeOf(g.fav).icon} ${r.theme === g.fav ? '✓' : ''}<br>Room service: ${g.svc.done ? 'done ✓' : g.svc.missed ? 'missed' : 'not yet'} · Spa: ${g.pampered ? 'pampered ✓' : 'not yet'}</span></div>` : '<p style="text-align:center">This room is ready for a guest.</p>';
  const m = openModal(`<h2>${esc(t.name)}${isSea(slot) ? ' 🌊' : ''}</h2>
    <div class="ho-room-big" style="--wall:${themeOf(r.theme).wall};--wall2:${themeOf(r.theme).wall2}">${bedSVG(r.type, r.theme)}</div>
    ${info}
    <p class="hint" style="text-align:center">A stay pays about ${money(t.pay)} (more with good reviews, the guest's favourite decor and VIPs) and lasts ${t.mins[0]} to ${t.mins[1]} minutes.</p>
    <div class="swatch-head">Decor</div>
    <div class="ho-themes">${THEMES.map((T) => { const own = r.owned.includes(T.id); const on = r.theme === T.id; return `<button class="ho-theme ${on ? 'on' : ''}" data-th="${T.id}" style="--wall:${T.wall};--wall2:${T.wall2}" ${g && !on ? 'disabled' : ''}><span>${T.icon}</span><b>${esc(T.name)}</b><small>${on ? 'In use' : own ? 'Use' : T.cost ? money(T.cost) : 'Free'}</small></button>`; }).join('')}</div>
    ${g ? '<p class="hint" style="text-align:center">You can change the decor once the guest has checked out.</p>' : ''}
    <div class="btns"><button class="pill" id="rmClose">Close</button></div>`);
  m.querySelector('#rmClose').onclick = closeModal;
  m.querySelectorAll('[data-th]').forEach((b) => { b.onclick = () => {
    const s2 = G.state; const r2 = roomAt(hs(s2), slot); if (r2.guest) return;
    const T = themeOf(b.dataset.th); r2.owned = r2.owned || [r2.theme];
    if (!r2.owned.includes(T.id)) { if (s2.money < T.cost) { toast('Not quite enough coins yet.'); return; } s2.money -= T.cost; r2.owned.push(T.id); changed('money'); play('yay'); }
    r2.theme = T.id; save(); draw(); openRoom(slot);
  }; });
}
function openBuild(slot) {
  const s = G.state; const top = floorOf(slot) === floorsOpen(s) - 1 && floorsOpen(s) >= 3; const sea = isSea(slot);
  const ok = (t) => (!t.sea || sea) && (!t.top || top);
  const m = openModal(`<h2>🏗️ Build a room</h2><p style="text-align:center">Floor ${floorOf(slot) + 1}${sea ? ', with a 🌊 sea view' : ''}. Pick a kind of room:</p>
    ${ROOM_TYPES.map((t) => `<div class="row ${ok(t) ? '' : 'dim'}"><div class="ho-mini">${bedSVG(t.id, 'plain')}</div><div class="grow"><div class="name">${esc(t.name)}</div><div class="sub">${ok(t) ? `Stays pay about ${money(t.pay)}, ${t.mins[0]} to ${t.mins[1]} min` : t.sea ? 'Needs a sea-view spot (the right-hand rooms)' : 'Only on the top floor of a hotel with 3+ floors'}</div></div>${ok(t) ? `<button class="buy" data-bt="${t.id}" data-cost="${t.cost}" ${s.money < t.cost ? 'disabled' : ''}>${ico('coin')} ${money(t.cost)}</button>` : ''}</div>`).join('')}
    <div class="btns"><button class="pill" id="buClose">Close</button></div>`);
  m.querySelector('#buClose').onclick = closeModal;
  m.querySelectorAll('[data-bt]').forEach((b) => { b.onclick = () => {
    const s2 = G.state; const t = typeOf(b.dataset.bt); const h = hs(s2);
    if (roomAt(h, slot) || s2.money < t.cost) return;
    s2.money -= t.cost; h.rooms.push({ slot, type: t.id, theme: 'plain', owned: ['plain'], guest: null, dirty: false });
    play('yay'); confetti(50); save(); changed('money'); closeModal(); draw();
    toast(`🎉 A new <b>${esc(t.name)}</b> is ready for guests!`);
  }; });
}
function openBook() {
  const s = G.state; const h = hs(s);
  const vipN = Object.keys(h.vips).length;
  const m = openModal(`<h2>📖 Guest book</h2>
    <div class="van-haul"><span>Rating <b>${starStr(hotelStars(s))}</b></span><span><b>${h.stays}</b> stays</span><span><b>${vipN}</b> VIPs</span></div>
    <p class="hint" style="text-align:center">The rating is the average of the last 20 reviews. Better stars bring guests sooner${hotelStars(s) > 3 ? ', and VIP rare cows (they pay 3x)' : ', and above 3 stars, VIP rare cows'}.</p>
    ${h.reviews.length ? h.reviews.slice(0, 15).map((r) => `<div class="row"><svg class="mall-cow" viewBox="0 0 100 112">${inner(cowSVG(cowOf(r.cow), 'happy'))}</svg><div class="grow"><div class="name">${esc(cowOf(r.cow).name)} <small class="ho-rstars">${starStr(r.stars)}</small>${r.vip ? ' 🌟' : ''}</div><div class="sub">"${esc(r.text)}" · ${esc(typeOf(r.room).name)}, paid ${money(r.pay)}</div></div></div>`).join('') : '<p style="text-align:center">No reviews yet. Check in your first guest!</p>'}
    <div class="btns"><button class="pill" id="gbClose">Close</button></div>`);
  m.querySelector('#gbClose').onclick = closeModal;
}
function openExtras() {
  const s = G.state; const h = hs(s);
  const row = (x) => `<div class="row"><div class="grow"><div class="name">${esc(x.name)}</div><div class="sub">${esc(x.what)}</div></div>${h.extras[x.id] ? '<span class="secret-tag">Hired ✓</span>'.replace('Hired', x.kind === 'staff' ? 'Hired' : 'Built') : `<button class="buy" data-ex="${x.id}" data-cost="${x.cost}" ${s.money < x.cost ? 'disabled' : ''}>${ico('coin')} ${money(x.cost)}</button>`}</div>`;
  const m = openModal(`<h2>👔 Staff & extras</h2>
    <div class="swatch-head">Staff</div>${EXTRAS.filter((x) => x.kind === 'staff').map(row).join('')}
    <div class="swatch-head">Extras</div>${EXTRAS.filter((x) => x.kind === 'amen').map(row).join('')}
    <p class="hint" style="text-align:center">The front desk till has ${money(h.till)} waiting · ${money(h.earned)} collected so far.</p>
    <div class="btns"><button class="pill" id="exClose">Close</button></div>`);
  m.querySelector('#exClose').onclick = closeModal;
  m.querySelectorAll('[data-ex]').forEach((b) => { b.onclick = () => {
    const s2 = G.state; const x = EXTRAS.find((y) => y.id === b.dataset.ex); const h2 = hs(s2);
    if (h2.extras[x.id] || s2.money < x.cost) return;
    s2.money -= x.cost; h2.extras[x.id] = Date.now(); play('yay'); confetti(50); save(); changed('money');
    toast(`🎉 <b>${esc(x.name)}</b> ${x.kind === 'staff' ? 'joined the team' : 'is open'}!`); openExtras(); draw();
  }; });
}
