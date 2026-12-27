// The room designer: a full-screen editor for one hotel room. Drag pieces around the room, tap one to
// recolour it, flip it, make it bigger or smaller, bring it forward, tuck it behind the bed or put it in
// storage. Below, a catalogue of furniture by kind, the hotel's storage, wallpaper, floors, bed frames
// and bedding, curtains, lighting and ready-made sets. A room whose look goes together earns style stars,
// and every style star makes stays there pay more (four or more also make reviews better).
import { G, save, changed, dayKey } from './game.js?v=202612270552';
import { esc, money, ico, toast, confetti } from './ui.js?v=202612270552';
import { play } from './audio.js?v=202612270552';
import { hs, redrawHotel, roomInfo, ALL_THEMES, themeOf } from './hotel.js?v=202612270552';
import { WIDE, bedLayoutsFor } from './hotelart.js?v=202612270552';
import { sweetWon, sweetToStorage } from './sweetprizes.js?v=202612270552';
import { HS, hotelSeason } from './hotelseason.js?v=202612270552';
import { STYLES, THEME_STYLE, CATS, ITEMS, itemOf, MAX_ITEMS, FLOORS, floorOf, BED_FRAMES, BEDDING, CURTAINS, CURTAIN_COLORS, LIGHTING, SETS, roomStyle, STYLE_PAY, itemThumb } from './hoteldecor.js?v=202612270552';

const FRAME_ICON = { wood: '🪵', white: '🤍', canopy: '👑', velvet: '💜', cloud: '☁️', driftwood: '🐚', leafy: '🌿', racecar: '🏎️' };
const CURTAIN_ICON = { drapes: '🪟', tied: '🎀', blinds: '🟰', shutters: '🚪', none: '⬜' };
const TABS = [['shop', '🛋️', 'Shop'], ['store', '📦', 'Storage'], ['walls', '🎨', 'Walls'], ['floor', '🪵', 'Floor'], ['bed', '🛏️', 'Bed'], ['curtains', '🪟', 'Curtains'], ['light', '💡', 'Lights'], ['sets', '✨', 'Sets']];
const SIZES = [0.7, 0.85, 1, 1.15, 1.3, 1.5];

// What the hotel owns for decorating, kept across all its rooms.
export function dz(h) {
  if (!h.dz) {
    h.dz = { floors: ['oak'], frames: ['wood'], curtains: ['drapes', 'none'], lights: [''], store: {}, rotd: '' };
    for (const r of h.rooms) for (const l of r.lights || []) if (!h.dz.lights.includes(l)) h.dz.lights.push(l);
  }
  return h.dz;
}
// Everything roomArt needs to draw a room's design.
export const decoOf = (r) => ({ items: r.items, light: r.light, floor: r.floor, frame: r.frame, bedding: r.bedding, curtain: r.curtain, bedLay: r.bedLay, bedAt: r.bedAt });
export const petFriendly = (r) => (r.items || []).some((x) => (itemOf(x.id) || {}).pet);
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const starsTxt = (n) => '★'.repeat(n) + '<i>' + '★'.repeat(5 - n) + '</i>';

let el = null; let slot = null; let sel = null; let tab = 'shop'; let cat = 'seating'; let onDone = null; let lastStars = 1;
const room = () => hs().rooms.find((r) => r.slot === slot);

export function openDesigner(s0, done) {
  slot = s0; onDone = done || null; sel = null; tab = 'shop';
  const r = room(); if (!r) return;
  const d = dz(hs()); r.items = r.items || []; sweetToStorage(G.state, d);
  // old saves: the fish bowl became the fish tank
  for (const x of hs().rooms) for (const it of x.items || []) if (it.id === 'fishbowl') it.id = 'aquarium';
  if (d.store.fishbowl) { d.store.aquarium = (d.store.aquarium || 0) + d.store.fishbowl; delete d.store.fishbowl; }
  lastStars = roomStyle(r).stars;
  el = document.createElement('div'); el.className = 'sv-dz';
  el.innerHTML = `<div class="sv-dz-top"><button class="pill small" id="dzDone">‹ Done</button><div class="sv-dz-title" id="dzTitle"></div><span class="sv-dz-coins" id="dzCoins"></span></div>
    <div class="sv-dz-stage"><div class="sv-dz-room" id="dzRoom"></div><span class="sv-dz-tip" id="dzTip"></span></div>
    <div class="sv-dz-bar2" id="dzBar"></div>
    <div class="sv-dz-tabs" id="dzTabs">${TABS.map(([id, i, n]) => `<button data-tab="${id}"><span>${i}</span>${n}</button>`).join('')}</div>
    <div class="sv-dz-panel" id="dzPanel"></div>`;
  document.body.appendChild(el);
  el.querySelector('#dzDone').onclick = closeDesigner;
  el.querySelector('#dzTabs').onclick = (e) => { const b = e.target.closest('[data-tab]'); if (!b) return; tab = b.dataset.tab; play('tap'); drawPanel(); };
  wireRoom();
  drawAll();
}
export function closeDesigner() {
  if (!el) return; el.remove(); el = null; save(); redrawHotel(true);
  const f = onDone; onDone = null; if (f) f();
}

function drawAll() { drawRoom(); drawTool(); drawTop(); drawPanel(); }
function drawRoom() {
  const r = room(); el.querySelector('#dzRoom').innerHTML = roomInfo(r).art({ sel, guest: '', wide: true, clean: true, night: false, vx: 0, vy: 0 });
  const tip = el.querySelector('#dzTip'); tip.textContent = sel != null ? '' : r.items.length ? `👆 Tap a piece to change it · ${r.items.length}/${MAX_ITEMS}` : '👇 Pick a piece below to start'; tip.hidden = sel != null;
}
function drawTop() {
  const r = room(); const info = roomInfo(r); const st = roomStyle(r); const S = STYLES[st.style];
  el.querySelector('#dzTitle').innerHTML = `<b>${esc(info.typeName)}${info.seaView ? ' 🌊' : ''}</b><span class="sv-dz-stars">${starsTxt(st.stars)}</span>`;
  el.querySelector('#dzCoins').innerHTML = `${ico('coin')} ${money(G.state.money)}`;
  const pct = st.next ? Math.round(100 * st.score / st.next) : 100;
  const tip = st.stars >= 5 ? 'A perfect five-star room!' : `${st.next - st.score} more points for ${'★'.repeat(st.stars + 1)} · ${S.name.toLowerCase()} pieces count double`;
  if (sel == null) el.querySelector('#dzBar').innerHTML = `<div class="sv-dz-meter"><span class="sv-dz-style">${S.icon} ${esc(S.name)} style</span><span class="sv-dz-bar"><i style="width:${Math.min(100, pct)}%"></i></span><span class="sv-dz-pay">+${Math.round(STYLE_PAY * 100 * (st.stars - 1))}% pay${st.stars >= 4 ? ' · ½★ reviews' : ''}</span><small>${tip}</small></div>`;
  if (st.stars > lastStars) { play('yay'); confetti(60); toast(`✨ ${'★'.repeat(st.stars)} style! Stays in this room now pay ${Math.round(STYLE_PAY * 100 * (st.stars - 1))}% more${st.stars >= 4 ? ', and guests write better reviews' : ''}.`, 3500); }
  lastStars = st.stars;
}
function drawTool() {
  const r = room(); const box = el.querySelector('#dzBar');
  const it = sel != null ? r.items[sel] : null; const x = it && itemOf(it.id);
  if (!x) { sel = null; drawTop(); return; }
  const c = it.c || x.colors[0];
  box.innerHTML = `<div class="sv-dz-toolcard"><div class="sv-dz-sel"><b>${esc(x.name)}</b><span class="sv-dz-chip">${STYLES[x.style].icon} ${STYLES[x.style].name}</span><span class="sv-dz-swatches">${x.colors.map((k) => `<button class="sv-sw ${k === c ? 'on' : ''}" data-col="${k}" style="--c:${k}"></button>`).join('')}</span></div>
    <div class="sv-dz-acts">
      <button data-act="flip" title="Flip">↔️</button>
      <button data-act="smaller" title="Smaller" ${(it.s || 1) <= SIZES[0] ? 'disabled' : ''}>➖</button>
      <button data-act="bigger" title="Bigger" ${(it.s || 1) >= SIZES[SIZES.length - 1] ? 'disabled' : ''}>➕</button>
      <button data-act="front" title="In front of the others">⬆️</button>
      <button data-act="back" title="Behind the others">⬇️</button>
      ${x.wall ? '' : `<button data-act="bed" class="${it.b ? 'on' : ''}" title="Behind the bed">🛏️</button>`}
      <button data-act="store" title="Put in storage">📦</button>
      <button data-act="off" title="Done with this piece">✔️</button>
    </div></div>`;
  box.querySelectorAll('[data-col]').forEach((b) => { b.onclick = () => { it.c = b.dataset.col; play('tap'); changedRoom(); }; });
  box.querySelectorAll('[data-act]').forEach((b) => { b.onclick = () => act(b.dataset.act); });
}
function act(a) {
  const h = hs(); const r = room(); const it = r.items[sel]; if (!it) return;
  const si = SIZES.indexOf(it.s || 1);
  if (a === 'flip') it.f = !it.f;
  else if (a === 'smaller') it.s = SIZES[Math.max(0, si - 1)];
  else if (a === 'bigger') it.s = SIZES[Math.min(SIZES.length - 1, si + 1)];
  else if (a === 'front') { r.items.splice(sel, 1); r.items.push(it); sel = r.items.length - 1; }
  else if (a === 'back') { r.items.splice(sel, 1); r.items.unshift(it); sel = 0; }
  else if (a === 'bed') it.b = !it.b;
  else if (a === 'store') { r.items.splice(sel, 1); const d = dz(h); d.store[it.id] = (d.store[it.id] || 0) + 1; sel = null; toast(`📦 Put away in storage. Use it in any room for free.`); }
  else if (a === 'off') sel = null;
  play('tap'); changedRoom();
}
function changedRoom() { save(); drawRoom(); drawTool(); drawTop(); if (tab === 'store' || tab === 'shop') drawPanel(); }

// Tap to pick a piece, drag to move it. Pointer positions are turned into the back wall's 100 x 62 grid.
function wireRoom() {
  const box = el.querySelector('#dzRoom'); let drag = null;
  const at = (e) => { const b = box.getBoundingClientRect(); const px = (e.clientX - b.left) / b.width * 100; const py = (e.clientY - b.top) / b.height * 78; return { x: (px - WIDE.L) / WIDE.K, y: (py - WIDE.T) / WIDE.K }; };
  box.addEventListener('pointerdown', (e) => {
    const r = room(); const p = at(e); let best = -1; let bd = 20;
    r.items.forEach((it, i) => { const x = itemOf(it.id); if (!x) return; const s = (it.s || 1) * (it.y > 64 ? 1 + (it.y - 64) * 0.012 : 1); const d = Math.hypot(it.x - p.x, it.y - (x.wall ? 8 : 12) * s - p.y) / s; if (d <= bd) { bd = d; best = i; } });
    if (best < 0) { if (sel != null) { sel = null; drawRoom(); drawTool(); } return; }
    e.preventDefault(); box.setPointerCapture(e.pointerId);
    const it = r.items[best]; drag = { i: best, ox: it.x - p.x, oy: it.y - p.y, moved: false };
    if (sel !== best) { sel = best; play('tap'); drawRoom(); drawTool(); }
  });
  box.addEventListener('pointermove', (e) => {
    if (!drag) return; const r = room(); const it = r.items[drag.i]; const x = itemOf(it.id); const p = at(e);
    it.x = Math.round(clamp(p.x + drag.ox, 4, 96)); it.y = Math.round(x.wall ? clamp(p.y + drag.oy, 14, 54) : clamp(p.y + drag.oy, 56, 88));
    drag.moved = true; drawRoom();
  });
  const end = () => { if (!drag) return; const m = drag.moved; drag = null; if (m) { save(); drawTop(); } };
  box.addEventListener('pointerup', end); box.addEventListener('pointercancel', end);
}

// Put a piece in the room, bought or out of storage, and pick it up ready to move.
function place(x, fromStore) {
  const s = G.state; const h = hs(s); const r = room(); const d = dz(h);
  if (r.items.length >= MAX_ITEMS) { toast(`This room has ${MAX_ITEMS} pieces already. Put one in storage first.`); return false; }
  if (fromStore) { if (!d.store[x.id]) return false; d.store[x.id] -= 1; if (!d.store[x.id]) delete d.store[x.id]; }
  else { if (s.money < x.cost) { toast('Not quite enough coins yet.'); return false; } s.money -= x.cost; changed('money'); }
  const n = r.items.length;
  r.items.push({ id: x.id, x: 20 + ((n * 23) % 60), y: x.wall ? 26 : 62, c: x.colors[0] });
  sel = r.items.length - 1; play('yay'); save(); drawRoom(); drawTool(); drawTop(); drawPanel();
  return true;
}
const owned = (list, id) => list.includes(id);
function buy(list, id, cost) {
  const s = G.state; if (owned(list, id)) return true;
  if (s.money < cost) { toast('Not quite enough coins yet.'); return false; }
  s.money -= cost; changed('money'); list.push(id); play('yay'); return true;
}
const priceTag = (own, on, cost) => (on ? 'In use' : own ? 'Use' : cost ? money(cost) : 'Free');

function drawPanel() {
  const s = G.state; const h = hs(s); const r = room(); const d = dz(h); const P = el.querySelector('#dzPanel');
  el.querySelectorAll('#dzTabs [data-tab]').forEach((b) => b.classList.toggle('on', b.dataset.tab === tab));
  const nStore = Object.values(d.store).reduce((a, b) => a + b, 0);
  el.querySelector('[data-tab="store"]').innerHTML = `<span>📦</span>Storage${nStore ? ` <em>${nStore}</em>` : ''}`;
  let html = '';
  if (tab === 'shop') {
    html = `<div class="sv-dz-cats">${CATS.map(([id, i, n]) => `<button data-cat="${id}" class="${cat === id ? 'on' : ''}">${i} ${n}</button>`).join('')}</div>
      <div class="sv-dz-grid">${ITEMS.filter((x) => x.cat === cat && (!x.sweet || sweetWon(s, x))).map((x) => `<button class="sv-dz-card" data-buy="${x.id}" ${s.money < x.cost ? 'data-poor="1"' : ''}>${itemThumb(x)}<b>${esc(x.name)}</b><small>${STYLES[x.style].icon} ${ico('coin')} ${money(x.cost)}</small>${d.store[x.id] ? `<em>${d.store[x.id]} stored</em>` : ''}</button>`).join('')}</div>`;
  } else if (tab === 'store') {
    const ids = Object.keys(d.store).filter((id) => d.store[id] && itemOf(id));
    html = ids.length ? `<p class="sv-dz-note">Pieces you've put away. Placing them is free, in any room.</p><div class="sv-dz-grid">${ids.map((id) => { const x = itemOf(id); return `<button class="sv-dz-card" data-place="${id}">${itemThumb(x)}<b>${esc(x.name)}</b><small>${STYLES[x.style].icon} Free</small><em>×${d.store[id]}</em></button>`; }).join('')}</div>`
      : '<p class="sv-dz-note">Storage is empty. Tap a piece in a room and press 📦 to put it away here, then bring it out in another room.</p>';
  } else if (tab === 'walls') {
    const g = r.guest;
    html = `${g ? '<p class="sv-dz-note">The wallpaper can change once the guest checks out.</p>' : ''}<div class="sv-dz-grid">${ALL_THEMES.map((T) => { const own = (r.owned || [r.theme]).includes(T.id); const on = r.theme === T.id; const away = T.season && T.season !== hotelSeason() && !own; const shut = T.sweet && !own && !sweetWon(s, T); const S = STYLES[THEME_STYLE[T.id] || 'cosy']; return `<button class="sv-dz-card sv-dz-wall ${on ? 'on' : ''}" data-th="${T.id}" style="--wall:${T.wall};--wall2:${T.wall2}" ${(g && !on) || away || shut ? 'disabled' : ''}><span class="sv-dz-wp">${T.icon}</span><b>${esc(T.name)}</b><small>${S.icon} ${away ? `${HS[T.season].icon} In ${HS[T.season].name.toLowerCase()}` : shut ? `★ ${T.sweet} at the bay café` : priceTag(own, on, T.cost)}</small></button>`; }).join('')}</div>`;
  } else if (tab === 'floor') {
    html = `<div class="sv-dz-grid">${FLOORS.map((F) => { const on = floorOf(r.floor).id === F.id; return `<button class="sv-dz-card ${on ? 'on' : ''}" data-floor="${F.id}"><span class="sv-dz-fl" style="--f:${F.fill};--l:${F.line}" data-k="${F.check ? 'check' : F.grid ? 'grid' : F.soft ? (F.stars ? 'stars' : 'soft') : 'boards'}"></span><b>${esc(F.name)}</b><small>${STYLES[F.style].icon} ${priceTag(owned(d.floors, F.id), on, F.cost)}</small></button>`; }).join('')}</div>`;
  } else if (tab === 'bed') {
    const fr = r.frame || 'wood';
    const LAY_ICON = { '': '🛏️', single: '🛌', bunk: '🪜' };
    html = `<div class="sv-dz-sub">How the beds fit <small>free</small></div><div class="sv-dz-grid">${bedLayoutsFor(r.type).map(([id, n]) => `<button class="sv-dz-card ${(r.bedLay || '') === id ? 'on' : ''}" data-lay="${id}"><span class="sv-dz-wp">${LAY_ICON[id]}</span><b>${esc(n)}</b><small>${id === 'bunk' ? 'Saves room' : id === 'single' ? 'Saves room' : 'The usual'}</small></button>`).join('')}</div>
      <div class="sv-dz-cats sv-dz-where">${[['left', '⬅️ Left'], ['middle', '⏺️ Middle'], ['right', 'Right ➡️']].map(([id, n]) => `<button data-at="${id}" class="${(r.bedAt || '') === id ? 'on' : ''}">${n}</button>`).join('')}</div>
      <div class="sv-dz-sub">Bedding</div><div class="sv-dz-swatches big">${BEDDING.map((c) => `<button class="sv-sw ${(r.bedding || '') === c ? 'on' : ''} ${c ? '' : 'auto'}" data-bedding="${c}" style="--c:${c || themeOf(r.theme).bed}" title="${c ? '' : 'Match the wallpaper'}"></button>`).join('')}</div>
      <div class="sv-dz-sub">Bed frame</div><div class="sv-dz-grid">${BED_FRAMES.map((B) => `<button class="sv-dz-card ${fr === B.id ? 'on' : ''}" data-frame="${B.id}"><span class="sv-dz-wp">${FRAME_ICON[B.id]}</span><b>${esc(B.name)}</b><small>${STYLES[B.style].icon} ${priceTag(owned(d.frames, B.id), fr === B.id, B.cost)}</small></button>`).join('')}</div>`;
  } else if (tab === 'curtains') {
    const cu = r.curtain || {};
    html = `<div class="sv-dz-sub">Colour</div><div class="sv-dz-swatches big">${CURTAIN_COLORS.map((c) => `<button class="sv-sw ${(cu.color || '') === c ? 'on' : ''} ${c ? '' : 'auto'}" data-cc="${c}" style="--c:${c || (r.bedding || themeOf(r.theme).bed)}"></button>`).join('')}</div>
      <div class="sv-dz-sub">Style</div><div class="sv-dz-grid">${CURTAINS.map((C) => { const on = (cu.id || 'drapes') === C.id; return `<button class="sv-dz-card ${on ? 'on' : ''}" data-cur="${C.id}"><span class="sv-dz-wp">${CURTAIN_ICON[C.id]}</span><b>${esc(C.name)}</b><small>${priceTag(owned(d.curtains, C.id), on, C.cost)}</small></button>`; }).join('')}</div>`;
  } else if (tab === 'light') {
    html = `<div class="sv-dz-grid">${LIGHTING.map((L) => { const on = (r.light || '') === L.id; return `<button class="sv-dz-card ${on ? 'on' : ''}" data-light="${L.id}"><span class="sv-dz-wp">${L.icon}</span><b>${esc(L.name)}</b><small>${priceTag(owned(d.lights, L.id), on, L.cost)}</small></button>`; }).join('')}</div>`;
  } else if (tab === 'sets') {
    html = `<p class="sv-dz-note">A whole look in one go. You only pay for what you don't own yet; the pieces in the room now go to storage.</p><div class="sv-dz-sets">${SETS.map((X) => { const c = setCost(X); return `<button class="sv-dz-set" data-set="${X.id}">${roomInfo(r).art({ ...setLook(X), theme: r.guest ? r.theme : X.theme, guest: '', vx: 0, vy: 0, wide: true, clean: true, night: false })}<b>${STYLES[X.style].icon} ${esc(X.name)}</b><small>${c ? `${ico('coin')} ${money(c)}` : 'All owned: free'}</small></button>`; }).join('')}</div>`;
  }
  P.innerHTML = html; P.scrollTop = 0;
  P.onclick = (e) => {
    const b = e.target.closest('button'); if (!b || b.disabled) return;
    const s2 = G.state; const h2 = hs(s2); const r2 = room(); const d2 = dz(h2);
    if (b.dataset.cat) { cat = b.dataset.cat; play('tap'); drawPanel(); return; }
    if (b.dataset.buy) { place(itemOf(b.dataset.buy), false); return; }
    if (b.dataset.place) { place(itemOf(b.dataset.place), true); return; }
    if (b.dataset.th) {
      if (r2.guest) return; const T = themeOf(b.dataset.th); r2.owned = r2.owned || [r2.theme];
      if (!r2.owned.includes(T.id)) { if ((T.season && T.season !== hotelSeason()) || (T.sweet && !sweetWon(s2, T))) return; if (s2.money < T.cost) { toast('Not quite enough coins yet.'); return; } s2.money -= T.cost; r2.owned.push(T.id); changed('money'); play('yay'); }
      r2.theme = T.id;
    } else if (b.dataset.floor) { const F = floorOf(b.dataset.floor); if (!buy(d2.floors, F.id, F.cost)) return; r2.floor = F.id; }
    else if (b.dataset.frame) { const B = BED_FRAMES.find((x) => x.id === b.dataset.frame); if (!buy(d2.frames, B.id, B.cost)) return; r2.frame = B.id; }
    else if (b.dataset.bedding != null) r2.bedding = b.dataset.bedding;
    else if (b.dataset.lay != null) r2.bedLay = b.dataset.lay;
    else if (b.dataset.at) r2.bedAt = r2.bedAt === b.dataset.at ? '' : b.dataset.at;
    else if (b.dataset.cur) { const C = CURTAINS.find((x) => x.id === b.dataset.cur); if (!buy(d2.curtains, C.id, C.cost)) return; r2.curtain = { ...(r2.curtain || {}), id: C.id }; }
    else if (b.dataset.cc != null) r2.curtain = { ...(r2.curtain || { id: 'drapes' }), color: b.dataset.cc };
    else if (b.dataset.light != null) { const L = LIGHTING.find((x) => x.id === b.dataset.light); if (!buy(d2.lights, L.id, L.cost)) return; r2.light = L.id; }
    else if (b.dataset.set) { applySet(SETS.find((x) => x.id === b.dataset.set)); return; }
    else return;
    play('tap'); save(); drawRoom(); drawTop(); drawPanel();
  };
}

// What a set looks like in this room, and what it would cost to buy what's missing.
const setLook = (X) => ({ theme: X.theme, floor: X.floor, frame: X.frame, bedding: X.bedding, curtain: { id: X.curtain[0], color: X.curtain[1] }, light: X.light, items: X.items.map(([id, x, y, ci]) => ({ id, x, y, c: itemOf(id).colors[ci % itemOf(id).colors.length] })) });
function setCost(X) {
  const h = hs(); const r = room(); const d = dz(h); let c = 0;
  const T = themeOf(X.theme); if (!(r.owned || [r.theme]).includes(T.id) && !r.guest) c += T.cost;
  if (!d.floors.includes(X.floor)) c += floorOf(X.floor).cost;
  if (!d.frames.includes(X.frame)) c += BED_FRAMES.find((f) => f.id === X.frame).cost;
  if (!d.curtains.includes(X.curtain[0])) c += CURTAINS.find((f) => f.id === X.curtain[0]).cost;
  if (!d.lights.includes(X.light)) c += LIGHTING.find((f) => f.id === X.light).cost;
  const have = { ...d.store }; for (const it of r.items) have[it.id] = (have[it.id] || 0) + 1;
  for (const [id] of X.items) { if (have[id]) have[id] -= 1; else c += itemOf(id).cost; }
  return c;
}
function applySet(X) {
  const s = G.state; const h = hs(s); const r = room(); const d = dz(h); const c = setCost(X);
  if (s.money < c) { toast(`The ${esc(X.name)} set needs ${money(c)}.`); return; }
  s.money -= c; changed('money');
  for (const it of r.items) d.store[it.id] = (d.store[it.id] || 0) + 1;
  r.items = [];
  for (const [id] of X.items) if (d.store[id]) { d.store[id] -= 1; if (!d.store[id]) delete d.store[id]; }
  const look = setLook(X);
  r.items = look.items; r.floor = X.floor; r.frame = X.frame; r.bedding = X.bedding; r.curtain = look.curtain; r.light = X.light;
  for (const [list, id] of [[d.floors, X.floor], [d.frames, X.frame], [d.curtains, X.curtain[0]], [d.lights, X.light]]) if (!list.includes(id)) list.push(id);
  if (!r.guest) { r.owned = r.owned || [r.theme]; if (!r.owned.includes(X.theme)) r.owned.push(X.theme); r.theme = X.theme; }
  sel = null; play('yay'); confetti(50); save(); drawAll();
  toast(`✨ The ${esc(X.name)} look is in!${r.guest ? ' (The wallpaper can change once the guest checks out.)' : ''}`);
}

// Room of the day in the Gazette: the best-styled room. It earns hearts once a day if it has 3+ style stars.
export const ROTD_HEARTS = 5;
export function roomOfDay(s) {
  const h = hs(s); const d = dz(h);
  const best = h.rooms.map((r) => ({ r, st: roomStyle(r) })).sort((a, b) => b.st.score - a.st.score || a.r.slot - b.r.slot)[0];
  if (!best) return null;
  let prize = 0;
  if (best.st.stars >= 3 && d.rotd !== dayKey()) { d.rotd = dayKey(); s.hearts += ROTD_HEARTS; changed('hearts'); prize = ROTD_HEARTS; save(); }
  return { ...best, prize };
}
