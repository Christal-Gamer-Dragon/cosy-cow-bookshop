// The Farmers Market: a stall on the new street that opens once the Woolly Nook is open.
// Fruit and veggies grown on the patio go into your produce basket. Put them out in the stall's
// crates and passing cows buy them all day (even while you are away), paying into the cash tin.
// Cows also bring shopping lists: pack their baskets by hand for a tip, a heart and friendship.
import { G, save, changed, earn, E, dayKey } from './game.js?v=202612190717';
import { COWS } from './data.js?v=202612190717';
import { cowSVG } from './art.js?v=202612190717';
import { esc, money, ico, openModal, closeModal, toast, confetti } from './ui.js?v=202612190717';
import { play } from './audio.js?v=202612190717';
import { knitOpen } from './knitshop.js?v=202612190717';
import { friendPat, isRegular } from './friends.js?v=202612190717';
import { CROPS, cropOf, cropUnlocked, cropSeasonOK, cropWord, produceSVG } from './crops.js?v=202612190717';

export const MARKET_OPEN_COST = 120000;
export const BRAMBLE = { id: 'bramble', name: 'Bramble', base: '#fff6e8', spot: '#b4835a', snout: '#ffcfc0', acc: '' };
const H = 3600000;
const O = '#6b4a3f';
const st = (w = 2) => `stroke="${O}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`;

// ---------- state and money ----------
export const MARKET_UPS = [
  { id: 'helpers', name: 'Market helpers', what: (l) => `Cows buy ${buyRateAt(l)} pieces an hour from your crates`, max: 3, base: 9000, mult: 1.8 },
  { id: 'crates', name: 'More crates', what: (l) => `${3 + l} crates on the stall`, max: 3, base: 7000, mult: 1.7 },
  { id: 'chalk', name: 'Chalkboard prices', what: (l) => (l ? `Produce sells for ${15 * l}% more` : 'Prices in plain chalk'), max: 3, base: 12000, mult: 1.9 },
  { id: 'bell', name: 'Market bell', what: (l) => `Room for ${3 + l} shopping lists, a new one every ${listMinsAt(l)} minutes`, max: 2, base: 10000, mult: 2 },
];
const ms = (s = G.state) => {
  if (!s.market || typeof s.market !== 'object') s.market = {};
  const m = s.market; m.up = m.up || {}; m.inv = m.inv || {}; m.lists = m.lists || []; m.crates = m.crates || []; m.grown = m.grown || {};
  return m;
};
const lvl = (s, id) => ms(s).up[id] || 0;
export const marketUpCost = (u, l) => Math.round(u.base * Math.pow(u.mult, l) / 100) * 100;
const buyRateAt = (l) => 12 + 6 * l;
const listMinsAt = (l) => 15 - 3 * l;
const crateCount = (s) => 3 + lvl(s, 'crates');
const maxLists = (s) => 3 + lvl(s, 'bell');
export const marketUnlocked = (s = G.state) => knitOpen(s);
export const marketOpen = (s = G.state) => !!(s.market && s.market.open);
export const marketFast = (s) => !!(s.buffs && s.buffs.marketFast > Date.now());
export const buyRate = (s = G.state) => buyRateAt(lvl(s, 'helpers')) * (marketFast(s) ? 2 : 1);
const SEASON = (t = Date.now()) => ['winter', 'winter', 'spring', 'spring', 'spring', 'summer', 'summer', 'summer', 'fall', 'fall', 'fall', 'winter'][new Date(t).getMonth()];
export const inSeason = (c) => c.peak === SEASON();
// Produce prices grow with the bookshop, like the tea house and the Woolly Nook, so the market stays worth
// running. Seed packets grow by the same amount (E.seedCost), so a harvest always sells for 2.5x to 3.8x what the seeds cost.
const shopScale = (s) => E.shopScale(s);
export function marketPrice(s, id) {
  const c = cropOf(id); if (!c) return 0;
  return c.value * shopScale(s) * (1 + 0.15 * lvl(s, 'chalk')) * E.townSales(s, 'market') * (inSeason(c) ? 1.2 : 1);
}
export const basketCount = (s = G.state) => Object.values(ms(s).inv).reduce((a, b) => a + (b || 0), 0);
export const stallCount = (s = G.state) => ms(s).crates.reduce((a, c) => a + (c ? c.n : 0), 0);
const have = (s, id) => (ms(s).inv[id] || 0) + ms(s).crates.reduce((a, c) => a + (c && c.id === id ? c.n : 0), 0);

// Cows buy from the crates in turn, for the time since the last tick (works for time away too).
export function tickMarket(now = Date.now()) {
  const s = G.state; if (!marketOpen(s)) return 0;
  const m = ms(s);
  const dt = Math.max(0, now - (m.t || now)) / H;
  m.t = now;
  let got = 0;
  m.acc = (m.acc || 0) + buyRate(s) * dt;
  while (m.acc >= 1) {
    const full = m.crates.map((c, i) => [c, i]).filter(([c]) => c && c.n > 0);
    if (!full.length) { m.acc = 0; break; }
    const [c] = full[(m.rr = ((m.rr || 0) + 1) % full.length)];
    const p = marketPrice(s, c.id);
    c.n -= 1; m.tin = (m.tin || 0) + p; got += p; m.sold = (m.sold || 0) + 1; m.acc -= 1;
  }
  m.crates = m.crates.map((c) => (c && c.n > 0 ? c : null));
  // A new shopping list every 15 minutes (less with the Market bell), up to the board's room.
  const gap = listMinsAt(lvl(s, 'bell')) * 60000;
  if (!m.listAt) m.listAt = now;
  while (m.lists.length < maxLists(s) && m.listAt <= now) { m.lists.push(newList(s)); m.listAt += gap; }
  if (m.lists.length >= maxLists(s) && m.listAt < now) m.listAt = now + gap;
  return got;
}
export const listsWaiting = (s = G.state) => (marketOpen(s) ? ms(s).lists.length : 0);
export const tinCoins = (s = G.state) => (marketOpen(s) ? ms(s).tin || 0 : 0);
// Worth a visit: lists to pack, or produce in the basket with an empty crate to put it in.
export const marketWants = (s = G.state) => marketOpen(s) && (listsWaiting(s) > 0 || (basketCount(s) > 0 && ms(s).crates.filter(Boolean).length < crateCount(s)));

export function collectTin() {
  const s = G.state; tickMarket();
  const m = ms(s); const n = m.tin || 0;
  if (n < 1) return 0;
  earn(n); m.tin = 0; m.earned = (m.earned || 0) + n;
  play('coin'); save(); changed('money');
  return n;
}

// ---------- the crates ----------
// Put pieces of one kind from the basket into a crate (or top up the crate that already has it).
// n: how many (all of them when left out).
export function stockCrate(i, id, n) {
  const s = G.state; const m = ms(s); const have = m.inv[id] || 0;
  const k0 = n === undefined ? have : Math.max(0, Math.min(have, Math.floor(n)));
  if (!k0) return false;
  tickMarket();
  const same = m.crates.findIndex((c) => c && c.id === id);
  const k = same >= 0 ? same : i;
  if (!m.crates[k]) m.crates[k] = { id, n: 0 };
  m.crates[k].n += k0; m.inv[id] = have - k0;
  play('pat'); save(); changed('market');
  return true;
}
// Take pieces from a crate back to the basket (all of them when n is left out).
export function emptyCrate(i, n) {
  const m = ms(G.state); const c = m.crates[i]; if (!c) return;
  tickMarket();
  const k = n === undefined ? c.n : Math.max(0, Math.min(c.n, Math.floor(n)));
  m.inv[c.id] = (m.inv[c.id] || 0) + k; c.n -= k;
  if (c.n <= 0) m.crates[i] = null;
  play('tap'); save(); changed('market');
}
// Stock every empty crate from the basket, biggest piles first.
function stockAll() {
  const s = G.state; const m = ms(s); let n = 0;
  for (const id of Object.keys(m.inv).filter((x) => m.inv[x] > 0).sort((a, b) => m.inv[b] - m.inv[a])) {
    const same = m.crates.findIndex((c) => c && c.id === id);
    let k = same;
    if (k < 0) { k = Array.from({ length: crateCount(s) }, (_, i) => i).find((i) => !m.crates[i]); if (k === undefined) continue; }
    if (stockCrate(k, id)) n += 1;
  }
  return n;
}

// ---------- shopping lists ----------
const pick = (a) => a[Math.floor(Math.random() * a.length)];
const NOTES = ['Making soup tonight!', 'For a picnic in the park.', 'Grandma is visiting this weekend.', 'Baking a pie, if all goes well.', 'Fresh from the garden, please!', 'A treat for the calves.'];
let nextId = 1;
function newList(s) {
  const recent = ms(s).lists.map((o) => o.cow);
  const pool = COWS.filter((c) => !recent.includes(c.id));
  const cow = (pick(pool.length ? pool : COWS)).id;
  // Mostly things you have grown before, so lists can be filled.
  // Seasonal fruit only shows up on lists while it can be grown (or you still have some).
  const open = CROPS.filter((c) => cropUnlocked(s, c) && (cropSeasonOK(s, c) || have(s, c.id) > 0));
  const grown = open.filter((c) => (ms(s).grown[c.id] || 0) > 0);
  const from = grown.length >= 2 ? grown : open;
  const kinds = Math.min(from.length, Math.random() < 0.4 ? 3 : 2);
  const bag = [...from].sort(() => Math.random() - 0.5).slice(0, kinds);
  const items = bag.map((c) => ({ id: c.id, n: c.value > 200 ? 1 : 1 + Math.floor(Math.random() * 3) }));
  return { id: `${Date.now().toString(36)}${nextId++}`, cow, items, note: pick(NOTES) };
}
export const listPay = (s, o) => o.items.reduce((a, it) => a + marketPrice(s, it.id) * it.n, 0) * 1.6;
export const DAILY_GOAL = 5;
function dayOf(s) { const m = ms(s); const k = dayKey(); if (!m.day || m.day.key !== k) m.day = { key: k, n: 0 }; return m.day; }
const listWords = (o) => o.items.map((it) => cropWord(cropOf(it.id), it.n)).join(', ');
// Take pieces from the basket first, then from the crates.
function takePiece(s, id) {
  const m = ms(s);
  if (m.inv[id] > 0) { m.inv[id] -= 1; return true; }
  const c = m.crates.find((x) => x && x.id === id && x.n > 0);
  if (!c) return false;
  c.n -= 1; m.crates = m.crates.map((x) => (x && x.n > 0 ? x : null));
  return true;
}

const basketSVG = (packed) => `<svg viewBox="0 0 120 70" class="mk-basket-art"><path d="M18 30 Q60 -14 102 30" fill="none" stroke="#c99a6b" stroke-width="5" stroke-linecap="round"/><path d="M18 30 Q60 -14 102 30" fill="none" ${st(1.4)}/>
  <g>${packed.slice(-9).map((id, i) => `<g transform="translate(${22 + (i % 5) * 16 + (i >= 5 ? 8 : 0)} ${i >= 5 ? 2 : 12}) scale(.55)">${produceSVG(id).replace(/^<svg[^>]*>|<\/svg>$/g, '')}</g>`).join('')}</g>
  <path d="M12 32 H108 L100 66 H20Z" fill="#e3b47c" ${st()}/>${[42, 52].map((y) => `<path d="M${14 + (y - 32) * 0.24} ${y} H${106 - (y - 32) * 0.24}" stroke="#c99a6b" stroke-width="2"/>`).join('')}${[30, 46, 60, 74, 90].map((x) => `<path d="M${x} 33 V65" stroke="#c99a6b" stroke-width="2"/>`).join('')}
  <path d="M12 32 H108 L100 66 H20Z" fill="none" ${st()}/><rect x="10" y="28" width="100" height="7" rx="3" fill="#f3d0a0" ${st(1.6)}/></svg>`;

// Pack a cow's basket by hand: tap the produce on the list. Tapping the wrong thing gives a little wobble.
function openList(listId) {
  const s = G.state; const m = ms(s); const o = m.lists.find((x) => x.id === listId);
  if (!o) { openMarket(); return; }
  const cow = COWS.find((c) => c.id === o.cow) || COWS[0];
  const packed = [];
  const need = (id) => (o.items.find((it) => it.id === id) || { n: 0 }).n - packed.filter((x) => x === id).length;
  const kinds = CROPS.filter((c) => have(s, c.id) > 0 || o.items.some((it) => it.id === c.id));
  const mod = openModal(`<h2>🧺 Packing a basket</h2>
    <div class="kn-order big"><div class="kn-cow">${cowSVG(cow, 'happy')}</div><div class="grow"><b>${esc(cow.name)}</b><span>${esc(listWords(o))}</span><small>${esc(o.note)}</small></div></div>
    <div class="mk-list" id="mkList"></div>
    <div class="mk-basket" id="mkBasket"></div>
    <p class="hint" style="text-align:center" id="mkHint">Tap the produce on the list to pack it.</p>
    <div class="mk-pick">${kinds.map((c) => `<button class="mk-piece" data-pk="${c.id}" aria-label="${esc(c.name)}">${produceSVG(c.id)}<small data-left="${c.id}"></small></button>`).join('')}</div>
    <div class="btns"><button class="pill" id="mkUndo">↶ Unpack</button><button class="pill" id="mkBack">Back</button></div>`);
  const draw = () => {
    mod.querySelector('#mkList').innerHTML = o.items.map((it) => { const got = it.n - Math.max(0, need(it.id)); return `<span class="mk-item ${got >= it.n ? 'done' : ''}">${produceSVG(it.id)}<b>${got}/${it.n}</b></span>`; }).join('');
    mod.querySelector('#mkBasket').innerHTML = basketSVG(packed);
    mod.querySelectorAll('[data-left]').forEach((el) => { const id = el.dataset.left; const left = have(s, id) - packed.filter((x) => x === id).length; el.textContent = `x${left}`; el.parentElement.disabled = left <= 0; });
  };
  draw();
  mod.querySelector('#mkBack').onclick = () => openMarket();
  mod.querySelector('#mkUndo').onclick = () => { if (packed.length) { packed.pop(); play('tap'); draw(); } };
  mod.querySelectorAll('[data-pk]').forEach((b) => { b.onclick = () => {
    const id = b.dataset.pk;
    if (need(id) <= 0) {
      b.classList.remove('wobble'); void b.offsetWidth; b.classList.add('wobble');
      mod.querySelector('#mkHint').textContent = o.items.some((it) => it.id === id) ? `That's all the ${cropOf(id).many} they need.` : `${cropOf(id).many[0].toUpperCase()}${cropOf(id).many.slice(1)} aren't on ${cow.name}'s list.`;
      return;
    }
    packed.push(id); play('pat'); draw();
    const bk = mod.querySelector('.mk-basket-art'); if (bk) { bk.classList.remove('bump'); void bk.getBoundingClientRect(); bk.classList.add('bump'); }
    if (o.items.every((it) => need(it.id) <= 0)) setTimeout(() => finishList(o), 350);
  }; });
  const short = o.items.filter((it) => have(s, it.id) < it.n);
  if (short.length) mod.querySelector('#mkHint').innerHTML = `You need more ${short.map((it) => esc(cropOf(it.id).many)).join(' and ')}. Grow some on the patio, or pass this list on.<br><button class="pill" id="mkPass">Pass this list on</button>`;
  const pass = mod.querySelector('#mkPass');
  if (pass) pass.onclick = () => { m.lists = m.lists.filter((x) => x.id !== o.id); m.listAt = Math.min(m.listAt || Date.now(), Date.now() + 5 * 60000); save(); toast(`${esc(cow.name)} will try the market again another day.`); openMarket(); };
}

function finishList(o) {
  const s = G.state; const m = ms(s);
  if (!m.lists.some((x) => x.id === o.id)) return;
  for (const it of o.items) for (let k = 0; k < it.n; k++) if (!takePiece(s, it.id)) { toast('Some of that produce went missing. Try again!'); openMarket(); return; }
  m.lists = m.lists.filter((x) => x.id !== o.id);
  if (m.lists.length < maxLists(s) && (!m.listAt || m.listAt > Date.now() + listMinsAt(lvl(s, 'bell')) * 60000)) m.listAt = Date.now() + listMinsAt(lvl(s, 'bell')) * 60000;
  const pay = listPay(s, o);
  const pieces = o.items.reduce((a, it) => a + it.n, 0);
  earn(pay); m.earned = (m.earned || 0) + pay; m.done = (m.done || 0) + 1; m.sold = (m.sold || 0) + pieces;
  s.hearts += 1;
  const friend = isRegular(o.cow); if (friend) friendPat(o.cow);
  const d = dayOf(s); d.n += 1;
  let extra = '';
  if (d.n === DAILY_GOAL) {
    const bonus = pay; earn(bonus); m.earned += bonus; s.hearts += 5;
    extra = `<br>🧺 Daily goal done! Bramble adds <b>${money(bonus)}</b> and 5 ${ico('heart')}.`;
  }
  play('yay'); confetti(d.n === DAILY_GOAL ? 60 : 30);
  save(); changed('money'); changed('hearts');
  const cow = COWS.find((c) => c.id === o.cow) || COWS[0];
  const mod = openModal(`<div class="kn-done"><div class="kn-cow">${cowSVG(cow, 'happy')}</div><div class="mk-done-basket">${basketSVG(o.items.flatMap((it) => Array(it.n).fill(it.id)))}</div></div>
    <h2>All packed!</h2><p style="text-align:center"><b>${esc(cow.name)}</b> loves the fresh produce! +<b>${money(pay)}</b> and 1 ${ico('heart')}${friend ? '. Your friendship grows.' : '.'}${extra}</p>
    <div class="btns"><button class="pill go" id="mkOk">Back to the market</button></div>`);
  mod.querySelector('#mkOk').onclick = () => openMarket();
}

// ---------- the market ----------
function scene(s) {
  const m = ms(s);
  const bramble = cowSVG(BRAMBLE, 'happy').replace(/^<svg[^>]*>|<\/svg>$/g, '');
  const p = (id, x, y, sc = 0.55) => `<g transform="translate(${x} ${y}) scale(${sc})">${produceSVG(id).replace(/^<svg[^>]*>|<\/svg>$/g, '')}</g>`;
  const aw = Array.from({ length: 9 }, (_, i) => `<path d="M${20 + i * 36} 34 h36 v12 a18 9 0 0 1 -36 0Z" fill="${i % 2 ? '#fff' : '#8fd16f'}" ${st(1.6)}/>`).join('');
  return `<div class="kn-scene mk-scene"><svg viewBox="0 0 360 190" aria-hidden="true">
    <rect width="360" height="190" fill="#e6f6ff"/><circle cx="318" cy="26" r="14" fill="#fff3b0"/>
    <path d="M0 120 Q90 100 180 116 T360 110 V190 H0Z" fill="#c9eab4"/>
    <rect y="150" width="360" height="40" fill="#f3e2c6"/><path d="M0 150 H360" ${st(2)}/>
    <path d="M24 46 V150 M336 46 V150" stroke="#b4835a" stroke-width="6"/><path d="M24 46 V150 M336 46 V150" ${st(1.4)}/>
    <rect x="14" y="20" width="332" height="16" rx="5" fill="#b4835a" ${st()}/>${aw}
    <rect x="110" y="2" width="140" height="26" rx="9" fill="#fff6e8" ${st()}/><text x="180" y="20" font-family="Cherry Bomb One, Sour Gummy, sans-serif" font-size="13" fill="#6cbf5c" text-anchor="middle">Farmers Market</text>
    <svg x="140" y="56" width="74" height="82" viewBox="0 0 100 112">${bramble}</svg>
    <g transform="translate(-2 -8)"><path d="M156 72 q3 -12 24 -12 q21 0 24 12Z" fill="#ffd86b" ${st(1.6)}/><path d="M158 69 q22 -5 44 0" stroke="#ff8fb1" stroke-width="3" fill="none"/><path d="M144 73 Q180 78 216 73" ${st(2.4)} fill="#ffe9a8"/></g>
    <rect x="30" y="112" width="300" height="40" rx="4" fill="#e3b47c" ${st()}/><path d="M30 124 H330" stroke="#c99a6b" stroke-width="2"/>${[90, 150, 210, 270].map((x) => `<path d="M${x} 112 V152" stroke="#c99a6b" stroke-width="2"/>`).join('')}
    ${p('carrot', 42, 96)}${p('carrot', 56, 94)}${p('lettuce', 96, 94)}${p('tomato', 252, 96)}${p('tomato', 266, 94)}${p('pumpkin', 288, 90, 0.75)}
    <g class="mk-sway">${p('apple', 60, 50, 0.4)}${p('corn', 282, 48, 0.45)}</g>
    <g transform="translate(300 150)"><rect x="-4" y="-34" width="40" height="30" rx="3" fill="#4a5a4f" ${st(1.6)}/><text x="16" y="-20" font-family="Sour Gummy, sans-serif" font-size="8" fill="#fff" text-anchor="middle">fresh</text><text x="16" y="-10" font-family="Sour Gummy, sans-serif" font-size="8" fill="#ffd86b" text-anchor="middle">today!</text><path d="M2 -4 l-4 10 M30 -4 l4 10" ${st(1.4)}/></g>
  </svg>
  <button class="kn-basket mk-tin ${m.tin >= 1 ? 'full' : ''}" id="mkTin">🪙<b>${money(m.tin || 0)}</b></button></div>`;
}

function openingCard(s) {
  const ok = marketUnlocked(s);
  const m = openModal(`<h2>🧺 The Farmers Market</h2>
    <div class="kn-scene locked"><svg viewBox="0 0 360 120" aria-hidden="true"><rect width="360" height="120" fill="#e6f6ff"/><svg x="140" y="10" width="86" height="100" viewBox="0 0 100 112">${cowSVG(BRAMBLE, 'happy').replace(/^<svg[^>]*>|<\/svg>$/g, '')}</svg>
      <g transform="translate(50 40) scale(1.1)">${produceSVG('pumpkin').replace(/^<svg[^>]*>|<\/svg>$/g, '')}</g><g transform="translate(260 40) scale(1.1)">${produceSVG('carrot').replace(/^<svg[^>]*>|<\/svg>$/g, '')}</g></svg></div>
    <p style="text-align:center"><b>Bramble</b> the farmer cow wants to set up a market stall at the end of the new street.</p>
    <ul class="kn-pitch"><li>🌱 Grow fruit and veggies on the patio: lettuce, carrots, tomatoes, blueberries, pumpkins, watermelons and more.</li><li>🧺 Put your produce in the stall's crates. Cows buy it all day, even while you are away.</li><li>📝 Cows bring shopping lists. Pack their baskets by hand for a tip, a heart and friendship.</li></ul>
    ${ok ? '' : '<p class="hint" style="text-align:center">🔒 The Farmers Market opens once the Woolly Nook is open.</p>'}
    <div class="btns">${ok ? `<button class="pill go" id="mkOpen" ${s.money < MARKET_OPEN_COST ? 'disabled' : ''}>Open for ${ico('coin')} ${money(MARKET_OPEN_COST)}</button>` : ''}<button class="pill" id="mkClose">Close</button></div>`);
  m.querySelector('#mkClose').onclick = closeModal;
  const b = m.querySelector('#mkOpen');
  if (b) b.onclick = () => {
    if (G.state.money < MARKET_OPEN_COST) return;
    G.state.money -= MARKET_OPEN_COST;
    const x = ms(G.state); x.open = true; x.openedAt = Date.now(); x.t = Date.now(); x.listAt = Date.now() + listMinsAt(lvl(G.state, 'bell')) * 60000;
    // A welcome gift from Bramble: a few seeds to start with.
    const gs = G.state.garden.seeds; for (const id of ['lettuce', 'carrot', 'tomato']) gs[id] = (gs[id] || 0) + 1;
    x.lists = [newList(G.state)];
    play('yay'); confetti(90); save(); changed('money'); changed('all');
    openMarket();
    toast('🧺 <b>The Farmers Market</b> is open! Bramble left lettuce, carrot and tomato seeds on the patio for you.', 4200);
  };
}

export function openMarket() {
  const s = G.state;
  if (!marketOpen(s)) { openingCard(s); return; }
  tickMarket();
  const m = ms(s); const d = dayOf(s);
  const n = crateCount(s);
  const nextIn = m.lists.length < maxLists(s) ? Math.max(1, Math.ceil((m.listAt - Date.now()) / 60000)) : 0;
  const inv = CROPS.filter((c) => (m.inv[c.id] || 0) > 0);
  const crates = Array.from({ length: n }, (_, i) => m.crates[i] || null);
  const mod = openModal(`<h2>🧺 The Farmers Market</h2>${scene(s)}
    <p class="small" style="text-align:center">Cows buy ${buyRate(s)} pieces an hour from your crates${marketFast(s) ? ' (<b>Apple turnovers: double speed!</b>)' : ''} · ${stallCount(s)} on the stall</p>
    <div class="swatch-head">🍎 Your stall <small>${crates.filter(Boolean).length}/${n} crates</small></div>
    <div class="mk-crates">${crates.map((c, i) => c
      ? `<button class="mk-crate" data-crate="${i}">${produceSVG(c.id)}<b>${esc(cropOf(c.id).name)}</b><small>x${c.n} · ${money(marketPrice(s, c.id))}${inSeason(cropOf(c.id)) ? ' 🌟' : ''}</small></button>`
      : `<button class="mk-crate empty" data-crate="${i}" ${inv.length ? '' : 'disabled'}><span>＋</span><small>${inv.length ? 'Fill crate' : 'Empty'}</small></button>`).join('')}</div>
    <div class="mk-inv"><b>Basket:</b> ${inv.length ? inv.map((c) => `<span class="mk-chip">${produceSVG(c.id)}x${m.inv[c.id]}</span>`).join('') : '<small>Empty. Grow fruit and veggies on the patio!</small>'}${inv.length ? '<button class="pill go" id="mkStockAll">Fill all crates</button>' : ''}</div>
    <div class="swatch-head">📝 Shopping lists <small>${m.lists.length}/${maxLists(s)}</small></div>
    <div class="kn-goal"><span>Today</span><span class="kn-goal-row">${Array.from({ length: DAILY_GOAL }, (_, i) => `<i class="${i < d.n ? 'on' : ''}">${i < d.n ? '🧺' : ''}</i>`).join('')}</span><small>${d.n >= DAILY_GOAL ? 'Daily goal done!' : `${d.n}/${DAILY_GOAL} for a bonus`}</small></div>
    ${m.lists.length ? m.lists.map((o) => { const c = COWS.find((x) => x.id === o.cow) || COWS[0]; const ready = o.items.every((it) => have(s, it.id) >= it.n); return `<button class="kn-order ${ready ? 'mk-ready' : ''}" data-list="${o.id}"><div class="kn-cow">${cowSVG(c, 'normal')}</div><div class="grow"><b>${esc(c.name)}</b><span class="mk-want">${o.items.map((it) => `<i>${produceSVG(it.id)}${it.n}</i>`).join('')}</span><small>${ready ? '✓ You have everything!' : esc(listWords(o))}</small></div><div class="kn-pay"><small>${money(listPay(s, o))}</small></div></button>`; }).join('') : '<p class="hint" style="text-align:center">No lists right now. Cows bring new ones all day.</p>'}
    <p class="hint" style="text-align:center">${nextIn ? `Next list in about ${nextIn} minute${nextIn === 1 ? '' : 's'}.` : 'The list board is full. Pack a basket to make room.'} ${m.sold ? `${m.sold} produce sold so far.` : ''}</p>
    <div class="swatch-head">Upgrades</div>
    ${MARKET_UPS.map((u) => { const l = lvl(s, u.id); const c = l < u.max ? marketUpCost(u, l) : null; return `<div class="row"><div class="grow"><div class="name">${esc(u.name)} <small>${l}/${u.max}</small></div><div class="sub">${esc(u.what(l))}</div></div>${c ? `<button class="buy" data-mup="${u.id}" ${s.money < c ? 'disabled' : ''}>${ico('coin')} ${money(c)}</button>` : '<span class="secret-tag">Max</span>'}</div>`; }).join('')}
    <p class="hint" style="text-align:center">🌟 In season produce sells for 20% more. Bigger crops unlock as you sell more.</p>
    <div class="btns"><button class="pill" id="mkClose">Close</button></div>`);
  mod.querySelector('#mkClose').onclick = closeModal;
  mod.querySelector('#mkTin').onclick = () => { const c = collectTin(); if (c) { confetti(20); toast(`Collected <b>${money(c)}</b> from the cash tin!`); } else toast('The cash tin fills up as cows buy from your crates, even while you are away.'); openMarket(); };
  const all = mod.querySelector('#mkStockAll');
  if (all) all.onclick = () => { if (stockAll()) toast('🍎 Crates filled! Cows are already browsing.'); else toast('Every crate is full. Buy More crates, or wait for these to sell.'); openMarket(); };
  mod.querySelectorAll('[data-crate]').forEach((b) => { b.onclick = () => openCrate(+b.dataset.crate); });
  mod.querySelectorAll('[data-list]').forEach((b) => { b.onclick = () => openList(b.dataset.list); });
  mod.querySelectorAll('[data-mup]').forEach((b) => { b.onclick = () => {
    const u = MARKET_UPS.find((x) => x.id === b.dataset.mup); const l = lvl(s, u.id); if (l >= u.max) return;
    const c = marketUpCost(u, l); if (s.money < c) return;
    tickMarket(); s.money -= c; m.up[u.id] = l + 1;
    if (u.id === 'bell') m.listAt = Math.min(m.listAt || Date.now(), Date.now() + listMinsAt(l + 1) * 60000);
    play('yay'); save(); changed('money'); openMarket();
  }; });
}

// One crate: pick what goes in it, top it up, or take some back to the basket.
function openCrate(i) {
  const s = G.state; const m = ms(s); const c = m.crates[i];
  const inv = CROPS.filter((x) => (m.inv[x.id] || 0) > 0 && (!c || x.id === c.id || !m.crates.some((k) => k && k.id === x.id)));
  const more = c ? m.inv[c.id] || 0 : 0;
  const mod = openModal(`<h2>🍎 ${c ? esc(cropOf(c.id).name) : 'Fill this crate'}</h2>
    ${c ? `<div class="mk-amt-art">${produceSVG(c.id)}</div><p style="text-align:center"><b>${c.n}</b> in this crate, ${money(marketPrice(s, c.id))} each.${more ? ` <b>${more}</b> more in your basket.` : ''}</p>` : '<p class="hint" style="text-align:center">Pick what goes in this crate. You choose how many next.</p>'}
    ${c ? '' : inv.length ? `<div class="cat-grid mk-pickgrid">${inv.map((x) => `<button class="cat" data-put="${x.id}">${produceSVG(x.id)}<span class="mk-pn">${esc(x.name)}</span><b>x${m.inv[x.id]}</b><small>${money(marketPrice(s, x.id))} each</small></button>`).join('')}</div>` : '<p class="hint" style="text-align:center">Your basket is empty. Grow fruit and veggies on the patio.</p>'}
    <div class="btns">${c && more ? '<button class="pill go" id="mkMore">Add more</button>' : ''}${c ? '<button class="pill" id="mkTake">Take some back</button>' : ''}<button class="pill" id="mkBack">Back</button></div>`);
  mod.querySelector('#mkBack').onclick = () => openMarket();
  const t = mod.querySelector('#mkTake'); if (t) t.onclick = () => openAmount(i, c.id, 'take');
  const a = mod.querySelector('#mkMore'); if (a) a.onclick = () => openAmount(i, c.id, 'put');
  mod.querySelectorAll('[data-put]').forEach((b) => { b.onclick = () => openAmount(i, b.dataset.put, 'put'); });
}

// How many: a slider with - and + buttons and quick picks, so you can keep some produce for the diner.
export function openAmount(i, id, mode = 'put') {
  const s = G.state; const m = ms(s); const crop = cropOf(id); const c = m.crates[i];
  const max = mode === 'put' ? m.inv[id] || 0 : c && c.id === id ? c.n : 0;
  if (!max) { openCrate(i); return; }
  let n = mode === 'put' ? Math.ceil(max / 2) : max;
  const each = marketPrice(s, id);
  const quick = [[10, '10'], [25, '25'], [Math.ceil(max / 2), 'Half'], [max, 'All']].filter(([v], k, l) => v <= max && v > 0 && l.findIndex((x) => x[0] === v) === k);
  const put = mode === 'put';
  const mod = openModal(`<h2>${put ? '🍎 How many?' : '🧺 Take some back'}</h2>
    <div class="mk-amt"><div class="mk-amt-art">${produceSVG(id)}</div>
    <p class="mk-amt-have">${put ? `<b>${max}</b> ${esc(crop.name.toLowerCase())} in your basket` : `<b>${max}</b> in this crate`}</p>
    <div class="mk-amt-row"><button class="mk-step" data-step="-10" aria-label="Ten fewer">−10</button><button class="mk-step" data-step="-1" aria-label="One fewer">−</button><output class="mk-n" id="mkN">${n}</output><button class="mk-step" data-step="1" aria-label="One more">+</button><button class="mk-step" data-step="10" aria-label="Ten more">+10</button></div>
    <input type="range" class="mk-range" id="mkRange" min="1" max="${max}" step="1" value="${n}" aria-label="How many">
    <div class="mk-quick">${quick.map(([v, l]) => `<button class="mk-q" data-q="${v}">${l}</button>`).join('')}</div>
    <p class="mk-amt-sum" id="mkSum"></p></div>
    <div class="btns"><button class="pill go" id="mkOk"></button><button class="pill" id="mkBack">Back</button></div>`);
  const out = mod.querySelector('#mkN'); const rng = mod.querySelector('#mkRange'); const ok = mod.querySelector('#mkOk'); const sum = mod.querySelector('#mkSum');
  const show = () => {
    out.textContent = n; rng.value = n;
    ok.textContent = put ? `Put ${n} in the crate` : `Take ${n} back`;
    sum.innerHTML = put ? `Sells for about <b>${money(each * n)}</b>.${max - n ? ` <b>${max - n}</b> stay in your basket for cooking.` : ''}` : `${max - n ? `<b>${max - n}</b> stay in the crate.` : 'The crate will be empty.'}`;
    mod.querySelectorAll('.mk-q').forEach((b) => b.classList.toggle('on', +b.dataset.q === n));
  };
  const set = (v) => { n = Math.max(1, Math.min(max, Math.round(v) || 1)); show(); };
  mod.querySelectorAll('[data-step]').forEach((b) => { b.onclick = () => { set(n + +b.dataset.step); play('tap'); }; });
  mod.querySelectorAll('[data-q]').forEach((b) => { b.onclick = () => set(+b.dataset.q); });
  rng.oninput = () => set(+rng.value);
  mod.querySelector('#mkBack').onclick = () => openCrate(i);
  ok.onclick = () => {
    if (put) { stockCrate(i, id, n); toast(`🍎 ${n} into the crate! Cows are already sniffing the ${esc(crop.many)}.`); }
    else { emptyCrate(i, n); toast(`🧺 ${n} back in your basket.`); }
    openMarket();
  };
  show();
}
