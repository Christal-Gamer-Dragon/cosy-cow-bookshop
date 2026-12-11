// The Hay Loft Home Store: 40 store-only pieces in 8 collections. One whole collection is on display
// each day, so every collection comes round once every 8 days. Pieces cost coins and go to Storage.
import { G, save, changed, dayKey } from './game.js?v=202612111717';
import { FURNITURE, SETS } from './data.js?v=202612111717';
import { F2 } from './furniture2.js?v=202612111717';
import { esc, money, ico, openModal, closeModal, toast, confetti } from './ui.js?v=202612111717';
import { play } from './audio.js?v=202612111717';
import { STORE_SETS } from './storeart.js?v=202612111717';

// Register every piece as furniture. Each collection is a set (secret until you buy from it),
// so placing a whole collection upstairs gives the usual set bonus.
for (const set of STORE_SETS) {
  if (!SETS.find((x) => x.id === set.id)) SETS.push({ id: set.id, name: `${set.name} collection`, secret: true });
  for (const [id, name, kind, w, price, svg] of set.items) {
    if (!FURNITURE.find((f) => f.id === id)) FURNITURE.push({ id, name, set: set.id, kind, hearts: 0, w, secret: true, store: true, coins: price });
    F2[id] = svg;
  }
}
export const STORE_COUNT = STORE_SETS.reduce((a, x) => a + x.items.length, 0);

// Days since 1 Jan 2026, in local time, pick today's collection.
function dayIndex(t = Date.now()) {
  const d = new Date(t); const start = new Date(2026, 0, 1);
  // Round, not floor: a daylight-saving day is 23 or 25 hours long.
  return Math.round((new Date(d.getFullYear(), d.getMonth(), d.getDate()) - start) / 86400000);
}
export const showcase = (t = Date.now()) => STORE_SETS[((dayIndex(t) % STORE_SETS.length) + STORE_SETS.length) % STORE_SETS.length];
const owned = (id) => (G.state.apartment.owned[id] || 0) > 0;
export const storeOwned = () => STORE_SETS.reduce((a, set) => a + set.items.filter(([id]) => owned(id)).length, 0);
export const showcaseNew = () => showcase().items.some(([id]) => !owned(id));

// Time until local midnight, when the next collection goes on display.
function timeLeft() {
  const n = new Date(); const end = new Date(n.getFullYear(), n.getMonth(), n.getDate() + 1);
  const mins = Math.max(1, Math.ceil((end - n) / 60000));
  const h = Math.floor(mins / 60); const m = mins % 60;
  return h ? `${h}h ${String(m).padStart(2, '0')}m` : `${m}m`;
}
let storeTimer = 0;

export function openStore() {
  const s = G.state; const today = showcase();
  s.store = s.store || { bought: 0 }; s.store.seen = dayKey(); save();
  const m = openModal(`<h2>🛋️ Hay Loft Home Store</h2>
    <p class="small" style="text-align:center">${STORE_COUNT} pieces you won't find anywhere else, in ${STORE_SETS.length} collections. One whole collection is on display each day.</p>
    <div class="swatch-head">✨ Today: ${today.icon} ${esc(today.name)}</div>
    <div class="store-grid">${today.items.map(([id, name, , , price, svg]) => `<div class="store-item ${owned(id) ? 'owned' : ''}"><div class="store-art">${svg()}</div><b>${esc(name)}</b>
      ${owned(id) ? '<span class="secret-tag">Owned ✓</span>' : `<button class="buy" data-sbuy="${id}" data-cost="${price}" ${s.money < price ? 'disabled' : ''}>${ico('coin')} ${money(price)}</button>`}</div>`).join('')}</div>
    <p class="small store-timer" style="text-align:center">🕛 Next collection in <b id="storeLeft">${timeLeft()}</b> (resets at midnight)</p>
    <div class="swatch-head">📖 Catalogue: ${storeOwned()} of ${STORE_COUNT} collected</div>
    <div class="store-cols">${STORE_SETS.map((set) => { const n = set.items.filter(([id]) => owned(id)).length; return `<div class="store-col ${set === today ? 'today' : ''}"><b>${set.icon} ${esc(set.name)}</b>
      <div class="store-slots">${set.items.map(([id, name, , , , svg]) => `<span class="store-slot ${owned(id) ? 'got' : set === today ? 'sil' : 'q'}" title="${esc(name)}">${owned(id) || set === today ? svg() : '?'}</span>`).join('')}</div><small>${n} of ${set.items.length}${set === today ? ' · on display today' : ''}</small></div>`; }).join('')}</div>
    <p class="hint" style="text-align:center">Pieces go to your apartment Storage. Place a whole collection upstairs for a set bonus.</p>
    <div class="btns"><button class="pill" id="storeClose">Close</button></div>`);
  m.querySelector('#storeClose').onclick = closeModal;
  m.querySelectorAll('[data-sbuy]').forEach((b) => { b.onclick = () => buy(b.dataset.sbuy); });
  // Keep the countdown live, and swap in the new collection if midnight passes while the store is open.
  clearInterval(storeTimer);
  storeTimer = setInterval(() => {
    const el = m.querySelector('#storeLeft');
    if (!el || !m.isConnected) { clearInterval(storeTimer); return; }
    if (showcase() !== today) { clearInterval(storeTimer); openStore(); return; }
    el.textContent = timeLeft();
  }, 15000);
}

function buy(id) {
  const s = G.state; const f = FURNITURE.find((x) => x.id === id);
  if (!f || owned(id) || s.money < f.coins || !showcase().items.some(([x]) => x === id)) return;
  s.money -= f.coins;
  s.apartment.owned[id] = 1;
  s.secrets = s.secrets || {}; s.secrets[f.set] = s.secrets[f.set] || Date.now();
  s.store = s.store || { bought: 0 }; s.store.bought += 1;
  play('yay'); confetti(25);
  save(); changed('money'); changed('apartment');
  openStore();
  toast(`<b>${esc(f.name)}</b> is in your apartment Storage!`, 3000);
}
