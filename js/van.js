// The little library van: Dot drives a van full of books to the farms and villages around town.
// Pick a route and send her off. She sells books along the way (even while you are away) and comes
// back with the coins and a few new customers riding along, who hop off and walk into the bookshop.
// Longer routes sometimes bring back a Rare or Legendary cow. Ultra Rare cows only come on their own.
// Balance: a route pays about 20% of an hour of bookshop takings for each hour it is out (up to about
// 32% with the bigger shelves), plus the riders' book sales, so it is a small extra like the other shops.
import { G, save, changed, earn, E } from './game.js?v=202612111555';
import { COWS, RARE_COWS } from './data.js?v=202612111555';
import { cowSVG } from './art.js?v=202612111555';
import { esc, money, ico, openModal, closeModal, toast, confetti } from './ui.js?v=202612111555';
import { play } from './audio.js?v=202612111555';

export const VAN_COST = 40000;
export const VAN_SHELVES = 5;
export const VAN_SHARE = 0.2;
const MAX_RIDERS = 16;
const O = '#6b4a3f';
const st = (w = 2) => `stroke="${O}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`;
// Dot, the van driver.
export const DRIVER = { id: 'dot', name: 'Dot', base: '#ffffff', spot: '#8fb8e8', snout: '#ffd0dc', acc: 'starclip' };

// mins: time out on the road. riders: cows who ride back. rare: chance of a Rare or Legendary rider. after: trips needed first.
export const ROUTES = [
  { id: 'meadow', icon: '🌼', name: 'Meadow Lane', mins: 30, riders: 2, rare: 0.03, after: 0 },
  { id: 'orchard', icon: '🍎', name: 'Orchard Village', mins: 60, riders: 3, rare: 0.06, after: 0 },
  { id: 'river', icon: '🛶', name: 'Riverside Farms', mins: 120, riders: 4, rare: 0.12, after: 3 },
  { id: 'hills', icon: '⛰️', name: 'Hilltop Hamlet', mins: 240, riders: 5, rare: 0.2, after: 8 },
  { id: 'coast', icon: '🌊', name: 'Seaside Cove', mins: 480, riders: 6, rare: 0.3, after: 15 },
];
export const routeOf = (id) => ROUTES.find((r) => r.id === id);

export const VAN_UPS = [
  { id: 'shelves', name: 'Bigger book shelves', what: (l) => (l ? `Every trip brings back ${20 * l}% more coins` : 'Room for a few boxes of books'), max: 3, base: 8000, mult: 1.9 },
  { id: 'engine', name: 'Zippy engine', what: (l) => (l ? `Routes take ${15 * l}% less time` : 'Slow and steady'), max: 2, base: 10000, mult: 2 },
  { id: 'horn', name: 'Friendly horn', what: (l) => (l ? `${l} more cow${l === 1 ? '' : 's'} ride back, and rare cows come ${25 * l}% more often` : 'A quiet little beep'), max: 2, base: 9000, mult: 2 },
];
export const vanUpCost = (u, l) => Math.round(u.base * Math.pow(u.mult, l) / 100) * 100;

export function vs(s = G.state) {
  if (!s.van || typeof s.van !== 'object') s.van = {};
  const v = s.van; v.up = v.up || {}; v.riders = v.riders || []; v.trips = v.trips || 0; v.earned = v.earned || 0;
  if (v.trip === undefined) v.trip = null;
  return v;
}
const lvl = (s, id) => vs(s).up[id] || 0;
export const vanOpen = (s = G.state) => !!(s.van && s.van.open);
export const vanUnlocked = (s = G.state) => E.unlockedShelves(s).length >= VAN_SHELVES;
export const routeOpen = (s, r) => vs(s).trips >= r.after;
export const tripMs = (s, r) => Math.round(r.mins * 60000 * (1 - 0.15 * lvl(s, 'engine')));
export const tripCoins = (s, r) => Math.round(VAN_SHARE * E.activeMoneyPerMinute(s) * r.mins * (1 + 0.2 * lvl(s, 'shelves')));
export const tripRiders = (s, r) => r.riders + lvl(s, 'horn');
export const rareChance = (s, r) => Math.min(0.5, r.rare * (1 + 0.25 * lvl(s, 'horn')));
export const vanAway = (s = G.state, now = Date.now()) => !!(vanOpen(s) && s.van.trip && now < s.van.trip.end);
export const vanBack = (s = G.state, now = Date.now()) => !!(vanOpen(s) && s.van.trip && now >= s.van.trip.end);
export const vanIdle = (s = G.state) => vanOpen(s) && !s.van.trip;
export const vanWants = (s = G.state) => (vanOpen(s) ? vanBack(s) || vanIdle(s) : vanUnlocked(s) && s.money >= VAN_COST);
export const ridersWaiting = (s = G.state) => (s.van && s.van.riders ? s.van.riders.length : 0);

// Who rides back: regulars whose shelves you have, and now and then a Rare or Legendary cow
// (more often one you have not met yet).
function pickRiders(s, r) {
  const regs = COWS.filter((c) => E.isUnlocked(s, c.shelf));
  const out = [];
  for (let i = 0; i < tripRiders(s, r); i++) out.push(regs[Math.floor(Math.random() * regs.length)].id);
  if (Math.random() < rareChance(s, r)) {
    const pool = RARE_COWS.filter((c) => c.tier === 'rare' || c.tier === 'legendary');
    const weighted = pool.flatMap((c) => ((s.cowsMet[c.id] || 0) ? [c] : [c, c, c]));
    out[0] = weighted[Math.floor(Math.random() * weighted.length)].id;
  }
  return out;
}

export function sendVan(id) {
  const s = G.state; const v = vs(s); const r = routeOf(id);
  if (!vanOpen(s) || v.trip || !r || !routeOpen(s, r)) return false;
  const now = Date.now();
  v.trip = { route: r.id, start: now, end: now + tripMs(s, r), coins: tripCoins(s, r), riders: pickRiders(s, r) };
  play('bell'); save(); changed('all');
  return true;
}

// Unload a van that is back: the coins, a heart for every rider, and the riders head for the bookshop.
export function unloadVan() {
  const s = G.state; const v = vs(s);
  if (!vanBack(s)) return null;
  const t = v.trip; const hearts = t.riders.length + 3;
  earn(t.coins); s.hearts += hearts;
  v.earned += t.coins; v.trips += 1; v.trip = null;
  v.riders = [...v.riders, ...t.riders].slice(-MAX_RIDERS);
  play('coin'); confetti(50); save(); changed('money'); changed('hearts'); changed('all');
  return { ...t, hearts };
}
// The bookshop asks for the next rider when it has room.
export function nextRider(s = G.state) {
  const v = vs(s); const id = v.riders.shift();
  const kind = [...COWS, ...RARE_COWS].find((c) => c.id === id);
  return kind || null;
}

// ---------- art ----------
export const VAN_ART = (books = true) => `<g><ellipse cx="60" cy="74" rx="54" ry="5" fill="rgba(107,74,63,.16)"/>
  <path d="M8 26 Q8 14 20 14 H82 Q90 14 94 22 L106 40 Q112 42 112 50 V64 Q112 68 108 68 H12 Q8 68 8 64Z" fill="#bfe8d6" ${st(2.4)}/>
  <path d="M84 20 L96 40 H84Z" fill="#dff4ff" ${st(1.8)}/><path d="M86 24 l4 8" stroke="#fff" stroke-width="2.4" stroke-linecap="round"/>
  <rect x="14" y="22" width="64" height="34" rx="5" fill="${books ? '#fff6e8' : '#f3ece2'}" ${st(1.8)}/>
  ${books ? [0, 1].map((row) => [0, 1, 2, 3, 4, 5, 6, 7, 8].map((i) => `<rect x="${18 + i * 6.6}" y="${row ? 40 : 25}" width="5" height="${row ? 13 : 12}" rx="1" fill="${['#ff9fbf', '#ffd36e', '#8fd1b0', '#a9c8f5', '#c9a7f0', '#ffb48a'][(i + row * 3) % 6]}" stroke="${O}" stroke-width=".9"/>`).join('')).join('') : ''}
  <path d="M14 38 H78" ${st(1.6)}/>
  <path d="M10 22 H82 L78 14 H14Z" fill="#ff9fbf" ${st(1.6)}/>${[0, 1, 2, 3, 4, 5, 6, 7].map((i) => `<path d="M${14 + i * 8.5} 22 v3 a4.2 3 0 0 0 8.5 0 v-3" fill="${i % 2 ? '#fff' : '#ff9fbf'}" ${st(1)}/>`).join('')}
  <rect x="26" y="2" width="40" height="12" rx="4" fill="#fffdf9" ${st(1.6)}/><text x="46" y="11" font-family="Sour Gummy, sans-serif" font-weight="800" font-size="8" fill="${O}" text-anchor="middle">LIBRARY</text>
  <circle cx="104" cy="50" r="3" fill="#fff6a8" ${st(1.2)}/><rect x="98" y="58" width="12" height="4" rx="2" fill="#e8d1b0" ${st(1)}/>
  ${[30, 90].map((x) => `<circle cx="${x}" cy="68" r="9" fill="#6b5a55" ${st(2)}/><circle cx="${x}" cy="68" r="3.6" fill="#e8e2dc" ${st(1.2)}/>`).join('')}</g>`;
const inner = (svg) => svg.replace(/^<svg[^>]*>|<\/svg>$/g, '');
const DOT_HAPPY = () => `<svg x="0" y="0" width="72" height="80" viewBox="0 0 100 112">${inner(cowSVG(DRIVER, 'happy'))}</svg>`;
const sceneBg = (road = true) => `<rect width="360" height="150" fill="#e6f6ff"/><path d="M0 92 Q90 70 180 88 T360 82 V150 H0Z" fill="#c9eab4"/><circle cx="318" cy="30" r="14" fill="#ffe680" ${st(1.4)}/>${road ? `<path d="M0 124 Q180 110 360 122 V150 H0Z" fill="#f3e2c6"/><path d="M10 134 H60 M100 131 H150 M190 130 H240 M280 132 H330" stroke="#fff" stroke-width="2.4" stroke-linecap="round"/>` : ''}`;
function scene(s, mode) {
  // mode: home (parked, books showing), away (an empty parking spot and a signpost), back (van and riders)
  const t = s.van && s.van.trip;
  if (mode === 'away') {
    return `<div class="kn-scene van-scene"><svg viewBox="0 0 360 150" aria-hidden="true">${sceneBg()}
      <g transform="translate(150 54)"><path d="M10 70 V8" stroke="#b4835a" stroke-width="4" stroke-linecap="round"/><rect x="-26" y="4" width="72" height="22" rx="5" fill="#fffdf9" ${st(1.8)}/><text x="10" y="19" font-family="Sour Gummy, sans-serif" font-weight="800" font-size="10" fill="${O}" text-anchor="middle">Back soon!</text></g>
      <g class="van-drive" transform="translate(262 88) scale(.5)">${VAN_ART()}</g></svg></div>`;
  }
  const riders = mode === 'back' && t ? t.riders.slice(0, 4).map((id, i) => { const c = [...COWS, ...RARE_COWS].find((x) => x.id === id); return c ? `<svg x="${206 + i * 36}" y="${70 + (i % 2) * 6}" width="44" height="50" viewBox="0 0 100 112">${inner(cowSVG(c, 'happy'))}</svg>` : ''; }).join('') : '';
  return `<div class="kn-scene van-scene"><svg viewBox="0 0 360 150" aria-hidden="true">${sceneBg()}
    <g transform="translate(${mode === 'back' ? 40 : 110} 46)">${VAN_ART(mode !== 'back')}</g>
    <g transform="translate(${mode === 'back' ? 150 : 228} 52)">${DOT_HAPPY()}</g>${riders}</svg></div>`;
}

// ---------- the van ----------
function clock(t) { const d = new Date(t); return d.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' }); }
function left(ms) {
  const m = Math.max(1, Math.ceil(ms / 60000));
  return m >= 60 ? `${Math.floor(m / 60)} h${m % 60 ? ` ${m % 60} min` : ''}` : `${m} min`;
}


function openingCard(s) {
  const ok = vanUnlocked(s);
  const m = openModal(`<h2>🚐 The little library van</h2>
    ${scene(s, 'home')}
    <p style="text-align:center"><b>Dot</b> has a little van with shelves inside and wants to drive your books to the farms and villages around town.</p>
    <ul class="kn-pitch"><li>🗺️ Pick a route and send Dot off: a quick trip down Meadow Lane, or all day out to Seaside Cove.</li><li>💰 She sells books along the way, even while you are away, and brings the coins home.</li><li>🐮 Cows ride back with her and walk into the bookshop to buy books. Longer routes sometimes bring a Rare or Legendary cow.</li></ul>
    ${ok ? '' : `<p class="hint" style="text-align:center">🔒 The van comes once you have ${VAN_SHELVES} shelves in the bookshop.</p>`}
    <div class="btns">${ok ? `<button class="pill go" id="vanBuy" ${s.money < VAN_COST ? 'disabled' : ''}>Buy the van for ${ico('coin')} ${money(VAN_COST)}</button>` : ''}<button class="pill" id="vanClose">Close</button></div>`);
  m.querySelector('#vanClose').onclick = closeModal;
  const b = m.querySelector('#vanBuy');
  if (b) b.onclick = () => {
    const s2 = G.state; if (s2.money < VAN_COST || !vanUnlocked(s2) || vanOpen(s2)) return;
    s2.money -= VAN_COST; const v = vs(s2); v.open = true; v.openedAt = Date.now();
    play('yay'); confetti(80); save(); changed('money'); changed('all');
    openVan();
    toast('🚐 <b>The library van is yours!</b> Pick a route and Dot will set off.', 4000);
  };
}

const upRows = (s) => VAN_UPS.map((u) => { const l = lvl(s, u.id); const c = l < u.max ? vanUpCost(u, l) : null; return `<div class="row"><div class="grow"><div class="name">${esc(u.name)} <small>${l}/${u.max}</small></div><div class="sub">${esc(u.what(l))}</div></div>${c ? `<button class="buy" data-vup="${u.id}" data-cost="${c}" ${s.money < c ? 'disabled' : ''}>${ico('coin')} ${money(c)}</button>` : '<span class="secret-tag">Max</span>'}</div>`; }).join('');

function routeRow(s, r) {
  if (!routeOpen(s, r)) return `<div class="row van-route locked"><span class="van-ico">${r.icon}</span><div class="grow"><div class="name">${esc(r.name)}</div><div class="sub">🔒 Opens after ${r.after} trips</div></div></div>`;
  const rc = rareChance(s, r);
  return `<div class="row van-route"><span class="van-ico">${r.icon}</span><div class="grow"><div class="name">${esc(r.name)} <small>${left(tripMs(s, r))}</small></div><div class="sub">About ${money(tripCoins(s, r))} and ${tripRiders(s, r)} cows${rc >= 0.1 ? ' · often a rare cow' : ' · now and then a rare cow'}</div></div><button class="buy" data-vgo="${r.id}">Send</button></div>`;
}

export function openVan(note = '') {
  const s = G.state;
  if (!vanOpen(s)) { openingCard(s); return; }
  const v = vs(s); const t = v.trip; const r = t && routeOf(t.route);
  const away = vanAway(s); const back = vanBack(s);
  let body;
  if (back) {
    const names = t.riders.map((id) => ([...COWS, ...RARE_COWS].find((c) => c.id === id) || {}).name).filter(Boolean);
    const rare = t.riders.map((id) => RARE_COWS.find((c) => c.id === id)).find(Boolean);
    body = `${scene(s, 'back')}
      <p style="text-align:center"><b>Dot is back from ${esc(r.name)}!</b></p>
      <div class="van-haul"><span>${ico('coin')} <b>${money(t.coins)}</b> from books sold</span><span>${ico('heart')} <b>+${t.riders.length + 3}</b> hearts</span></div>
      <div class="bc-who">${names.map((n) => `<span>${esc(n.replace(' Cow', ''))}</span>`).join('')}</div>
      <p class="hint" style="text-align:center">${rare ? `✨ A ${rare.tier === 'legendary' ? 'Legendary' : 'Rare'} <b>${esc(rare.name)}</b> rode back with her! ` : ''}The riders will walk into the bookshop to buy books.</p>
      <div class="btns"><button class="pill go" id="vanUnload">Unload the van</button></div>`;
  } else if (away) {
    const frac = Math.min(1, (Date.now() - t.start) / (t.end - t.start));
    body = `${scene(s, 'away')}
      <p style="text-align:center">Dot is driving to <b>${esc(r.name)}</b> with a van full of books.</p>
      <div class="cb-prog"><i class="fr-bar"><span style="width:${Math.round(frac * 100)}%"></span></i><small>Back at ${clock(t.end)} (${left(t.end - Date.now())} to go) with about ${money(t.coins)} and ${t.riders.length} cows</small></div>`;
  } else {
    body = `${scene(s, 'home')}
      <p style="text-align:center">The van is loaded. Where should Dot drive?</p>
      <div class="van-routes">${ROUTES.map((x) => routeRow(s, x)).join('')}</div>`;
  }
  const m = openModal(`<h2>🚐 The library van</h2>
    ${note ? `<div class="cb-news">${note}</div>` : ''}
    ${body}
    ${back ? '' : `<div class="swatch-head">Upgrades</div>${upRows(s)}`}
    <p class="hint" style="text-align:center">${v.trips ? `${v.trips} trip${v.trips === 1 ? '' : 's'} so far · ${money(v.earned)} earned.` : 'Dot sells books while you are away, too.'}${ridersWaiting(s) ? ` ${ridersWaiting(s)} cow${ridersWaiting(s) === 1 ? ' is' : 's are'} walking to the bookshop.` : ''}</p>
    <div class="btns"><button class="pill" id="vanClose">Close</button></div>`);
  m.querySelector('#vanClose').onclick = closeModal;
  m.querySelectorAll('[data-vgo]').forEach((b) => { b.onclick = () => {
    const x = routeOf(b.dataset.vgo);
    if (sendVan(x.id)) openVan(`🚐 Dot honked and set off for <b>${esc(x.name)}</b>!`);
  }; });
  const u = m.querySelector('#vanUnload');
  if (u) u.onclick = () => {
    const got = unloadVan(); if (!got) return;
    openVan(`💰 +${money(got.coins)} and +${got.hearts} ${ico('heart')}. ${got.riders.length} cows are walking to the bookshop.`);
  };
  m.querySelectorAll('[data-vup]').forEach((b) => { b.onclick = () => {
    const s2 = G.state; const up = VAN_UPS.find((x) => x.id === b.dataset.vup); const l = lvl(s2, up.id); if (l >= up.max) return;
    const c = vanUpCost(up, l); if (s2.money < c) return;
    s2.money -= c; vs(s2).up[up.id] = l + 1;
    play('yay'); save(); changed('money'); openVan();
  }; });
}
