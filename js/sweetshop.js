// Sprinkle & Stack: the decorating café in Buttercup Bay (it took over from the Lighthouse café, and
// keeps that building's level). Cows order cakes, cupcakes, ice creams, sandwiches,
// pizzas, cookies and tacos with a few
// wishes. You pick a plate, then build the food piece by piece. Ingredients cost a few coins each,
// paid when you serve. A few orders a day pay well, and after that you can keep going for a small tip.
// Or make anything you like. Finished dishes go in the glass case, and each one there makes the
// building earn a bit more. Everything is saved as you go, even a half-built cake.
// Each season brings its own pieces, every dish earns stars towards prizes for the apartment and the
// hotel (sweetprizes.js), and any dish can have its photo taken (sweetphoto.js).
import { G, save, changed, earn, dayKey } from './game.js?v=202612290040';
import { COWS } from './data.js?v=202612290040';
import { cowSVG } from './art.js?v=202612290040';
import { esc, money, ico, toast, confetti, burstAt } from './ui.js?v=202612290040';
import { play } from './audio.js?v=202612290040';
import { friendClub, isRegular } from './friends.js?v=202612290040';
import { bs, tickBay, sweetOrderPay, SWEET_CASE, SWEET_BONUS, lvlOf } from './bay.js?v=202612290040';
import { openDishPhoto } from './sweetphoto.js?v=202612290040';
import { SWEET_PRIZES, SWEET_ART, SWEET_ITEMS, SWEET_THEMES, SWEET_MOTIFS, giveSweetPrizes, sweetStars } from './sweetprizes.js?v=202612290040';
import { hotelSeason, HS } from './hotelseason.js?v=202612290040';
import { KINDS, CATS, PIECES, inSeason, outOfSeason, piece, inCat, idOf, ofCat, costOf, newDish, whyNot, ready, missing, addPiece, undo, dropAt, wishText, wishMet, makeWishes, dishName } from './sweetdata.js?v=202612290040';
import { SWEET_DEFS, dishSVG, pieceSVG, spotFor, foodArt, toFood } from './sweetart.js?v=202612290040';

export const SWEET_NAME = 'Sprinkle & Stack';
export const ORDERS_A_DAY = 6;
const KEEP = 18; // dishes remembered in the recipe book
const UPS = [
  { id: 'box', name: 'Ribbon cake boxes', what: (l) => `Orders pay ${10 * l}% more`, cost: [800000, 1600000, 3200000] },
  { id: 'mocha', name: 'Baker calf Mocha', what: () => '2 more paid orders every day', cost: [2500000] },
];
const OLD_UPS = { 'cafe.seawall': [800000, 1600000, 3200000], 'cafe.barista': [2500000] };

// ---------- state: s.bay.sweet ----------
export function sw(s = G.state) {
  const b = bs(s); const w = b.sweet || (b.sweet = {});
  w.made = w.made || 0; w.stars3 = w.stars3 || 0; w.up = w.up || {}; w.kinds = w.kinds || {}; w.orders = w.orders || []; w.book = w.book || []; w.next = w.next || 1; w.day = w.day || { key: '', n: 0 };
  if (w.stars == null) w.stars = w.stars3 * 2 + w.made; // dishes made before stars were counted
  if (w.day.key !== dayKey()) w.day = { key: dayKey(), n: 0 };
  return w;
}
const perDay = (s = G.state) => ORDERS_A_DAY + (sw(s).up.mocha ? 2 : 0);
export const ordersLeft = (s = G.state) => Math.max(0, perDay(s) - sw(s).day.n);
const shown = (w) => w.book.filter((x) => x.on);
// The old café game's upgrades are paid back in full, once.
function payBack(s) {
  const w = sw(s); if (w.moved) return 0;
  const g = bs(s).games || {}; let back = 0;
  for (const [k, costs] of Object.entries(OLD_UPS)) { const l = (g.up && g.up[k]) || 0; back += costs.slice(0, l).reduce((a, b) => a + b, 0); if (g.up) delete g.up[k]; }
  if (g.best) delete g.best.cafe;
  if (g.plays) delete g.plays.cafe;
  delete g.trays;
  w.moved = 1; s.money += back; save(); if (back) changed('money');
  return back;
}
function fillOrders(s) {
  const w = sw(s); const kinds = Object.keys(KINDS);
  w.orders = w.orders.filter((o) => (w.wip && w.wip.o === o.id) || !outOfSeason(o.w));
  while (w.orders.length < 3) {
    const busy = w.orders.map((o) => o.k); const free = kinds.filter((k) => !busy.includes(k)); const k = free[Math.floor(Math.random() * free.length)];
    const cows = COWS.filter((c) => !w.orders.some((o) => o.cow === c.id)); w.orders.push({ id: w.next++, cow: cows[Math.floor(Math.random() * cows.length)].id, k, w: makeWishes(k, w.made) });
  }
}
const cowOf = (id) => COWS.find((c) => c.id === id) || COWS[0];
const cowPic = (id, mood = 'happy') => `<svg viewBox="0 0 100 112">${cowSVG(cowOf(id), mood).replace(/^<svg[^>]*>|<\/svg>$/g, '')}</svg>`;
const starsFor = (d, o) => { const n = o.w.filter((x) => wishMet(d, x)).length; return n === o.w.length ? 3 : n * 2 >= o.w.length ? 2 : 1; };
// A wish as a little tag, with the season's sign on the seasonal ones.
const wishTag = (x, cls = '', tick = '') => { const p = x.t === 'id' && piece(x.v); return `<span class="${cls}">${tick}${p && p.season ? `${HS[p.season].icon} ` : ''}${esc(wishText(x))}</span>`; };
// What serving pays: coins on top of the ingredients, and hearts while paid orders last.
export function payFor(stars, cost, s = G.state) {
  const paid = ordersLeft(s) > 0; const w = sw(s);
  return paid ? { paid, coins: cost + Math.round((sweetOrderPay(s) * stars * (1 + 0.1 * (w.up.box || 0))) / 100) * 100, hearts: 1 + stars } : { paid, coins: Math.round(cost * (1 + 0.2 * stars)), hearts: 0 };
}

// ---------- the screen ----------
let wrap = null; let tab = 'plate'; let onLeave = null;
const $w = (q) => wrap.querySelector(q);
export function closeSweet() { if (!wrap) return; wrap.remove(); wrap = null; save(); changed('money'); const cb = onLeave; onLeave = null; if (cb) cb(); }
export function openSweet(leave) {
  const s = G.state; if (wrap || !lvlOf(s, 'cafe')) return;
  onLeave = leave || null;
  const back = payBack(s); const first = !sw(s).seen; sw(s).seen = 1; fillOrders(s); save();
  wrap = document.createElement('div'); wrap.className = 'sw-wrap';
  wrap.innerHTML = `${SWEET_DEFS}<div class="sw-top"><button class="pill small" id="swBack"></button><div class="sw-title"></div><div class="sw-money"></div></div><div class="sw-body" id="swBody"></div>`;
  document.body.appendChild(wrap);
  const had = giveSweetPrizes(s); if (had.length) save();
  if (sw(s).wip) build(); else home();
  if (had.length) toast(`★ Your dishes so far have won <b>${had.length} prize${had.length === 1 ? '' : 's'}</b>! See them under Star prizes.`, 5200);
  else if (first) toast(`🧁 Welcome to <b>${esc(SWEET_NAME)}</b>! Pick an order, choose a plate and start stacking.${back ? ` The old café's upgrades are paid back: <b>+${money(back)}</b>.` : ''}`, 5200);
}
function frame(title, back, onBack) {
  $w('.sw-title').textContent = title; const b = $w('#swBack'); b.textContent = back; b.onclick = onBack;
  $w('.sw-money').innerHTML = `${ico('coin')} ${money(G.state.money)}`;
  const body = $w('#swBody'); body.scrollTop = 0; return body;
}
const kindPic = { cake: ['p-ging', ['s-van', 'f-jam', 's-choc', 'f-cream', 's-straw', 'd-white', 'k-rain', { i: 't-straw', x: 0, y: 0 }]], cupcake: ['p-daisy', ['w-blue', 'u-van', 'r-pink', 'r-van', 'k-heart', { i: 't-cherry', x: 0, y: 4 }]], ice: ['p-dots', ['n-glass', 'i-choc', 'i-straw', 'i-van', 'd-choc', { i: 't-cherry', x: 0, y: 3 }]], sand: ['p-board', ['b-bun', 'g-let', 'l-tom', 'l-cheese', 'h-mayo', { i: 'x-olive', x: 0, y: 0 }]],
  pizza: ['p-board', ['z-class', 'y-tom', 'm-moz', 'o-tom', 'o-basil', 'o-mush']], cookie: ['p-dots', ['q-cow', 'a-van', 'j-white', 'v-face']], taco: ['p-ging', ['ta-corn', 'tf-bean', 'tf-let', 'tf-tom', 'tf-chee', 'sa-cream']] };
const kindSVG = (k) => dishSVG({ k, p: kindPic[k][0], l: kindPic[k][1] }, { done: true });

function home() {
  const s = G.state; const w = sw(s); fillOrders(s); const left = ordersLeft(s); const on = shown(w);
  const body = frame(SWEET_NAME, '✕', closeSweet);
  const soon = PIECES.filter((p) => p.at > w.made).sort((a, b) => a.at - b.at)[0];
  const got = PIECES.filter((p) => p.at <= w.made).length;
  body.innerHTML = `<button class="sw-case" id="swCase" aria-label="Your dishes"><span class="sw-awn"></span><span class="sw-shelves">${Array.from({ length: SWEET_CASE }, (_, i) => `<i>${on[i] ? dishSVG(on[i].d, { done: true }) : '<em>empty</em>'}</i>`).join('')}</span><span class="sw-plaque">On show: ${on.length}/${SWEET_CASE} · café earns +${Math.round(on.length * SWEET_BONUS * 100)}%</span></button>
    <h3 class="sw-h">Orders <small>${left ? `${left} paid order${left === 1 ? '' : 's'} left today` : 'Paid orders are done for today. New ones just tip.'}</small></h3>
    ${w.orders.map((o) => `<div class="sw-order"><div class="sw-cow">${cowPic(o.cow)}</div><div class="sw-say"><b>${KINDS[o.k].name} for ${esc(cowOf(o.cow).name)}</b><span class="sw-wishes">${o.w.map((x) => wishTag(x)).join('')}</span><span class="sw-pays">${left ? `${ico('coin')} Up to <b>${money(payFor(3, 0, s).coins)}</b> + pieces back` : `${ico('coin')} Pieces back + a small tip`}</span></div><div class="sw-obtns"><button class="pill go small" data-make="${o.id}">Make it</button><button class="sw-skip" data-skip="${o.id}">Swap</button></div></div>`).join('')}
    ${seasonHTML()}
    <h3 class="sw-h">Star prizes <small>${sweetStars(s)} ★ so far</small></h3>
    ${prizeBar(s)}
    <h3 class="sw-h">Make anything you like</h3>
    <div class="sw-kinds">${Object.keys(KINDS).map((k) => `<button data-kind="${k}">${kindSVG(k)}<b>${KINDS[k].name}</b><small>${KINDS[k].what}</small></button>`).join('')}</div>
    <h3 class="sw-h">Pantry <small>${got} of ${PIECES.length} pieces</small></h3>
    <div class="sw-pantry"><div class="sw-bar"><i style="width:${(got / PIECES.length) * 100}%"></i></div>${soon ? `<div class="sw-soon">${pieceSVG(soon.id)}<span>Next: <b>${esc(soon.name)}</b>, after ${soon.at - w.made} more dish${soon.at - w.made === 1 ? '' : 'es'}</span></div>` : '<p>Every plate and piece is yours!</p>'}</div>
    <h3 class="sw-h">Café upgrades</h3>
    ${UPS.map((u) => { const l = w.up[u.id] || 0; const c = u.cost[l]; return `<div class="row"><div class="grow"><div class="name">${esc(u.name)} <small>${l}/${u.cost.length}</small></div><div class="sub">${esc(u.what(Math.min(u.cost.length, l + 1)))}</div></div>${c ? `<button class="buy" data-up="${u.id}" ${s.money < c ? 'disabled' : ''}>${ico('coin')} ${money(c)}</button>` : '<span class="secret-tag">Max</span>'}</div>`; }).join('')}
    <p class="sw-foot">${w.made} dish${w.made === 1 ? '' : 'es'} made · ${w.stars3} three-star order${w.stars3 === 1 ? '' : 's'}</p>`;
  body.querySelector('#swCase').onclick = () => book();
  body.querySelector('#swPrizes').onclick = () => prizes();
  body.querySelectorAll('[data-make]').forEach((b) => { b.onclick = () => { const o = w.orders.find((x) => x.id === +b.dataset.make); start(newDish(o.k), o.id); }; });
  body.querySelectorAll('[data-skip]').forEach((b) => { b.onclick = () => { w.orders = w.orders.filter((x) => x.id !== +b.dataset.skip); fillOrders(s); save(); play('tap'); const y = body.scrollTop; home(); body.scrollTop = y; }; });
  body.querySelectorAll('[data-kind]').forEach((b) => { b.onclick = () => start(newDish(b.dataset.kind), 0); });
  body.querySelectorAll('[data-up]').forEach((b) => { b.onclick = () => { const u = UPS.find((x) => x.id === b.dataset.up); const l = w.up[u.id] || 0; const c = u.cost[l]; if (!c || s.money < c) return; s.money -= c; w.up[u.id] = l + 1; play('yay'); save(); changed('money'); const y = body.scrollTop; home(); body.scrollTop = y; toast(`✨ <b>${esc(u.name)}</b>: ${esc(u.what(l + 1))}.`); }; });
}

// ---------- the season's pieces and the star prizes ----------
const NEXT_SEASON = { winter: 'March 1', spring: 'June 1', summer: 'September 1', fall: 'December 1' };
function seasonHTML() {
  const S = HS[hotelSeason()]; const list = inSeason();
  return `<h3 class="sw-h"><span>${S.icon} ${S.name} specials</span> <small>here until ${NEXT_SEASON[hotelSeason()]}</small></h3>
    <div class="sw-sea sw-${hotelSeason()}">${list.map((p) => `<span>${pieceSVG(p.id)}<small>${esc(p.name)}</small></span>`).join('')}</div>`;
}
const swatch = (T) => `<svg viewBox="0 0 48 36"><rect width="48" height="36" fill="${T.wall}"/>${[0, 1, 2, 3].flatMap((x) => [0, 1].map((y) => `<g transform="translate(${x * 12} ${y * 12 + 2})">${SWEET_MOTIFS[T.id]}</g>`)).join('')}<rect y="28" width="48" height="8" fill="${T.wall2}"/></svg>`;
export function prizePic(p) {
  if (p.furn) return SWEET_ART[p.furn]();
  if (p.wall) return `<i class="wp-${p.wall}"></i>${p.floor ? `<i class="fl-${p.floor}"></i>` : ''}`;
  if (p.theme) return swatch(SWEET_THEMES.find((t) => t.id === p.theme));
  const x = SWEET_ITEMS.find((q) => q.id === p.item); return `<svg viewBox="-20 -38 40 42">${x.art(0, 2, x.colors[0])}</svg>`;
}
const prizeFor = (p) => (p.for === 'home' ? 'Your apartment' : 'Seaview hotel');
function prizeBar(s) {
  const n = sweetStars(s); const next = SWEET_PRIZES.find((p) => p.at > n); const prev = SWEET_PRIZES.filter((p) => p.at <= n).pop();
  return `<button class="sw-prize" id="swPrizes">${next ? `<span class="sw-ppic">${prizePic(next)}</span><span class="sw-pinfo"><b>${esc(next.name)}</b><small>${prizeFor(next)} · ${next.at - n} more ★</small><span class="sw-bar"><i style="width:${((n - (prev ? prev.at : 0)) / (next.at - (prev ? prev.at : 0))) * 100}%"></i></span></span>` : '<span class="sw-pinfo"><b>You have won every star prize!</b></span>'}<em>See all</em></button>`;
}
function prizes() {
  const s = G.state; const n = sweetStars(s); play('page');
  const body = frame('Star prizes', '‹ Café', () => home());
  body.innerHTML = `<p class="sw-tip">Every order earns its stars, and every dish of your own earns 1. You have <b>${n} ★</b>.</p>
    <div class="sw-plist">${SWEET_PRIZES.map((p) => { const won = p.at <= n; return `<div class="${won ? 'won' : ''}"><span class="sw-ppic">${prizePic(p)}</span><b>${esc(p.name)}</b><small>${prizeFor(p)}</small><em>${won ? 'Won ✓' : `${p.at} ★`}</em></div>`; }).join('')}</div>
    <p class="sw-tip">Apartment prizes wait in your storage and under Walls &amp; floors. Hotel prizes are in the room designer: furniture under Storage, wallpapers under Walls. Once won, you can buy more of the hotel pieces for other rooms.</p>`;
}
function start(d, orderId) { sw().wip = { d, o: orderId }; tab = 'plate'; play('page'); save(); build(); }

// ---------- building a dish ----------
function build() {
  const s = G.state; const w = sw(s); const { d } = w.wip; const o = w.orders.find((x) => x.id === w.wip.o) || null;
  if (!KINDS[d.k].tabs.includes(tab) || whyNot(d, tab)) tab = 'plate';
  const body = frame(o ? `${KINDS[d.k].name} for ${cowOf(o.cow).name}` : `Your own ${KINDS[d.k].name.toLowerCase()}`, '‹ Café', () => { play('tap'); w.wip = d.p || d.l.length ? w.wip : null; save(); leaveBuild(); });
  body.innerHTML = `<div class="sw-build">
    ${o ? `<div class="sw-ticket"><div class="sw-cow">${cowPic(o.cow)}</div><div class="sw-wishes" id="swWish"></div></div>` : `<div class="sw-ticket own"><span>${ico('heart')} Anything goes. Make it your way!</span></div>`}
    <div class="sw-stage" id="swStage"><div class="sw-dish" id="swDish"></div>
      <div class="sw-tools"><button id="swUndo" aria-label="Undo"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5 L4 10 L9 15 M4 10 H14 Q20 10 20 15 Q20 19 15 19 H11" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg><small>Undo</small></button><button id="swClear" aria-label="Start again">✕<small>Clear</small></button></div>
      <div class="sw-bin" id="swBin">🗑️</div>
      <div class="sw-total" id="swTotal"></div><button class="pill go sw-done" id="swDone">${o ? 'Serve it' : 'Finish'}</button></div>
    <nav class="sw-tabs" id="swTabs"></nav><p class="sw-tip" id="swTip"></p><div class="sw-grid" id="swGrid"></div></div>`;
  let sure = 0;
  $w('#swUndo').onclick = () => { undo(d); play('tap'); after(); };
  $w('#swClear').onclick = () => { if (!d.p && !d.l.length) return; if (Date.now() - sure > 3000) { sure = Date.now(); toast('Tap Clear again to start over.', 1800); return; } sure = 0; d.l = []; d.p = ''; tab = 'plate'; after(); };
  $w('#swDone').onclick = () => serve(o);
  $w('#swTabs').onclick = (e) => { const b = e.target.closest('[data-tab]'); if (!b) return; const why = whyNot(d, b.dataset.tab); if (why) { play('tap'); toast(why, 1800); return; } tab = b.dataset.tab; play('tap'); drawPicker(); $w('#swGrid').scrollTop = 0; };
  $w('#swGrid').onclick = (e) => {
    const b = e.target.closest('[data-p]'); if (!b) return; const p = piece(b.dataset.p);
    if (p.at > w.made) { toast(`🔒 <b>${esc(p.name)}</b> comes to the pantry after ${p.at - w.made} more dish${p.at - w.made === 1 ? '' : 'es'}.`, 2200); return; }
    const n = d.l.length; const why = addPiece(d, p.id, CATS[p.cat].how === 'free' ? spotFor(d, p.id) : null);
    if (why) { play('tap'); toast(why, 2000); return; }
    play(d.l.length >= n ? 'pop' : 'tap'); after(true);
  };
  drag($w('#swStage'), d, () => after());
  const after = (bounce) => { save(); drawDish(bounce); drawPicker(); };
  drawDish(); drawPicker();
}
function leaveBuild() { if (!wrap) return; if (sw().wip) toast('🧁 Your dish is saved on the counter. It will be here when you come back.', 2600); const w = sw(); if (w.wip) homeWithWip(); else home(); }
// The café with a half-made dish waiting on the counter.
function homeWithWip() {
  home(); const w = sw(); const body = $w('#swBody'); const el = document.createElement('div'); el.className = 'sw-wip';
  el.innerHTML = `${dishSVG(w.wip.d)}<div><b>Still on the counter</b><small>Your half-made ${KINDS[w.wip.d.k].name.toLowerCase()}</small></div><button class="pill go small">Carry on</button>`;
  el.querySelector('button').onclick = () => { play('tap'); build(); }; body.prepend(el);
}
function drawDish(bounce) {
  const s = G.state; const w = sw(s); const { d } = w.wip; const o = w.orders.find((x) => x.id === w.wip.o);
  $w('#swDish').innerHTML = d.p ? dishSVG(d, { live: true, cls: bounce ? 'in' : '' }) : '<div class="sw-noplate"><span>Pick a plate to start</span></div>';
  const wish = $w('#swWish'); if (wish && o) wish.innerHTML = o.w.map((x) => { const ok = wishMet(d, x); return wishTag(x, ok ? 'ok' : '', ok ? '✓ ' : ''); }).join('');
  const cost = costOf(d); // What you have spent, and what the cow would pay for it as it stands.
  const stars = o ? starsFor(d, o) : 0; const pay = o ? payFor(stars, cost, s).coins : 0;
  $w('#swTotal').innerHTML = `<span>Spent <b>${money(cost)}</b></span>${o ? `<span class="pay">Pays <b>${money(pay)}</b> <i>${'★'.repeat(stars)}<em>${'★'.repeat(3 - stars)}</em></i></span>` : ''}`;
  const can = ready(d) && s.money >= cost; const b = $w('#swDone'); b.classList.toggle('off', !can); b.setAttribute('aria-disabled', String(!can));
}
function drawPicker() {
  const s = G.state; const w = sw(s); const { d } = w.wip; if (whyNot(d, tab)) tab = 'plate';
  $w('#swTabs').innerHTML = KINDS[d.k].tabs.map((c) => { const n = c === 'plate' ? !!d.p : ofCat(d, c).length; return `<button data-tab="${c}" class="${c === tab ? 'on' : ''} ${whyNot(d, c) ? 'off' : ''}">${CATS[c].name}${n ? '<i></i>' : ''}</button>`; }).join('');
  const onTab = $w('#swTabs .on'); const nav = $w('#swTabs'); nav.scrollLeft = onTab.offsetLeft - nav.offsetLeft - nav.clientWidth / 2 + onTab.offsetWidth / 2;
  $w('#swTip').textContent = CATS[tab].tip;
  const count = (id) => (d.p === id ? 1 : d.l.filter((x) => idOf(x) === id).length);
  const o = w.orders.find((x) => x.id === w.wip.o); const list = inCat(tab, o ? o.w.map((x) => x.v) : []); const y = $w('#swGrid').scrollTop;
  $w('#swGrid').innerHTML = list.map((p) => { const lock = p.at > w.made; const n = count(p.id); return `<button data-p="${p.id}" class="${n ? 'on' : ''} ${lock ? 'lock' : ''}" aria-label="${esc(p.name)}">${p.season ? `<u>${HS[p.season].icon}</u>` : ''}${pieceSVG(p.id)}<b>${esc(p.name)}</b>${lock ? `<small>🔒 ${p.at} dishes</small>` : `<small>${ico('coin')} ${money(p.price)}</small>`}${n && !lock ? `<i>${CATS[p.cat].how === 'one' ? '✓' : `×${n}`}</i>` : ''}</button>`; }).join('');
  $w('#swGrid').scrollTop = y;
}
// Drag a topping about, or into the bin.
function drag(stage, d, done) {
  let g = null;
  const pt = (e) => { const svg = stage.querySelector('svg[data-top]'); const m = svg.getScreenCTM(); const q = new DOMPoint(e.clientX, e.clientY).matrixTransform(m.inverse()); return toFood(q.x, q.y, +svg.dataset.s, +svg.dataset.cy); };
  const overBin = (e) => { const r = $w('#swBin').getBoundingClientRect(); return e.clientX > r.left - 14 && e.clientX < r.right + 14 && e.clientY > r.top - 14 && e.clientY < r.bottom + 14; };
  stage.addEventListener('pointerdown', (e) => {
    const el = e.target.closest('[data-d]'); if (!el || g) return; e.preventDefault();
    const i = +el.dataset.d; const x = d.l[i]; const top = foodArt(d).top; const [px, py] = pt(e); const y = x.y + (x.b ? 0 : top);
    g = { el, x, i, top, dx: x.x - px, dy: y - py, at: null, id: e.pointerId }; try { stage.setPointerCapture(e.pointerId); } catch { /* fine without */ }
    el.classList.add('drag'); stage.classList.add('dragging');
  });
  stage.addEventListener('pointermove', (e) => { if (!g || e.pointerId !== g.id) return; const [px, py] = pt(e); g.at = [Math.max(-150, Math.min(150, px + g.dx)), Math.max(-300, Math.min(KINDS[d.k].flat ? 118 : 52, py + g.dy))]; g.el.setAttribute('transform', `translate(${g.at[0].toFixed(1)} ${g.at[1].toFixed(1)})`); $w('#swBin').classList.toggle('hot', overBin(e)); });
  const end = (e) => {
    if (!g || e.pointerId !== g.id) return; const k = g; g = null; const bin = e.type === 'pointerup' && overBin(e); stage.classList.remove('dragging'); $w('#swBin').classList.remove('hot');
    if (bin) { dropAt(d, k.i); play('tap'); done(); return; }
    // Low down it belongs to the plate; higher up it rides along on top of the food.
    // Nothing floats: past the edge of the food it drops to the plate, and above the food it settles on top.
    if (k.at) {
      const [x, y] = k.at; const b = !KINDS[d.k].flat && (y > Math.min(-6, k.top * 0.25) || Math.abs(x) > { cake: 90, cupcake: 60, ice: 74, sand: 100, taco: 100 }[d.k]);
      k.x.x = Math.round(x); k.x.y = Math.round(b ? Math.max(-22, y) : KINDS[d.k].flat ? Math.max(-84, y) : Math.max(d.k === 'cake' ? -20 : -5, y - k.top)); if (b) k.x.b = 1; else delete k.x.b; play('tap');
    }
    done();
  };
  stage.addEventListener('pointerup', end); stage.addEventListener('pointercancel', end);
}

// ---------- serving ----------
function serve(o) {
  const s = G.state; const w = sw(s); const { d } = w.wip; const cost = costOf(d);
  if (!ready(d)) { play('tap'); const miss = missing(d); toast(`Almost! It still needs ${miss.name}.`, 2200); if (!whyNot(d, miss.cat)) { tab = miss.cat; drawPicker(); } return; }
  if (s.money < cost) { toast('Not enough coins for these ingredients.'); return; }
  s.money -= cost; let pay = null; let stars = 0;
  if (o) {
    stars = starsFor(d, o); pay = payFor(stars, cost, s);
    earn(pay.coins); s.hearts += pay.hearts; if (pay.paid) { w.day.n += 1; if (isRegular(o.cow)) friendClub(o.cow, 2 + stars * 2); }
    if (stars === 3) w.stars3 += 1;
    w.orders = w.orders.filter((x) => x.id !== o.id);
  }
  const before = w.made; w.made += 1; w.stars += o ? stars : 1; const won = giveSweetPrizes(s); w.kinds[d.k] = (w.kinds[d.k] || 0) + 1;
  const nu = PIECES.filter((p) => p.at > before && p.at <= w.made);
  const item = { id: w.next++, n: dishName(d), d: { k: d.k, p: d.p, l: d.l }, t: Date.now(), on: 0, s: stars };
  tickBay(s); if (shown(w).length < SWEET_CASE) item.on = 1;
  w.book.unshift(item);
  while (w.book.length > KEEP) { let i = w.book.length - 1; while (i > 0 && w.book[i].on) i--; w.book.splice(i, 1); }
  w.wip = null; fillOrders(s); save(); changed('money'); changed('hearts');
  result(item, o, stars, pay, nu, cost, won);
}
// Three stars get the whole café dancing: the customer in the middle, two friends beside them.
const note = (c) => `<svg viewBox="0 0 20 24"><path d="M7 19 V5 L17 3 V16" fill="none" stroke="#6b4a3f" stroke-width="2.4" stroke-linejoin="round"/><ellipse cx="5" cy="19" rx="3.6" ry="2.8" fill="${c}" stroke="#6b4a3f" stroke-width="1.8"/><ellipse cx="15" cy="16.5" rx="3.6" ry="2.8" fill="${c}" stroke="#6b4a3f" stroke-width="1.8"/></svg>`;
function danceHTML(id) {
  const pals = COWS.filter((c) => c.id !== id && !c.rare).sort(() => Math.random() - 0.5).slice(0, 2).map((c) => c.id);
  return `<div class="sw-dance" aria-hidden="true"><span class="sw-beams"></span>${['#ff8fb1', '#ffd45c', '#8fd3c0', '#c3a8f0'].map((c) => `<i class="sw-note">${note(c)}</i>`).join('')}${[pals[0], id, pals[1]].map((c, i) => `<span class="sw-dancer ${i === 1 ? 'lead' : ''}">${cowPic(c)}</span>`).join('')}</div>`;
}
const twinkles = () => Array.from({ length: 14 }, (_, i) => `<i class="sw-twk" style="left:${6 + ((i * 37) % 88)}%;top:${5 + ((i * 53) % 78)}%;animation-delay:${((i * 0.37) % 1.8).toFixed(2)}s;--z:${12 + (i % 3) * 7}px"></i>`).join('');
function result(item, o, stars, pay, nu, cost, won = []) {
  const s = G.state; const w = sw(s);
  const body = frame(o ? 'Order up!' : 'Ta-da!', '‹ Café', () => home());
  const say = o ? ['It is lovely, thank you!', 'Ooh, so close to what I dreamed of!', 'Exactly what I wished for!'][stars - 1] : '';
  body.innerHTML = `<div class="sw-res"><div class="sw-stage big ${stars === 3 ? 'gold' : ''}">${stars === 3 ? '<span class="sw-rays"></span>' : ''}<div class="sw-dish">${dishSVG(item.d, { done: true, cls: 'in' })}</div>${stars === 3 ? twinkles() : ''}<button class="sw-cam" id="swPhoto" aria-label="Take a photo">📷<small>Photo</small></button></div>
    ${o ? `<p class="sw-stars" aria-label="${stars} out of 3 stars">${[0, 1, 2].map((i) => `<b class="${i < stars ? 'got' : ''} ${i === 1 ? 'mid' : ''}" style="animation-delay:${(0.25 + i * 0.3).toFixed(2)}s">${ico('star')}</b>`).join('')}</p>${stars === 3 ? `<p class="sw-perfect">Perfect!</p>${danceHTML(o.cow)}` : ''}<div class="sw-ticket"><div class="sw-cow">${cowPic(o.cow)}</div><div class="sw-say"><b>"${say}"</b><span class="sw-wishes">${o.w.map((x) => { const ok = wishMet(item.d, x); return wishTag(x, ok ? 'ok' : 'no', ok ? '✓ ' : ''); }).join('')}</span></div></div>
    <div class="van-haul"><span>${ico('coin')} <b>+${money(pay.coins)}</b></span>${pay.hearts ? `<span>${ico('heart')} <b>+${pay.hearts}</b></span>` : ''}</div><p class="sw-tip">Ingredients were ${money(cost)}. ${pay.paid ? (ordersLeft(s) ? `${ordersLeft(s)} paid order${ordersLeft(s) === 1 ? '' : 's'} left today.` : 'That was the last paid order today.') : 'Paid orders are done for today, so this one just tipped.'}</p>` : `<p class="sw-tip">Ingredients were ${money(cost)}.</p>`}
    ${won.map((p) => `<div class="sw-won"><b>You won a star prize!</b><span class="sw-ppic">${prizePic(p)}</span><strong>${esc(p.name)}</strong><small>${p.for === 'home' ? (p.furn ? 'It is waiting in your apartment storage.' : 'Find it in your apartment, under Walls &amp; floors.') : `${lvlOf(s, 'hotel') ? 'Find it' : 'Open the Seaview hotel to use it. It will be'} in the room designer, under ${p.item ? 'Storage' : 'Walls'}.`}</small></div>`).join('')}
    <label class="sw-name">Its name<input id="swName" maxlength="28" value="${esc(item.n)}" autocomplete="off"></label>
    <p class="sw-tip">${item.on ? 'It is on show in the glass case.' : 'The glass case is full. Open Your dishes to swap one.'}</p>
    ${nu.length ? `<div class="sw-new"><b>New in the pantry</b><div>${nu.map((p) => `<span>${pieceSVG(p.id)}<small>${esc(p.name)}</small></span>`).join('')}</div></div>` : ''}
    ${won.length ? '' : `<h3 class="sw-h">Star prizes <small>+${o ? stars : 1} ★</small></h3>${prizeBar(s)}`}
    <div class="sw-btns"><button class="pill go" id="swNext">${o ? 'Next order' : 'Back to the café'}</button><button class="pill" id="swBook">Your dishes</button></div></div>`;
  // The stars land one at a time, each with a chime, and a third one sets everything off.
  const here = body.querySelector('.sw-res'); const later = (ms, fn) => setTimeout(() => { if (here.isConnected) fn(); }, ms);
  if (o) for (let i = 0; i < stars; i++) later(300 + i * 300, () => { play('coin'); burstAt(here.querySelectorAll('.sw-stars b')[i], 'star', 5); });
  if (!o) { play('yay'); confetti(50); burstAt(body.querySelector('.sw-dish'), 'heart', 10); } else if (stars === 3) later(1150, () => { play('yay'); confetti(80); burstAt(here.querySelector('.sw-dish'), 'heart', 12); }); else burstAt(body.querySelector('.sw-dish'), 'heart', 6);
  if (won.length) later(o && stars === 3 ? 2400 : 1200, () => { play('yay'); toast(`★ Star prize: <b>${esc(won[0].name)}</b>!`, 3200); });
  body.querySelector('#swPhoto').onclick = () => { play('tap'); openDishPhoto(item, o ? cowOf(o.cow) : null); };
  const pb = body.querySelector('#swPrizes'); if (pb) pb.onclick = () => prizes();
  body.querySelector('#swName').onchange = (e) => { item.n = e.target.value.trim().slice(0, 28) || item.n; e.target.value = item.n; save(); };
  body.querySelector('#swNext').onclick = () => { if (!o) { home(); return; } const n = w.orders[0]; start(newDish(n.k), n.id); };
  body.querySelector('#swBook').onclick = () => book();
}

// ---------- your dishes ----------
function book() {
  const s = G.state; const w = sw(s); play('page');
  const body = frame('Your dishes', '‹ Café', () => home());
  body.innerHTML = `<p class="sw-tip">Dishes in the glass case make the café earn ${Math.round(SWEET_BONUS * 100)}% more each, up to ${SWEET_CASE}. The last ${KEEP} dishes are kept here.</p>
    ${w.book.length ? `<div class="sw-book">${w.book.map((x) => `<div class="${x.on ? 'on' : ''}"><div class="sw-pic">${dishSVG(x.d, { done: true })}</div>${x.s ? `<span class="sw-bstars">${'★'.repeat(x.s)}<em>${'★'.repeat(3 - x.s)}</em></span>` : ''}<b>${esc(x.n)}</b><div><button class="pill small ${x.on ? '' : 'go'}" data-on="${x.id}">${x.on ? 'Take out' : 'Show it'}</button><button class="pill small" data-again="${x.id}">Make again</button><button class="pill small" data-pic="${x.id}">📷 Photo</button></div></div>`).join('')}</div>` : '<div class="sw-empty">No dishes yet. Go and make something tasty!</div>'}`;
  body.querySelectorAll('[data-on]').forEach((b) => { b.onclick = () => { const x = w.book.find((q) => q.id === +b.dataset.on); if (!x.on && shown(w).length >= SWEET_CASE) { toast(`The glass case holds ${SWEET_CASE}. Take one out first.`); return; } tickBay(s); x.on = x.on ? 0 : 1; save(); const y = body.scrollTop; book(); body.scrollTop = y; }; });
  body.querySelectorAll('[data-pic]').forEach((b) => { b.onclick = () => { play('tap'); openDishPhoto(w.book.find((q) => q.id === +b.dataset.pic)); }; });
  body.querySelectorAll('[data-again]').forEach((b) => { b.onclick = () => { const x = w.book.find((q) => q.id === +b.dataset.again); start(JSON.parse(JSON.stringify(x.d)), 0); }; });
}
