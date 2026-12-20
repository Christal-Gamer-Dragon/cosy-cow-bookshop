// The Hay Loft Home Store: store-only pieces in 10 collections. One whole collection is on display
// each day, so every collection comes round once every 10 days. Pieces cost coins and go to Storage.
import { G, save, changed, dayKey } from './game.js?v=202612200220';
import { FURNITURE, SETS } from './data.js?v=202612200220';
import { F2 } from './furniture2.js?v=202612200220';
import { esc, money, ico, openModal, closeModal, toast, confetti } from './ui.js?v=202612200220';
import { play } from './audio.js?v=202612200220';
import { STORE_SETS } from './storeart.js?v=202612200220';
import { DINER_SETS } from './dinersets.js?v=202612200220';

// Register every piece as furniture. Each collection is a set (secret until you buy from it),
// so placing a whole collection upstairs gives the usual set bonus.
// The Cosy diner and Parlour collections take their turn in the daily rotation like the rest.
const ALL_SETS = [...STORE_SETS, ...DINER_SETS];
const isNew = (set) => DINER_SETS.includes(set);
for (const set of ALL_SETS) {
  if (!SETS.find((x) => x.id === set.id)) SETS.push({ id: set.id, name: `${set.name} collection`, secret: true });
  for (const [id, name, kind, w, price, svg] of set.items) {
    if (!FURNITURE.find((f) => f.id === id)) FURNITURE.push({ id, name, set: set.id, kind, hearts: 0, w, secret: true, store: true, coins: price });
    F2[id] = svg;
  }
}
export const STORE_COUNT = ALL_SETS.reduce((a, x) => a + x.items.length, 0);

// Days since 1 Jan 2026, in local time, pick today's collection.
function dayIndex(t = Date.now()) {
  const d = new Date(t); const start = new Date(2026, 0, 1);
  // Round, not floor: a daylight-saving day is 23 or 25 hours long.
  return Math.round((new Date(d.getFullYear(), d.getMonth(), d.getDate()) - start) / 86400000);
}
export const showcase = (t = Date.now()) => ALL_SETS[((dayIndex(t) % ALL_SETS.length) + ALL_SETS.length) % ALL_SETS.length];
const tomorrow = () => showcase(Date.now() + 86400000);
const owned = (id) => (G.state.apartment.owned[id] || 0) > 0;
export const storeOwned = () => ALL_SETS.reduce((a, set) => a + set.items.filter(([id]) => owned(id)).length, 0);
export const showcaseNew = () => showcase().items.some(([id]) => !owned(id));
const onDisplay = (id) => showcase().items.some(([x]) => x === id);
const itemCard = (s, [id, name, , , price, svg]) => `<div class="store-item ${owned(id) ? 'owned' : ''}"><div class="store-art">${svg()}</div><b>${esc(name)}</b>
      ${owned(id) ? '<span class="secret-tag">Owned ✓</span>' : `<button class="buy" data-sbuy="${id}" data-cost="${price}" ${s.money < price ? 'disabled' : ''}>${ico('coin')} ${money(price)}</button>`}</div>`;

// Time until local midnight, when the next collection goes on display.
function timeLeft() {
  const n = new Date(); const end = new Date(n.getFullYear(), n.getMonth(), n.getDate() + 1);
  const mins = Math.max(1, Math.ceil((end - n) / 60000));
  const h = Math.floor(mins / 60); const m = mins % 60;
  return h ? `${h}h ${String(m).padStart(2, '0')}m` : `${m}m`;
}
let storeTimer = 0;

// keepScroll: stay where you were in the list (after buying something), instead of jumping to the top.
export function openStore({ keepScroll = false } = {}) {
  const s = G.state; const today = showcase(); const next = tomorrow();
  const prev = keepScroll ? (document.getElementById('modal') || {}).scrollTop || 0 : 0;
  s.store = s.store || { bought: 0 }; s.store.seen = dayKey(); save();
  const m = openModal(`<h2>🛋️ Hay Loft Home Store</h2>
    <p class="small store-intro" style="text-align:center">Cosy pieces you can only find here. A new collection goes on display every day at midnight, so pop back tomorrow for the next one.</p>
    <div class="store-today-card"><span>On display today</span><b>${today.icon} ${esc(today.name)}${isNew(today) ? ' <i class="store-new">New</i>' : ''}</b><small>Tomorrow: ${next.icon} ${esc(next.name)}</small></div>
    <div class="swatch-head">✨ Today: ${today.icon} ${esc(today.name)}</div>
    <div class="store-grid">${today.items.map((it) => itemCard(s, it)).join('')}</div>
    <p class="small store-timer" style="text-align:center">🕛 Next collection in <b id="storeLeft">${timeLeft()}</b> (resets at midnight)</p>
    <div class="swatch-head">📖 Catalogue: ${storeOwned()} of ${STORE_COUNT} collected</div>
    <div class="store-cols">${ALL_SETS.map((set) => { const n = set.items.filter(([id]) => owned(id)).length; const out = set === today; return `<div class="store-col ${out ? 'today' : ''}"><b>${set.icon} ${esc(set.name)}</b>
      <div class="store-slots">${set.items.map(([id, name, , , , svg]) => `<span class="store-slot ${owned(id) ? 'got' : out ? 'sil' : 'q'}" title="${esc(name)}">${owned(id) || out ? svg() : '?'}</span>`).join('')}</div><small>${n} of ${set.items.length}${set === today ? ' · on display today' : set === next ? ' · out tomorrow' : ''}</small></div>`; }).join('')}</div>
    <p class="hint" style="text-align:center">Pieces go to your apartment Storage. Place a whole collection in your home for a set bonus.</p>
    <div class="btns"><button class="pill" id="storeClose">Close</button></div>`);
  m.querySelector('#storeClose').onclick = closeModal;
  m.querySelectorAll('[data-sbuy]').forEach((b) => { b.onclick = () => buy(b.dataset.sbuy); });
  if (prev) m.scrollTop = prev;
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
  if (!f || owned(id) || s.money < f.coins || !onDisplay(id)) return;
  s.money -= f.coins;
  s.apartment.owned[id] = 1;
  s.secrets = s.secrets || {}; s.secrets[f.set] = s.secrets[f.set] || Date.now();
  s.store = s.store || { bought: 0 }; s.store.bought += 1;
  play('yay'); confetti(25);
  save(); changed('money'); changed('apartment');
  openStore({ keepScroll: true });
  toast(`<b>${esc(f.name)}</b> is in your apartment Storage!`, 3000);
}
