// More to do at the Seaview:
//  - The restaurant: guests order dinner to their room. Cook it (stop the marker in the gold) and the
//    better it is, the bigger the tip. The chef learns a new recipe every 4 dinners served.
//  - Guest wishes: now and then a guest wishes for something during her stay: a sea view or a quiet
//    room (move her), a cat to cuddle (send Marmalade), more pillows, flowers or a birthday cake.
//  - The excursions desk: send guests on boat trips, beach picnics, lighthouse tours and more. They come
//    back with a souvenir for the collection, a story, and a better review.
//  - The events calendar: a different night every day of the week, each a little game.
//  - Room design: drag furniture into a room, and pick its lighting. Every piece makes stays pay a bit more.
//  - The Seaview Gazette: a daily paper with the hotel's news, reviews, gossip and three rival hotels.
//  - Hotel pets: Marmalade the lobby cat, guests who bring their pets (they want a pet bed), and a pet spa.
import { G, save, changed, dayKey } from './game.js?v=202612192154';
import { COWS } from './data.js?v=202612192154';
import { cowSVG } from './art.js?v=202612192154';
import { esc, money, ico, openModal, closeModal, toast, confetti } from './ui.js?v=202612192154';
import { play } from './audio.js?v=202612192154';
import { inner } from './hotelart.js?v=202612192154';
import { hs, redrawHotel, roomInfo, hotelStars } from './hotel.js?v=202612192154';
import { addXP, hotelLevel, ledger, ledgerAdd, onDuty, work, regOf } from './hotelsim.js?v=202612192154';

const MIN = 60000;
const rnd = (n) => Math.floor(Math.random() * n);
const pick = (a) => a[rnd(a.length)];
const cowOf = (id) => COWS.find((c) => c.id === id) || COWS[0];
const cowPic = (id, mood = 'happy') => `<svg viewBox="0 0 100 112">${inner(cowSVG(cowOf(id), mood))}</svg>`;
const gName = (g) => (g.reg ? regOf(g.reg).name : cowOf(g.cow).name);
const roomOf = (h, slot) => h.rooms.find((r) => r.slot === slot);

export function plus(h) {
  h.rest = h.rest || { known: 3, served: 0 };
  h.tours = h.tours || { got: {}, sent: 0 };
  h.cal = h.cal || { day: '', done: false, n: 0 };
  h.paper = h.paper || { beat: 0 };
  h.cat = h.cat || { pats: 0, day: '', at: 0, room: null };
  return h;
}

// ---------- the restaurant ----------
export const RESTAURANT = { cost: 3000000, lvl: 3 };
export const RECIPES = [
  { id: 'pancakes', name: 'Pancake stack', icon: '🥞' }, { id: 'soup', name: 'Tomato soup', icon: '🍅' },
  { id: 'fish', name: 'Fish & chips', icon: '🐟' }, { id: 'mac', name: 'Mac & cheese', icon: '🧀' },
  { id: 'burger', name: 'Veggie burger', icon: '🍔' }, { id: 'pizza', name: 'Seaside pizza', icon: '🍕' },
  { id: 'curry', name: 'Cosy curry', icon: '🍛' }, { id: 'sushi', name: 'Sushi platter', icon: '🍣' },
  { id: 'pie', name: 'Pot pie', icon: '🥧' }, { id: 'lobster', name: 'Lobster supper', icon: '🦞' },
];
export const LEARN_EVERY = 4;
export const restOpen = (h) => !!h.extras.restaurant;
export const recipeOf = (id) => RECIPES.find((r) => r.id === id) || RECIPES[0];
export const knownRecipes = (h) => RECIPES.slice(0, Math.min(RECIPES.length, h.rest.known));
const dinnerTip = (h, r, q) => Math.round(roomInfo(r).pay * 0.06 * q / 100) * 100;
function serveDinner(s, h, r, q, auto = false) {
  const g = r.guest; const tip = dinnerTip(h, r, q);
  g.din.done = true; g.din.q = q; g.tips += tip; ledgerAdd(h, 'tips', tip); addXP(s, auto ? 1 : 2 + q);
  h.rest.served += 1;
  let learned = null;
  if (h.rest.served % LEARN_EVERY === 0 && h.rest.known < RECIPES.length) { h.rest.known += 1; learned = RECIPES[h.rest.known - 1]; }
  return { tip, learned };
}
export const autoDinner = (s, h, r) => serveDinner(s, h, r, 2, true);
export function openCook(slot) {
  const s = G.state; const h = hs(s); const r = roomOf(h, slot); const g = r && r.guest; if (!g || !g.din || g.din.done) return;
  const dish = recipeOf(g.din.dish);
  let pos = 0; let dir = 1; let raf = 0; let picked = false; let over = false;
  const m = openModal(`<h2>🍽️ Dinner for ${esc(gName(g))}</h2><div class="ho-svc-cow">${cowPic(g.cow)}<span class="bg-intro-say">"Could I have the <b>${esc(dish.name.toLowerCase())}</b>, please?"</span></div>
    <p style="text-align:center" id="ckStep">Pick it from your recipe book:</p>
    <div class="sv-plan sv-recipes">${knownRecipes(h).map((x) => `<button class="ho-titem" data-dish="${x.id}"><span>${x.icon}</span><small>${esc(x.name)}</small></button>`).join('')}</div>
    <div class="sv-cook hidden" id="ckBar"><div class="sv-cook-gold"></div><div class="sv-cook-ok"></div><span id="ckMark"></span></div>
    <div class="btns sv-stack"><button class="pill go hidden" id="ckServe">🛎️ Serve!</button><button class="pill" id="ckLater">Later</button></div>
    <p class="hint" style="text-align:center">${h.rest.known < RECIPES.length ? `The chef learns a new recipe every ${LEARN_EVERY} dinners (${h.rest.served % LEARN_EVERY}/${LEARN_EVERY}).` : 'You know every recipe!'}</p>`);
  const stop = () => { over = true; cancelAnimationFrame(raf); };
  m.querySelector('#ckLater').onclick = () => { stop(); closeModal(); };
  const mark = m.querySelector('#ckMark');
  const loop = () => { if (over) return; pos += dir * 1.6; if (pos >= 100 || pos <= 0) dir = -dir; mark.style.left = `${pos}%`; raf = requestAnimationFrame(loop); };
  m.querySelectorAll('[data-dish]').forEach((b) => { b.onclick = () => {
    if (picked) return;
    if (b.dataset.dish !== dish.id) { b.classList.add('bg-shake'); play('tap'); setTimeout(() => b.classList.remove('bg-shake'), 400); return; }
    picked = true; play('pat'); b.classList.add('on');
    m.querySelector('#ckStep').textContent = 'Now cook it: tap Serve when the marker is in the gold!';
    m.querySelector('#ckBar').classList.remove('hidden'); m.querySelector('#ckServe').classList.remove('hidden');
    raf = requestAnimationFrame(loop);
  }; });
  m.querySelector('#ckServe').onclick = () => {
    if (over) return; stop();
    const q = Math.abs(pos - 50) < 8 ? 3 : Math.abs(pos - 50) < 22 ? 2 : 1;
    const s2 = G.state; const h2 = hs(s2); const r2 = roomOf(h2, slot); if (!r2 || !r2.guest || r2.guest.din.done) { closeModal(); return; }
    const res = serveDinner(s2, h2, r2, q);
    play(q === 3 ? 'yay' : 'coin'); if (q === 3) confetti(30); save(); closeModal(); redrawHotel(true);
    toast(`🍽️ ${['', 'A bit overdone, but she ate it all.', 'Tasty!', 'Perfect! Chef\'s kiss!'][q]} A ${money(res.tip)} tip.${res.learned ? ` 📖 The chef learned a new recipe: <b>${res.learned.icon} ${esc(res.learned.name)}</b>!` : ''}`, 3600);
  };
}

// ---------- guest wishes ----------
export const WISHES = [
  { id: 'sea', icon: '🌊', text: 'a room with a sea view', how: 'move' },
  { id: 'quiet', icon: '🤫', text: 'a quiet room on the top floor', how: 'move' },
  { id: 'cat', icon: '🐈', text: 'a cuddle with the hotel cat', how: 'cat' },
  { id: 'pillows', icon: '🛏️', text: 'three more pillows', how: 'give' },
  { id: 'flowers', icon: '💐', text: 'fresh flowers by the bed', how: 'give' },
  { id: 'cake', icon: '🎂', text: 'a birthday cake (it\'s her birthday!)', how: 'cake' },
  { id: 'map', icon: '🗺️', text: 'a map of the bay for a walk', how: 'give' },
];
export const wishOf = (id) => WISHES.find((w) => w.id === id);
export function newWish(h, r, g, now, mins) {
  if (Math.random() > 0.4) return;
  const pool = WISHES.filter((w) => (w.id !== 'sea' || !r.seaView) && (w.id !== 'quiet' || !r.top) && (w.id !== 'cake' || restOpen(h)));
  const w = pick(pool);
  g.wish = { id: w.id, at: now + (0.15 + Math.random() * 0.4) * mins * MIN, done: false };
}
export const wishOpen = (g, now = Date.now()) => g && g.wish && !g.wish.done && !g.wish.gone && now >= g.wish.at && !(g.trip && !g.trip.done);
function grantWish(s, h, g, r) {
  const tip = Math.round(roomInfo(r).pay * 0.1 / 100) * 100;
  g.wish.done = true; g.tips += tip; ledgerAdd(h, 'tips', tip); addXP(s, 4);
  play('yay'); confetti(25); save(); redrawHotel(true);
  toast(`💭 Wish granted! ${esc(gName(g))} is delighted: a ${money(tip)} tip, and her review will be half a star better.`, 3200);
}
export function openWish(slot) {
  const s = G.state; const h = hs(s); const r = roomOf(h, slot); const g = r && r.guest; if (!wishOpen(g)) return;
  const w = wishOf(g.wish.id);
  let act = '';
  if (w.how === 'move') {
    const ok = h.rooms.filter((x) => !x.guest && !x.dirty && x.slot !== slot && (w.id === 'sea' ? roomInfo(x).seaView : roomInfo(x).top));
    act = ok.length ? `<p style="text-align:center">Move her to:</p><div class="sv-move">${ok.map((x) => `<button class="pill small" data-move="${x.slot}">Floor ${roomInfo(x).floor + 1}, ${esc(roomInfo(x).typeName)}</button>`).join('')}</div>` : `<p class="hint" style="text-align:center">No free ${w.id === 'sea' ? 'sea-view' : 'top-floor'} room right now. Tidy or build one, then come back.</p>`;
  } else if (w.how === 'cat') {
    act = h.cat.room != null ? '<p class="hint" style="text-align:center">Marmalade is visiting another room. Try again soon!</p>' : '<div class="btns"><button class="pill go" id="wiCat">🐈 Send Marmalade up</button></div>';
  } else if (w.how === 'cake') {
    act = `<div class="btns"><button class="pill go" id="wiGive">🎂 Bake a cake (${money(50000)})</button></div>`;
  } else act = `<div class="btns"><button class="pill go" id="wiGive">${w.icon} Bring it up</button></div>`;
  const m = openModal(`<h2>💭 A wish</h2><div class="ho-svc-cow">${cowPic(g.cow)}<span class="bg-intro-say">${esc(gName(g))}: "I'd love ${esc(w.text)}!"</span></div>${act}
    <div class="btns"><button class="pill" id="wiLater">Later</button></div>`);
  m.querySelector('#wiLater').onclick = closeModal;
  m.querySelectorAll('[data-move]').forEach((b) => { b.onclick = () => {
    const h2 = hs(); const from = roomOf(h2, slot); const to = roomOf(h2, +b.dataset.move);
    if (!from || !from.guest || !to || to.guest || to.dirty) return;
    to.guest = from.guest; from.guest = null; from.dirty = Date.now();
    closeModal(); grantWish(G.state, h2, to.guest, to);
  }; });
  const cat = m.querySelector('#wiCat');
  if (cat) cat.onclick = () => { const h2 = hs(); const r2 = roomOf(h2, slot); if (!r2 || !r2.guest) return; h2.cat.room = slot; h2.cat.back = Date.now() + 15 * MIN; closeModal(); grantWish(G.state, h2, r2.guest, r2); };
  const give = m.querySelector('#wiGive');
  if (give) give.onclick = () => {
    const s2 = G.state; const h2 = hs(s2); const r2 = roomOf(h2, slot); if (!r2 || !r2.guest) return;
    if (w.how === 'cake') { if (s2.money < 50000) { toast('Not quite enough coins yet.'); return; } s2.money -= 50000; changed('money'); }
    closeModal(); grantWish(s2, h2, r2.guest, r2);
  };
}

// ---------- excursions ----------
export const TOUR_DESK = { cost: 2000000, lvl: 2 };
export const TRIPS = [
  { id: 'boat', name: 'Boat trip round the bay', icon: '🚤', mins: 20, lvl: 2, souvenirs: ['boat', 'shell'], story: 'She waved at every single boat. The boats waved back.' },
  { id: 'picnic', name: 'Beach picnic', icon: '🧺', mins: 15, lvl: 2, souvenirs: ['bucket', 'stone'], story: 'A seagull stole one sandwich. She says it was worth it.' },
  { id: 'lighthouse', name: 'Lighthouse tour', icon: '🗼', mins: 25, lvl: 4, souvenirs: ['globe', 'postcard'], story: 'She climbed all 172 steps and saw the hotel from the top!' },
  { id: 'rockpool', name: 'Rock-pool hunt', icon: '🦀', mins: 15, lvl: 6, souvenirs: ['crab', 'star'], story: 'She found a crab called Gerald. Gerald stayed in the pool.' },
  { id: 'seals', name: 'Seal spotting', icon: '🦭', mins: 30, lvl: 8, souvenirs: ['seal', 'binoculars'], story: 'Forty-one seals! One of them winked, she is sure of it.' },
  { id: 'stargaze', name: 'Night stargazing', icon: '🔭', mins: 30, lvl: 10, souvenirs: ['map', 'meteor'], story: 'She saw a shooting star and made a wish about coming back.' },
];
export const SOUVENIRS = {
  boat: { name: 'Model boat', icon: '⛵' }, shell: { name: 'Spiral shell', icon: '🐚' }, bucket: { name: 'Tiny bucket', icon: '🪣' }, stone: { name: 'Heart pebble', icon: '🪨' },
  globe: { name: 'Lighthouse snow globe', icon: '🔮' }, postcard: { name: 'Postcard from the top', icon: '💌' }, crab: { name: 'Crab sticker', icon: '🦀' }, star: { name: 'Starfish', icon: '⭐' },
  seal: { name: 'Seal plushie', icon: '🦭' }, binoculars: { name: 'Little binoculars', icon: '🔍' }, map: { name: 'Star map', icon: '🗺️' }, meteor: { name: 'Meteorite crumb', icon: '☄️' },
};
export const MAX_OUT = 3;
export const deskOpen = (h) => !!h.extras.tourdesk;
export const onTrip = (g, now = Date.now()) => !!(g && g.trip && !g.trip.done && now < g.trip.back);
export function tickTrips(s, h, now) {
  const out = [];
  for (const r of h.rooms) {
    const g = r.guest;
    if (g && g.trip && !g.trip.done && now >= g.trip.back) {
      const T = TRIPS.find((t) => t.id === g.trip.id); const sid = pick(T.souvenirs); const first = !h.tours.got[sid];
      h.tours.got[sid] = (h.tours.got[sid] || 0) + 1; g.trip.done = true; addXP(s, 5);
      if (first) { s.hearts += 3; changed('hearts'); if (Object.keys(SOUVENIRS).every((k) => h.tours.got[k])) { s.hearts += 50; } }
      out.push({ trip: T, cow: gName(g), souvenir: SOUVENIRS[sid], first });
    }
  }
  return out;
}
export function openTrips(slot) {
  const s = G.state; const h = hs(s); const r = roomOf(h, slot); const g = r && r.guest; const now = Date.now();
  if (!g) return;
  const out = h.rooms.filter((x) => onTrip(x.guest, now)).length;
  const left = (g.until - now) / MIN;
  const m = openModal(`<h2>🗺️ Excursions</h2><div class="ho-svc-cow">${cowPic(g.cow)}<span class="bg-intro-say">${esc(gName(g))} has ${Math.floor(left)} minutes of her stay left. Where shall she go?</span></div>
    ${TRIPS.map((t) => { const lock = hotelLevel(h) < t.lvl; const short = left < t.mins + 2; return `<div class="row ${lock ? 'dim' : ''}"><div class="sv-xicon">${t.icon}</div><div class="grow"><div class="name">${esc(t.name)}</div><div class="sub">${t.mins} min · brings back a ${t.souvenirs.map((k) => SOUVENIRS[k].icon).join(' or ')}</div></div>${lock ? `<span class="secret-tag">Level ${t.lvl}</span>` : `<button class="buy" data-trip="${t.id}" ${short || out >= MAX_OUT ? 'disabled' : ''}>Go</button>`}</div>`; }).join('')}
    <p class="hint" style="text-align:center">${out}/${MAX_OUT} guests out on trips. Each guest can go once a stay, and a trip makes her review half a star better.</p>
    <div class="btns"><button class="pill" id="trClose">Close</button></div>`);
  m.querySelector('#trClose').onclick = closeModal;
  m.querySelectorAll('[data-trip]').forEach((b) => { b.onclick = () => {
    const h2 = hs(); const r2 = roomOf(h2, slot); const g2 = r2 && r2.guest; const T = TRIPS.find((t) => t.id === b.dataset.trip);
    if (!g2 || g2.trip || !T) return;
    g2.trip = { id: T.id, back: Date.now() + T.mins * MIN, done: false }; h2.tours.sent += 1;
    play('yay'); save(); closeModal(); redrawHotel(true);
    toast(`${T.icon} ${esc(gName(g2))} is off on the ${esc(T.name.toLowerCase())}! Back in ${T.mins} minutes.`);
  }; });
}
export function openSouvenirs() {
  const h = hs();
  const n = Object.keys(SOUVENIRS).filter((k) => h.tours.got[k]).length;
  const m = openModal(`<h2>🗺️ Excursions desk</h2><p style="text-align:center">Tap a guest's room to send her on a trip. Guests bring back souvenirs: each new one gives 3 ${ico('heart')}, and all 12 give 50 more.</p>
    <div class="sv-lost">${Object.entries(SOUVENIRS).map(([k, x]) => `<div class="${h.tours.got[k] ? '' : 'unknown'}"><span>${h.tours.got[k] ? x.icon : '❔'}</span><small>${h.tours.got[k] ? esc(x.name) : '???'}</small>${h.tours.got[k] > 1 ? `<em>×${h.tours.got[k]}</em>` : ''}</div>`).join('')}</div>
    <p class="hint" style="text-align:center">${n}/12 souvenirs · ${h.tours.sent} trips so far</p>
    <div class="btns"><button class="pill" id="sdClose">Close</button></div>`);
  m.querySelector('#sdClose').onclick = closeModal;
}

// ---------- the events calendar ----------
export const NIGHTS = [
  { name: 'Spa day', icon: '🧖', game: 'spa', text: 'A calm day: everyone gets a face mask and a nap.' },
  { name: 'Quiz night', icon: '❓', game: 'quiz', text: 'Three questions about the Seaview. Get two right!' },
  { name: 'Talent night', icon: '👏', game: 'tap', tap: '👏', text: 'Tap the clapping hands to cheer on the acts!' },
  { name: 'Pool party', icon: '🏖️', game: 'tap', tap: '🦆', text: 'Catch the rubber ducks bobbing in the pool!' },
  { name: 'Murder-mystery dinner', icon: '🔍', game: 'mystery', text: 'Someone pinched the chef\'s secret recipe. Whodunnit?' },
  { name: 'Disco night', icon: '🪩', game: 'tap', tap: '🪩', text: 'Tap the disco balls to keep the dance floor sparkling!' },
  { name: 'Beach BBQ', icon: '🌽', game: 'tap', tap: '🌽', text: 'Grab the corn off the grill before it burns!' },
];
export const tonight = () => NIGHTS[new Date().getDay()];
export function calToday(h) { const day = dayKey(); if (h.cal.day !== day) h.cal = { day, done: false, n: h.cal.n || 0 }; return h.cal; }
const QUIZ = [
  ['How many official stars can the Seaview earn?', ['3', '5', '7'], 1],
  ['What happens to the rooftop pool in winter?', ['It freezes into an ice rink', 'It fills with cocoa', 'It turns pink'], 0],
  ['Who checks guests in by himself?', ['The gardener', 'The bellhop', 'The chef'], 1],
  ['How many floors can the Seaview grow to?', ['10', '6', '20'], 0],
  ['What is the hotel cat called?', ['Biscuit', 'Marmalade', 'Pudding'], 1],
  ['Who decides if the hotel earns a new star?', ['The mayor', 'The hotel inspector', 'A seagull'], 1],
  ['Which room can only go on the top floor?', ['The penthouse', 'The twin room', 'The family room'], 0],
  ['What does Granny Moo like to do in her room?', ['Knit', 'Surf', 'Paint'], 0],
  ['What do seasonal jobs give you?', ['A heart each', 'A new floor', 'A free car'], 0],
  ['What does the shuttle bus bring?', ['Fish', 'New guests', 'Snow'], 1],
  ['What makes an event in the ballroom perfect?', ['Matching all three wishes', 'Lots of balloons', 'Being very loud'], 0],
  ['Which guest wants a sea-view room to check the waves?', ['Sunny', 'Professor Sage', 'Pip Palette'], 0],
];
function finishNight(ok, score) {
  const s = G.state; const h = hs(s); const c = calToday(h); if (c.done) return;
  c.done = true; c.n = (c.n || 0) + 1;
  const hearts = ok ? 8 : 3; s.hearts += hearts; changed('hearts'); addXP(s, ok ? 25 : 8);
  if (ok) for (const r of h.rooms) if (r.guest) r.guest.party = true;
  play(ok ? 'yay' : 'pat'); if (ok) confetti(80); save(); redrawHotel(true);
  const m = openModal(`<h2>${tonight().icon} ${esc(tonight().name)}</h2><p style="text-align:center">${ok ? `What a night! ${score || ''} Every guest staying tonight will write a review half a star better.` : 'A fun night, even if it didn\'t quite go to plan.'}</p><p style="text-align:center"><b>+${hearts}</b> ${ico('heart')}</p><div class="btns"><button class="pill go" id="niOk">Lovely</button></div>`);
  m.querySelector('#niOk').onclick = closeModal;
}
export function openCalendar() {
  const h = hs(); const c = calToday(h); const today = new Date().getDay();
  const m = openModal(`<h2>🎟️ Events calendar</h2><p style="text-align:center">Something different every night. Host tonight's event for hearts and XP, and make every guest staying tonight a little happier.</p>
    <div class="sv-week">${NIGHTS.map((n, i) => `<div class="${i === today ? 'today' : ''}"><small>${['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'][i]}</small><span>${n.icon}</span><b>${esc(n.name)}</b></div>`).join('')}</div>
    <div class="sv-evcur"><b>Tonight: ${tonight().icon} ${esc(tonight().name)}</b><br><small>${esc(tonight().text)}</small></div>
    <div class="btns sv-stack">${c.done ? '<span class="secret-tag">Hosted tonight ✓</span>' : '<button class="pill go" id="caGo">Host it!</button>'}<button class="pill" id="caClose">Close</button></div>
    <p class="hint" style="text-align:center">${c.n || 0} nights hosted.</p>`);
  m.querySelector('#caClose').onclick = closeModal;
  const go = m.querySelector('#caGo'); if (go) go.onclick = () => playNight();
}
function playNight() {
  const N = tonight();
  if (N.game === 'spa') { finishNight(true, 'Everyone is relaxed and glowing.'); return; }
  if (N.game === 'quiz') {
    const qs = [...QUIZ].sort(() => Math.random() - 0.5).slice(0, 3); let i = 0; let right = 0;
    const ask = () => {
      const [q, opts, a] = qs[i];
      const m = openModal(`<h2>❓ Quiz night ${i + 1}/3</h2><p style="text-align:center;font-weight:800">${esc(q)}</p><div class="btns sv-stack">${opts.map((o, k) => `<button class="pill" data-a="${k}">${esc(o)}</button>`).join('')}</div><p class="hint" style="text-align:center">${right} right so far</p>`, { dismissable: false });
      m.querySelectorAll('[data-a]').forEach((b) => { b.onclick = () => {
        const ok = +b.dataset.a === a; if (ok) right += 1; b.classList.add(ok ? 'go' : 'bg-shake'); play(ok ? 'coin' : 'tap');
        setTimeout(() => { i += 1; if (i < 3) ask(); else finishNight(right >= 2, `${right} out of 3!`); }, 500);
      }; });
    };
    ask(); return;
  }
  if (N.game === 'mystery') {
    const cows = [...COWS].sort(() => Math.random() - 0.5).slice(0, 3);
    const drinks = ['tea', 'cocoa', 'lemonade'].sort(() => Math.random() - 0.5); const floors = [1, 2, 3].sort(() => Math.random() - 0.5);
    const hats = ['a bow', 'a sun hat', 'a flower'].sort(() => Math.random() - 0.5);
    const culprit = rnd(3); const inn = [0, 1, 2].filter((k) => k !== culprit);
    const clues = [`The thief was not drinking ${drinks[inn[0]]}.`, `The thief is not staying on floor ${floors[inn[1]]}.`].sort(() => Math.random() - 0.5);
    const m = openModal(`<h2>🔍 Murder-mystery dinner</h2><p style="text-align:center">The chef's secret recipe has vanished! (Nobody was hurt, it's only a game.) Read the clues and point to the thief.</p>
      <ul class="sv-reqs">${clues.map((c) => `<li><span>🕵️</span>${esc(c)}</li>`).join('')}</ul>
      <div class="sv-suspects">${cows.map((c, k) => `<button class="ho-titem" data-sus="${k}">${cowPic(c.id)}<small><b>${esc(c.name)}</b><br>Drinking ${drinks[k]}<br>Floor ${floors[k]} · wears ${hats[k]}</small></button>`).join('')}</div>`, { dismissable: false });
    m.querySelectorAll('[data-sus]').forEach((b) => { b.onclick = () => { const ok = +b.dataset.sus === culprit; finishNight(ok, ok ? `It was ${cows[culprit].name}! Case closed.` : ''); if (!ok) toast(`🔍 It was ${esc(cows[culprit].name)} all along!`, 3200); }; });
    return;
  }
  // a tapping game: things pop up, tap as many as you can in 8 seconds
  let score = 0; let left = 8; let over = false;
  const m = openModal(`<h2>${N.icon} ${esc(N.name)}</h2><p style="text-align:center">${esc(N.text)} Get 10!</p><div class="sv-tapgame" id="tgField"></div><p style="text-align:center"><b id="tgScore">0</b> · <span id="tgLeft">8</span>s</p>`, { dismissable: false });
  const field = m.querySelector('#tgField');
  const spawn = () => {
    if (over) return;
    const b = document.createElement('button'); b.className = 'sv-tapit'; b.textContent = N.tap;
    b.style.left = `${5 + Math.random() * 80}%`; b.style.top = `${5 + Math.random() * 75}%`;
    b.onclick = () => { if (over) return; score += 1; play('pat'); b.remove(); m.querySelector('#tgScore').textContent = score; };
    field.appendChild(b); setTimeout(() => b.remove(), 1100);
  };
  const sp = setInterval(spawn, 380);
  const t = setInterval(() => { left -= 1; const el = m.querySelector('#tgLeft'); if (el) el.textContent = left; if (left <= 0) { over = true; clearInterval(sp); clearInterval(t); finishNight(score >= 10, `${score} taps!`); } }, 1000);
}

// ---------- room design ----------
export const ITEMS = [
  { id: 'plant', name: 'Potted plant', icon: '🪴', cost: 120000 }, { id: 'armchair', name: 'Armchair', icon: '🛋️', cost: 200000 },
  { id: 'painting', name: 'Seaside painting', icon: '🖼️', cost: 150000, wall: true }, { id: 'lamp', name: 'Floor lamp', icon: '💡', cost: 120000 },
  { id: 'teddy', name: 'Teddy bear', icon: '🧸', cost: 80000 }, { id: 'tv', name: 'Little TV', icon: '📺', cost: 250000 },
  { id: 'fishbowl', name: 'Goldfish bowl', icon: '🐠', cost: 180000 }, { id: 'bookcase', name: 'Bookcase', icon: '📚', cost: 220000 },
  { id: 'mirror', name: 'Gold mirror', icon: '🪞', cost: 160000, wall: true }, { id: 'globe', name: 'Globe', icon: '🌍', cost: 140000 },
  { id: 'rocker', name: 'Rocking sheep', icon: '🐑', cost: 160000 }, { id: 'petbed', name: 'Pet bed', icon: '🐾', cost: 150000, pet: true },
];
export const LIGHTING = [
  { id: '', name: 'Daylight', icon: '☀️', cost: 0 }, { id: 'warm', name: 'Warm glow', icon: '🕯️', cost: 60000 },
  { id: 'rose', name: 'Rose pink', icon: '🌸', cost: 60000 }, { id: 'ocean', name: 'Ocean blue', icon: '🌊', cost: 60000 }, { id: 'fairy', name: 'Fairy lights', icon: '✨', cost: 120000 },
];
export const MAX_ITEMS = 4;
export const ITEM_PAY = 0.03; // each piece makes stays pay 3% more
export function openDesign(slot, chosen = null) {
  const s = G.state; const h = hs(s); const r = roomOf(h, slot); if (!r) return;
  r.items = r.items || []; r.lights = r.lights || [''];
  const T = roomInfo(r);
  const m = openModal(`<h2>🎨 Design: ${esc(T.typeName)}</h2>
    <div class="sv-room-big sv-design" id="dsRoom">${T.art({ items: r.items })}</div>
    <p class="sv-peekhint">${chosen != null ? '👆 Drag the glowing piece to move it, or tap Put away.' : '👆 Drag any piece to move it around the room. Tap a piece to pick it.'}</p>
    ${chosen != null && r.items[chosen] ? `<div class="btns"><button class="pill small" id="dsAway">📦 Put away the ${esc(ITEMS.find((x) => x.id === r.items[chosen].id).name.toLowerCase())}</button></div>` : ''}
    <div class="swatch-head">Furniture ${r.items.length}/${MAX_ITEMS} <small>(each piece: stays pay ${Math.round(ITEM_PAY * 100)}% more)</small></div>
    <div class="sv-items">${ITEMS.map((x) => `<button class="ho-titem" data-item="${x.id}" ${r.items.length >= MAX_ITEMS || s.money < x.cost ? 'disabled' : ''}><span>${x.icon}</span><small>${esc(x.name)}<br>${money(x.cost)}</small></button>`).join('')}</div>
    <p class="hint" style="text-align:center">A pet bed makes the room pet-friendly, for guests who bring their pets.</p>
    <div class="swatch-head">Lighting</div>
    <div class="sv-items sv-lights">${LIGHTING.map((x) => { const own = r.lights.includes(x.id); const on = (r.light || '') === x.id; return `<button class="ho-titem ${on ? 'on' : ''}" data-light="${x.id}"><span>${x.icon}</span><small>${esc(x.name)}<br>${on ? 'On' : own ? 'Use' : money(x.cost)}</small></button>`; }).join('')}</div>
    <div class="btns"><button class="pill" id="dsClose">Done</button></div>`);
  m.querySelector('#dsClose').onclick = () => { closeModal(); redrawHotel(true); };
  const away = m.querySelector('#dsAway');
  if (away) away.onclick = () => { const r2 = roomOf(hs(), slot); r2.items.splice(chosen, 1); play('tap'); save(); openDesign(slot); };
  m.querySelectorAll('[data-item]').forEach((b) => { b.onclick = () => {
    const s2 = G.state; const r2 = roomOf(hs(s2), slot); const x = ITEMS.find((y) => y.id === b.dataset.item);
    if (!x || r2.items.length >= MAX_ITEMS || s2.money < x.cost) return;
    s2.money -= x.cost; changed('money'); r2.items.push({ id: x.id, x: 20 + rnd(60), y: x.wall ? 30 : 62 }); play('yay'); save(); openDesign(slot, r2.items.length - 1);
  }; });
  m.querySelectorAll('[data-light]').forEach((b) => { b.onclick = () => {
    const s2 = G.state; const r2 = roomOf(hs(s2), slot); const x = LIGHTING.find((y) => y.id === b.dataset.light); r2.lights = r2.lights || [''];
    if (!r2.lights.includes(x.id)) { if (s2.money < x.cost) { toast('Not quite enough coins yet.'); return; } s2.money -= x.cost; changed('money'); r2.lights.push(x.id); }
    r2.light = x.id; play('tap'); save(); openDesign(slot, chosen);
  }; });
  // dragging pieces around: the picture is the room's back wall, so map the finger onto it
  const box = m.querySelector('#dsRoom'); let drag = null;
  const toWall = (e) => { const b = box.getBoundingClientRect(); const px = (e.clientX - b.left) / b.width * 100; const py = (e.clientY - b.top) / b.height * 78; const K = 0.78; return { x: Math.max(4, Math.min(96, (px - 11) / K)), y: Math.max(14, Math.min(70, (py - 7) / K)) }; };
  box.addEventListener('pointerdown', (e) => {
    const r2 = roomOf(hs(), slot); const p = toWall(e);
    let best = -1; let bd = 1e9; r2.items.forEach((it, i) => { const d = Math.hypot(it.x - p.x, (it.y - 8) - p.y); if (d < bd) { bd = d; best = i; } });
    if (best < 0 || bd > 22) return;
    drag = best; box.setPointerCapture?.(e.pointerId); e.preventDefault();
  });
  box.addEventListener('pointermove', (e) => {
    if (drag == null) return; const r2 = roomOf(hs(), slot); const it = r2.items[drag]; const p = toWall(e); const x = ITEMS.find((y) => y.id === it.id);
    it.x = p.x; it.y = x.wall ? Math.min(46, p.y + 8) : Math.max(52, Math.min(70, p.y + 8));
    box.innerHTML = T.art({ items: r2.items, glow: drag });
  });
  const endDrag = () => { if (drag == null) return; const was = drag; drag = null; save(); openDesign(slot, was); };
  box.addEventListener('pointerup', endDrag); box.addEventListener('pointercancel', endDrag);
}
export const itemPay = (r) => 1 + ITEM_PAY * ((r.items || []).length);
export const petFriendly = (r) => (r.items || []).some((x) => x.id === 'petbed');

// ---------- hotel pets ----------
export const PET_SPA = { cost: 3000000, lvl: 5 };
export const GUEST_PETS = ['🐶', '🐱', '🐰', '🐹'];
export const petSpaOpen = (h) => !!h.extras.petspa;
export function patCat() {
  const s = G.state; const h = hs(s); const day = dayKey();
  if (h.cat.day !== day) { h.cat.day = day; h.cat.pats = 0; }
  if (h.cat.room != null) { toast('🐈 Marmalade is upstairs visiting a guest.'); return; }
  if (Date.now() - (h.cat.at || 0) < 20 * MIN || h.cat.pats >= 5) { play('pat'); toast('🐈 Marmalade purrs and goes back to sleep.'); return; }
  h.cat.at = Date.now(); h.cat.pats += 1; s.hearts += 1; changed('hearts'); play('yay'); save(); redrawHotel(true);
  toast(`🐈 Marmalade rolls over for a tummy rub. +1 ${ico('heart')} (${h.cat.pats}/5 today)`);
}
export function tickCat(h, now) { if (h.cat.room != null && now >= (h.cat.back || 0)) h.cat.room = null; }
export function openPetSpa() {
  const s = G.state; const h = hs(s);
  if (!petSpaOpen(h)) {
    const ok = hotelLevel(h) >= PET_SPA.lvl;
    const m = openModal(`<h2>🐾 Pet spa</h2><p style="text-align:center">Some guests bring their pets! A pet spa pampers them while their owners relax: guests with pets pay 20% more and review half a star higher. (Pets also like a room with a pet bed: design a room to add one.)</p>
      <div class="btns sv-stack">${ok ? `<button class="pill go" id="psGo" ${s.money < PET_SPA.cost ? 'disabled' : ''}>Build it: ${ico('coin')} ${money(PET_SPA.cost)}</button>` : `<span class="secret-tag">Opens at hotel level ${PET_SPA.lvl}</span>`}<button class="pill" id="psClose">Close</button></div>`);
    m.querySelector('#psClose').onclick = closeModal;
    const go = m.querySelector('#psGo');
    if (go) go.onclick = () => { const s2 = G.state; const h2 = hs(s2); if (petSpaOpen(h2) || s2.money < PET_SPA.cost) return; s2.money -= PET_SPA.cost; h2.extras.petspa = Date.now(); play('yay'); confetti(60); save(); changed('money'); closeModal(); redrawHotel(true); toast('🐾 The pet spa is open! Bubbles and bows for every pet.'); };
    return;
  }
  const pets = h.rooms.filter((r) => r.guest && r.guest.pet).map((r) => `${r.guest.pet} with ${esc(gName(r.guest))}`);
  const m = openModal(`<h2>🐾 Pet spa</h2><p style="text-align:center">Pets staying now: ${pets.length ? pets.join(', ') : 'none yet'}.</p><p class="hint" style="text-align:center">Guests with pets pay 20% more and review half a star higher while the pet spa is open. Without a pet bed in their room, they review a star lower.</p><div class="btns"><button class="pill" id="psClose">Close</button></div>`);
  m.querySelector('#psClose').onclick = closeModal;
}
export function buildPlace(id) {
  const s = G.state; const h = hs(s); const P = { restaurant: RESTAURANT, tourdesk: TOUR_DESK }[id];
  const name = { restaurant: 'restaurant', tourdesk: 'excursions desk' }[id];
  const what = id === 'restaurant' ? 'Guests order dinner to their rooms: cook it well for a big tip, and the chef learns new recipes as you go. With a chef on the team, dinners left waiting get cooked for you.' : 'Send staying guests on boat trips, beach picnics, lighthouse tours and more. They come back with souvenirs, stories and better reviews.';
  const ok = hotelLevel(h) >= P.lvl;
  const m = openModal(`<h2>${id === 'restaurant' ? '🍽️ The restaurant' : '🗺️ Excursions desk'}</h2><p style="text-align:center">${what}</p>
    <div class="btns sv-stack">${ok ? `<button class="pill go" id="bpGo" ${s.money < P.cost ? 'disabled' : ''}>Build it: ${ico('coin')} ${money(P.cost)}</button>` : `<span class="secret-tag">Opens at hotel level ${P.lvl}</span>`}<button class="pill" id="bpClose">Close</button></div>`);
  m.querySelector('#bpClose').onclick = closeModal;
  const go = m.querySelector('#bpGo');
  if (go) go.onclick = () => { const s2 = G.state; const h2 = hs(s2); if (h2.extras[id] || s2.money < P.cost) return; s2.money -= P.cost; h2.extras[id] = Date.now(); play('yay'); confetti(60); save(); changed('money'); closeModal(); redrawHotel(true); toast(`🎉 The ${name} is open!`); };
}
export function openRestaurant() {
  const h = hs(); if (!restOpen(h)) { buildPlace('restaurant'); return; }
  const m = openModal(`<h2>🍽️ The restaurant</h2><p style="text-align:center">Guests order dinner to their rooms: look for the 🍽️ on a room. ${onDuty(h, 'chef') ? 'Your chef cooks any dinner left waiting for 3 minutes.' : 'Hire a chef (level 5) to cook dinners left waiting.'}</p>
    <div class="swatch-head">📖 Recipe book ${h.rest.known}/${RECIPES.length}</div>
    <div class="sv-plan">${RECIPES.map((x, i) => `<div class="ho-titem ${i < h.rest.known ? '' : 'dim'}"><span>${i < h.rest.known ? x.icon : '❔'}</span><small>${i < h.rest.known ? esc(x.name) : '???'}</small></div>`).join('')}</div>
    <p class="hint" style="text-align:center">${h.rest.served} dinners served. A new recipe every ${LEARN_EVERY}.</p>
    <div class="btns"><button class="pill" id="reClose">Close</button></div>`);
  m.querySelector('#reClose').onclick = closeModal;
}

// ---------- the Seaview Gazette ----------
export const RIVALS = [
  { name: 'The Pebble Inn', score: 70, hearts: 20, icon: '🪨' },
  { name: 'The Grand Gull', score: 100, hearts: 40, icon: '🕊️' },
  { name: 'Coral Palace', score: 135, hearts: 60, icon: '🪸' },
];
export const myScore = (s, h) => Math.round(hotelStars(s) * 12 + hotelLevel(h) * 3 + Math.min(30, ledger(h).prev.count) + h.grade * 4);
const GOSSIP = [
  (n) => `Which famous guest was spotted eating three sundaes in the lobby? We couldn't possibly say. (It was ${n}.)`,
  (n) => `${n} says the Seaview's pillows are "like sleeping on a cloud that loves you".`,
  (n) => `Rumour has it ${n} has booked again for next week. And the week after.`,
  (n) => `${n} was seen teaching Marmalade the cat to high-five. Results: mixed.`,
  (n) => `Is ${n} secretly writing a book about the Seaview? She says no. Her notebook says yes.`,
];
export function openPaper() {
  const s = G.state; const h = hs(s); const led = ledger(h); const mine = myScore(s, h);
  // beating a rival for the first time pays out
  while (h.paper.beat < RIVALS.length && mine >= RIVALS[h.paper.beat].score) { const R = RIVALS[h.paper.beat]; h.paper.beat += 1; s.hearts += R.hearts; changed('hearts'); toast(`📰 The Seaview has overtaken <b>${esc(R.name)}</b>! +${R.hearts} ${ico('heart')}`, 4000); confetti(80); save(); }
  const yProfit = led.prev.stays + led.prev.tips + led.prev.events - led.prev.wages;
  const head = h.ev.cur ? `PARTY IN THE BALLROOM: ${evHead(h)}` : yProfit > 0 ? `SEAVIEW HAS A BUMPER DAY: ${money(yProfit)} PROFIT` : h.rooms.length > 3 ? `GUESTS FLOCK TO THE SEAVIEW'S ${h.rooms.length} ROOMS` : 'A NEW HOTEL OPENS BY THE SEA';
  const revs = h.reviews.slice(0, 2).map((r) => `<li>"${esc(r.text)}" <small>${'★'.repeat(Math.floor(r.stars))} · ${esc(cowOf(r.cow).name)}</small></li>`).join('') || '<li>No reviews yet.</li>';
  const rnd2 = (() => { let x = 0; for (const c of dayKey()) x = (x * 31 + c.charCodeAt(0)) % 9973; return x; })();
  const gossipName = (h.reviews[rnd2 % Math.max(1, h.reviews.length)] && cowOf(h.reviews[rnd2 % h.reviews.length].cow).name) || 'a mystery cow';
  const gossip = GOSSIP[rnd2 % GOSSIP.length](gossipName);
  const ladder = [...RIVALS.map((R) => ({ ...R, you: false })), { name: 'The Seaview (you!)', score: mine, icon: '🏨', you: true }].sort((a, b) => b.score - a.score);
  const m = openModal(`<div class="sv-paper"><div class="sv-mast">THE SEAVIEW GAZETTE<small>${new Date().toLocaleDateString(undefined, { weekday: 'long', day: 'numeric', month: 'long' })} · Free with breakfast</small></div>
    <h3>${esc(head)}</h3>
    <p>Hotel level ${hotelLevel(h)}, rated ${hotelStars(s)}★, with ${h.stays} stays so far. Tonight: <b>${tonight().icon} ${esc(tonight().name)}</b>.</p>
    <div class="sv-pcols"><div><b>Reviews</b><ul>${revs}</ul></div><div><b>Gossip corner</b><p>${esc(gossip)}</p></div></div>
    <b>Best hotels on the coast</b>
    <ol class="sv-ladder">${ladder.map((x) => `<li class="${x.you ? 'you' : ''}">${x.icon} ${esc(x.name)} <small>${x.score} pts</small></li>`).join('')}</ol>
    <p class="hint">Score: your rating, hotel level, official stars and yesterday's stays. Beat each rival for the first time for hearts (${h.paper.beat}/${RIVALS.length} beaten).</p></div>
    <div class="btns"><button class="pill" id="paClose">Close</button></div>`);
  m.querySelector('#paClose').onclick = closeModal;
}
const evHead = (h) => (h.ev.cur ? `${cowOf(h.ev.cur.cow).name.toUpperCase()}'S BIG DAY` : '');
