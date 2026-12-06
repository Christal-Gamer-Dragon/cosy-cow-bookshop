// The Flower Shop annex: a little room next to the bookshop. Put harvested flowers on display and
// flower-loving cows come in to buy them. Sales go into the main money balance.
import { G, save, changed, earn, addReview } from './game.js?v=202612062032';
import { SEEDS, flowerSVG, RARITY } from './garden.js?v=202612062032';
import { cowSVG } from './art.js?v=202612062032';
import { $, esc, money, moneyExact, toast } from './ui.js?v=202612062032';
import { play } from './audio.js?v=202612062032';

// ---------- data ----------
// Flower-shop customers. favs: flowers that make them tip extra.
export const FLOWER_COWS = [
  { id: 'fc-petunia', name: 'Petunia', base: '#ffffff', spot: '#f7a8c4', snout: '#ffc9d9', acc: 'strawberry', favs: ['rose', 'strawberry'], blurb: 'Buys roses "for a friend". The friend is her.' },
  { id: 'fc-buttercup', name: 'Buttercup', base: '#fffbe8', spot: '#ffd36e', snout: '#ffe0b8', acc: 'banana', favs: ['sunflower'], blurb: 'Turns to face the sun. Also the snack table.' },
  { id: 'fc-clover', name: 'Clover', base: '#f4fff2', spot: '#8fd16f', snout: '#ffd6c9', acc: 'leaf', favs: ['daisy'], blurb: 'Makes daisy chains for every calf in town.' },
  { id: 'fc-bluebell', name: 'Bluebell', base: '#f3f8ff', spot: '#a9c8f5', snout: '#ffd0dc', acc: 'blueberry', favs: ['tulip'], blurb: 'Can name every tulip. They all answer to "Tulip".' },
  { id: 'fc-peaches', name: 'Peaches', base: '#fff6ef', spot: '#ffb08a', snout: '#ffc9b5', acc: 'peach', favs: ['peony'], blurb: 'Says peonies smell like a hug.' },
  { id: 'fc-thistle', name: 'Professor Thistle', base: '#f6f3fb', spot: '#9a8fb0', snout: '#f2cfd8', acc: 'glasses', favs: ['lavender'], blurb: 'Writing a 900-page book on lavender. Chapter one: purple.' },
  { id: 'fc-nightshade', name: 'Nightshade', base: '#3a3045', spot: '#1f1a26', snout: '#c9a7d8', acc: 'spider-dangle', favs: ['blackrose', 'blackrose-blue'], blurb: 'Only shops after dusk. Very polite about it.' },
  { id: 'fc-stella', name: 'Stella', base: '#fdfbff', spot: '#c6b3f0', snout: '#ffd6e4', acc: 'starclip', favs: ['starlily', 'moonbloom'], blurb: 'Wishes on every star. And every Starlily.' },
];

// Upgrades bought with money. cost(l) = base * mult^l, rounded.
export const FS_UPS = [
  { id: 'stands', name: 'Display stands', what: (l) => `${3 + l} display spots`, max: 5, base: 600, mult: 1.5 },
  { id: 'mat', name: 'Welcome mat', what: (l) => `Customers come ${l * 8}% sooner`, max: 5, base: 500, mult: 1.45 },
  { id: 'bench', name: 'Cosy bench', what: (l) => `${2 + l} customers at once`, max: 3, base: 900, mult: 1.6 },
  { id: 'ribbons', name: 'Pretty ribbons', what: (l) => `Flowers sell for ${l * 6}% more`, max: 5, base: 900, mult: 1.55 },
  { id: 'jar', name: 'Tip jar', what: (l) => `Every sale tips ${l * 5}%`, max: 5, base: 700, mult: 1.5 },
  { id: 'sign', name: 'Favourites sign', what: (l) => `Favourite flowers tip ${25 + l * 15}%`, max: 4, base: 1000, mult: 1.5 },
  { id: 'mister', name: 'Misting bottle', what: (l) => `Flowers sold within 30 min of display: +${l * 8}%`, max: 4, base: 800, mult: 1.5 },
  { id: 'helper', name: 'Helper calf', what: (l) => (l >= 2 ? 'Fills every empty spot with your best flowers' : l ? 'Refills a sold spot with the same flower' : 'No helper yet'), max: 2, base: 2500, mult: 1.6 },
];
export const fsCost = (u, l) => Math.round(u.base * Math.pow(u.mult, l) / 50) * 50;
export const fsLvl = (s, id) => s.fshop.up[id] || 0;

// Wallpapers and floors for the flower room. Unlocked with money or by a sticker.
export const FS_WALLS = [
  { id: 'petal', name: 'Petal dots', price: 0 },
  { id: 'sage', name: 'Sage stripes', price: 1500 },
  { id: 'lilac', name: 'Lilac gingham', price: 3000 },
  { id: 'buttercup', name: 'Buttercup meadow', sticker: 'fs100' },
];
export const FS_FLOORS = [
  { id: 'oak', name: 'Honey oak', price: 0 },
  { id: 'terracotta', name: 'Terracotta tiles', price: 1200 },
  { id: 'mint', name: 'Mint checker', price: 2500 },
  { id: 'mosaic', name: 'Petal mosaic', sticker: 'fe25k' },
];

// Phase 3 themes plug in here: extra sale bonus (0.1 = +10%) for a flower.
export function themeBonus(s, flowerId) { return 0; }

const BASE_ARRIVAL = 40;          // seconds between flower customers, before the Welcome mat
const FRESH_MS = 30 * 60 * 1000;
export const OFFLINE_CAP = 8 * 3600; // like the churn, time away only counts up to a limit

const seed = (id) => SEEDS.find((x) => x.id === id);
export const slotCount = (s) => 3 + fsLvl(s, 'stands');
const arrival = (s) => BASE_ARRIVAL * (1 - 0.08 * fsLvl(s, 'mat'));

function ensureSlots(s) {
  const f = s.fshop;
  while (f.slots.length < slotCount(s)) f.slots.push(null);
}

export function salePrice(s, slot, kind, now = Date.now()) {
  const v = seed(slot.id).value;
  const fresh = fsLvl(s, 'mister') && now - slot.t < FRESH_MS ? 0.08 * fsLvl(s, 'mister') : 0;
  const price = v * (1 + 0.06 * fsLvl(s, 'ribbons') + themeBonus(s, slot.id) + fresh);
  const fav = !!kind && kind.favs.includes(slot.id);
  const tip = price * (0.05 * fsLvl(s, 'jar') + (fav ? 0.25 + 0.15 * fsLvl(s, 'sign') : 0));
  return { price, tip, fav };
}

// ---------- actions ----------
export function placeFlower(id) {
  const s = G.state; const f = s.fshop;
  ensureSlots(s);
  const i = f.slots.findIndex((x) => !x);
  if (i < 0 || !(s.garden.inv[id] > 0)) return false;
  s.garden.inv[id] -= 1;
  f.slots[i] = { id, t: Date.now() };
  play('pat');
  save(); changed('fshop');
  return true;
}

export function takeBack(i) {
  const s = G.state; const sl = s.fshop.slots[i];
  if (!sl || reserved.has(i)) return false;
  s.garden.inv[sl.id] = (s.garden.inv[sl.id] || 0) + 1;
  s.fshop.slots[i] = null;
  save(); changed('fshop');
  return true;
}

// The Helper calf refills empty spots from the Flower Inventory.
function restock(s, i, lastId) {
  const lv = fsLvl(s, 'helper');
  if (!lv) return;
  const inv = s.garden.inv;
  const fill = (k, id) => { if (id && inv[id] > 0) { inv[id] -= 1; s.fshop.slots[k] = { id, t: Date.now() }; } };
  if (i != null && lastId) fill(i, lastId);
  if (lv >= 2) {
    s.fshop.slots.forEach((x, k) => {
      if (x) return;
      const best = SEEDS.filter((sd) => inv[sd.id] > 0).sort((a, b) => b.value - a.value)[0];
      if (best) fill(k, best.id);
    });
  }
}

// One sale: money, counters, achievements data. Returns the sale info.
function sell(i, kind) {
  const s = G.state; const f = s.fshop; const sl = f.slots[i];
  if (!sl) return null;
  const r = salePrice(s, sl, kind);
  const total = r.price + r.tip;
  earn(total);
  f.sold += 1; f.earned += total; f.served += 1;
  if (r.fav) f.favs += 1;
  f.met[kind.id] = (f.met[kind.id] || 0) + 1;
  f.slots[i] = null;
  restock(s, i, sl.id);
  addReview(1);
  return { ...r, total, id: sl.id };
}

export function buyFsUp(id) {
  const s = G.state;
  const u = FS_UPS.find((x) => x.id === id); const l = fsLvl(s, id);
  if (!u || l >= u.max || s.money < fsCost(u, l)) return false;
  s.money -= fsCost(u, l);
  s.fshop.up[id] = l + 1;
  ensureSlots(s);
  if (id === 'helper') restock(s, null, null);
  play('yay');
  save(); changed('fshop'); changed('money');
  return true;
}

export const lookOpen = (s, it) => it.price === 0 || (it.sticker ? !!(s.stickers || {})[it.sticker] : false);
export function buyLook(kind, id) {
  const s = G.state; const f = s.fshop;
  const list = kind === 'wall' ? FS_WALLS : FS_FLOORS;
  const owned = kind === 'wall' ? f.walls : f.floors;
  const it = list.find((x) => x.id === id);
  if (!it) return false;
  if (!owned.includes(id)) {
    if (it.sticker) { if (!lookOpen(s, it)) return false; }
    else { if (s.money < it.price) return false; s.money -= it.price; }
    owned.push(id);
  }
  f[kind] = id;
  play('coin');
  save(); changed('fshop'); changed('money');
  return true;
}

// ---------- idle selling (room not open, or time away) ----------
// While you are elsewhere, customers still come, a little slower (every 1.5x the usual time).
export function fshopIdle(dt) {
  const s = G.state; const f = s.fshop;
  if (!f.slots.some(Boolean)) { f.acc = 0; return { n: 0, money: 0 }; }
  f.acc += dt;
  const every = arrival(s) * 1.5;
  let n = 0; let got = 0;
  while (f.acc >= every) {
    f.acc -= every;
    const filled = f.slots.map((x, k) => (x ? k : -1)).filter((k) => k >= 0);
    if (!filled.length) { f.acc = 0; break; }
    const kind = FLOWER_COWS[Math.floor(Math.random() * FLOWER_COWS.length)];
    const fav = filled.find((k) => kind.favs.includes(f.slots[k].id));
    const r = sell(fav ?? filled[Math.floor(Math.random() * filled.length)], kind);
    if (r) { n += 1; got += r.total; }
  }
  if (n) changed('money');
  return { n, money: got };
}

// ---------- the room ----------
const DOOR = { x: 90, y: 82 };
const COUNTER = { x: 22, y: 90 };
const slotX = (i, n) => 9 + (64 * (i + 0.5)) / n;
const SLOT_Y = 60;
const cows = [];
const reserved = new Set();
let next = 3;
let seq = 0;

function vaseSVG() {
  return `<svg viewBox="0 0 40 30" class="fs-vase"><path d="M10 2 H30 L27 26 Q20 30 13 26Z" fill="#dff3f7" stroke="#6b4a3f" stroke-width="2"/><path d="M12 10 H28" stroke="#ffc9d9" stroke-width="3"/></svg>`;
}

export function renderFlowerRoom() {
  const s = G.state; const f = s.fshop;
  ensureSlots(s);
  $('#fscene').className = `scene fscene fw-${f.wall} ff-${f.floor}`;
  const n = f.slots.length;
  $('#fsSlots').innerHTML = f.slots.map((sl, i) => `<button class="fs-slot ${sl ? 'full' : ''}" data-fslot="${i}" style="left:${slotX(i, n)}%;top:${SLOT_Y}%" aria-label="${sl ? esc(seed(sl.id).name) + ', tap to take back' : 'Empty display spot'}">
    ${sl ? `<span class="fs-flower">${flowerSVG(sl.id)}</span>` : '<span class="fs-empty">+</span>'}${vaseSVG()}</button>`).join('');
}

function fFloat(x, y, html, cls = '') {
  const el = document.createElement('div');
  el.className = 'floater ' + cls; el.style.left = x + '%'; el.style.top = y + '%'; el.innerHTML = html;
  $('#ffloaters').appendChild(el);
  setTimeout(() => el.remove(), 1400);
}

function spawn() {
  const s = G.state;
  const free = s.fshop.slots.map((x, k) => (x && !reserved.has(k) ? k : -1)).filter((k) => k >= 0);
  if (!free.length) return;
  const kind = FLOWER_COWS[Math.floor(Math.random() * FLOWER_COWS.length)];
  const fav = free.find((k) => kind.favs.includes(s.fshop.slots[k].id));
  const target = fav ?? free[Math.floor(Math.random() * free.length)];
  reserved.add(target);
  const el = document.createElement('div');
  el.className = 'cow walking';
  el.innerHTML = `<div class="body">${cowSVG(kind)}</div>`;
  $('#fcows').appendChild(el);
  const n = s.fshop.slots.length;
  const cow = { id: ++seq, kind, el, slot: target, x: DOOR.x, y: DOOR.y, tx: slotX(target, n), ty: SLOT_Y + 22, state: 'toSlot', wait: 0, speed: 18 };
  cows.push(cow);
  if (!s.fshop.met[kind.id]) toast(`New flower friend! <b>${esc(kind.name)}</b> came to the Flower Shop.`);
  place(cow);
}

function place(c) { c.el.style.left = c.x + '%'; c.el.style.top = c.y + '%'; c.el.style.zIndex = String(Math.round(c.y * 2)); }

function step(c, dt) {
  const dx = c.tx - c.x; const dy = (c.ty - c.y) * 1.6; const d = Math.hypot(dx, dy); const st = c.speed * dt;
  if (d <= st) { c.x = c.tx; c.y = c.ty; return true; }
  c.x += (dx / d) * st; c.y += (dy / 1.6 / d) * st;
  c.el.classList.toggle('flip', dx > 0.5);
  return false;
}

function bubble(c, html) {
  let b = c.el.querySelector('.bubble');
  if (!html) { if (b) b.remove(); return; }
  if (!b) { b = document.createElement('div'); b.className = 'bubble fs-bubble'; c.el.appendChild(b); }
  b.innerHTML = html;
}

function remove(c) { c.el.remove(); const i = cows.indexOf(c); if (i >= 0) cows.splice(i, 1); }

// Called every frame while the Flower Shop is open.
export function tickFlowerShop(dt) {
  const s = G.state;
  next -= dt;
  if (next <= 0) {
    if (cows.filter((c) => c.state !== 'leaving').length < 2 + fsLvl(s, 'bench')) spawn();
    next = arrival(s) * (0.7 + Math.random() * 0.6);
  }
  for (const c of [...cows]) {
    if (c.state === 'toSlot' && step(c, dt)) {
      if (!s.fshop.slots[c.slot]) { reserved.delete(c.slot); c.state = 'leaving'; c.tx = DOOR.x; c.ty = DOOR.y; }
      else { c.state = 'pick'; c.wait = 1.6; c.el.classList.remove('walking'); c.el.classList.add('browsing'); bubble(c, flowerSVG(s.fshop.slots[c.slot].id)); }
    } else if (c.state === 'pick') {
      c.wait -= dt;
      if (c.wait <= 0) {
        c.flower = s.fshop.slots[c.slot];
        c.state = 'toCounter'; c.tx = COUNTER.x + 6; c.ty = COUNTER.y; c.el.classList.remove('browsing'); c.el.classList.add('walking');
        if (c.flower) { c.fav = c.kind.favs.includes(c.flower.id); c.el.querySelector('.bubble').classList.add('carry'); }
        renderFlowerRoomSlotsHeld(c.slot);
      }
    } else if (c.state === 'toCounter' && step(c, dt)) {
      reserved.delete(c.slot);
      const r = s.fshop.slots[c.slot] ? sell(c.slot, c.kind) : null;
      bubble(c, null);
      if (r) {
        play('coin');
        fFloat(c.x, c.y - 26, `+${moneyExact(Math.round(r.price * 100) / 100)}`);
        if (r.tip >= 0.01) setTimeout(() => fFloat(c.x + 8, c.y - 46, `${r.fav ? 'My favourite! ' : 'Tip '}+${moneyExact(Math.round(r.tip * 100) / 100)}`, r.fav ? 'rare-tip' : ''), 450);
        save(); changed('fshop'); changed('money');
      }
      c.state = 'leaving'; c.tx = DOOR.x; c.ty = DOOR.y;
      setTimeout(() => c.el.classList.add('leaving'), 1400);
    } else if (c.state === 'leaving' && step(c, dt)) remove(c);
    place(c);
  }
}

// While a cow carries a flower to the counter, its spot looks empty.
function renderFlowerRoomSlotsHeld(i) {
  const b = document.querySelector(`[data-fslot="${i}"] .fs-flower`);
  if (b) b.style.visibility = 'hidden';
}

export function clearFlowerCows() {
  for (const c of [...cows]) remove(c);
  reserved.clear();
  next = 2;
}

// ---------- panel ----------
let tab = 'display';
export function renderFlowerPanel() {
  const s = G.state; const f = s.fshop;
  document.querySelectorAll('#fsTabs .tab').forEach((t) => t.classList.toggle('active', t.dataset.fstab === tab));
  let html = '';
  if (tab === 'display') {
    const inv = SEEDS.filter((sd) => s.garden.inv[sd.id] > 0);
    const empty = f.slots.filter((x) => !x).length;
    html += `<p class="hint">Tap a flower to put it on display (${empty} empty spot${empty === 1 ? '' : 's'}). Tap a displayed flower in the room to take it back. Cows tip extra for their favourites!</p>`;
    html += inv.length ? `<div class="cat-grid">${inv.map((sd) => `<button class="cat fs-inv" data-place="${sd.id}" ${empty ? '' : 'disabled'}>${flowerSVG(sd.id)}<i class="rar-tag" style="background:${RARITY[sd.rarity]}">${sd.rarity}</i>${esc(sd.name)}<br><b>x${s.garden.inv[sd.id]}</b> &middot; ${money(salePrice(s, { id: sd.id, t: 0 }, null).price)}</button>`).join('')}</div>`
      : `<p class="hint"><b>Your Flower Inventory is empty.</b> Grow and harvest flowers on the back patio, then come back to sell them.</p>`;
    html += `<div class="stats"><div>Flowers sold: <b>${f.sold.toLocaleString()}</b></div><div>Flower money: <b>${money(f.earned)}</b></div><div>Customers: <b>${f.served.toLocaleString()}</b></div><div>Favourites: <b>${f.favs.toLocaleString()}</b></div></div>`;
  } else if (tab === 'upgrades') {
    html += FS_UPS.map((u) => { const l = fsLvl(s, u.id); const c = fsCost(u, l);
      return `<div class="row"><div class="grow"><div class="name">${esc(u.name)} <small>Lv ${l}/${u.max}</small></div><div class="sub">${esc(u.what(l))}${l < u.max ? ` &rarr; ${esc(u.what(l + 1))}` : ''}</div></div>
        ${l >= u.max ? '<button class="buy" disabled>Max</button>' : `<button class="buy pink" data-fsup="${u.id}" data-cost="${c}" ${s.money < c ? 'disabled' : ''}>${money(c)}</button>`}</div>`; }).join('');
  } else {
    const grid = (kind, list, owned, cur) => `<div class="cat-grid">${list.map((it) => { const has = owned.includes(it.id);
      return `<button class="cat fs-look ${cur === it.id ? 'sel' : ''}" data-look="${kind}" data-id="${it.id}" ${!has && !it.sticker ? `data-cost="${it.price}"` : ''} ${(!has && it.price && s.money < it.price) || (!has && it.sticker && !lookOpen(s, it)) ? 'disabled' : ''}>
        <span class="fs-swatch ${kind === 'wall' ? 'fw-' : 'ff-'}${it.id}"></span>${esc(it.name)}<br><b>${cur === it.id ? 'In use' : has ? 'Use' : it.sticker ? (lookOpen(s, it) ? 'Free!' : 'Sticker prize') : money(it.price)}</b></button>`; }).join('')}</div>`;
    html += `<div class="swatch-head">Wallpaper</div>${grid('wall', FS_WALLS, f.walls, f.wall)}<div class="swatch-head">Floor</div>${grid('floor', FS_FLOORS, f.floors, f.floor)}
      <p class="hint">Sticker prizes unlock from the Sticker Book: Flower power (wallpaper) and Blooming business (floor).</p>`;
  }
  $('#fsPanel').innerHTML = html;
}

export function bindFlowerShop() {
  $('#fsSlots').addEventListener('click', (e) => {
    const b = e.target.closest('[data-fslot]');
    if (b && takeBack(+b.dataset.fslot)) toast('Back in your Flower Inventory.');
  });
  $('#fsTabs').addEventListener('click', (e) => { const t = e.target.closest('[data-fstab]'); if (t) { tab = t.dataset.fstab; renderFlowerPanel(); } });
  $('#fsPanel').addEventListener('click', (e) => {
    const b = e.target.closest('button');
    if (!b || b.disabled) return;
    const d = b.dataset;
    if (d.place) placeFlower(d.place);
    else if (d.fsup) { if (buyFsUp(d.fsup)) toast('Upgraded!'); }
    else if (d.look) buyLook(d.look, d.id);
  });
}

// Flower customers for the Cowlection.
export function flowerCowlectionHTML(s) {
  const met = s.fshop.met;
  return `<div class="swatch-head">Flower Shop customers</div><p class="hint">Put a customer's favourite flower on display and she tips extra.</p><div class="cow-grid">${FLOWER_COWS.map((c) => { const n = met[c.id] || 0;
    const favs = c.favs.map((id) => esc(seed(id).name)).join(' or ');
    return `<div class="cow-card ${n ? '' : 'unmet'}">${cowSVG(c)}<div class="name">${n ? esc(c.name) : '???'}</div><div class="sub">${n ? `${n} visits. Loves ${favs}. ${esc(c.blurb)}` : `Loves ${favs}`}</div></div>`; }).join('')}</div>`;
}

