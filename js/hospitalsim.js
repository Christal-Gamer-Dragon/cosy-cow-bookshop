// The running of Buttercup Hospital: who is on shift and how tired they are, tidying up, supplies on the shelf,
// the star rating, patients' files, the calves in the nursery and where every room stands. No drawing here.
// Everything catches up from timestamps in ten-minute steps, so the hospital carries on while you are away.
import { STAFF, SKILL_AT, SUPPLIES, SHELF, CRATE, VAN_MINS, ROOMS, MESSES, COMFORTS, isHall } from './hospitaldata.js?v=202612290040';

const TICK = 10 * 60000; const MAX_TICKS = 432; // three days
const DOC_MINS = 30; export const DOC_MAX = 24;
const MESS_AWAY = 6; const MESS_MAX = 9;
const NAP_AT = 12; const UP_AT = 60; export const TIRED = 25;
const rnd = (n) => Math.floor(Math.random() * n);
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

export function simState(h) {
  h.mess = h.mess || []; h.messN = h.messN || 0; h.sup = h.sup || Object.fromEntries(Object.keys(SUPPLIES).map((k) => [k, 8])); h.orders = h.orders || [];
  h.files = h.files || {}; h.rev = h.rev || []; h.calves = h.calves || []; h.born = h.born || 0; h.crew = h.crew || {}; h.paint = h.paint || {};
  for (const m of STAFF) if (h.staff[m.id] && !h.crew[m.id]) h.crew[m.id] = { e: 100, x: 0, s: 'day' };
  if (!h.grid) { h.grid = ['', 'exam', '', '']; for (const r of ROOMS) if (h.rooms[r.id] && r.id !== 'roof') place(h, r.id); h.wardF = 0; }
  if (!h.slots) h.slots = [];
  while (h.slots.length < h.beds.length) h.slots.push([0, 1, 2, 3, 4, 5].find((i) => !h.slots.includes(i)));
  growFloors(h); return h;
}

// ---------- where everything stands ----------
// grid[0] is the space beside the waiting room; after that, three to a floor, going up.
export const MAX_FLOORS = 5;
export const floorsOf = (h) => (h.grid.length - 1) / 3;
export function growFloors(h) { if (h.grid.every(Boolean) && floorsOf(h) < MAX_FLOORS) h.grid.push('', '', ''); }
export function place(h, id, at = -1) {
  let i = at >= 0 && !h.grid[at] ? at : h.grid.findIndex((x, n) => !x && n > 0); if (i < 0) i = h.grid.indexOf('');
  if (i < 0) { h.grid.push('', '', ''); i = h.grid.length - 3; } h.grid[i] = id; growFloors(h);
}

// ---------- the team ----------
export const skillOf = (h, id) => { const x = (h.crew[id] || {}).x || 0; let l = 1; while (l < 5 && x >= SKILL_AT[l]) l++; return l; };
const onShift = (c, t) => { const hr = new Date(t).getHours(); return c.s === 'both' || (c.s === 'night') === (hr >= 18 || hr < 6); };
export const working = (h, id, t = Date.now()) => { const c = h.staff[id] && h.crew[id]; return !!c && !c.nap && onShift(c, t); };
export const speed = (h, id) => ((h.crew[id] || {}).e < TIRED ? 0.5 : 1);

// Catch up to now. nurse(t) does Nurse Poppy's round at time t; pay(n) puts n of Dr Barley's patients in the jar.
export function simulate(h, now, { nurse, pay }) {
  if (!h.simT || h.simT > now) h.simT = now;
  let n = Math.floor((now - h.simT) / TICK); if (n > MAX_TICKS) { h.simT = now - MAX_TICKS * TICK; n = MAX_TICKS; }
  for (let i = 0; i < n; i++) {
    const t = (h.simT += TICK);
    for (const m of STAFF) {
      const c = h.staff[m.id] && h.crew[m.id]; if (!c) continue;
      if (working(h, m.id, t)) { c.e = Math.max(0, c.e - 1); c.x += 1 / 6; if (c.e <= NAP_AT) c.nap = 1; } else { c.e = Math.min(100, c.e + (h.rooms.rest ? 5 : 2.5)); if (c.nap && c.e >= UP_AT) c.nap = 0; }
    }
    if (working(h, 'poppy', t)) nurse(t);
    if (working(h, 'barley', t) && h.jarN < DOC_MAX) { h.docP = (h.docP || 0) + (TICK / 60000 / DOC_MINS) * speed(h, 'barley') * (1 + 0.15 * (skillOf(h, 'barley') - 1)); if (h.docP >= 1) { h.docP -= 1; pay(1); } }
    h.dust = (h.dust || 0) + 1; if (h.dust >= 4) { h.dust = 0; if (h.mess.length < MESS_AWAY) spill(h); }
    if (working(h, 'bramble', t) && h.mess.length) { h.mopP = (h.mopP || 0) + 0.5 * speed(h, 'bramble') * (1 + 0.25 * (skillOf(h, 'bramble') - 1)); if (h.mopP >= 1) { h.mopP -= 1; h.mess.shift(); } }
  }
  // Deliveries, and Fern's own orders.
  let came = false; h.orders = h.orders.filter((o) => { if (now < o.t) return true; h.sup[o.k] = Math.min(shelf(h), h.sup[o.k] + CRATE); came = true; return false; });
  return came;
}

// ---------- tidying ----------
export function spill(h) {
  if (h.mess.length >= MESS_MAX) return; const spots = ['ward', 'waiting', ...h.grid.filter(Boolean)]; const quiet = spots.filter((r) => !h.mess.some((m) => m.r === r));
  const from = quiet.length ? quiet : ['ward', 'waiting']; h.mess.push({ id: (h.messN += 1), r: from[rnd(from.length)], x: Math.round((0.15 + Math.random() * 0.7) * 100) / 100, k: MESSES[rnd(MESSES.length)] });
}
export const cleanOf = (h) => clamp(100 - h.mess.length * 12, 0, 100);

// ---------- supplies ----------
export const shelf = (h) => SHELF * (h.rooms.pharm ? 2 : 1);
export const coming = (h, k) => h.orders.filter((o) => o.k === k).length;
export const canOrder = (h, k) => h.sup[k] + coming(h, k) * CRATE < shelf(h);
export const order = (h, k) => h.orders.push({ k, t: Date.now() + VAN_MINS * 60000 });
export const low = (h) => Object.keys(SUPPLIES).filter((k) => h.sup[k] <= 2 && !coming(h, k));

// ---------- the star rating ----------
export function rating(h) {
  const crew = STAFF.filter((m) => h.staff[m.id]).map((m) => h.crew[m.id].e); const mean = (l, d) => (l.length ? l.reduce((a, b) => a + b, 0) / l.length : d);
  const stock = mean(Object.keys(SUPPLIES).map((k) => clamp(h.sup[k] / 5, 0, 1) * 100), 0);
  const parts = { happy: mean(h.rev, 55), clean: cleanOf(h), team: mean(crew, 60), cosy: clamp(5 + Object.keys(h.rooms).length * 8 + h.grid.filter(isHall).length * 7, 0, 100), stock };
  const score = parts.happy * 0.35 + parts.clean * 0.2 + parts.team * 0.15 + parts.cosy * 0.15 + parts.stock * 0.15;
  return { parts, stars: Math.round((1 + score / 25) * 2) / 2 };
}
export const ratingPay = (h) => 0.9 + (rating(h).stars - 1) * 0.0875; // from 0.9 up to 1.25
export const ratingPatients = (h) => { const r = rating(h).stars; return r >= 5 ? 4 : r >= 4 ? 2 : 0; };

// ---------- patients' files ----------
export const favOf = (id) => { const k = Object.keys(COMFORTS); let n = 7; for (const c of String(id)) n = (n * 31 + c.charCodeAt(0)) % 9973; return k[n % k.length]; };
export function writeFile(h, p, stars) {
  const f = h.files[p.cow] || (h.files[p.cow] = { n: 0, log: [] }); f.n += 1; f.log.unshift({ a: p.a, s: stars, t: Date.now() }); f.log.length = Math.min(6, f.log.length);
}
