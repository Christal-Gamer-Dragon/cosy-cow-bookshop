// Beehives by the garden fence. Build up to three hives with coins once the Farmers Market is open.
// Each hive fills with honey in real time (even while you are away), faster when more flower pots are
// planted in the garden. Tap a hive to collect its jars onto the honey shelf (s.bees.jars). Honey goes
// into the honey dishes at the diner (ovens.js RECIPES with honey: true), and the restaurant takes jars
// from the shelf with takeCrop.
import { G, save, changed, E } from './game.js?v=202612181733';
import { cropOf } from './crops.js?v=202612181733';
import { slotOpen } from './garden.js?v=202612181733';

export const MAX_HIVES = 3;
export const HIVE_BASE = [800, 2400, 6000]; // coins for the 1st, 2nd and 3rd hive, before seedScale
export const HOURS_PER_JAR = 2;              // one jar every 2 hours per hive, with no flowers
export const FLOWER_BOOST = 0.1;             // +10% for each planted flower pot
export const MAX_BOOST = 2.5;                // up to 2.5x
export const HIVE_JARS = 6;                  // a hive holds up to 6 jars until you collect them
const H = 3600000;

export function bs(s = G.state) {
  if (!s.bees || typeof s.bees !== 'object') s.bees = {};
  const b = s.bees; b.hives = b.hives || 0; b.jars = b.jars || 0; if (!Array.isArray(b.fill)) b.fill = [];
  while (b.fill.length < b.hives) b.fill.push(0);
  return b;
}
export const beesOpen = (s = G.state) => !!(s.market && s.market.open);
export const hiveCost = (s, k = bs(s).hives) => (k >= MAX_HIVES ? 0 : Math.round(HIVE_BASE[k] * E.seedScale(s) / 10) * 10);
// Flower pots planted in the garden right now (not fruit and veggies).
export function flowerPots(s = G.state) {
  const slots = (s.patio && s.patio.slots) || [];
  return slots.filter((x, i) => x && x.seed && !cropOf(x.seed) && slotOpen(s, i)).length;
}
export const boost = (s = G.state) => Math.min(MAX_BOOST, 1 + FLOWER_BOOST * flowerPots(s));
export const jarsPerHour = (s = G.state) => boost(s) / HOURS_PER_JAR;

// Honey made since the last look, for every hive. Uses the flowers planted now.
export function settleBees(s = G.state, now = Date.now()) {
  const b = bs(s);
  if (!b.hives) { b.t = now; return; }
  const dt = Math.max(0, now - (b.t || now)) / H;
  b.t = now;
  const add = dt * jarsPerHour(s);
  b.fill = b.fill.map((f) => Math.min(HIVE_JARS, f + add));
}
export const ready = (s, k) => Math.floor(bs(s).fill[k] || 0);
export const readyAll = (s = G.state) => bs(s).fill.reduce((a, f) => a + Math.floor(f || 0), 0);
// Minutes until hive k has its next jar.
export function nextJarMins(s, k) {
  const f = bs(s).fill[k] || 0;
  if (f >= HIVE_JARS) return 0;
  return Math.max(1, Math.ceil(((1 - (f % 1)) / jarsPerHour(s)) * 60));
}

export function buyHive(s = G.state) {
  const b = bs(s);
  if (!beesOpen(s) || b.hives >= MAX_HIVES) return false;
  const c = hiveCost(s);
  if (s.money < c) return false;
  settleBees(s);
  s.money -= c; b.hives += 1; b.fill.push(b.hives === 1 ? 1 : 0); b.t = b.t || Date.now();
  // The first hive comes with a jar already in it, so you can try a honey dish right away.
  save(); changed('money'); changed('patio');
  return true;
}
// Collect hive k (or every hive when k is null). Returns the jars collected.
export function collectHive(k = null, s = G.state) {
  settleBees(s);
  const b = bs(s); let n = 0;
  b.fill = b.fill.map((f, i) => { if (k != null && i !== k) return f; const w = Math.floor(f || 0); n += w; return f - w; });
  if (!n) return 0;
  b.jars += n; b.made = (b.made || 0) + n;
  save(); changed('patio'); changed('resto');
  return n;
}

// ---------- art ----------
const O = '#6b4a3f';
const st = (w = 2) => `stroke="${O}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`;
export const beeSVG = (cls = '') => `<svg viewBox="0 0 24 20" class="bee ${cls}" aria-hidden="true"><ellipse cx="9" cy="5" rx="5" ry="3.6" fill="#fff" ${st(1.2)} opacity=".95"/><ellipse cx="15" cy="5" rx="5" ry="3.6" fill="#fff" ${st(1.2)} opacity=".95"/><ellipse cx="12" cy="12" rx="8" ry="6" fill="#ffd84a" ${st(1.4)}/><path d="M9 6.5 V17.5 M14 6.5 V17.5" stroke="${O}" stroke-width="2"/><circle cx="18" cy="11" r="1.1" fill="${O}"/><path d="M4 12 l-3 1" ${st(1.2)}/></svg>`;
// A straw skep on a little stand. fill: 0..1 shows honey dripping from the door.
export function hiveSVG(fill = 0) {
  const drip = fill >= 1;
  return `<svg viewBox="0 0 60 70" aria-hidden="true"><path d="M8 66 H52 M14 66 V58 M46 66 V58" stroke="#b4835a" stroke-width="4" stroke-linecap="round"/><rect x="6" y="54" width="48" height="6" rx="3" fill="#d9a066" ${st(1.8)}/>
    <path d="M10 54 C8 30 16 10 30 8 C44 10 52 30 50 54Z" fill="#f2c46b" ${st(2.2)}/>
    ${[18, 27, 36, 45].map((y) => { const w = 20 * Math.sin(Math.acos((54 - y) / 48)) + 2; return `<path d="M${30 - w} ${y} Q30 ${y + 4} ${30 + w} ${y}" stroke="#d9a04a" stroke-width="2.2" fill="none"/>`; }).join('')}
    <path d="M29 8 Q30 3 33 4" stroke="${O}" stroke-width="2" fill="none" stroke-linecap="round"/>
    <path d="M23 54 Q23 44 30 44 Q37 44 37 54Z" fill="#6b4a3f"/>
    ${drip ? `<path d="M24 54 Q30 50 36 54 Q36 59 33.5 58 Q33 63 31 62 Q30 58 28 58 Q25 59 24 54Z" fill="#ffc43d" ${st(1.3)}/>` : ''}
    <ellipse cx="20" cy="26" rx="3" ry="6" fill="#fff" opacity=".35" transform="rotate(20 20 26)"/></svg>`;
}
