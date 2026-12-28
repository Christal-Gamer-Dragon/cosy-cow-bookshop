// The running of the Clover spa: herbs growing under the dome, towels in the wash, who is worn out, the lotus
// rating, the guest book and which room stands where. No drawing here.
// Everything catches up from timestamps in ten-minute steps, so the spa carries on while you are away.
import { STAFF, SKILL_AT, HERBS, GROW_MINS, PICK, HERB_MAX, TOWELS, WASH_MINS, ROOMS, DECOR, SCENTS, SOUNDS, LIGHTS, LOTUS_AT } from './spadata.js?v=202612281921';

const MIN = 60000; const TICK = 10 * MIN; const MAX_TICKS = 432; // three days
const GUEST_MINS = 30; export const JAR_MAX = 24;
const NAP_AT = 12; const UP_AT = 60; export const TIRED = 25;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

export function simState(h) {
  h.rooms = h.rooms || {}; h.rooms.face = h.rooms.face || 1; h.rooms.bath = h.rooms.bath || 1;
  h.grid = h.grid || ['face', 'bath', '']; h.paint = h.paint || {}; h.decor = h.decor || {}; h.staff = h.staff || {}; h.crew = h.crew || {};
  h.herbs = h.herbs || Object.fromEntries(Object.keys(HERBS).map((k) => [k, 5])); h.pots = h.pots || ['mint', 'lavender', 'cucumber'].map((k) => ({ k, t: Date.now() }));
  h.tow = h.tow || { clean: TOWELS, used: 0, wash: 0, end: 0 }; h.files = h.files || {}; h.rev = h.rev || []; h.menu = h.menu || {};
  for (const m of STAFF) if (h.staff[m.id] && !h.crew[m.id]) h.crew[m.id] = { e: 100, x: 0 };
  growRow(h); return h;
}

// ---------- where everything stands: three rooms to a floor, going up ----------
export const floorsOf = (h) => h.grid.length / 3;
const growRow = (h) => { if (h.grid.every(Boolean) && h.grid.length < ROOMS.length) h.grid.push('', '', ''); };
export function place(h, id, at = -1) { let i = at >= 0 && !h.grid[at] ? at : h.grid.indexOf(''); if (i < 0) { h.grid.push('', '', ''); i = h.grid.length - 3; } h.grid[i] = id; growRow(h); }

// ---------- the team ----------
export const skillOf = (h, id) => { const x = (h.crew[id] || {}).x || 0; let l = 1; while (l < 5 && x >= SKILL_AT[l]) l++; return l; };
export const working = (h, id) => { const c = h.staff[id] && h.crew[id]; return !!c && !c.nap; };
const speed = (h, id) => (h.crew[id].e < TIRED ? 0.5 : 1);

// Catch up to now. pool(t) does Marina's round at time t, and pay(n) puts n of Willow's guests in the tip bowl.
export function simulate(h, now, { pool, pay }) {
  if (!h.simT || h.simT > now) h.simT = now;
  let n = Math.floor((now - h.simT) / TICK); if (n > MAX_TICKS) { h.simT = now - MAX_TICKS * TICK; n = MAX_TICKS; }
  for (let i = 0; i < n; i++) {
    const t = (h.simT += TICK);
    for (const m of STAFF) {
      const c = h.staff[m.id] && h.crew[m.id]; if (!c) continue;
      if (c.nap) { c.e = Math.min(100, c.e + (h.rooms.teabar ? 5 : 2.5)); if (c.e >= UP_AT) c.nap = 0; } else { c.e = Math.max(0, c.e - 0.6); c.x += 1 / 6; if (c.e <= NAP_AT) c.nap = 1; }
    }
    if (working(h, 'marina')) pool(t);
    if (working(h, 'willow') && h.jarN < JAR_MAX) { h.wilP = (h.wilP || 0) + (TICK / MIN / GUEST_MINS) * speed(h, 'willow') * (1 + 0.15 * (skillOf(h, 'willow') - 1)); if (h.wilP >= 1) { h.wilP -= 1; pay(1); } }
    chores(h, t);
  }
  chores(h, now);
}
// Towels finish washing by themselves. Suds puts the next load in, and Sage picks the herbs.
function chores(h, t) {
  const w = h.tow; if (w.wash && t >= w.end) { w.clean = Math.min(TOWELS, w.clean + w.wash); w.wash = 0; }
  if (working(h, 'suds') && !w.wash && w.used >= 1) startWash(h, t);
  if (working(h, 'sage')) h.pots.forEach((p) => { if (ripe(p, t) && h.herbs[p.k] < HERB_MAX) pickPot(h, p, t, Math.random() < 0.15 * (skillOf(h, 'sage') - 1) ? 1 : 0); });
}

// ---------- herbs ----------
export const grown = (p, now = Date.now()) => clamp((now - p.t) / (GROW_MINS * MIN), 0, 1);
export const ripe = (p, now = Date.now()) => now - p.t >= GROW_MINS * MIN;
export function pickPot(h, p, now = Date.now(), extra = 0) { const was = h.herbs[p.k]; h.herbs[p.k] = Math.min(HERB_MAX, was + PICK + extra); p.t = now; return h.herbs[p.k] - was; }

// ---------- towels ----------
export function startWash(h, now = Date.now()) { const w = h.tow; if (w.wash || !w.used) return 0; const n = Math.min(w.used, 6 + (h.staff.suds ? skillOf(h, 'suds') : 0)); w.used -= n; w.wash = n; w.end = now + WASH_MINS * MIN; return n; }
export function useTowel(h) { if (h.tow.clean < 1) return false; h.tow.clean -= 1; h.tow.used += 1; return true; }

// ---------- the lotus rating ----------
export function rating(h) {
  const mean = (l, d) => (l.length ? l.reduce((a, b) => a + b, 0) / l.length : d);
  const parts = {
    happy: mean(h.rev, 55), towels: clamp((h.tow.clean + h.tow.wash * 0.5) / 6, 0, 1) * 100, garden: mean(Object.values(h.herbs).map((n) => clamp(n / 4, 0, 1) * 100), 0),
    calm: clamp(10 + Object.keys(h.rooms).length * 4 + DECOR.filter((d) => h.decor[d.id]).length * 8, 0, 100), team: mean(STAFF.filter((m) => h.staff[m.id]).map((m) => h.crew[m.id].e), 60),
  };
  const score = parts.happy * 0.35 + parts.towels * 0.15 + parts.garden * 0.15 + parts.calm * 0.2 + parts.team * 0.15;
  return { parts, stars: Math.round((1 + score / 25) * 2) / 2 };
}
export const ratingPay = (h) => 0.9 + (rating(h).stars - 1) * 0.0875; // from 0.9 up to 1.25
export const ratingGuests = (h) => { const r = rating(h).stars; return r >= 5 ? 4 : r >= 4 ? 2 : 0; };

// ---------- the guest book ----------
// What each cow likes best never changes, so it is worth remembering.
const pickFor = (id, k, salt) => { let n = salt; for (const c of String(id)) n = (n * 33 + c.charCodeAt(0)) % 10007; return k[n % k.length]; };
export const favsOf = (id) => ({ scent: pickFor(id, Object.keys(SCENTS), 5), sound: pickFor(id, Object.keys(SOUNDS), 71), light: pickFor(id, Object.keys(LIGHTS), 233) });
export function writeFile(h, cow, r, stars) { const f = h.files[cow] || (h.files[cow] = { n: 0, log: [] }); f.n += 1; f.log.unshift({ r, s: stars, t: Date.now() }); f.log.length = Math.min(5, f.log.length); }
export const lotusOf = (h, r) => LOTUS_AT.filter((n) => (h.menu[r] || 0) >= n).length;
