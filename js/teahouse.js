// The tea house: a little café you build as a town project, then run.
// Pick 3 drinks from the recipes you have unlocked in Coffee Rush. Cows come in all day (and while
// you are away), and their money collects in the teapot until you tap it.
import { dressupOf, tableDressup, befriend } from './dressup.js?v=202612290040';
import { G, save, changed, earn, meetCow, E, dayKey } from './game.js?v=202612290040';
import { COWS } from './data.js?v=202612290040';
import { cowSVG } from './art.js?v=202612290040';
import { $, esc, money, ico, openModal, closeModal, toast, confetti } from './ui.js?v=202612290040';
import { play } from './audio.js?v=202612290040';
import { DRINKS, REGULARS, cupSVG } from './minigames.js?v=202612290040';

export const MENU_SIZE = 3;
export const TEA_UPS = [
  { id: 'tables', name: 'Extra tables', what: (l) => `${20 + 10 * l} customers an hour`, max: 4, base: 8000, mult: 1.8 },
  { id: 'cups', name: 'Painted cups', what: (l) => (l ? `Drinks sell for ${15 * l}% more` : 'Plain white cups'), max: 3, base: 10000, mult: 1.9 },
  { id: 'pot', name: 'Bigger teapot', what: (l) => `The teapot holds ${8 + 4 * l} hours of sales`, max: 3, base: 6000, mult: 1.8 },
];
// Looks, like the Pet Shop: a theme changes the walls, floor, tables and sign together. Once you own
// two or more, mix any owned wall with any owned floor. Every theme after the first costs $2,000.
export const TEA_THEME_PRICE = 2000;
const stripes = (a, b, w = 14) => `repeating-linear-gradient(90deg, ${a} 0 ${w}px, ${b} ${w}px ${w * 2}px)`;
const dots = (bg, c) => `radial-gradient(circle, ${c} 2.5px, transparent 3px) 0 0 / 18px 18px, ${bg}`;
const boards = (a, b) => `repeating-linear-gradient(90deg, ${a} 0 40px, ${b} 40px 42px)`;
export const TEA_THEMES = [
  { id: 'cottage', name: 'Cosy Cottage', price: 0, deco: '🫖 🕯️', what: 'Cream walls, honey boards and gingham', wall: stripes('#fff6e4', '#fdecd0'), floor: boards('#e3b47c', '#c48b55'), table: '#fff', sign: '#c48b55' },
  { id: 'matcha', name: 'Matcha Garden', price: TEA_THEME_PRICE, deco: '🍵 🌿', what: 'Soft greens, bamboo and little ferns', wall: stripes('#e8f5e0', '#d6edc8', 10), floor: boards('#d9c27a', '#b9a05a'), table: '#dff3e4', sign: '#6fa86a' },
  { id: 'rose', name: 'Rose Parlour', price: TEA_THEME_PRICE, deco: '🌹 🎀', what: 'Blush pink, roses and lace', wall: dots('#ffe3ec', '#ffc9dc'), floor: boards('#f3d0c4', '#d9a79a'), table: '#fff0f5', sign: '#e0709a' },
  { id: 'jazz', name: 'Midnight Jazz', price: TEA_THEME_PRICE, deco: '🎷 🌙', what: 'Deep blue, gold stars and candlelight', wall: dots('#3b4672', '#ffe08a'), floor: boards('#5b4a3a', '#3d3128'), table: '#ffe9a8', sign: '#2f2a4a' },
  { id: 'seaside', name: 'Seaside Café', price: TEA_THEME_PRICE, deco: '🐚 ⛱️', what: 'Beach-hut stripes and sandy boards', wall: stripes('#e6f6fb', '#bfe6f2', 16), floor: boards('#f2e2b8', '#d9c48f'), table: '#fff', sign: '#4fa3d1' },
  { id: 'autumn', name: 'Autumn Library', price: TEA_THEME_PRICE, deco: '🍂 📚', what: 'Pumpkin, plaid and cosy bookshelves', wall: `repeating-linear-gradient(90deg, rgba(192,57,43,.18) 0 6px, transparent 6px 22px), repeating-linear-gradient(0deg, rgba(192,57,43,.18) 0 6px, transparent 6px 22px), #fbe7cf`, floor: boards('#b4835a', '#8a6a4a'), table: '#ffe0c2', sign: '#b8683a' },
];
const themeOf = (id) => TEA_THEMES.find((x) => x.id === id) || TEA_THEMES[0];
function teaLooks(s) { const t = s.tea; t.themes = t.themes || ['cottage']; t.theme = t.theme || 'cottage'; t.wall = t.wall || t.theme; t.floor = t.floor || t.theme; return t; }

const lvl = (s, id) => (s.tea.up && s.tea.up[id]) || 0;
export const teaUpCost = (u, l) => Math.round(u.base * Math.pow(u.mult, l) / 100) * 100;
const tea = () => G.state.tea;
export const teaOpen = (s = G.state) => !!(s.tea && s.tea.built);
const cafeDay = (s) => (s.games && s.games.cafe && s.games.cafe.day) || 1;
export const unlockedDrinks = (s = G.state) => DRINKS.filter((d) => d.day <= cafeDay(s));
const drink = (id) => DRINKS.find((d) => d.id === id);

// Prices grow with your bookshop, so the tea house stays worth running: a basic tea house takes
// about 20 to 35% of what the bookshop makes an hour while you play (it runs all day, even while away).
const shopScale = (s) => E.shopScale(s);
// Today's special: one unlocked drink a day sells for 25% more while it is on the menu.
export const SPECIAL_BONUS = 0.25;
export function specialToday(s = G.state) {
  const list = unlockedDrinks(s); if (!list.length) return null;
  let h = 7; for (const ch of dayKey()) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  return list[h % list.length].id;
}
export const drinkPrice = (s, d) => (4 + 3 * d.parts.length) * shopScale(s) * (1 + 0.15 * lvl(s, 'cups')) * E.townSales(s, 'tea') * (d.id === specialToday(s) ? 1 + SPECIAL_BONUS : 1);
export const perHour = (s) => (20 + 10 * lvl(s, 'tables')) * (s.buffs && s.buffs.teaFast > Date.now() ? 2 : 1);
const potCapHours = (s) => 8 + 4 * lvl(s, 'pot');
// Regulars visit more and tip 10% extra when their favourite drink is on the menu.
const regularsHere = (s) => REGULARS.filter((r) => s.tea.menu.includes(r.drink));
export function hourlyTake(s = G.state) {
  const menu = s.tea.menu.map(drink).filter(Boolean);
  if (!menu.length) return 0;
  const avg = menu.reduce((a, d) => a + drinkPrice(s, d), 0) / menu.length;
  return perHour(s) * avg * (1 + 0.1 * regularsHere(s).length);
}
export const potCap = (s = G.state) => hourlyTake(s) * potCapHours(s);

// Fill the teapot for the time since it was last ticked (works for time away too).
export function tickTea(now = Date.now()) {
  const s = G.state; const t = s.tea;
  if (!t || !t.built) return 0;
  const dt = Math.max(0, now - (t.t || now)) / 3600000;
  t.t = now;
  const cap = potCap(s);
  const before = t.pot || 0;
  t.pot = Math.min(cap, before + hourlyTake(s) * dt);
  const got = t.pot - before;
  t.served = (t.served || 0) + Math.round(perHour(s) * dt);
  return got;
}
export const potFull = (s = G.state) => teaOpen(s) && s.tea.menu.length > 0 && s.tea.pot >= potCap(s) - 0.5;

export function collectPot() {
  const s = G.state; tickTea();
  const n = s.tea.pot || 0;
  if (n < 1) return 0;
  earn(n); s.tea.pot = 0; s.tea.earned = (s.tea.earned || 0) + n;
  play('coin'); save(); changed('money');
  return n;
}

export function openTeaHouse() {
  const s = G.state;
  if (!teaOpen(s)) return;
  tickTea();
  const t = s.tea;
  if (!t.menu.length) t.menu = unlockedDrinks(s).slice(-MENU_SIZE).map((d) => d.id);
  const regs = regularsHere(s);
  const L = teaLooks(s); const TH = themeOf(L.theme);
  const sp = specialToday(s); const spD = sp && drink(sp); const spOn = sp && t.menu.includes(sp);
  const scene = `<div class="tea-scene" id="teaScene" style="--tea-wall:${themeOf(L.wall).wall};--tea-floor:${themeOf(L.floor).floor};--tea-table:${TH.table};--tea-sign:${TH.sign}"><div class="tea-sign">Moo-tcha Tea House <span>${TH.deco}</span></div>
    ${seatsFor(s).map((_, i) => `<div class="tea-table" data-seat="${i}" role="button" tabindex="0" style="left:${6 + i * 31}%">${seatHTML(s, i)}</div>`).join('')}
    <button class="tea-pot ${potFull(s) ? 'full' : ''}" id="teaPot">🫖<b>${money(t.pot)}</b><i class="reg-bar"><span style="width:${Math.min(100, Math.round((100 * t.pot) / Math.max(1, potCap(s))))}%"></span></i></button><div class="tea-floaters" id="teaFloaters"></div></div>
    <div class="tea-stamps" id="teaStamps">${stampsHTML(s)}</div>`;
  const choices = unlockedDrinks(s);
  const m = openModal(`<h2>🍵 The tea house</h2>${scene}
    <p class="hint" style="text-align:center">Tap a cow with a bubble to serve their drink and get a tip. Each cow gives a heart for its first pat.</p>
    <p class="small" style="text-align:center">${Math.round(perHour(s))} customers an hour · ${money(hourlyTake(s))} an hour · the teapot holds ${potCapHours(s)} hours${s.buffs && s.buffs.teaFast > Date.now() ? ' · <b>Earl Grey rush!</b>' : ''}</p>
    <div class="swatch-head">Today's menu (${t.menu.length}/${MENU_SIZE})</div>
    <p class="hint">Unlock more drinks by playing Coffee Rush. ${spD ? `<b>⭐ Today's special: ${esc(spD.name)}</b> sells for ${Math.round(SPECIAL_BONUS * 100)}% more${spOn ? ' and it is on the menu!' : '. Add it to the menu!'} ` : ''}Regulars visit and tip 10% more when their favourite is on the menu${regs.length ? `: ${regs.map((r) => esc(COWS.find((c) => c.id === r.cow).name)).join(', ')} ${regs.length === 1 ? 'is' : 'are'} here!` : '.'}</p>
    <div class="tea-menu">${choices.map((d) => { const on = t.menu.includes(d.id); const fav = REGULARS.find((r) => r.drink === d.id); return `<button class="tea-drink ${on ? 'on' : ''}" data-tdrink="${d.id}">${cupSVG(d.parts)}<b>${esc(d.name)}</b><span>${money(drinkPrice(s, d))}${fav ? ' · ♥ regular' : ''}</span>${d.id === sp ? '<em class="tea-special">⭐ Special</em>' : ''}</button>`; }).join('')}</div>
    <div class="swatch-head">Tea house looks</div><p class="hint">A theme changes the walls, floor, tables and sign all at once.</p>
    <div class="cat-grid">${TEA_THEMES.map((x) => { const own = L.themes.includes(x.id); return `<button class="cat tea-theme ${L.theme === x.id ? 'on' : ''}" data-ttheme="${x.id}" ${!own && s.money < x.price ? 'disabled' : ''}><span class="tea-swatch" style="background:${x.wall}"><i style="background:${x.floor}"></i></span><b>${esc(x.name)}</b><small>${esc(x.what)}</small><span>${L.theme === x.id ? 'In use' : own ? 'Use' : `${ico('coin')} ${money(x.price)}`}</span></button>`; }).join('')}</div>
    ${L.themes.length > 1 ? `<div class="swatch-head">Mix and match</div><div class="tea-mix"><span>Walls</span>${L.themes.map((id) => `<button class="tea-chip ${L.wall === id ? 'on' : ''}" data-twall="${id}" style="background:${themeOf(id).wall}" aria-label="${esc(themeOf(id).name)} walls"></button>`).join('')}</div><div class="tea-mix"><span>Floor</span>${L.themes.map((id) => `<button class="tea-chip ${L.floor === id ? 'on' : ''}" data-tfloor="${id}" style="background:${themeOf(id).floor}" aria-label="${esc(themeOf(id).name)} floor"></button>`).join('')}</div>` : '<p class="hint">Own a second theme to mix walls and floors.</p>'}
    <div class="swatch-head">Upgrades</div>
    ${TEA_UPS.map((u) => { const l = lvl(s, u.id); const c = l < u.max ? teaUpCost(u, l) : null; return `<div class="row"><div class="grow"><div class="name">${esc(u.name)} <small>${l}/${u.max}</small></div><div class="sub">${esc(u.what(l))}</div></div>${c ? `<button class="buy" data-tup="${u.id}" data-cost="${c}" ${s.money < c ? 'disabled' : ''}>${ico('coin')} ${money(c)}</button>` : '<span class="secret-tag">Max</span>'}</div>`; }).join('')}
    <div class="btns"><button class="pill" id="teaClose">Close</button></div>`);
  m.querySelector('#teaClose').onclick = closeModal;
  m.querySelectorAll('[data-seat]').forEach((el) => { el.onclick = () => tapSeat(+el.dataset.seat); });
  startLive();
  m.querySelector('#teaPot').onclick = () => { const n = collectPot(); if (n) { confetti(20); toast(`Collected <b>${money(n)}</b> from the teapot!`); } else toast('The teapot is filling up. Cows pay into it all day, even while you are away.'); openTeaHouse(); };
  m.querySelectorAll('[data-tdrink]').forEach((b) => { b.onclick = () => {
    tickTea();
    const id = b.dataset.tdrink; const i = t.menu.indexOf(id);
    if (i >= 0) { if (t.menu.length > 1) t.menu.splice(i, 1); } else { t.menu.push(id); if (t.menu.length > MENU_SIZE) t.menu.shift(); }
    save(); openTeaHouse();
  }; });
  m.querySelectorAll('[data-ttheme]').forEach((b) => { b.onclick = () => {
    const x = themeOf(b.dataset.ttheme);
    if (!L.themes.includes(x.id)) { if (s.money < x.price) return; s.money -= x.price; L.themes.push(x.id); confetti(30); changed('money'); }
    Object.assign(L, { theme: x.id, wall: x.id, floor: x.id }); play('yay'); save(); openTeaHouse();
  }; });
  m.querySelectorAll('[data-twall]').forEach((b) => { b.onclick = () => { L.wall = b.dataset.twall; save(); openTeaHouse(); }; });
  m.querySelectorAll('[data-tfloor]').forEach((b) => { b.onclick = () => { L.floor = b.dataset.tfloor; save(); openTeaHouse(); }; });
  m.querySelectorAll('[data-tup]').forEach((b) => { b.onclick = () => {
    const u = TEA_UPS.find((x) => x.id === b.dataset.tup); const l = lvl(s, u.id); if (l >= u.max) return;
    const c = teaUpCost(u, l); if (s.money < c) return;
    tickTea(); s.money -= c; t.up = t.up || {}; t.up[u.id] = l + 1;
    play('yay'); save(); changed('money'); openTeaHouse();
  }; });
}

// ---------- live tables ----------
// Cows come in, think, then show an order bubble. Tap to serve: they sip happily, tip, and leave,
// and a new cow takes the seat. Tap a cow without a bubble for a pat (hearts, like the bookshop).
// Seats live in memory only, so nothing new is saved except the daily stamp card.
export const SERVE_TIP = 0.15;     // a hand-served drink tips 15% of its price
export const STAMP_GOAL = 10;      // serve 10 by hand in a day for a stamp-card reward
const SEATS = 3;
export const TEA_PAT_HEARTS = 15;
let seats = null; let liveTimer = null;
const now = () => Date.now();
const rnd = (a, b) => a + Math.random() * (b - a);
const cowById = (id) => COWS.find((c) => c.id === id) || dressupOf(id);

function newCow(s, taken) {
  const regs = regularsHere(s).map((r) => r.cow).filter((id) => !taken.includes(id) && cowById(id));
  if (regs.length && Math.random() < 0.55) return regs[Math.floor(Math.random() * regs.length)];
  const dg = tableDressup(taken); if (dg) { meetCow(dg.id); return dg.id; }
  const pool = COWS.filter((c) => !taken.includes(c.id));
  return (pool[Math.floor(Math.random() * pool.length)] || COWS[0]).id;
}
function seatsFor(s) {
  if (!seats) {
    seats = [];
    // The first visit of a session starts with the regulars already seated, as before.
    for (let i = 0; i < SEATS; i++) seats.push({ cow: newCow(s, seats.map((x) => x.cow)), phase: 'think', until: now() + rnd(600, 3500) });
  }
  return seats;
}
function orderFor(s, cow) {
  const fav = REGULARS.find((r) => r.cow === cow && s.tea.menu.includes(r.drink));
  if (fav && Math.random() < 0.8) return fav.drink;
  const m = s.tea.menu; return m[Math.floor(Math.random() * m.length)];
}
function seatHTML(s, i) {
  const x = seats[i]; const c = cowById(x.cow) || COWS[0];
  const mood = x.phase === 'order' && !(x.happy > now()) ? 'normal' : 'happy';
  const d = x.order && drink(x.order);
  return `<div class="tea-cow ph-${x.phase}">${cowSVG(c, mood)}</div>
    ${x.phase === 'order' && d ? `<div class="tea-bubble" aria-label="${esc(c.name)} would like a ${esc(d.name)}">${cupSVG(d.parts)}</div>` : ''}
    <div class="tea-top"></div>${x.phase === 'sip' && d ? `<div class="tea-cup">${cupSVG(d.parts)}</div>` : ''}`;
}
function drawSeat(i) {
  const el = document.querySelector(`#teaScene [data-seat="${i}"]`);
  if (el) el.innerHTML = seatHTML(G.state, i);
}
function floatAt(i, html, cls = '') {
  const box = document.getElementById('teaFloaters'); if (!box) return;
  const f = document.createElement('div'); f.className = 'floater ' + cls; f.innerHTML = html;
  f.style.left = (6 + i * 31 + 12) + '%'; f.style.top = '42%';
  box.appendChild(f); setTimeout(() => f.remove(), 1300);
}
function stampsToday(s) {
  const t = s.tea; const k = dayKey();
  if (!t.stamps || t.stamps.day !== k) t.stamps = { day: k, n: 0 };
  return t.stamps;
}
function stampsHTML(s) {
  const st = stampsToday(s); const n = Math.min(STAMP_GOAL, st.n);
  return `<span class="tea-stamp-lbl">Stamp card</span><span class="tea-stamp-row">${Array.from({ length: STAMP_GOAL }, (_, i) => `<i class="${i < n ? 'on' : ''}">${i < n ? '🍵' : ''}</i>`).join('')}</span><small>${st.n >= STAMP_GOAL ? 'Done for today!' : `${n}/${STAMP_GOAL} served`}</small>`;
}
function step(s) {
  const t = now(); if (!s.tea.menu.length) return;
  seats.forEach((x, i) => {
    if (x.happy && x.happy <= t && x.phase === 'order') { x.happy = 0; drawSeat(i); }
    if (t < x.until) return;
    if (x.phase === 'arrive') { x.phase = 'think'; x.until = t + rnd(2500, 6000); }
    else if (x.phase === 'think') { x.phase = 'order'; x.order = orderFor(s, x.cow); x.until = Infinity; }
    else if (x.phase === 'sip') { x.phase = 'leave'; x.until = t + 700; }
    else if (x.phase === 'leave') { Object.assign(x, { cow: newCow(s, seats.map((y) => y.cow)), phase: 'arrive', until: t + 900, order: null, patted: false }); }
    else return;
    drawSeat(i);
  });
}
function startLive() {
  clearInterval(liveTimer);
  liveTimer = setInterval(() => {
    if (!document.getElementById('teaScene')) { clearInterval(liveTimer); liveTimer = null; return; }
    step(G.state);
  }, 400);
}
function tapSeat(i) {
  const s = G.state; const x = seats && seats[i]; if (!x) return;
  if (x.phase === 'order' && x.order) {
    const d = drink(x.order); if (!d) return;
    const fav = REGULARS.some((r) => r.cow === x.cow && r.drink === d.id);
    const tip = drinkPrice(s, d) * SERVE_TIP * (fav ? 1.1 : 1);
    earn(tip); s.tea.earned = (s.tea.earned || 0) + tip; s.tea.handServed = (s.tea.handServed || 0) + 1;
    Object.assign(x, { phase: 'sip', until: now() + rnd(7000, 11000) });
    play('coin'); floatAt(i, `+${money(tip)}`); befriend(x.cow);
    const st = stampsToday(s); st.n += 1;
    if (st.n === STAMP_GOAL) {
      const bonus = hourlyTake(s); earn(bonus); s.tea.earned += bonus; s.hearts += 10;
      play('yay'); confetti(40); toast(`Stamp card full! The cows leave <b>${money(bonus)}</b> and 10 hearts. A fresh card tomorrow.`, 3600);
      changed('hearts');
    }
    const box = document.getElementById('teaStamps'); if (box) box.innerHTML = stampsHTML(s);
    save(); changed('money'); drawSeat(i);
    return;
  }
  if (x.phase === 'leave' || x.phase === 'arrive') return;
  // Each cow gives 1 heart the first time you pat it during its visit, up to TEA_PAT_HEARTS a day.
  // More pats are just for love (the tea house used to share the bookshop's 2-hearts-a-pat pool).
  const st = stampsToday(s); st.pats = st.pats || 0;
  let h = 0;
  if (!x.patted && st.pats < TEA_PAT_HEARTS) { h = 1; x.patted = true; st.pats += 1; s.hearts += 1; changed('hearts'); save(); }
  play('pat'); befriend(x.cow);
  floatAt(i, h ? `+${h} ${ico('heart')}` : '♥', 'heart');
  if (x.phase === 'order') { x.happy = now() + 1200; }
  drawSeat(i);
  const cow = document.querySelector(`#teaScene [data-seat="${i}"] .tea-cow`); if (cow) cow.classList.add('patted');
}

export function openTea() {
  const s = G.state; const t = s.tea;
  t.built = true; t.t = Date.now();
  if (!t.menu.length) t.menu = unlockedDrinks(s).slice(-MENU_SIZE).map((d) => d.id);
  save();
}
