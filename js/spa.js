// The Clover spa: a cosy day spa to run on the Hilltop in Buttercup Bay. Guests wait in the lounge and tell you
// how they feel. You choose a ritual from the menu that suits them, set the mood of the room with their favourite
// scent, sound and light, then do each treatment with your own hooves (spacare.js). Afterwards they soak in the
// hot spring garden for a few minutes and leave you a picture of their new look.
// Around that: herbs to grow under the dome, towels to wash, rooms and pools to add, a team that carries on while
// you are away, a lotus rating, and your own ritual for the menu. The rules are in spasim.js, the cards in
// spadesk.js and the building in sparooms.js. Nothing ever goes wrong for a guest: a slip only costs a star.
import { G, save, changed, earn, dayKey } from './game.js?v=202612290040';
import { COWS } from './data.js?v=202612290040';
import { cowSVG } from './art.js?v=202612290040';
import { esc, money, ico, toast, confetti, burstAt, openModal, closeModal, modalOpen } from './ui.js?v=202612290040';
import { play, note } from './audio.js?v=202612290040';
import { friendClub, isRegular } from './friends.js?v=202612290040';
import { bs, lvlOf, spaStarPay } from './bay.js?v=202612290040';
import { hotelSeason } from './hotelseason.js?v=202612290040';
import { HERBS, SCENTS, SOUNDS, LIGHTS, STEPS, RITUALS, ritualOf, LOTUS_NAMES, SIG_PAY, ROBES, LOUNGE_WISHES, POOL_WISHES, SOAK_MINS, ROOMS, PAINTS, STAFF, LEVEL_UP_HEARTS, MAX_LEVEL, xpFor } from './spadata.js?v=202612290040';
import { svg, st, cowAt, roomBack, scene, onCow, robe, wrapTowel, worn, herbSVG, treatSVG, moodSVG, clover } from './spaart.js?v=202612290040';
import { spaSVG } from './sparooms.js?v=202612290040';
import { CARE } from './spacare.js?v=202612290040';
import * as sim from './spasim.js?v=202612290040';
import { setDesk, loungeCard, wishCard, roomsCard, poolCard, gardenCard, laundryCard, teamCard, ratingCard, bookCard, lotusRow } from './spadesk.js?v=202612290040';

export const SPA_NAME = 'Clover Spa';
const GUESTS_A_DAY = 8; const SEATS = 4; const WISH_AT = 0.4; const NEW_RITUAL = 5; const SURPRISE = 0.18;
const rnd = (n) => Math.floor(Math.random() * n);
const pick = (l) => l[rnd(l.length)];
const shuffle = (l) => { const a = l.slice(); for (let i = a.length - 1; i > 0; i--) { const j = rnd(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const cowOf = (id) => COWS.find((c) => c.id === id) || COWS[0];

// ---------- state: s.bay.spa ----------
export function sp(s = G.state) {
  const b = bs(s); const h = b.spa || (b.spa = {});
  h.xp = h.xp || 0; h.next = h.next || 1; h.wait = h.wait || []; h.spots = h.spots || [null, null]; h.cards = h.cards || []; h.done = h.done || 0; h.jar = h.jar || 0; h.jarN = h.jarN || 0;
  if (!h.day || h.day.key !== dayKey()) h.day = { key: dayKey(), n: 0, seen: 0 };
  return sim.simState(h);
}
export function levelInfo(xp) { let l = 1; let left = xp; while (l < MAX_LEVEL && left >= xpFor(l)) { left -= xpFor(l); l++; } return { l, have: left, need: l < MAX_LEVEL ? xpFor(l) : 0 }; }
const level = (h) => levelInfo(h.xp).l;
const perDay = (h) => GUESTS_A_DAY + (h.staff.juni ? 3 + sim.skillOf(h, 'juni') : 0) + sim.ratingGuests(h);
export const spaPaidLeft = (s = G.state) => { const h = sp(s); return Math.max(0, perDay(h) - h.day.n); };
export const SPA_GOAL = 3;
export const spaSeen = (s = G.state) => sp(s).day.seen;
const starPay = (s) => spaStarPay(s) * (sp(s).rooms.shop ? 1.2 : 1) * sim.ratingPay(sp(s));
// Can this ritual be done here, today?
const offers = (h, r) => r.lvl <= level(h) && !!h.rooms[r.room] && (!r.also || !!h.rooms[r.also]) && (!r.season || r.season === hotelSeason());
const ritualFor = (p, h = sp()) => (p.r === 'sig' ? { id: 'sig', name: h.sig ? h.sig.n : 'Your own ritual', room: 'face', c: '#ffe08a', herbs: ['rose', 'lavender'], do: p.do || (h.sig ? h.sig.do : ['candle', 'knots', 'tea']), end: 'Nobody else does it like you!' } : ritualOf(p.r));

// Guests staying at the Seaview hotel who have not been pampered yet.
const hotelRooms = (s) => (((bs(s).hotel || {}).rooms || []).map((r) => r.guest).filter((g) => g && !g.pampered && COWS.some((c) => c.id === g.cow)));
function newGuest(s, h) {
  const inside = [...h.wait, ...h.spots.filter(Boolean)].map((p) => p.cow); const from = hotelRooms(s).filter((g) => !inside.includes(g.cow)); const hg = !h.wait.some((p) => p.hotel) && from.length ? from[0] : null;
  const cows = COWS.filter((c) => !c.rare && !inside.includes(c.id)); const known = cows.filter((c) => h.files[c.id]); const cow = hg ? hg.cow : (known.length > 2 && Math.random() < 0.4 ? pick(known) : pick(cows.length ? cows : COWS)).id;
  const menu = RITUALS.filter((r) => offers(h, r)); const busy = h.wait.map((p) => p.need); const free = menu.filter((r) => !busy.includes(r.id)); const list = free.length ? free : menu;
  const w = list.map((r) => (h.menu[r.id] ? 1 : 2.2) + (r.season ? 0.7 : 0) + r.lvl * 0.08); let x = Math.random() * w.reduce((a, b) => a + b, 0); const r = list.find((_, i) => (x -= w[i]) < 0) || list[0];
  const any = h.done > 2 && Math.random() < (h.sig ? SURPRISE * 1.6 : SURPRISE);
  const others = shuffle(menu.filter((q) => q !== r)).slice(0, 3);
  return { id: h.next++, cow, need: any ? '' : r.id, say: any ? 'Surprise me! I trust you.' : pick(r.feel), cue: any ? ['Loves surprises', 'Happy to be here'] : r.cue, c: shuffle([r, ...others]).map((q) => q.id), no: [], hint: [rnd(2), rnd(2), rnd(2)], wish: Math.random() < 0.65 ? pick(Object.keys(LOUNGE_WISHES)) : '', ...(hg ? { hotel: hg.in || 1 } : {}) };
}
const fillSeats = (s, h) => { while (h.wait.length < SEATS) h.wait.push(newGuest(s, h)); };

// The hot springs, the herbs, the towels and the team, caught up to now.
export function tickSpa(s = G.state, now = Date.now()) {
  if (!lvlOf(s, 'spa')) return; const h = sp(s);
  sim.simulate(h, now, { pool: (t) => poolRound(s, h, t), pay: (n) => { h.jarN += n; h.jar += n * starPay(s); h.wilN = (h.wilN || 0) + n; } });
  if (sim.working(h, 'marina')) poolRound(s, h, now); if (sim.working(h, 'juni')) h.wait.forEach((p) => { if (p.wish) p.got = 1; });
}
function poolRound(s, h, t) { h.spots.forEach((b, i) => { if (!b) return; if (b.wish && !b.got && t >= wishAt(b)) { b.got = 1; s.hearts += 1; } if (t >= b.end) goHome(s, i, true); }); }
const wishAt = (b) => b.t + (b.end - b.t) * WISH_AT;
const asking = (b, now = Date.now()) => !!(b && b.wish && !b.got && now >= wishAt(b) && now < b.end);
const soaked = (b, now = Date.now()) => !!(b && now >= b.end);
function goHome(s, i, byMarina) {
  const h = sp(s); const b = h.spots[i]; if (!b) return null;
  const coins = Math.round((starPay(s) * (b.paid ? 0.5 : 0.05) * (b.love ? 1.5 : 1) * (byMarina ? 1 + 0.1 * (sim.skillOf(h, 'marina') - 1) : 1)) / 100) * 100;
  if (byMarina) h.jar += coins; else earn(coins); if (b.paid) s.hearts += 1; h.spots[i] = null; addLook(h, b); return { coins, b };
}
const addLook = (h, b) => { h.cards.unshift({ cow: b.cow, say: b.say, look: b.look, t: Date.now() }); h.cards.length = Math.min(24, h.cards.length); };
// How many things are waiting for you, for the dot on the bay map.
export function spaNeeds(s = G.state) {
  if (!lvlOf(s, 'spa')) return 0; tickSpa(s); const h = sp(s);
  return h.spots.filter((b) => soaked(b) || asking(b)).length + (h.jarN >= sim.JAR_MAX ? 1 : 0) + (h.tow.clean < 1 && !h.tow.wash ? 1 : 0);
}
function addXP(s, n) {
  const h = sp(s); const before = level(h); h.xp += n; const now = level(h); if (now <= before) return null; s.hearts += LEVEL_UP_HEARTS * (now - before);
  return { l: now, fresh: RITUALS.filter((r) => r.lvl > before && r.lvl <= now && !r.season) };
}

// ---------- the screen ----------
let wrap = null; let onLeave = null; let timer = null; let sig = ''; let mode = 'home'; let held = -1; let homeAt = 0;
const $w = (q) => wrap.querySelector(q);
const cowPic = (id, mood = 'normal', look = null) => { const c = cowOf(id); const l = look ? worn(c, look, { dress: look.robe ? robe(look.robe) : '' }) : { back: '', front: '' }; return `<svg viewBox="-4 -6 108 120" class="hsp-cowpic">${l.back}${cowAt(cowSVG(c, mood), 0, 0, 100)}${l.front}</svg>`; };
const staffSVG = (id, mood = 'happy') => { const m = STAFF.find((x) => x.id === id); return cowSVG({ ...m, id: `spa-${id}` }, mood).replace(/<\/svg>\s*$/, `<path d="M33 82 Q50 92 67 82 L70 100 Q50 107 30 100Z" fill="#8fd3bd" ${st(1.9)}/>${clover(50, 95, 12, '#fff')}</svg>`); };
function purse() { $w('.hsp-money').innerHTML = `${ico('coin')} ${money(G.state.money)}`; }
function frame(title, back, onBack) { $w('.hsp-title').textContent = title; const b = $w('#spaBackBtn'); b.textContent = back; b.onclick = onBack; purse(); const body = $w('#spaBody'); body.className = 'hsp-body'; body.scrollTop = 0; return body; }
export function closeSpa() {
  if (!wrap) return; clearInterval(timer); timer = null; wrap.remove(); wrap = null; mode = 'home'; save(); changed('money'); const cb = onLeave; onLeave = null; if (cb) cb();
}
export function openSpa(leave) {
  const s = G.state; if (wrap || !lvlOf(s, 'spa')) return; onLeave = leave || null; homeAt = 0; const h = sp(s); const was = h.cards[0] && h.cards[0].t; tickSpa(s); fillSeats(s, h);
  wrap = document.createElement('div'); wrap.className = 'hsp-wrap spa-wrap'; wrap.innerHTML = '<div class="hsp-top"><button class="pill small" id="spaBackBtn"></button><div class="hsp-title"></div><div class="hsp-money"></div></div><div class="hsp-body" id="spaBody"></div>';
  document.body.appendChild(wrap); save(); home();
  timer = setInterval(() => { if (mode === 'home' && !modalOpen()) { tickSpa(); fillSeats(G.state, sp()); drawHouse(); } }, 1000);
  if (!h.seen) { h.seen = 1; save(); hello(); } else if (h.staff.marina && h.cards[0] && h.cards[0].t !== was) toast('Marina waved some guests home while you were out. Their pictures are in the guest book.', 3600);
}
function hello() {
  const m = openModal(`<h2>Welcome to the spa!</h2><div class="hsp-hello">${cowPic('strawberry', 'happy', { robe: '#bfe8d6', hair: 'curls', hat: 'crown' })}</div><ol class="hsp-how"><li><i>${treatSVG('tea')}</i><span><b>Listen to your guest.</b> She will say how she feels. Pick the ritual that suits her.</span></li><li><i>${moodSVG('light', 'candle')}</i><span><b>Set the mood.</b> Everyone has a favourite scent, sound and light.</span></li><li><i>${svg(`<path d="M8 22 Q24 12 40 22 L37 40 Q24 46 11 40Z" fill="#fff" ${st(2.4)}/><path d="M10 33 Q24 39 38 33" fill="none" stroke="#ffb3cf" stroke-width="5"/>`)}</i><span><b>Pamper her.</b> Brush on masks, melt knots, paint hooves and style manes.</span></li><li><i>${treatSVG('duck')}</i><span><b>Off to the hot springs.</b> She soaks for a while, then goes home with a new look.</span></li><li><i>${herbSVG('mint')}</i><span><b>Look after the place.</b> Pick the herbs under the dome and wash the towels.</span></li></ol><p class="hint" style="text-align:center">There is no rush here. That is rather the point.</p><div class="btns"><button class="pill go" id="spaOkGo">Meet my first guest</button></div>`);
  m.querySelector('#spaOkGo').onclick = () => { closeModal(); if (wrap) welcome(sp().wait[0]); };
}
const chair = svg(`<path d="M10 32 V16 Q10 7 19 7 H29 Q38 7 38 16 V32Z" fill="#ffc9dc" ${st(2.4)}/><rect x="5" y="25" width="38" height="13" rx="6" fill="#ffdce8" ${st(2.4)}/><path d="M12 38 V44 M36 38 V44" ${st(3.4)}/>`);
const houseIcon = svg(`<path d="M8 44 V24 Q8 6 24 6 Q40 6 40 24 V44Z" fill="#dff3e4" ${st(2.4)}/><path d="M18 44 V32 Q18 26 24 26 Q30 26 30 32 V44Z" fill="#ffc9dc" ${st(2.2)}/>${clover(24, 17, 11)}`);
const teamIcon = svg(`<path d="M12 10 Q24 18 36 10 L41 42 Q24 48 7 42Z" fill="#8fd3bd" ${st(2.4)}/>${clover(24, 31, 20, '#fff')}`);

function home() {
  mode = 'home'; sig = ''; held = -1; const body = frame(SPA_NAME, '‹ Bay', () => closeSpa());
  body.innerHTML = '<div class="hsp-stat"><button class="hsp-lvl" id="spaLvl"></button><button class="hsp-jar" id="spaJar"></button></div><div class="hsp-house" id="spaHouse"></div><nav class="hsp-nav five" id="spaNav"></nav>';
  $w('#spaNav').onclick = (e) => { const b = e.target.closest('[data-tab]'); if (!b) return; play('tap'); ({ lounge: loungeCard, rooms: () => roomsCard(), garden: gardenCard, team: teamCard, book: () => bookCard(), paint: paintHeld, done: () => { mode = 'home'; held = -1; sig = ''; drawHouse(); } })[b.dataset.tab](); };
  $w('#spaLvl').onclick = () => { play('tap'); ratingCard(); };
  $w('#spaJar').onclick = () => { const h = sp(); const n = Math.floor(h.jar); if (n < 1) { toast(h.staff.willow || h.staff.marina ? 'The tip bowl is empty for now.' : 'Hire Willow or Marina, and they will fill this bowl while you are away.', 2800); return; } earn(n); h.jar = 0; h.jarN = 0; play('coin'); burstAt($w('#spaJar'), 'star', 8); save(); changed('money'); sig = ''; drawHouse(); toast(`${ico('coin')} <b>${money(n)}</b> from the tip bowl!`); };
  $w('#spaHouse').onscroll = (e) => { homeAt = e.target.scrollTop; };
  $w('#spaHouse').onclick = (e) => {
    const h = sp(); if (mode === 'move') { const c = e.target.closest('[data-cell]'); if (!c) return; const n = +c.dataset.cell; if (held < 0) { if (h.grid[n]) { held = n; play('pop'); } } else if (held === n) held = -1; else { [h.grid[held], h.grid[n]] = [h.grid[n], h.grid[held]]; held = -1; play('chime'); save(); } sig = ''; drawHouse(); return; }
    const el = e.target.closest('[data-pot], [data-newpot], [data-wait], [data-soak], [data-pool], [data-room], [data-add], [data-laundry]'); if (!el) return; const d = el.dataset;
    if (d.pot) { const p = h.pots[+d.pot]; if (!sim.ripe(p)) { play('tap'); toast(`The ${HERBS[p.k].toLowerCase()} needs about ${Math.ceil((1 - sim.grown(p)) * 8)} more minutes.`, 1800); return; } const n = sim.pickPot(h, p); play('pop'); burstAt(el, 'sparkle', 9); save(); sig = ''; drawHouse(); toast(n ? `+${n} ${HERBS[p.k].toLowerCase()}` : `The ${HERBS[p.k].toLowerCase()} basket is full.`, 1300); } else if (d.newpot) { play('tap'); gardenCard(); } else if (d.wait) { play('pop'); const p = h.wait[+d.wait]; if (p.wish && !p.got) wishCard(p); else welcome(p); } else if (d.soak) tapSoak(+d.soak); else if (d.pool) { const n = +d.pool; if (n * 2 >= h.spots.length) { play('tap'); poolCard(n); } } else if (d.add) { play('tap'); roomsCard(+d.add); } else if (d.laundry) { if (h.tow.used && !h.tow.wash) { sim.startWash(h); save(); play('pop'); burstAt(el, 'sparkle', 8); sig = ''; drawHouse(); toast('In they go! The towels will be fluffy again in 3 minutes.', 1900); } else { play('tap'); laundryCard(); } } else if (d.room === 'teabar') { play('tap'); teamCard(); } else { play('tap'); const r = ROOMS.find((q) => q.id === d.room); const l = RITUALS.filter((q) => q.room === d.room && offers(h, q)); toast(`<b>${esc(r.name)}</b><br>${esc(l.length ? l.map((q) => q.name).join(', ') : r.short)}`, 2400); }
  };
  drawHouse(); $w('#spaHouse').scrollTop = homeAt;
}
function startMove() { closeModal(); mode = 'move'; held = -1; sig = ''; drawHouse(); toast('Tap a room, then tap where it should go. Paint changes its colour.', 2800); }
function paintHeld() { const h = sp(); const id = held < 0 ? 'lounge' : h.grid[held]; h.paint[id] = ((h.paint[id] || 0) + 1) % PAINTS.length; if (held < 0) toast('Painting the lounge. Tap a room first to paint that one.', 2200); save(); sig = ''; drawHouse(); }
function drawHouse() {
  if (!wrap || (mode !== 'home' && mode !== 'move')) return; const s = G.state; const h = sp(s); const now = Date.now(); const L = levelInfo(h.xp); const left = spaPaidLeft(s); const hour = new Date().getHours(); const on = STAFF.filter((m) => sim.working(h, m.id)).map((m) => m.id); const off = STAFF.filter((m) => h.staff[m.id] && !on.includes(m.id)).map((m) => m.id); const rate = sim.rating(h).stars; const ready = h.pots.filter((p) => sim.ripe(p, now) && h.herbs[p.k] < 12).length; const wishes = h.wait.filter((p) => p.wish && !p.got).length;
  const v = {
    night: hour >= 20 || hour < 6, season: hotelSeason(), grid: h.grid, paint: h.paint, decor: h.decor, move: mode === 'move', held, towels: { clean: h.tow.clean, used: h.tow.used, wash: h.tow.wash }, busy: h.rooms.knead && hour % 2 ? 'knead' : 'face', staff: {}, resting: [],
    pots: h.pots.map((p) => ({ k: p.k, g: Math.floor(sim.grown(p, now) * 12) / 12, label: `${HERBS[p.k]}${sim.ripe(p, now) ? ', ready to pick' : ''}` })), wait: h.wait.map((p) => ({ cow: p.cow, hotel: !!p.hotel, wish: p.wish && !p.got ? p.wish : '', plan: !!p.r, label: `${cowOf(p.cow).name}, waiting` })),
    spots: Array.from({ length: 6 }, (_, i) => { const b = h.spots[i]; return { own: i < h.spots.length, ...(b ? { cow: b.cow, p: Math.min(1, Math.round(((now - b.t) / (b.end - b.t)) * 15) / 15), bub: soaked(b, now) ? 'home' : asking(b, now) ? b.wish : '', label: `${cowOf(b.cow).name}, soaking` } : {}) }; }),
  };
  const k = JSON.stringify([v, on, off, L, left, Math.floor(h.jar), rate, ready, wishes]); if (k === sig) return; sig = k;
  v.wait = v.wait.map((p) => ({ ...p, cow: cowSVG(cowOf(p.cow), 'normal') })); v.spots = v.spots.map((b) => (b.cow ? { ...b, cow: cowSVG(cowOf(b.cow), b.bub ? 'happy' : 'sleepy') } : b)); for (const id of on) v.staff[id] = staffSVG(id, h.crew[id].e < sim.TIRED ? 'sleepy' : 'happy'); v.resting = off.map((id) => staffSVG(id, 'sleepy'));
  $w('#spaHouse').innerHTML = spaSVG(v);
  $w('#spaLvl').innerHTML = `<b>Level ${L.l}</b><span class="hsp-bar"><i style="width:${L.need ? (L.have / L.need) * 100 : 100}%"></i></span><small>${lotusRow(rate)} ${left ? `${left} paid left` : 'Paid visits done'}</small>`; $w('#spaJar').innerHTML = `${ico('coin')}<span><b>${money(h.jar)}</b><small>Tip bowl</small></span>`; $w('#spaJar').classList.toggle('full', h.jar >= 1);
  const tab = (id, icon, name, n = 0) => `<button data-tab="${id}"><i>${icon}</i>${name}${n ? `<em>${n}</em>` : ''}</button>`; const nav = $w('#spaNav'); nav.classList.toggle('five', mode !== 'move');
  nav.innerHTML = mode === 'move' ? `${tab('paint', '<b>🎨</b>', 'Paint')}${tab('done', '<b>✓</b>', 'Done')}` : `${tab('lounge', chair, 'Guests', wishes)}${tab('rooms', houseIcon, 'Rooms')}${tab('garden', herbSVG('mint'), 'Herbs', ready)}${tab('team', teamIcon, 'Team')}${tab('book', treatSVG('book'), 'Book')}`; purse();
}

// ---------- the hot springs ----------
function tapSoak(i) {
  const s = G.state; const h = sp(s); const b = h.spots[i]; if (!b) return; const c = cowOf(b.cow); const now = Date.now();
  if (soaked(b, now)) {
    const r = goHome(s, i); play('yay'); save(); changed('money'); changed('hearts'); sig = ''; drawHouse();
    const m = openModal(`<h2>So relaxed!</h2><div class="spa-photo"><div>${cowPic(b.cow, 'happy', b.look)}</div><p>"${esc(b.say)}"<br><b>${esc(c.name)}</b></p></div><div class="van-haul"><span>${ico('coin')} <b>+${money(r.coins)}</b></span>${b.paid ? `<span>${ico('heart')} <b>+1</b></span>` : ''}</div><div class="btns"><button class="pill go" id="spaBye">Bye-bye, ${esc(c.name)}!</button></div>`); m.querySelector('#spaBye').onclick = closeModal; return;
  }
  if (asking(b, now)) {
    const m = openModal(`<h2>From the hot spring</h2><div class="hsp-hello">${cowPic(b.cow, 'happy')}</div><p style="text-align:center"><b>${esc(c.name)}:</b> "Could I have ${POOL_WISHES[b.wish][1]}?"</p><div class="hsp-picks four">${shuffle(Object.keys(POOL_WISHES)).map((k) => `<button data-w="${k}">${treatSVG(k)}<b>${POOL_WISHES[k][0]}</b></button>`).join('')}</div>`);
    m.querySelectorAll('[data-w]').forEach((el) => { el.onclick = () => { if (b.got) return; if (el.dataset.w !== b.wish) { el.classList.add('no'); play('tap'); return; } b.got = 1; b.love = 1; G.state.hearts += 1; play('pat'); burstAt(el, 'heart', 8); save(); changed('hearts'); sig = ''; closeModal(); drawHouse(); toast(`${ico('heart')} "Oh, bliss!" +1 heart, and a bigger thank-you later.`); }; }); return;
  }
  const mins = Math.max(1, Math.ceil((b.end - now) / 60000)); play('tap'); toast(`<b>${esc(c.name)}</b> is soaking. She will be done in about ${mins} minute${mins === 1 ? '' : 's'}.`, 2400);
}

// ---------- welcoming a guest ----------
const toHome = () => { play('tap'); save(); home(); };
const bubbleSay = (t) => { const el = document.createElement('div'); el.className = 'hsp-say'; el.textContent = t; $w('#spaStage').appendChild(el); };
const ticket = (p, text) => `<div class="hsp-ticket"><div class="hsp-face">${cowPic(p.cow, 'normal')}</div><p><b>${esc(cowOf(p.cow).name)}</b>${p.hotel ? '<em>Hotel guest</em>' : ''}<br>${text}</p></div>`;
const bigCow = (p, mood, { back = '', front = '' } = {}) => onCow(back + cowAt(cowSVG(cowOf(p.cow), mood), 0, 0, 100) + front, 'spa-cow');
function welcome(p) {
  if (!p) return; const h = sp(); mode = 'guest'; if (p.r) { if (p.set) treat(p); else moods(p); return; }
  const list = [...new Set(p.c)].map(ritualOf).filter((r) => r && offers(h, r)); if (p.need && !list.some((r) => r.id === p.need)) { p.need = list[0] ? list[0].id : 'glow'; if (!list.length) list.push(ritualOf('glow')); p.say = ritualOf(p.need).feel[0]; p.cue = ritualOf(p.need).cue; }
  const body = frame('Welcome!', '‹ Spa', toHome); body.classList.add('fit');
  const card = (r) => `<button data-r="${r.id}" class="${p.no.includes(r.id) ? 'no' : ''}" style="--c:${r.c}"><b>${esc(r.name)}</b><small>${esc(r.do.map((k) => STEPS[k].name).join(', '))}</small></button>`;
  body.innerHTML = `<div class="hsp-stage" id="spaStage">${scene(bigCow(p, 'normal'), roomBack({ light: 'sun' }))}<div class="spa-says"><b>${esc(cowOf(p.cow).name)}</b>${p.hotel ? '<em>Hotel guest</em>' : ''}<br>"${esc(p.say)}"</div><div class="spa-cues">${p.cue.map((c) => `<span>${esc(c)}</span>`).join('')}</div></div><h3 class="hsp-h">The menu <small>${p.need ? 'Which one would help?' : 'Anything you like!'}</small></h3><div class="spa-pick">${!p.need && h.sig ? card({ ...ritualFor({ r: 'sig' }, h) }) : ''}${list.map(card).join('')}</div>`;
  body.querySelectorAll('[data-r]').forEach((b) => { b.onclick = () => {
    if (p.r) return; const id = b.dataset.r; if (p.need && id !== p.need) { if (!p.no.includes(id)) p.no.push(id); b.classList.add('no'); play('moo'); save(); toast(pick(['"Hmm, I do not think that is it."', '"Lovely, but not today."', '"Maybe next time?"']), 1500); return; }
    p.r = id; if (id === 'sig') p.do = h.sig.do.slice(); b.classList.add('win'); play('chime'); bubbleSay(pick(['Ooh, yes please!', 'That is just the thing!', 'How did you know?'])); save(); const here = body.firstChild; setTimeout(() => { if (here.isConnected) moods(p); }, 1100);
  }; });
}
const TUNES = { waves: [196, 220, 196], birds: [1568, 1976, 1760], harp: [523, 659, 784], rain: [988, 880, 988] };
function moods(p) {
  const s = G.state; const h = sp(s); const r = ritualFor(p, h); const f = sim.favsOf(p.cow); const known = !!h.files[p.cow]; const body = frame(r.name, '‹ Spa', toHome); body.classList.add('fit'); const m = p.m || (p.m = {}); const paid = spaPaidLeft(s) > 0; let peek = false; mode = 'guest';
  const ask = known ? '"The usual, please! You remember, don\'t you?"' : `"I would love <b>${SCENTS[f.scent].hint[p.hint[0]]}</b>. I like <b>${SOUNDS[f.sound].hint[p.hint[1]]}</b>, and <b>${LIGHTS[f.light].hint[p.hint[2]]}</b>."`;
  const draw = () => {
    const rowOf = (k, t, o) => `<div class="spa-mood"><span>${t}</span>${Object.keys(o).map((x) => `<button data-k="${k}:${x}" class="${m[k] === x ? 'on' : ''}">${moodSVG(k, x)}<b>${o[x].name}</b></button>`).join('')}</div>`; const ready = m.scent && m.sound && m.light;
    body.innerHTML = `${ticket(p, ask)}<div class="hsp-stage" id="spaStage">${scene(bigCow(p, ready ? 'happy' : 'normal', { front: wrapTowel() }), roomBack(m, r.room === 'sauna'))}${peek ? `<div class="spa-peek">In the book: ${SCENTS[f.scent].name}, ${SOUNDS[f.sound].name.toLowerCase()}, ${LIGHTS[f.light].name.toLowerCase()}</div>` : known ? '<button class="pill small spa-look" id="spaPeek">Look in the guest book</button>' : ''}</div>
      <div class="spa-moods">${rowOf('scent', 'Scent', SCENTS)}${rowOf('sound', 'Sound', SOUNDS)}${rowOf('light', 'Light', LIGHTS)}</div>${paid ? `<p class="hsp-ask hsp-need">${r.herbs.map((k) => `<span class="${h.herbs[k] ? '' : 'out'}">${herbSVG(k)} ${HERBS[k]} <b>${h.herbs[k] || 'none left'}</b></span>`).join('')}<span class="${h.tow.clean ? '' : 'out'}">${treatSVG('towel')} Towels <b>${h.tow.clean || 'none left'}</b></span></p>` : ''}<div class="hsp-btns"><button class="pill go hsp-big" id="spaGo" ${ready ? '' : 'disabled'}>${ready ? 'Close the door softly' : 'Set the mood'}</button></div>`;
    const pk = body.querySelector('#spaPeek'); if (pk) pk.onclick = () => { peek = true; play('page'); draw(); };
    body.querySelectorAll('[data-k]').forEach((b) => { b.onclick = () => { const [k, x] = b.dataset.k.split(':'); m[k] = x; play('tap'); if (k === 'sound') TUNES[x].forEach((n, i) => setTimeout(() => note(n, 0.4, 0.05), i * 170)); save(); draw(); }; });
    body.querySelector('#spaGo').onclick = () => {
      if (p.set) return; p.set = 1; p.w = {}; p.sc = []; p.step = 0; p.short = 0; p.hit = ['scent', 'sound', 'light'].filter((k) => m[k] === f[k]).length;
      if (paid) { for (const k of r.herbs) { if (h.herbs[k] > 0) h.herbs[k] -= 1; else p.short += 1; } p.dry = sim.useTowel(h) ? 0 : 1; }
      save(); play('chime'); bubbleSay(p.hit === 3 ? (known ? 'You remembered!' : 'Oh, this is perfect!') : p.hit === 2 ? 'Mmm, very nice!' : 'What a pretty room!'); if (p.hit === 3) burstAt($w('#spaStage'), 'heart', 10); const here = body.firstChild; setTimeout(() => { if (here.isConnected) treat(p); }, 1300);
    };
  }; draw();
}

// ---------- the treatments ----------
const meter = (t) => `<div class="hsp-meter"><span>${t}</span><div class="hsp-bar big"><i id="spaFill"></i></div></div>`;
const fill = (n) => { const el = wrap && $w('#spaFill'); if (el) el.style.width = `${Math.max(0, Math.min(1, n)) * 100}%`; };
function treat(p) {
  const h = sp(); const r = ritualFor(p, h); mode = 'treat'; const i = p.step || 0; if (i >= r.do.length) { robes(p); return; } const kind = r.do[i]; const S = STEPS[kind]; const body = frame(r.name, '‹ Spa', toHome); body.classList.add('fit');
  body.innerHTML = `<div class="hsp-steps">${r.do.map((x, n) => `<span class="${n < i ? 'done' : n === i ? 'on' : ''}">${n < i ? '✓' : n + 1}${n === i ? ` ${esc(STEPS[x].name)}` : ''}</span>`).join('')}</div><p class="hsp-ask">${esc(S.how)}</p><div class="hsp-stage tall" id="spaStage"></div><div class="hsp-panel" id="spaPanel"></div>`;
  let over = false; const here = body.firstChild; const el = $w('#spaStage'); const panel = $w('#spaPanel'); const w = p.w; const c = cowOf(p.cow); const live = () => here.isConnected && !over;
  const back = roomBack(p.m, r.room === 'sauna' || kind === 'steam'); const moo = (mood) => cowSVG(c, mood);
  const toStage = (e) => { const svgEl = el.querySelector('.hsp-scene'); const q = new DOMPoint(e.clientX, e.clientY).matrixTransform(svgEl.getScreenCTM().inverse()); return [q.x, q.y]; };
  const k = {
    p, w, ritual: r, guest: { cow: c, season: r.id }, st: el, panel, meter, fill, moo, live, pointOf: toStage,
    ask: (t) => { here.parentNode.querySelector('.hsp-ask').textContent = t; },
    set: (inside, front = '') => { el.innerHTML = scene(`<g class="hsp-cow">${inside}</g><g class="hsp-front">${front}</g>`, back); }, frontOf: () => el.querySelector('.hsp-front'),
    cow: (mood = 'normal', extra = '') => { const l = worn(c, w); return onCow(`${l.back}${cowAt(moo(mood), 0, 0, 100)}${l.front}${extra}`, 'spa-cow'); },
    point: (x, y) => { const q = el.querySelector('.hsp-scene').getScreenCTM(); return { getBoundingClientRect: () => ({ left: x * q.a + q.e, top: y * q.d + q.f, width: 1, height: 1 }) }; },
    frames: (fn) => { let last = 0; const go = (t) => { if (!live()) return; const dt = last ? Math.min(50, t - last) : 0; last = t; fn(dt, t); requestAnimationFrame(go); }; requestAnimationFrame(go); },
    // Follow a finger over the stage: fn(x, y, dx, dy, just down) in the stage's own 200 x 240.
    strokes: (fn, up = () => {}) => {
      let last = null; let id = null; el.onpointerdown = (e) => { if (id !== null) return; id = e.pointerId; try { el.setPointerCapture(id); } catch { /* fine without */ } last = toStage(e); fn(last[0], last[1], 0, 0, true); };
      el.onpointermove = (e) => { if (e.pointerId !== id) return; const q = toStage(e); fn(q[0], q[1], q[0] - last[0], q[1] - last[1], false); last = q; }; el.onpointerup = el.onpointercancel = (e) => { if (e.pointerId !== id) return; id = null; up(); };
    },
    done: (score, say = 'Aaah…') => { if (over || !here.isConnected) return; over = true; p.sc.push(score); p.step = i + 1; save(); play('chime'); burstAt(el, 'heart', 9); bubbleSay(say); setTimeout(() => { if (here.isConnected) treat(p); }, 1300); },
  };
  CARE[kind](k);
}
// A robe to go to the hot springs in, then the result.
function robes(p) {
  mode = 'treat'; const w = p.w; w.robe = w.robe || ROBES[2]; const body = frame('Nearly done', '‹ Spa', toHome); body.classList.add('fit');
  const draw = () => { body.innerHTML = `<div class="hsp-steps"><span class="on">A fluffy robe</span></div><p class="hsp-ask">Which robe shall she wear to the hot springs?</p><div class="hsp-stage tall" id="spaStage">${scene(bigCow(p, 'happy', worn(cowOf(p.cow), w, { dress: robe(w.robe) })), roomBack(p.m))}</div><div class="hsp-panel"><div class="spa-row six">${ROBES.map((c, i) => `<button data-c="${c}" class="${c === w.robe ? 'on' : ''}" style="background:${c}" aria-label="Robe ${i + 1}"></button>`).join('')}</div><button class="pill go hsp-big" id="spaDone">This one!</button></div>`; body.querySelectorAll('[data-c]').forEach((b) => { b.onclick = () => { w.robe = b.dataset.c; play('tap'); save(); draw(); }; }); body.querySelector('#spaDone').onclick = () => { play('pop'); finish(p); }; }; draw();
}
function finish(p) {
  const s = G.state; const h = sp(s); if (!h.wait.includes(p)) { home(); return; } tickSpa(s); const r = ritualFor(p, h); const n = p.sc.length; const avg = p.sc.reduce((a, b) => a + b, 0) / Math.max(1, n); const stars = Math.max(1, 3 - (p.no.length ? 1 : 0) - (avg < 0.8 ? 1 : 0)); const paid = spaPaidLeft(s) > 0;
  // Every treatment done perfectly adds to the thank-you, up to half as much again.
  const neat = p.sc.filter((x) => x === 1).length; const tip = 1 + 0.5 * (neat / Math.max(1, n)); const known = !!h.files[p.cow]; const cosy = p.wish && p.got; const lot = r.id === 'sig' ? 0 : sim.lotusOf(h, r.id); const long = 1 + Math.max(0, r.do.length - 3) * 0.15;
  const more = (p.hit === 3 ? 1.1 : 1) * (cosy ? 1.1 : 1) * (1 + lot * 0.05) * (r.id === 'sig' ? SIG_PAY : 1) * long * (1 - 0.1 * (p.short || 0)) * (p.dry ? 0.95 : 1);
  const coins = Math.round((starPay(s) * stars * tip * more * (paid ? 1 : 0.05)) / 100) * 100; let hearts = paid ? 1 + stars + (h.rooms.read ? 1 : 0) + (p.hit === 3 && known ? 1 : 0) + (p.hotel ? 1 : 0) : 0;
  const first = r.id !== 'sig' && !h.menu[r.id]; if (first) hearts += NEW_RITUAL; h.menu[r.id] = (h.menu[r.id] || 0) + 1; const newLotus = r.id !== 'sig' && sim.lotusOf(h, r.id) > lot ? LOTUS_NAMES[lot] : '';
  earn(coins); s.hearts += hearts; h.done += 1; h.day.seen += 1; if (paid) { h.day.n += 1; if (isRegular(p.cow)) friendClub(p.cow, 2 + stars * 2); }
  // A pampered hotel guest writes the hotel a better review.
  if (p.hotel) { const g = hotelRooms(s).find((x) => x.cow === p.cow && (x.in || 1) === p.hotel); if (g) g.pampered = true; else p.gone = 1; }
  const { hair, hat, streak, nails, robe: rb } = p.w; const look = JSON.parse(JSON.stringify({ hair, hat, streak, nails, robe: rb })); sim.writeFile(h, p.cow, r.id, stars); h.files[p.cow].look = look; h.rev.unshift(Math.round((stars / 3) * 85 + p.hit * 5)); h.rev.length = Math.min(12, h.rev.length);
  h.wait = h.wait.filter((x) => x !== p); const up = addXP(s, 8 + stars * 6 + neat + (p.hit === 3 ? 3 : 0)); const i = h.spots.findIndex((b) => !b);
  const b = { cow: p.cow, say: r.end, look, paid: paid ? 1 : 0, t: Date.now(), end: Date.now() + SOAK_MINS * 60000, wish: Math.random() < 0.7 ? pick(Object.keys(POOL_WISHES)) : '' }; if (i >= 0) h.spots[i] = b; else addLook(h, b);
  fillSeats(s, h); save(); changed('money'); changed('hearts'); mode = 'result'; const body = frame('All pampered!', '‹ Spa', toHome);
  const why = [p.hit === 3 && 'Perfect mood +10%', cosy && 'Cosy lounge +10%', lot && `${LOTUS_NAMES[lot - 1]} lotus +${lot * 5}%`, r.id === 'sig' && 'Your own ritual +25%', long > 1 && `Long ritual +${Math.round((long - 1) * 100)}%`, p.hit === 3 && known && 'You remembered +1 heart', p.hotel && !p.gone && 'Hotel review +½ star', p.short && `Market herbs −${p.short * 10}%`, p.dry && 'No towel −5%'].filter(Boolean);
  body.innerHTML = `<div class="hsp-stage res ${stars === 3 ? 'gold' : ''}" id="spaStage">${scene(bigCow(p, 'happy', worn(cowOf(p.cow), p.w, { dress: robe(rb) })), roomBack(p.m))}<div class="spa-says"><b>${esc(cowOf(p.cow).name)}</b><br>"${esc(r.end)}"</div></div><p class="hsp-stars" aria-label="${stars} out of 3 stars">${[0, 1, 2].map((q) => `<b class="${q < stars ? 'got' : ''}" style="animation-delay:${0.2 + q * 0.28}s">${ico('star')}</b>`).join('')}</p>
    <p class="hsp-ask"><b>${stars === 3 ? 'Absolute bliss!' : stars === 2 ? 'Lovely work!' : 'She feels better already.'}</b><br>${stars < 3 ? (p.no.length ? 'Pick the right ritual first time for another star.' : 'Slower, steadier hooves earn another star.') : `${esc(r.name)}, done to perfection.`}<br>${neat} of ${n} treatments done perfectly: <b>${Math.round((tip - 1) * 100)}% extra</b></p><p class="hsp-why">${why.map((x) => `<span>${x}</span>`).join('')}</p>
    <div class="van-haul"><span>${ico('coin')} <b>+${money(coins)}</b></span>${hearts ? `<span>${ico('heart')} <b>+${hearts}</b></span>` : ''}</div>${first ? `<div class="hsp-news">First time on the menu: <b>${esc(r.name)}</b> (+${NEW_RITUAL} hearts)</div>` : ''}${newLotus ? `<div class="hsp-news gold"><b>${newLotus} lotus</b> for the ${esc(r.name.toLowerCase())}. It pays 5% more from now on.</div>` : ''}
    ${up ? `<div class="hsp-news gold"><b>Spa level ${up.l}!</b> +${LEVEL_UP_HEARTS} hearts${up.fresh.length ? `<br>New: ${up.fresh.map((q) => { const need = [q.room, q.also].filter((x) => x && !h.rooms[x]); return `${esc(q.name)}${need.length ? ` (needs the ${esc(ROOMS.find((x) => x.id === need[0]).name.toLowerCase())})` : ''}`; }).join(' and ')}` : ''}${up.l === 3 ? '<br>You can put your own ritual on the menu now. Look in the guest book.' : ''}</div>` : ''}
    <p class="hsp-small">${i >= 0 ? `She is off to the hot springs for ${SOAK_MINS} minutes.` : 'The hot springs are full, so she went home and left you a picture.'} ${paid ? (spaPaidLeft(s) ? `${spaPaidLeft(s)} paid guest${spaPaidLeft(s) === 1 ? '' : 's'} left today.` : 'That was the last paid guest today.') : 'Paid visits are done for today, so this one just tipped.'}</p><div class="hsp-btns"><button class="pill go" id="spaNext">Next guest</button><button class="pill" id="spaBackHome">See the spa</button></div>`;
  $w('#spaNext').onclick = () => { play('pop'); home(); loungeCard(); }; $w('#spaBackHome').onclick = toHome; const here = body.firstChild; for (let q = 0; q < stars; q++) setTimeout(() => { if (here.isConnected) { play('coin'); burstAt(body.querySelectorAll('.hsp-stars b')[q], 'star', 5); } }, 300 + q * 280); if (stars === 3 || up) setTimeout(() => { if (here.isConnected) { play('yay'); confetti(up ? 100 : 60); } }, 1200);
}

setDesk({ sp, paidLeft: () => spaPaidLeft(), level, levelInfo, offers, cowPic, cowOf, staffSVG, startMove, welcome: (p) => welcome(p), tick: () => tickSpa(), redraw: () => { sig = ''; if (mode === 'home' || mode === 'move') drawHouse(); else if (wrap) purse(); } });
