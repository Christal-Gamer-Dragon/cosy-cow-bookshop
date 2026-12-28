// The room designer: a full-screen editor for one hotel room. Tap anything in the room to change it: drag
// a piece to move it, pull its corner to resize it, or slide the bed along the wall. Tapping the walls,
// floor, window, lamp or bed opens its choices. Anything you don't own yet can be tried on first: it shows
// in the room, with what it does for the style stars, and nothing is paid until you press Buy. Every
// change can be undone. A room whose look goes together earns style stars, and every style star makes
// stays there pay more (four or more also make reviews better).
import { G, save, changed, dayKey } from './game.js?v=202612280034';
import { esc, money, ico, toast, confetti } from './ui.js?v=202612280034';
import { play } from './audio.js?v=202612280034';
import { hs, redrawHotel, roomInfo, ALL_THEMES, themeOf } from './hotel.js?v=202612280034';
import { WIDE, DEEP, SPREAD, floorSpot, bedLayout, bedLayoutsFor, bedThumb, curtainThumb, wallThumb } from './hotelart.js?v=202612280034';
import { sweetWon, sweetToStorage } from './sweetprizes.js?v=202612280034';
import { hotelSeason } from './hotelseason.js?v=202612280034';
import { STYLES, THEME_STYLE, CATS, ITEMS, itemOf, MAX_ITEMS, FLOORS, floorOf, BED_FRAMES, BEDDING, CURTAINS, CURTAIN_COLORS, LIGHTING, SETS, roomStyle, STYLE_PAY, itemThumb } from './hoteldecor.js?v=202612280034';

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
const payTxt = (n) => `+${Math.round(STYLE_PAY * 100 * (n - 1))}% pay`;
const SIZE = { min: 0.7, max: 1.6, step: 0.15 };
const UNDO_MAX = 30;

const I = (body) => `<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="#6b4a3f" stroke-width="1.6" stroke-linejoin="round" stroke-linecap="round">${body}</svg>`;
const TABS = [
  ['shop', 'Furniture', I('<path d="M5 12 V8 q0 -3 3 -3 h8 q3 0 3 3 v4" fill="#ffb3cf"/><path d="M3 11.5 q3 -1.5 3.5 2.5 h11 q.5 -4 3.5 -2.5 q1 3 -1 6.500 H4 q-2 -3.500 -1 -6.500Z" fill="#ffd6e5"/><path d="M6 18 v2 M18 18 v2"/>')],
  ['walls', 'Walls', I('<rect x="4" y="4" width="16" height="16" rx="2" fill="#dff4ff"/><path d="M9 4 V20 M15 4 V20" stroke="#8fc7e6"/><path d="M4 16.500 H20"/><rect x="4" y="4" width="16" height="16" rx="2"/>')],
  ['floor', 'Floor', I('<path d="M7 6 H17 L22 19 H2Z" fill="#e8c9a3"/><path d="M10.300 6 L8.500 19 M13.700 6 L15.500 19 M4.800 12 H19.200"/>')],
  ['bed', 'Bed', I('<path d="M3 5 V20 M21 13 V20"/><rect x="3" y="11.500" width="18" height="5.500" rx="1.500" fill="#9fdcc4"/><rect x="4.500" y="8.500" width="6" height="4" rx="1.500" fill="#fff"/>')],
  ['curtains', 'Window', I('<rect x="5" y="5" width="14" height="14" rx="1" fill="#cfeefb"/><path d="M12 5 V19"/><path d="M4 4 h5 q0 9 -4 16 h-1Z M20 4 h-5 q0 9 4 16 h1Z" fill="#ffb3cf"/><path d="M2.500 4 h19"/>')],
  ['light', 'Light', I('<path d="M12 2 V7"/><path d="M8.500 7 h7 l3.500 7 H5Z" fill="#ffe08a"/><path d="M10 14.500 q2 3 4 0" fill="#fff"/><path d="M6.500 18 l-1 2 M12 19 v2.500 M17.500 18 l1 2" stroke="#f2b632"/>')],
  ['sets', 'Looks', I('<path d="M10 3 q1 6 7 7 q-6 1 -7 7 q-1 -6 -7 -7 q6 -1 7 -7Z" fill="#ffe08a"/><path d="M18 14 q.500 3 3 3.500 q-2.500 .500 -3 3.500 q-.500 -3 -3 -3.500 q2.500 -.500 3 -3.500Z" fill="#ffc4d6"/>')],
];
const ACT = {
  undo: I('<path d="M8 5 L4 9 L8 13"/><path d="M4 9 H14 q6 0 6 5 q0 5 -6 5 H9"/>'),
  flip: I('<path d="M12 3 V21" stroke-dasharray="2 2.500"/><path d="M9 7 V17 L3 17Z" fill="#ffb3cf"/><path d="M15 7 V17 L21 17Z" fill="#fff"/>'),
  front: I('<rect x="4" y="4" width="11" height="11" rx="2" fill="#fff"/><rect x="9" y="9" width="11" height="11" rx="2" fill="#ffb3cf"/>'),
  back: I('<rect x="9" y="9" width="11" height="11" rx="2" fill="#ffb3cf"/><rect x="4" y="4" width="11" height="11" rx="2" fill="#fff"/>'),
  store: I('<path d="M4 9 H20 V19 q0 1 -1 1 H5 q-1 0 -1 -1Z" fill="#f2c9a3"/><path d="M4 9 L6.500 4 H17.500 L20 9Z" fill="#e6b184"/><path d="M12 11 v5 M9.500 13.800 L12 16.300 L14.500 13.800"/>'),
  grip: I('<path d="M8 16 L16 8 M11 8 h5 v5 M13 16 H8 v-5"/>'),
};

let el = null; let slot = null; let onDone = null; let lastStars = 1;
let sel = null; // the piece being changed: its place in the room's list, or 'bed'
let tab = 'shop'; let cat = 'seating';
let trial = null; // something being tried on: { name, cost, look, item?, set? }. Never saved until bought.
let undo = [];
const room = () => hs().rooms.find((r) => r.slot === slot);
// The room as it looks on screen, with whatever is being tried on.
const shown = () => { const r = room(); if (!trial) return r; return { ...r, ...(trial.look || {}), items: trial.item ? [...r.items, trial.item] : (trial.look && trial.look.items) || r.items }; };
const isNew = () => !!(trial && trial.item && sel === room().items.length);

// ---------- undo ----------
const LOOK = ['theme', 'floor', 'frame', 'bedding', 'curtain', 'light', 'bedLay', 'bedAt'];
const snap = () => { const r = room(); return JSON.stringify({ look: Object.fromEntries(LOOK.map((k) => [k, r[k]])), items: r.items }); };
function remember(before = snap()) { if (undo[undo.length - 1] !== before) undo.push(before); if (undo.length > UNDO_MAX) undo.shift(); }
const tally = (items) => items.reduce((t, x) => { t[x.id] = (t[x.id] || 0) + 1; return t; }, {});
function stepBack() {
  if (trial) { stopTrying(); return; }
  if (!undo.length) return;
  const r = room(); const d = dz(hs()); const was = JSON.parse(undo.pop());
  // pieces only ever move between the room and storage, so nothing bought is lost
  const now = tally(r.items); const then = tally(was.items); let put = 0;
  for (const id of new Set([...Object.keys(now), ...Object.keys(then)])) {
    const n = (d.store[id] || 0) + (now[id] || 0) - (then[id] || 0);
    if ((now[id] || 0) > (then[id] || 0)) put++;
    if (n > 0) d.store[id] = n; else delete d.store[id];
  }
  for (const k of LOOK) { if (k === 'theme' && r.guest) continue; if (was.look[k] === undefined) delete r[k]; else r[k] = was.look[k]; }
  r.items = was.items; sel = null; play('tap'); save(); drawAll();
  if (put) toast('↩️ Undone. What you bought is safe in storage.');
}

// ---------- open and close ----------
export function openDesigner(s0, done) {
  slot = s0; onDone = done || null; sel = null; tab = 'shop'; cat = 'seating'; trial = null; undo = [];
  const r = room(); if (!r) return;
  const d = dz(hs()); r.items = r.items || []; sweetToStorage(G.state, d);
  // old saves: the fish bowl became the fish tank
  for (const x of hs().rooms) for (const it of x.items || []) if (it.id === 'fishbowl') it.id = 'aquarium';
  if (d.store.fishbowl) { d.store.aquarium = (d.store.aquarium || 0) + d.store.fishbowl; delete d.store.fishbowl; }
  if (Object.keys(d.store).some((id) => itemOf(id))) cat = 'mine';
  lastStars = roomStyle(r).stars;
  el = document.createElement('div'); el.className = 'sv-dz';
  el.innerHTML = `<div class="sv-dz-top"><button class="pill small" id="dzDone">‹ Done</button><div class="sv-dz-title" id="dzTitle"></div><button class="sv-dz-undo" id="dzUndo" aria-label="Undo">${ACT.undo}</button><span class="sv-dz-coins" id="dzCoins"></span></div>
    <div class="sv-dz-stage"><div class="sv-dz-room" id="dzRoom"><div id="dzArt"></div><div class="sv-dz-frame" id="dzFrame" hidden><button class="sv-dz-grip" aria-label="Drag to resize">${ACT.grip}</button></div></div><span class="sv-dz-tip" id="dzTip"></span></div>
    <button class="sv-dz-meter" id="dzMeter"></button>
    <div class="sv-dz-panel" id="dzPanel"></div>
    <div class="sv-dz-buy" id="dzBuy" hidden></div>
    <div class="sv-dz-tabs" id="dzTabs">${TABS.map(([id, n, i]) => `<button data-tab="${id}">${i}<span>${n}</span></button>`).join('')}</div>`;
  document.body.appendChild(el);
  // pieces left poking through a wall by an older, smaller room are nudged back in
  for (const it of r.items) keepIn(it);
  el.querySelector('#dzDone').onclick = closeDesigner;
  el.querySelector('#dzUndo').onclick = stepBack;
  el.querySelector('#dzMeter').onclick = explainStyle;
  el.querySelector('#dzTabs').onclick = (e) => { const b = e.target.closest('[data-tab]'); if (b) { play('tap'); goTab(b.dataset.tab); } };
  el.querySelector('#dzPanel').onclick = onPanel;
  el.querySelector('#dzBuy').onclick = (e) => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.buy) buyTrial(); else stopTrying(); };
  wireRoom();
  drawAll();
}
export function closeDesigner() {
  if (!el) return; trial = null; el.remove(); el = null; undo = []; save(); redrawHotel(true);
  const f = onDone; onDone = null; if (f) f();
}
function goTab(t) { tab = t; sel = t === 'bed' ? 'bed' : null; trial = null; drawAll(); }
function explainStyle() {
  const st = roomStyle(shown()); const S = STYLES[st.style];
  toast(`${S.icon} This room leans <b>${esc(S.name.toLowerCase())}</b>. Its best 8 pieces score 2 points each if they match that style and 1 if they don't, and matching walls, floor and bed frame add more. Look for the <b>+</b> on each card.`, 5200);
}

// ---------- drawing ----------
function drawAll() { drawRoom(); drawTop(); drawPanel(); drawBuy(); }
function drawRoom() {
  const L = shown(); const n = L.items.length;
  el.querySelector('#dzArt').innerHTML = roomInfo(room()).art({ ...decoOf(L), theme: L.theme, guest: '', wide: true, clean: true, night: false, vx: 0, vy: 0 });
  drawFrame();
  const tip = el.querySelector('#dzTip'); tip.hidden = sel != null || !!trial;
  tip.textContent = n ? `Tap anything to change it · ${n}/${MAX_ITEMS} pieces` : 'Tap the walls, floor, bed or window, or add a piece below';
}
// How far a piece reaches from the middle of its foot, measured once from its drawing (leaving out soft glows).
const boxes = {};
function boxOf(id) {
  if (boxes[id]) return boxes[id];
  const x = itemOf(id); const holder = document.createElement('div');
  holder.style.cssText = 'position:absolute;left:0;top:0;width:100px;height:100px;visibility:hidden;pointer-events:none';
  holder.innerHTML = `<svg viewBox="-50 -50 100 100" width="100" height="100">${x.art(0, 0, x.colors[0])}</svg>`;
  el.appendChild(holder);
  let l = 0; let t = 0; let r = 0; let b = 0;
  holder.querySelectorAll('path,rect,circle,ellipse').forEach((n) => { if (n.getAttribute('opacity')) return; const q = n.getBBox(); l = Math.min(l, q.x); t = Math.min(t, q.y); r = Math.max(r, q.x + q.width); b = Math.max(b, q.y + q.height); });
  holder.remove();
  return (boxes[id] = { l: l - 0.6, t: t - 0.6, r: r + 0.6, b: b + 0.6 });
}
// A piece's box on the picture (0 to 100 across, 0 to WIDE.H down).
function onScreen(it) {
  const x = itemOf(it.id); const q = boxOf(it.id); const s = it.s || 1;
  const p = x.wall || it.y <= 64 ? { x: WIDE.L + it.x * WIDE.K, y: WIDE.T + it.y * WIDE.K, k: WIDE.K } : floorSpot(it);
  const k = p.k * s; const l = it.f ? -q.r : q.l; const r = it.f ? -q.l : q.r;
  return { x: p.x + l * k, y: p.y + q.t * k, w: (r - l) * k, h: (q.b - q.t) * k };
}
function bedBox() {
  const L = shown(); const B = bedLayout(L.type, L.bedLay, L.bedAt, { bed: '#ffffff' });
  return { x: WIDE.L + B.x0 * WIDE.K, y: WIDE.T + 26 * WIDE.K, w: (B.x1 - B.x0) * WIDE.K, h: 38 * WIDE.K };
}
function drawFrame() {
  const f = el.querySelector('#dzFrame'); f.hidden = sel == null; if (sel == null) return;
  const b = sel === 'bed' ? bedBox() : onScreen(shown().items[sel]);
  f.classList.toggle('bed', sel === 'bed');
  f.style.left = `${b.x - 1}%`; f.style.width = `${b.w + 2}%`; f.style.top = `${(b.y - 1) / WIDE.H * 100}%`; f.style.height = `${(b.h + 2) / WIDE.H * 100}%`;
}
function drawTop() {
  const r = room(); const info = roomInfo(r); const st = roomStyle(r); const now = roomStyle(shown()); const S = STYLES[now.style];
  el.querySelector('#dzTitle').innerHTML = `<b>${esc(info.typeName)}</b><span class="sv-dz-stars">${starsTxt(now.stars)}</span>`;
  el.querySelector('#dzCoins').innerHTML = `${ico('coin')} ${money(G.state.money)}`;
  el.querySelector('#dzUndo').disabled = !undo.length && !trial;
  const pct = now.next ? Math.min(100, Math.round(100 * now.score / now.next)) : 100;
  const tip = now.stars >= 5 ? 'A perfect room!' : `${now.next - now.score} more for ${now.stars + 1}★`;
  el.querySelector('#dzMeter').innerHTML = `<span class="sv-dz-style">${S.icon} ${esc(S.name)}</span><span class="sv-dz-bar"><i style="width:${pct}%"></i></span><small>${tip}</small><span class="sv-dz-pay">${payTxt(now.stars)}</span>`;
  if (trial) return;
  if (st.stars > lastStars) { play('yay'); confetti(60); toast(`✨ ${'★'.repeat(st.stars)} style! Stays in this room now pay ${Math.round(STYLE_PAY * 100 * (st.stars - 1))}% more${st.stars >= 4 ? ', and guests write better reviews' : ''}.`, 3500); }
  lastStars = st.stars;
}
function drawBuy() {
  const box = el.querySelector('#dzBuy'); box.hidden = !trial; if (!trial) return;
  const a = roomStyle(room()).stars; const b = roomStyle(shown()).stars; const short = G.state.money < trial.cost;
  const does = b !== a ? `${a}★ → ${b}★ style, ${payTxt(b)}` : trial.set ? 'The pieces here now go to storage' : 'Trying it on. Nothing is paid yet';
  box.innerHTML = `<div><b>${esc(trial.name)}</b><small>${does}</small></div><button class="pill small" data-no="1">Not now</button><button class="buy" data-buy="1" ${short ? 'disabled' : ''}>${trial.cost ? `${ico('coin')} ${money(trial.cost)}` : 'Use it'}</button>`;
}

// ---------- moving things in the room ----------
// Keeps a piece inside the room: between the side walls (the floor gets wider towards you), under the
// ceiling, and off the very front edge.
function keepIn(it) {
  const x = itemOf(it.id); if (!x) return;
  const q = boxOf(it.id); const s = it.s || 1; const l = (it.f ? -q.r : q.l) * s; const r = (it.f ? -q.l : q.r) * s;
  if (x.wall) it.y = clamp(it.y, Math.min(54, 1 - q.t * s), 54);
  else it.y = clamp(it.y, 62, 62 + DEEP - 5);
  const t = it.y > 64 ? (it.y - 62) / DEEP : 0; const g = 1 + 2 * SPREAD * t / 100;
  const lo = -SPREAD * t - l * g + 1; const hi = 100 + SPREAD * t - r * g - 1;
  it.x = lo > hi ? 50 : clamp(it.x, lo, hi);
  it.x = Math.round(it.x * 2) / 2; it.y = Math.round(it.y * 2) / 2;
}
const setSize = (it, s) => { it.s = Math.round(clamp(s, SIZE.min, SIZE.max) * 100) / 100; if (it.s === 1) delete it.s; keepIn(it); };

function wireRoom() {
  const box = el.querySelector('#dzRoom'); let drag = null; let raf = 0;
  const at = (e) => { const b = el.querySelector('#dzArt').getBoundingClientRect(); const px = (e.clientX - b.left) / b.width * 100; const py = (e.clientY - b.top) / b.height * WIDE.H; return { px, py, x: (px - WIDE.L) / WIDE.K, y: (py - WIDE.T) / WIDE.K }; };
  const inside = (b, p, pad) => p.px >= b.x - pad && p.px <= b.x + b.w + pad && p.py >= b.y - pad && p.py <= b.y + b.h + pad;
  // the piece under your finger: the one being changed first, then what you touched, then the nearest small one
  const find = (e, p, items) => {
    if (typeof sel === 'number' && items[sel] && inside(onScreen(items[sel]), p, 2)) return sel;
    const g = e.target.closest && e.target.closest('[data-i]'); if (g) return +g.dataset.i;
    let best = -1; let bd = 9;
    items.forEach((it, i) => { if (!itemOf(it.id)) return; const b = onScreen(it); if (!inside(b, p, 2.5)) return; const d = Math.hypot(b.x + b.w / 2 - p.px, b.y + b.h / 2 - p.py); if (d < bd) { bd = d; best = i; } });
    return best;
  };
  box.addEventListener('pointerdown', (e) => {
    if (drag) return;
    const p = at(e); const items = shown().items; e.preventDefault(); box.setPointerCapture(e.pointerId);
    drag = { id: e.pointerId, before: snap(), p0: p, moved: false };
    if (e.target.closest('.sv-dz-grip') && typeof sel === 'number') {
      const b = onScreen(items[sel]); const cx = b.x + b.w / 2; const cy = b.y + b.h / 2;
      Object.assign(drag, { kind: 'size', i: sel, s0: items[sel].s || 1, cx, cy, d0: Math.max(3, Math.hypot(p.px - cx, p.py - cy)) }); return;
    }
    const i = find(e, p, items);
    if (i >= 0) {
      const it = items[i]; Object.assign(drag, { kind: 'piece', i, ox: it.x - p.x, oy: it.y - p.y });
      if (sel !== i) { if (trial) trial = null; sel = i; play('tap'); drawAll(); }
      return;
    }
    const hit = e.target.closest('[data-hit]'); drag.hit = hit ? hit.dataset.hit : 'walls';
    if (drag.hit === 'walls' && inside(bedBox(), p, 0)) drag.hit = 'bed'; // the gaps around the bed count as the bed
    if (drag.hit === 'bed' && !isNew()) { const L = shown(); drag.kind = 'bed'; drag.dx = bedLayout(L.type, L.bedLay, L.bedAt, { bed: '#ffffff' }).dx; }
  });
  box.addEventListener('pointermove', (e) => {
    if (!drag || e.pointerId !== drag.id) return; const p = at(e);
    if (!drag.moved && Math.hypot(p.px - drag.p0.px, p.py - drag.p0.py) < 1.2) return;
    const L = shown(); const it = L.items[drag.i];
    if (drag.kind === 'piece') { it.x = p.x + drag.ox; it.y = p.y + drag.oy; keepIn(it); }
    else if (drag.kind === 'size') setSize(it, drag.s0 * Math.hypot(p.px - drag.cx, p.py - drag.cy) / drag.d0);
    else if (drag.kind === 'bed') {
      if (sel !== 'bed') { sel = 'bed'; tab = 'bed'; trial = null; drawAll(); }
      const r = room(); r.bedAt = Math.round((drag.dx + p.x - drag.p0.x) * 2) / 2; r.bedAt = bedLayout(r.type, r.bedLay, r.bedAt, { bed: '#ffffff' }).dx;
    } else return;
    drag.moved = true;
    if (!raf) raf = requestAnimationFrame(() => { raf = 0; if (el) drawRoom(); });
  });
  const end = (e) => {
    if (!drag || e.pointerId !== drag.id) return; const g = drag; drag = null;
    if (g.moved) { if (!isNew()) remember(g.before); save(); drawAll(); return; }
    if (g.kind === 'piece' || g.kind === 'size' || e.type === 'pointercancel') return;
    // a tap on the room itself: let go of the piece, or open what was tapped
    if (typeof sel === 'number') { if (isNew()) return; sel = null; drawAll(); return; }
    if (g.hit === 'comfort') { toast('✦ That came with this room\'s comfy extras, so it stays where it is.'); return; }
    play('tap'); goTab(g.hit);
  };
  box.addEventListener('pointerup', end); box.addEventListener('pointercancel', end);
}

// ---------- changing a piece ----------
function act(a) {
  const r = room(); const it = shown().items[sel]; if (!it) return; const x = itemOf(it.id); const d = dz(hs());
  if (a === 'off') { sel = null; play('tap'); drawAll(); return; }
  const fresh = isNew(); if (!fresh) remember();
  const toEnd = (last) => { if (fresh) return; r.items.splice(sel, 1); if (last) r.items.push(it); else r.items.unshift(it); sel = last ? r.items.length - 1 : 0; };
  if (a === 'flip') { it.f = !it.f; keepIn(it); }
  else if (a === 'smaller') setSize(it, (it.s || 1) - SIZE.step);
  else if (a === 'bigger') setSize(it, (it.s || 1) + SIZE.step);
  // forward and back step a piece from behind the bed, to the wall, to out on the floor
  else if (a === 'front') { if (it.b) { it.b = false; toEnd(true); } else if (x.wall) toEnd(true); else { it.y = it.y <= 64 ? 67 : it.y + 5; keepIn(it); } }
  else if (a === 'back') { if (x.wall) toEnd(false); else if (it.y > 64) { it.y = it.y - 5 <= 64 ? 62 : it.y - 5; keepIn(it); } else { it.b = true; toEnd(false); } }
  else if (a === 'store') { r.items.splice(sel, 1); d.store[it.id] = (d.store[it.id] || 0) + 1; sel = null; cat = 'mine'; tab = 'shop'; toast('📦 Put away in your storage. Use it in any room for free.'); }
  play('tap'); save(); drawAll();
}
function pieceHTML() {
  const it = shown().items[sel]; const x = itemOf(it.id); const c = it.c || x.colors[0]; const s = it.s || 1; const S = STYLES[x.style];
  const where = x.wall ? 'On the wall' : it.b ? 'Behind the bed' : it.y <= 64 ? 'Against the wall' : 'Out on the floor';
  return `<div class="sv-dz-phead"><div><b>${esc(x.name)}</b><small>${S.icon} ${S.name} · ${where}</small></div>${isNew() ? '' : '<button class="pill small" data-act="off">✓ Done</button>'}</div>
    <div class="sv-dz-colors">${x.colors.map((k) => `<button class="${k === c ? 'on' : ''}" data-col="${k}" aria-label="Colour">${itemThumb(x, k)}</button>`).join('')}</div>
    <div class="sv-dz-size"><b>Size</b><button data-act="smaller" aria-label="Smaller" ${s <= SIZE.min ? 'disabled' : ''}>−</button><span><i style="width:${Math.round((s - SIZE.min) / (SIZE.max - SIZE.min) * 100)}%"></i></span><button data-act="bigger" aria-label="Bigger" ${s >= SIZE.max ? 'disabled' : ''}>+</button></div>
    <div class="sv-dz-acts"><button data-act="flip">${ACT.flip}Flip</button><button data-act="back" ${it.b ? 'disabled' : ''}>${ACT.back}Back</button><button data-act="front">${ACT.front}Forward</button>${isNew() ? '' : `<button data-act="store">${ACT.store}Put away</button>`}</div>`;
}

// ---------- trying on and buying ----------
function stopTrying() { const wasNew = isNew(); trial = null; if (wasNew) sel = null; play('tap'); drawAll(); }
function tryOn(t) { trial = t; if (sel !== 'bed' || t.set) sel = null; play('tap'); drawRoom(); drawTop(); drawPanel(true); drawBuy(); }
// A new piece starts in the emptiest of a few good spots.
function spotFor(x) {
  const spots = x.wall ? [[20, 28], [50, 24], [80, 28], [34, 30], [66, 30], [10, 40]] : [[50, 92], [18, 86], [82, 86], [32, 100], [68, 100], [6, 63], [94, 63]];
  const near = room().items.filter((it) => !!(itemOf(it.id) || {}).wall === !!x.wall);
  const room4 = ([a, b]) => Math.min(99, ...near.map((it) => Math.hypot(it.x - a, it.y - b)));
  return spots.map((p, i) => [p, room4(p) - i * 0.01]).sort((a, b) => b[1] - a[1])[0][0];
}
function newPiece(x) { const [a, b] = spotFor(x); const it = { id: x.id, x: a, y: b, c: x.colors[0] }; keepIn(it); return it; }
function pick(x) {
  const r = room(); const d = dz(hs());
  if (r.items.length >= MAX_ITEMS) { toast(`This room has ${MAX_ITEMS} pieces already. Tap one and put it away first.`); return; }
  if (d.store[x.id]) { // already yours
    trial = null; remember(); d.store[x.id] -= 1; if (!d.store[x.id]) delete d.store[x.id];
    r.items.push(newPiece(x)); sel = r.items.length - 1; play('yay'); save(); drawAll(); return;
  }
  trial = { name: x.name, cost: x.cost, item: newPiece(x) }; sel = r.items.length; play('tap'); drawAll();
}
function buyTrial() {
  const s = G.state; const t = trial; const r = room(); const d = dz(hs()); if (!t) return;
  if (t.set) { applySet(t.set); return; }
  if (s.money < t.cost) { toast('Not quite enough coins yet.'); return; }
  if (t.look && t.look.theme && r.guest) { stopTrying(); toast('The wallpaper can change once the guest checks out.'); return; }
  remember(); s.money -= t.cost; changed('money'); trial = null;
  if (t.item) { r.items.push(t.item); sel = r.items.length - 1; } else { t.own(d, r); Object.assign(r, t.look); }
  play('yay'); save(); drawAll();
}
// Choosing a finish: yours goes straight on, anything else is tried on first.
function choose(look, name, cost, own) {
  if (cost) { tryOn({ name, cost, look, own }); return; }
  trial = null; remember(); Object.assign(room(), look); play('tap'); save(); drawRoom(); drawTop(); drawPanel(true); drawBuy();
}

// ---------- the choices below the room ----------
const wearing = (k) => shown()[k];
function drawPanel(stay) {
  const P = el.querySelector('#dzPanel'); const top = stay ? P.scrollTop : 0;
  const cats = P.querySelector('.sv-dz-cats'); const left = cats ? cats.scrollLeft : 0;
  el.querySelectorAll('#dzTabs [data-tab]').forEach((b) => b.classList.toggle('on', b.dataset.tab === tab));
  P.innerHTML = typeof sel === 'number' ? pieceHTML() : tabHTML();
  P.scrollTop = top; const c2 = P.querySelector('.sv-dz-cats'); if (c2) c2.scrollLeft = left;
}
function tabHTML() {
  const s = G.state; const r = room(); const d = dz(hs(s)); const base = roomStyle(r).score;
  // how many style points a change is worth in this room
  const gain = (look) => { const n = roomStyle({ ...r, ...look }).score - base; return n ? `<i class="sv-dz-pt ${n < 0 ? 'less' : ''}" title="Style points">${n > 0 ? '+' : '−'}${Math.abs(n)}</i>` : ''; };
  const card = (attr, pic, name, o) => `<button class="sv-dz-card ${o.on ? 'on' : ''}" ${attr} ${o.off ? 'disabled' : ''}><span class="sv-dz-pic">${pic}</span><b>${esc(name)}</b><small>${o.on && !o.trying ? '✓ In the room' : o.own ? 'Yours' : o.note ? o.note : o.cost ? `${ico('coin')} ${money(o.cost)}` : 'Free'}</small>${o.on && !o.trying ? '' : o.gain || ''}</button>`;
  const seg = (attr, list, now) => `<div class="sv-dz-seg">${list.map(([id, n]) => `<button ${attr}="${id}" class="${now === id ? 'on' : ''}">${n}</button>`).join('')}</div>`;
  const swatches = (attr, list, now, auto) => `<div class="sv-dz-swatches">${list.map((c) => `<button class="sv-sw ${(now || '') === c ? 'on' : ''} ${c ? '' : 'auto'}" ${attr}="${c}" style="--c:${c || auto}" aria-label="${c ? 'Colour' : 'Match the room'}"></button>`).join('')}</div>`;
  const bed0 = r.bedding || themeOf(wearing('theme')).bed; const info = roomInfo(r);
  if (tab === 'shop') {
    const mine = Object.keys(d.store).filter((id) => d.store[id] && itemOf(id)); const n = mine.reduce((a, id) => a + d.store[id], 0);
    const list = cat === 'mine' ? mine.map(itemOf) : ITEMS.filter((x) => x.cat === cat && (!x.sweet || sweetWon(s, x))).sort((a, b) => (d.store[b.id] ? 1 : 0) - (d.store[a.id] ? 1 : 0));
    return `<div class="sv-dz-cats"><button data-cat="mine" class="${cat === 'mine' ? 'on' : ''}">📦 Yours${n ? ` ${n}` : ''}</button>${CATS.map(([id, i, nm]) => `<button data-cat="${id}" class="${cat === id ? 'on' : ''}">${i} ${nm}</button>`).join('')}</div>
      ${list.length ? `<div class="sv-dz-grid">${list.map((x) => card(`data-item="${x.id}"`, itemThumb(x), x.name, { own: 0, note: d.store[x.id] ? `Yours ×${d.store[x.id]}` : '', cost: x.cost, gain: gain({ items: [...r.items, { id: x.id }] }) })).join('')}</div>`
    : '<p class="sv-dz-note">Nothing in storage yet. Pieces you put away wait here, free to use in any room.</p>'}`;
  }
  if (tab === 'walls') {
    return `${r.guest ? '<p class="sv-dz-note">The wallpaper can change once the guest checks out.</p>' : ''}<div class="sv-dz-grid">${ALL_THEMES.map((T) => { const own = (r.owned || [r.theme]).includes(T.id); const away = T.season && T.season !== hotelSeason() && !own; const shut = T.sweet && !own && !sweetWon(s, T); return card(`data-th="${T.id}"`, wallThumb(T), T.name, { on: wearing('theme') === T.id, trying: r.theme !== T.id, own, off: !!r.guest || away || shut, note: away ? `In ${T.season}` : shut ? `★ ${T.sweet} at the bay café` : '', cost: T.cost, gain: gain({ theme: T.id }) }); }).join('')}</div>`;
  }
  if (tab === 'floor') {
    const pic = (F) => `<span class="sv-dz-fl" style="--f:${F.fill};--l:${F.line}" data-k="${F.check ? 'check' : F.grid ? 'grid' : F.soft ? (F.stars ? 'stars' : 'soft') : 'boards'}"></span>`;
    return `<div class="sv-dz-grid">${FLOORS.map((F) => card(`data-floor="${F.id}"`, pic(F), F.name, { on: floorOf(wearing('floor')).id === F.id, trying: floorOf(r.floor).id !== F.id, own: d.floors.includes(F.id), cost: F.cost, gain: gain({ floor: F.id }) })).join('')}</div>`;
  }
  if (tab === 'bed') {
    const fr = wearing('frame') || 'wood';
    return `<div class="sv-dz-two"><div><div class="sv-dz-sub">Beds</div>${seg('data-lay', bedLayoutsFor(r.type), r.bedLay || '')}</div><div><div class="sv-dz-sub">Where <small>or drag it</small></div>${seg('data-at', [['left', 'Left'], ['middle', 'Middle'], ['right', 'Right']], r.bedAt || '')}</div></div>
      <div class="sv-dz-sub">Bedding</div>${swatches('data-bedding', BEDDING, r.bedding, themeOf(wearing('theme')).bed)}
      <div class="sv-dz-sub">Frame</div><div class="sv-dz-grid">${BED_FRAMES.map((B) => card(`data-frame="${B.id}"`, bedThumb('single', undefined, B.id, bed0), B.name, { on: fr === B.id, trying: (r.frame || 'wood') !== B.id, own: d.frames.includes(B.id), cost: B.cost, gain: gain({ frame: B.id }) })).join('')}</div>`;
  }
  if (tab === 'curtains') {
    const cu = r.curtain || {}; const on = (wearing('curtain') || {}).id || 'drapes';
    return `<div class="sv-dz-sub">Colour</div>${swatches('data-cc', CURTAIN_COLORS, cu.color, bed0)}
      <div class="sv-dz-sub">Style</div><div class="sv-dz-grid">${CURTAINS.map((C) => card(`data-cur="${C.id}"`, curtainThumb({ id: C.id, color: cu.color || bed0 }, info.seaView, themeOf(r.theme), hotelSeason()), C.name, { on: on === C.id, trying: (cu.id || 'drapes') !== C.id, own: d.curtains.includes(C.id), cost: C.cost })).join('')}</div>`;
  }
  const mini = (o) => info.art({ ...decoOf(r), guest: '', vx: 0, vy: 0, wide: true, clean: true, night: false, ...o });
  if (tab === 'light') return `<div class="sv-dz-grid two">${LIGHTING.map((X) => card(`data-light="${X.id}"`, mini({ light: X.id }), X.name, { on: (wearing('light') || '') === X.id, trying: (r.light || '') !== X.id, own: d.lights.includes(X.id), cost: X.cost, gain: gain({ light: X.id }) })).join('')}</div>`;
  return `<p class="sv-dz-note">A whole look in one go. You only pay for what you don't own yet.</p><div class="sv-dz-grid two">${SETS.map((X) => { const look = setLook(X); if (r.guest) look.theme = r.theme; const c = setCost(X); return card(`data-set="${X.id}"`, mini(look), X.name, { on: !!(trial && trial.set === X), trying: true, note: c ? '' : 'All yours', cost: c, gain: gain(look) }); }).join('')}</div>`;
}
function onPanel(e) {
  const b = e.target.closest('button'); if (!b || b.disabled) return; const v = b.dataset; const r = room(); const d = dz(hs());
  const yours = (list, id, cost) => (list.includes(id) ? 0 : cost);
  if (v.act) act(v.act);
  else if (v.col) { const it = shown().items[sel]; if (!isNew()) remember(); it.c = v.col; play('tap'); save(); drawAll(); }
  else if (v.cat) { cat = v.cat; play('tap'); drawPanel(); }
  else if (v.item) pick(itemOf(v.item));
  else if (v.th) {
    if (r.guest) return; const T = themeOf(v.th); const own = r.owned || (r.owned = [r.theme]);
    if (!own.includes(T.id) && ((T.season && T.season !== hotelSeason()) || (T.sweet && !sweetWon(G.state, T)))) return;
    choose({ theme: T.id }, T.name, yours(own, T.id, T.cost), () => own.push(T.id));
  } else if (v.floor) { const F = floorOf(v.floor); choose({ floor: F.id }, F.name, yours(d.floors, F.id, F.cost), () => d.floors.push(F.id)); }
  else if (v.frame) { const B = BED_FRAMES.find((x) => x.id === v.frame); choose({ frame: B.id }, B.name, yours(d.frames, B.id, B.cost), () => d.frames.push(B.id)); }
  else if (v.cur) { const C = CURTAINS.find((x) => x.id === v.cur); choose({ curtain: { ...(r.curtain || {}), id: C.id } }, C.name, yours(d.curtains, C.id, C.cost), () => d.curtains.push(C.id)); }
  else if (v.light != null) { const X = LIGHTING.find((x) => x.id === v.light); choose({ light: X.id }, X.name, yours(d.lights, X.id, X.cost), () => d.lights.push(X.id)); }
  else if (v.bedding != null) choose({ bedding: v.bedding });
  else if (v.cc != null) choose({ curtain: { ...(r.curtain || { id: 'drapes' }), color: v.cc } });
  else if (v.lay != null) choose({ bedLay: v.lay });
  else if (v.at) choose({ bedAt: r.bedAt === v.at ? '' : v.at });
  else if (v.set) { const X = SETS.find((x) => x.id === v.set); const look = setLook(X); if (r.guest) look.theme = r.theme; tryOn({ name: X.name, cost: setCost(X), look, set: X }); }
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
  const s = G.state; const r = room(); const d = dz(hs(s)); const c = setCost(X);
  if (s.money < c) { toast(`The ${esc(X.name)} set needs ${money(c)}.`); return; }
  remember(); trial = null; s.money -= c; changed('money');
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
