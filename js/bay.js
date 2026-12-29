// Buttercup Bay: open a second branch of the bookshop in a brand new seaside town, a train ride away.
// Nothing at home is reset. The bay is its own big map to scroll around and explore:
//  - four districts (the Harbour, Mall Square, Hilltop and Shell Cove). Only the Harbour is open at
//    first; the rest are under clouds until you clear the path to them;
//  - buildings to buy and expand (five levels each). Every building earns into the bay's till, even
//    while you are away, and the till holds 12 hours;
//  - the mini mall in Mall Square, with five shops: Home & Co (furniture for coins), Sparkle Gems
//    (hearts for coins), Sweet Scoops (ice creams that speed up the bay), Bay Souvenirs (decor for
//    the town, each piece a lasting bonus) and Petal & Post (gift boxes for your cow friends);
//  - sparkles hidden around town every day, with little finds for the explorer's journal.
import { G, save, changed, earn, dayKey, E } from './game.js?v=202612290040';
import { COWS, FURNITURE } from './data.js?v=202612290040';
import { cowSVG, furnitureSVG } from './art.js?v=202612290040';
import { esc, money, ico, openModal, closeModal, toast, confetti } from './ui.js?v=202612290040';
import { play } from './audio.js?v=202612290040';
import { TREATS as PET_TREATS, treatSVG as petTreatSVG } from './pets.js?v=202612290040';
import { friendClub, isRegular, levelFor, LEVELS } from './friends.js?v=202612290040';
import { BAY_GAMES, openBayGame, playsLeft, anyPlaysLeft } from './baygames.js?v=202612290040';
import { openSweet, ordersLeft } from './sweetshop.js?v=202612290040';
import { openHospital, hospNeeds, paidLeft } from './hospital.js?v=202612290040';
import { openSpa, spaNeeds, spaPaidLeft } from './spa.js?v=202612290040';
import { openAqua, aquaNeeds } from './aqua.js?v=202612290040';
import { openCine, cineNeeds } from './cine.js?v=202612290040';
import { openHotel, hotelNeeds } from './hotel.js?v=202612290040';
import { TREASURES, CABINET_BONUS, treasureCount, cabinetFull, curioBayBonus } from './curiodata.js?v=202612290040';
import { BAY_ART, TRAIN, MALL_FRONTS, DECOR_ART, FIND_ART, findSVG, buildingSVG, starPath } from './bayart.js?v=202612290040';

export const BAY_COST = 15000000;
export const BAY_SHOWS_AT = 5000000; // lifetime coins earned before the bay shows on the town map
const TILL_MINS = 12 * 60;
const MAX_LVL = 5;
const W = 1000; const H = 780;
const O = '#6b4a3f';
const st = (w = 2) => `stroke="${O}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`;

export const AREAS = [
  { id: 'harbour', name: 'The Harbour', icon: '⚓', cost: 0, x: 0, y: 400, w: 520, h: 380, blurb: 'Where the train pulls in, with the Bay branch, the beach and the pier.' },
  { id: 'mallsq', name: 'Mall Square', icon: '🛍️', cost: 2000000, x: 0, y: 0, w: 520, h: 400, blurb: 'A sunny square with the mini mall, a cinema and a cosy hospital.' },
  { id: 'hill', name: 'Hilltop', icon: '⛰️', cost: 4000000, x: 520, y: 0, w: 480, h: 400, blurb: 'Breezy green hills with a grand hotel and a spa.' },
  { id: 'cove', name: 'Shell Cove', icon: '🐚', cost: 6000000, x: 520, y: 400, w: 480, h: 380, blurb: 'A quiet sandy cove with an aquarium and an arcade.' },
];
// base: coins a minute at level 1. Each level after that adds half as much again.
export const BUILDINGS = [
  { id: 'branch', name: 'Bay branch bookshop', area: 'harbour', cost: 0, base: 250, x: 128, y: 418, what: 'Your second bookshop, run by the bay cows. Every level adds a shelf and a comfy chair.' },
  { id: 'carousel', name: 'Pier carousel', area: 'harbour', cost: 1500000, base: 650, x: 252, y: 448, what: 'Painted horses going round to music. Calves queue all day.' },
  { id: 'cafe', name: 'Sprinkle & Stack', area: 'harbour', cost: 750000, base: 350, x: 382, y: 410, what: 'A decorating café by the sea. Pick a plate, then build cakes, cupcakes, ice creams, sandwiches, pizzas, cookies and tacos for the cows, or make anything you like.' },
  { id: 'mall', name: 'Mini mall', area: 'mallsq', cost: 0, base: 500, x: 50, y: 150, what: 'Five little shops under one glass roof. The shops pay rent, and you can shop there too.' },
  { id: 'cinema', name: 'Starlight cinema', area: 'mallsq', cost: 3000000, base: 1200, x: 330, y: 150, what: 'Cow movies every evening. Go inside to run it: pick the films, make the popcorn, decorate the screens and hold premieres.' },
  { id: 'hospital', name: 'Buttercup Hospital', area: 'mallsq', cost: 3500000, base: 1500, x: 206, y: 18, what: 'A cosy little hospital for silly ailments. Check the cows over, find out what is wrong, make them better and tuck them in.' },
  { id: 'hotel', name: 'Seaview hotel', area: 'hill', cost: 5000000, base: 1900, x: 586, y: 96, what: 'Holiday cows stay here and visit every shop in the bay.' },
  { id: 'spa', name: 'Clover spa', area: 'hill', cost: 6000000, base: 2300, x: 830, y: 150, what: 'Warm pools, cucumber slices and very relaxed cows. Go inside to run it: listen to your guests, set the mood, and pamper them yourself.' },
  { id: 'aquarium', name: 'Aquarium', area: 'cove', cost: 8000000, base: 3000, x: 600, y: 450, what: 'A glass dome full of sea life. Go inside to run it: raise fish from eggs, feed the otters and send rescued turtles home.' },
  { id: 'arcade', name: 'Seashell arcade', area: 'cove', cost: 9000000, base: 3400, x: 840, y: 456, what: 'Claw machines, skee-ball and a prize counter full of plushies.' },
];
const LVL_NAMES = ['For sale', 'Just opened', 'Bigger sign', 'Flower boxes', 'New wing', 'Famous'];
// Decor from Bay Souvenirs. bonus: extra share of everything the bay earns, for good.
export const DECOR = [
  { id: 'bench', name: 'Seaside benches', area: 'harbour', cost: 300000, bonus: 0.02, at: [[196, 566], [462, 566]] },
  { id: 'kites', name: 'Kites over the beach', area: 'harbour', cost: 600000, bonus: 0.02, at: [[60, 600]] },
  { id: 'flowers', name: 'Flower beds', area: 'harbour', cost: 800000, bonus: 0.03, at: [[24, 560], [292, 556]] },
  { id: 'sandcastle', name: 'Giant sandcastle', area: 'harbour', cost: 900000, bonus: 0.03, at: [[180, 640]] },
  { id: 'bunting', name: 'Bunting on the promenade', area: 'harbour', cost: 1000000, bonus: 0.03, at: [[110, 380], [250, 380]] },
  { id: 'lamps', name: 'Lantern lamp posts', area: 'mallsq', cost: 1200000, bonus: 0.03, at: [[20, 336], [290, 330], [480, 336]] },
  { id: 'fountain', name: 'Plaza fountain', area: 'mallsq', cost: 2000000, bonus: 0.05, at: [[150, 318]] },
  { id: 'statue', name: 'Cow statue', area: 'mallsq', cost: 1500000, bonus: 0.04, at: [[230, 308]] },
  { id: 'balloon', name: 'Hot air balloon rides', area: 'hill', cost: 3000000, bonus: 0.06, at: [[740, 40]] },
  { id: 'umbrellas', name: 'Beach umbrellas', area: 'cove', cost: 1200000, bonus: 0.03, at: [[700, 640]] },
];
export const FINDS = [
  { id: 'shell', name: 'Pink seashell', w: 10 }, { id: 'starfish', name: 'Starfish', w: 9 }, { id: 'seaglass', name: 'Sea glass', w: 9 },
  { id: 'postcard', name: 'Old postcard', w: 8 }, { id: 'book', name: 'Lost library book', w: 8 }, { id: 'crab', name: 'Tiny crab friend', w: 7 },
  { id: 'bottle', name: 'Message in a bottle', w: 5 }, { id: 'coin', name: 'Pirate coin', w: 5 }, { id: 'ticket', name: 'Golden cinema ticket', w: 3 },
  { id: 'pearl', name: 'Pearl', w: 2 }, { id: 'map', name: 'Old treasure map', w: 2 }, { id: 'horseshoe', name: 'Golden horseshoe', w: 1 },
];
const RARE_FINDS = new Set(['ticket', 'pearl', 'map', 'horseshoe']);
const EXPLORER_BONUS = 0.1;
// Where sparkles can hide in each district. Two show in each open district every day.
const FIND_SPOTS = {
  harbour: [[60, 700], [250, 610], [350, 700], [470, 650], [100, 545], [480, 520], [420, 740]],
  mallsq: [[30, 120], [100, 60], [480, 110], [290, 290], [110, 360], [460, 250]],
  hill: [[560, 40], [700, 250], [960, 80], [780, 330], [990, 300], [640, 340]],
  cove: [[560, 600], [780, 700], [960, 640], [880, 590], [610, 740], [990, 520]],
};
// Cows strolling about (district, start x, y, distance, seconds there and back).
const WALKERS = [
  ['harbour', 30, 566, 150, 16], ['harbour', 270, 570, 130, 13], ['mallsq', 40, 300, 180, 18],
  ['mallsq', 300, 312, 110, 12], ['hill', 600, 320, 220, 20], ['cove', 600, 590, 200, 17], ['cove', 840, 600, 120, 11],
];

// ---------- state ----------
export function bs(s = G.state) {
  if (!s.bay || typeof s.bay !== 'object') s.bay = {};
  const b = s.bay;
  b.bld = b.bld || {}; b.areas = b.areas || {}; b.decor = b.decor || {}; b.journal = b.journal || {};
  b.finds = b.finds || { day: '', got: [] }; b.mall = b.mall || { day: '', bought: {} };
  b.boost = b.boost || { until: 0, mult: 1 };
  b.beach = b.beach || { day: '', got: [] };
  b.till = b.till || 0; b.earned = b.earned || 0;
  return b;
}
export const bayOpen = (s = G.state) => !!(s.bay && s.bay.open);
export const bayShows = (s = G.state) => bayOpen(s) || (s.totals && s.totals.earned >= BAY_SHOWS_AT) || E.built(s, 'hall') || s.money >= BAY_COST;
export const areaOpen = (s, id) => id === 'harbour' || !!bs(s).areas[id];
export const lvlOf = (s, id) => bs(s).bld[id] || 0;
export const rateAt = (b, l) => (l ? b.base * (1 + 0.5 * (l - 1)) : 0);
export const upCost = (b, l) => Math.round((Math.max(b.cost, 600000) * 0.6 * Math.pow(1.8, l - 1)) / 1000) * 1000;
export const decorBonus = (s) => DECOR.reduce((t, d) => t + (bs(s).decor[d.id] ? d.bonus : 0), 0);
export const journalDone = (s) => FINDS.every((f) => (bs(s).journal[f.id] || 0) > 0);
export const bayMult = (s) => 1 + decorBonus(s) + (journalDone(s) ? EXPLORER_BONUS : 0) + curioBayBonus(s);
// Dishes on show in Sprinkle & Stack's glass case (sweetshop.js) each make that building earn a bit more.
export const SWEET_CASE = 6;
export const SWEET_BONUS = 0.05;
const sweetMult = (s) => 1 + SWEET_BONUS * Math.min(SWEET_CASE, ((bs(s).sweet || {}).book || []).filter((x) => x.on).length);
const buildRate = (s, b, l = lvlOf(s, b.id)) => rateAt(b, l) * (b.id === 'cafe' ? sweetMult(s) : 1);
export const baseRate = (s) => BUILDINGS.reduce((t, b) => t + buildRate(s, b), 0);
// Coins per star for one of its orders: a few minutes of what the café earns.
export const sweetOrderPay = (s) => Math.max(5000, rateAt(BUILDINGS.find((b) => b.id === 'cafe'), Math.max(1, lvlOf(s, 'cafe'))) * bayMult(s) * 8);
// Coins per star for a paid patient at Buttercup Hospital (hospital.js): ten minutes of what it earns.
export const hospitalStarPay = (s) => rateAt(BUILDINGS.find((b) => b.id === 'hospital'), Math.max(1, lvlOf(s, 'hospital'))) * bayMult(s) * 10;
// Coins per star for a paid guest at the Clover spa (spa.js): ten minutes of what it earns.
export const spaStarPay = (s) => rateAt(BUILDINGS.find((b) => b.id === 'spa'), Math.max(1, lvlOf(s, 'spa'))) * bayMult(s) * 10;
// Coins a minute, and coins per star of hands-on work (ten minutes' worth), for the aquarium and the cinema.
export const bldRate = (s, id) => rateAt(BUILDINGS.find((b) => b.id === id), Math.max(1, lvlOf(s, id))) * bayMult(s);
export const bldStarPay = (s, id) => bldRate(s, id) * 10;
export const bayRate = (s = G.state) => (bayOpen(s) ? baseRate(s) * bayMult(s) : 0);
export const tillCap = (s = G.state) => bayRate(s) * TILL_MINS;
export const boostOn = (s = G.state, now = Date.now()) => bs(s).boost.until > now;

// The till fills from the last time it was checked, even while you are away. An ice cream boost
// counts only for the minutes it was running.
export function tickBay(s = G.state, now = Date.now()) {
  if (!bayOpen(s)) return;
  const b = bs(s);
  if (!b.t) { b.t = now; return; }
  const from = b.t; b.t = now;
  if (now <= from) return;
  const mins = (now - from) / 60000;
  const boosted = Math.max(0, Math.min(now, b.boost.until) - from) / 60000;
  const add = bayRate(s) * (mins + boosted * (b.boost.mult - 1));
  b.till = Math.min(tillCap(s), b.till + add);
}
export const tillFull = (s = G.state) => bayOpen(s) && tillCap(s) > 0 && bs(s).till >= tillCap(s) * 0.999;

// Today's sparkles: two spots in each open district, picked from the date so they stay put all day.
function seeded(str) { let h = 2166136261; for (let i = 0; i < str.length; i++) h = Math.imul(h ^ str.charCodeAt(i), 16777619); return () => { h = Math.imul(h ^ (h >>> 15), 2246822507); h = Math.imul(h ^ (h >>> 13), 3266489909); h ^= h >>> 16; return (h >>> 0) / 4294967296; }; }
export function todaysSpots(s = G.state) {
  const day = dayKey(); const out = [];
  for (const a of AREAS) {
    if (!areaOpen(s, a.id)) continue;
    const r = seeded(`${day}:${a.id}`); const spots = FIND_SPOTS[a.id].map((p, i) => i);
    for (let k = 0; k < 2; k++) { const j = Math.floor(r() * spots.length); const i = spots.splice(j, 1)[0]; out.push({ key: `${a.id}:${i}`, area: a.id, x: FIND_SPOTS[a.id][i][0], y: FIND_SPOTS[a.id][i][1] }); }
  }
  return out;
}
function foundToday(s) { const f = bs(s).finds; if (f.day !== dayKey()) { f.day = dayKey(); f.got = []; } return f.got; }
export const findsLeft = (s = G.state) => (bayOpen(s) ? todaysSpots(s).filter((p) => !foundToday(s).includes(p.key)).length : 0);
export const bayWants = (s = G.state) => (bayOpen(s) ? tillFull(s) : bayShows(s) && s.money >= BAY_COST);

// ---------- actions ----------
const spend = (s, c) => { if (s.money < c) return false; s.money -= c; return true; };
export function openBranch() {
  const s = G.state; if (bayOpen(s) || !spend(s, BAY_COST)) return false;
  const b = bs(s); b.open = true; b.openedAt = Date.now(); b.t = Date.now(); b.bld.branch = 1;
  play('yay'); confetti(120); save(); changed('money'); return true;
}
export function clearArea(id) {
  const s = G.state; const a = AREAS.find((x) => x.id === id);
  if (!a || areaOpen(s, id) || !spend(s, a.cost)) return false;
  tickBay(s); const b = bs(s); b.areas[id] = Date.now();
  // The mini mall comes with Mall Square.
  if (id === 'mallsq' && !b.bld.mall) b.bld.mall = 1;
  play('yay'); confetti(80); save(); changed('money'); return true;
}
export function buyBuilding(id) {
  const s = G.state; const bd = BUILDINGS.find((x) => x.id === id); const l = lvlOf(s, id);
  if (!bd || !areaOpen(s, bd.area) || l >= MAX_LVL) return false;
  const c = l ? upCost(bd, l) : bd.cost;
  if (!spend(s, c)) return false;
  tickBay(s); bs(s).bld[id] = l + 1;
  play('yay'); confetti(l ? 40 : 80); save(); changed('money'); return true;
}
export function collectTill() {
  const s = G.state; tickBay(s); const b = bs(s); const n = Math.floor(b.till);
  if (n < 1) return 0;
  earn(n); b.earned += n; b.till -= n;
  play('coin'); save(); changed('money'); return n;
}
function pickFind(r = Math.random) {
  const tot = FINDS.reduce((t, f) => t + f.w, 0); let x = r() * tot;
  for (const f of FINDS) { x -= f.w; if (x < 0) return f; }
  return FINDS[0];
}
export function takeFind(key) {
  const s = G.state; const got = foundToday(s);
  if (got.includes(key) || !todaysSpots(s).some((p) => p.key === key)) return null;
  const b = bs(s); const f = pickFind();
  const first = !(b.journal[f.id] > 0); const wasDone = journalDone(s);
  got.push(key); b.journal[f.id] = (b.journal[f.id] || 0) + 1;
  const hearts = (RARE_FINDS.has(f.id) ? 8 : 3) + (first ? 10 : 0);
  const coins = Math.max(20000, Math.round(bayRate(s) * (RARE_FINDS.has(f.id) ? 45 : 15)));
  s.hearts += hearts; earn(coins);
  const done = !wasDone && journalDone(s);
  play(first || done ? 'yay' : 'coin'); if (done) confetti(120);
  save(); changed('money'); changed('hearts');
  return { f, first, hearts, coins, done };
}

// ---------- beach clean-up ----------
// Little bits of litter wash up on the beach every day: four on the Harbour sand, and two more in
// Shell Cove once it is open. Tidying each one gives hearts, and a clean beach gives a bonus.
export const LITTER = [
  { id: 'weed', name: 'a tangle of seaweed' }, { id: 'flipflop', name: 'a lost flip-flop' }, { id: 'bucket', name: 'a sandy bucket' },
  { id: 'cup', name: 'a paper cup' }, { id: 'kite', name: 'a knot of kite string' }, { id: 'can', name: 'a lemonade can' },
];
const BEACH_SPOTS = {
  harbour: [[40, 632], [140, 652], [205, 624], [282, 650], [405, 642], [455, 622], [505, 656]],
  cove: [[565, 642], [655, 626], [745, 652], [835, 630], [925, 656], [985, 624]],
};
export const LITTER_HEARTS = 2;
export const BEACH_BONUS = 6;
export function todaysLitter(s = G.state) {
  if (!bayOpen(s)) return [];
  const day = dayKey(); const out = [];
  for (const [area, n] of [['harbour', 4], ['cove', 2]]) {
    if (!areaOpen(s, area)) continue;
    const r = seeded(`beach:${day}:${area}`); const left = BEACH_SPOTS[area].map((p, i) => i);
    for (let k = 0; k < n; k++) { const i = left.splice(Math.floor(r() * left.length), 1)[0]; const [x, y] = BEACH_SPOTS[area][i]; out.push({ key: `${area}:${i}`, x, y, kind: LITTER[Math.floor(r() * LITTER.length)].id }); }
  }
  return out;
}
function tidiedToday(s) { const b = bs(s).beach; if (b.day !== dayKey()) { b.day = dayKey(); b.got = []; } return b.got; }
export const litterLeft = (s = G.state) => todaysLitter(s).filter((p) => !tidiedToday(s).includes(p.key)).length;
export const litterDone = (s = G.state) => todaysLitter(s).length - litterLeft(s);
export function tidyLitter(key) {
  const s = G.state; const got = tidiedToday(s); const spot = todaysLitter(s).find((p) => p.key === key);
  if (!spot || got.includes(key)) return null;
  got.push(key);
  const clean = litterLeft(s) === 0;
  const hearts = LITTER_HEARTS + (clean ? BEACH_BONUS : 0);
  s.hearts += hearts; bs(s).tidied = (bs(s).tidied || 0) + 1;
  play(clean ? 'yay' : 'coin'); if (clean) confetti(60);
  save(); changed('hearts');
  return { hearts, clean, what: LITTER.find((l) => l.id === spot.kind).name };
}
const LITTER_ART = {
  weed: `<path d="M-10 6 q4 -14 10 -4 q4 -14 10 -2" fill="none" stroke="#5aa86a" stroke-width="4" stroke-linecap="round"/><path d="M-10 6 q4 -14 10 -4 q4 -14 10 -2" fill="none" ${st(1)}/>`,
  flipflop: `<ellipse cx="0" cy="0" rx="6" ry="11" fill="#ff8fb1" ${st(1.4)} transform="rotate(30)"/><path d="M-2 -4 l3 4 l3 -4" fill="none" stroke="#fff" stroke-width="1.6"/>`,
  bucket: `<path d="M-8 -6 h16 l-2 14 h-12Z" fill="#ffd36e" ${st(1.4)}/><path d="M-8 -6 q8 -10 16 0" fill="none" ${st(1.2)}/>`,
  cup: `<path d="M-6 -8 h12 l-2 16 h-8Z" fill="#fff" ${st(1.4)}/><path d="M-5 -2 h10" stroke="#ff8fb1" stroke-width="2"/>`,
  kite: `<path d="M-10 4 c6 -10 8 6 14 -4 s8 6 8 0" fill="none" stroke="#c6a8f0" stroke-width="2.4"/><path d="M8 -6 l4 -6 l4 6 l-4 6Z" fill="#9fd8f0" ${st(1.2)}/>`,
  can: `<rect x="-9" y="-5" width="18" height="10" rx="3" fill="#bfe8d6" ${st(1.4)}/><path d="M-3 -5 v10" stroke="#fff" stroke-width="2"/>`,
};
const litterSVG = (p) => `<g class="bay-spot bay-litter" data-litter="${p.key}" role="button" tabindex="0" aria-label="Tidy the beach"><circle cx="${p.x}" cy="${p.y}" r="20" fill="transparent"/><g transform="translate(${p.x} ${p.y}) scale(1.35)"><ellipse cx="0" cy="8" rx="12" ry="3" fill="rgba(107,74,63,.16)"/><g class="bay-bob">${LITTER_ART[p.kind]}</g></g></g>`;

// ---------- the Curio corner: treasures and town treats ----------
const curioState = (s) => { if (!s.curio || typeof s.curio !== 'object') s.curio = { got: {} }; s.curio.got = s.curio.got || {}; return s.curio; };
export function buyTreasure(id) {
  const s = G.state; const t = TREASURES.find((x) => x.id === id); const c = curioState(s);
  if (!t || c.got[id] || !nextTreasure(s) || nextTreasure(s).id !== id || !spend(s, t.cost)) return null;
  tickBay(s);
  c.got[id] = Date.now(); s.hearts += t.hearts;
  let full = false;
  if (cabinetFull(s) && !c.full) { c.full = Date.now(); s.hearts += CABINET_BONUS.hearts; full = true; }
  save(); changed('money'); changed('hearts');
  return { t, full };
}
// Treasures go on sale one at a time, in order, so each is a goal to save up for.
export const nextTreasure = (s = G.state) => TREASURES.find((t) => !curioState(s).got[t.id]) || null;
// A treat for the whole town, once a day: the cost grows with your savings.
export const PARTIES = [
  { id: 'picnic', name: 'Beach picnic', icon: '🧺', what: 'Checked blankets on the sand, strawberry sandwiches and a kite for every calf.' },
  { id: 'fireworks', name: 'Fireworks over the pier', icon: '🎆', what: 'Pink and gold fireworks over the water, and hot cocoa on the promenade.' },
  { id: 'lanterns', name: 'Lantern parade', icon: '🏮', what: 'Paper lanterns all the way from the station up the hill, with a brass band.' },
  { id: 'icecream', name: 'Ice cream social', icon: '🍨', what: 'Free sundaes in Mall Square, with as many sprinkles as anyone likes.' },
  { id: 'concert', name: 'Concert on the beach', icon: '🎻', what: 'A string quartet on the sand at sunset. Bring a blanket!' },
];
export const PARTY_HEARTS = 20;
export const PARTY_FRIEND = 25;
export const partyCost = (s = G.state) => Math.min(25000000, Math.max(1000000, Math.round((s.money * 0.05) / 10000) * 10000));
export const todaysParty = () => todayPick('party', PARTIES);
export const partyDone = (s = G.state) => curioState(s).party === dayKey();
export function throwParty() {
  const s = G.state; const c = curioState(s); const cost = partyCost(s);
  if (c.party === dayKey() || !spend(s, cost)) return null;
  c.party = dayKey(); c.parties = (c.parties || 0) + 1;
  s.hearts += PARTY_HEARTS;
  const cows = giftCows(s); for (const x of cows) friendClub(x.id, PARTY_FRIEND);
  let boost = false;
  if (!boostOn(s)) { tickBay(s); bs(s).boost = { until: Date.now() + 60 * 60000, mult: 2 }; boost = true; }
  save(); changed('money'); changed('hearts');
  return { cost, cows: cows.length, boost };
}

// ---------- the mall ----------
function mallDay(s) { const m = bs(s).mall; if (m.day !== dayKey()) { m.day = dayKey(); m.bought = {}; } return m; }
const boughtToday = (s, k) => !!mallDay(s).bought[k];
const markBought = (s, k) => { mallDay(s).bought[k] = 1; stampCard(s); };
// The mall loyalty card: a stamp for every purchase in any shop. Ten stamps fill a card.
export const CARD_STAMPS = 10;
function stampCard(s) { const m = bs(s).mall; m.stamps = (m.stamps || 0) + 1; if (m.stamps >= CARD_STAMPS && !m.cardFull) { m.cardFull = 1; setTimeout(() => toast('🎫 Your mall loyalty card is full! Claim your reward in the mini mall.', 4200), 600); } }
const cardReward = (s) => { const n = (bs(s).mall.cards || 0) + 1; return n % 3 === 0 ? { hearts: 60, coins: 2000000, scoop: true } : { hearts: 40, coins: 1000000, scoop: false }; };
// Today's special in each shop, picked from the date.
const todayPick = (key, list) => (list.length ? list[Math.floor(seeded(`${key}:${dayKey()}`)() * list.length)] : null);
// The cow who runs each shop, and what she says when you come in.
export const KEEPERS = {
  home: { id: 'k-home', name: 'Mabel', base: '#fffaf3', spot: '#e8a0b4', snout: '#ffd0dc', acc: 'bow', says: ['Welcome, welcome! Mind the ottoman.', 'Fresh pieces in this morning, dear!', 'I would put that lamp by a window. Just saying!'] },
  gems: { id: 'k-gems', name: 'Opal', base: '#f6f0ff', spot: '#b49af0', snout: '#ffd6e2', acc: 'starclip', says: ['Ooh, everything sparkles today!', 'A heart charm suits everyone.', 'Polished them myself, every single one.'] },
  scoops: { id: 'k-scoops', name: 'Sprinkles', base: '#fffdf3', spot: '#ffb3c7', snout: '#ffd0dc', acc: 'strawberry', says: ['One scoop or three? Three. Definitely three.', 'Try the flavour of the day!', 'Brain freeze is just extra fun.'] },
  souvenir: { id: 'k-souv', name: 'Captain Kelp', base: '#f1fff8', spot: '#7fc6ea', snout: '#ffd6e2', acc: 'glasses', says: ['Ahoy! Something for the town?', 'Every bench tells a story, you know.', 'The gulls love the new bunting.'] },
  gifts: { id: 'k-gifts', name: 'Posy', base: '#fff6fb', spot: '#a9c8f5', snout: '#ffd0dc', acc: 'bow', says: ['Who are we spoiling today?', 'I tie every bow by hoof!', 'A gift box says it all.'] },
  curio: { id: 'k-curio', name: 'Old Clementine', base: '#f8f1e4', spot: '#a8876a', snout: '#f3c9b8', acc: 'glasses', says: ['Mind the dust, dear. Every piece has a story.', 'I found that one in a shipwreck. Truly!', 'Saved up for something special, have we?'] },
  pets: { id: 'k-pets', name: 'Biscuit', base: '#fffaf0', spot: '#d9a873', snout: '#ffcfc0', acc: 'cookie', says: ['Paws and purrs welcome!', 'The pupcakes just came out of the oven.', 'Our shop cat Muffin says hello.'] },
};
const keeperHTML = (id) => { const k = KEEPERS[id]; const line = k.says[Math.floor(Math.random() * k.says.length)]; return `<div class="mall-keeper"><svg viewBox="0 0 100 112">${inner(cowSVG(k, 'happy'))}</svg><span class="bg-intro-say"><b>${esc(k.name)}:</b> "${esc(line)}"</span></div>`; };

// Home & Co: six pieces of furniture a day, for coins instead of hearts.
const shopable = (f) => f.hearts > 0 && !f.starter && !f.exclusive && !f.secret && !f.once && !f.friendGift && !f.spirit && !f.rareCow && !f.fair && !f.fest && !f.gift;
export const furnPrice = (f) => Math.max(150000, f.hearts * 15000);
export function homeStock(s = G.state) {
  const r = seeded(`home:${dayKey()}`);
  const pool = FURNITURE.filter(shopable);
  const fresh = pool.filter((f) => !(s.apartment.owned[f.id] > 0));
  const src = fresh.length >= 6 ? fresh : pool;
  const pick = []; const left = src.slice();
  while (pick.length < 6 && left.length) pick.push(left.splice(Math.floor(r() * left.length), 1)[0]);
  return pick;
}
export const GEMS = [
  { id: 'charm', name: 'Heart charm', hearts: 10, cost: 300000 },
  { id: 'locket', name: 'Heart locket', hearts: 40, cost: 1100000 },
  { id: 'crown', name: 'Heart crown', hearts: 150, cost: 3750000 },
];
// Sweet Scoops: ice creams speed up the whole bay for a while. Priced from what the bay earns.
export const SCOOPS = [
  { id: 'cone', name: 'Sprinkle cone', mult: 2, mins: 30, price: 15 },
  { id: 'sundae', name: 'Cherry sundae', mult: 2, mins: 120, price: 70 },
  { id: 'split', name: 'Banana split', mult: 3, mins: 60, price: 70 },
];
export const scoopCost = (s, x) => Math.max(50000, Math.round((bayRate(s) * x.price) / 1000) * 1000);
export const GIFT_COST = 250000;
export const GIFT_PTS = 40;
export const giftCows = (s = G.state) => COWS.filter((c) => isRegular(c.id) && (s.cowsMet[c.id] || 0) > 0);

// ---------- the map ----------
const inner = (svg) => svg.replace(/^<svg[^>]*>|<\/svg>$/g, '');
const label = (x, y, t, dot = false, sub = '') => { const w = Math.max(t.length * 6.6 + 18, sub.length * 5.4 + 16); return `<g transform="translate(${x} ${y})" class="bay-label"><rect x="${-w / 2}" y="-10" width="${w}" height="${sub ? 30 : 20}" rx="10" fill="#fffdf9" ${st(2)}/><text x="0" y="4.5" font-family="Cherry Bomb One, Sour Gummy, sans-serif" font-size="11.5" fill="#e0709a" text-anchor="middle">${esc(t)}</text>${sub ? `<text x="0" y="16" font-family="Sour Gummy, sans-serif" font-weight="800" font-size="9" fill="${O}" text-anchor="middle">${sub}</text>` : ''}${dot ? `<circle cx="${w / 2 - 2}" cy="-9" r="6" fill="#f48fb1" ${st(1.8)}/>` : ''}</g>`; };
const stars = (n) => '★'.repeat(n) + '☆'.repeat(MAX_LVL - n);
const tree = (x, y, sc = 1, c = '#8fd16f') => `<g transform="translate(${x} ${y}) scale(${sc})"><rect x="-3" y="0" width="6" height="14" fill="#b4835a" ${st(1.6)}/><circle cx="0" cy="-6" r="13" fill="${c}" ${st(2)}/><circle cx="-5" cy="-9" r="2.5" fill="#fff" opacity=".5"/></g>`;
const palm = (x, y, sc = 1) => `<g transform="translate(${x} ${y}) scale(${sc})"><path d="M0 30 Q-4 14 2 0" stroke="#b4835a" stroke-width="5" fill="none" stroke-linecap="round"/><path d="M0 30 Q-4 14 2 0" ${st(1.2)} fill="none"/>${[[-18, -2], [16, -4], [-12, -12], [12, -14], [0, -18]].map(([dx, dy]) => `<path d="M2 0 Q${dx / 2} ${dy - 6} ${dx} ${dy + 6}" stroke="#6cbf5c" stroke-width="5" fill="none" stroke-linecap="round"/>`).join('')}<circle cx="0" cy="2" r="2.5" fill="#8a5a3a"/><circle cx="4" cy="3" r="2.5" fill="#8a5a3a"/></g>`;
const cloud = (x, y, sc = 1) => `<g transform="translate(${x} ${y}) scale(${sc})"><path d="M-40 10 Q-44 -8 -24 -10 Q-20 -30 2 -26 Q18 -38 32 -20 Q50 -20 48 -2 Q58 10 40 16 H-34 Q-50 16 -40 10Z" fill="#fff" ${st(2)}/></g>`;

function lotArt(bd, a) {
  const w = BAY_ART[bd.id].w; const h = BAY_ART[bd.id].h;
  return `<rect x="4" y="${h * 0.35}" width="${w - 8}" height="${h * 0.65}" rx="12" fill="#e6f2d4" stroke="${O}" stroke-width="1.6" stroke-dasharray="6 5"/>
    <g transform="translate(${w / 2 - 22} ${h * 0.5})"><path d="M22 40 V10" stroke="#b4835a" stroke-width="3.4"/><rect x="0" y="0" width="44" height="22" rx="4" fill="#fffdf9" ${st(1.6)}/><text x="22" y="9" font-family="Sour Gummy, sans-serif" font-weight="800" font-size="7" fill="#e0709a" text-anchor="middle">FOR SALE</text><text x="22" y="18" font-family="Sour Gummy, sans-serif" font-weight="800" font-size="7" fill="${O}" text-anchor="middle">${a ? money(bd.cost).replace(',000,000', 'M').replace(',500,000', '.5M').replace('750,000', '750K') : '🔒'}</text></g>`;
}
function buildingOnMap(s, bd) {
  const a = BAY_ART[bd.id]; const l = lvlOf(s, bd.id);
  const sc = l ? 0.9 + 0.025 * l : 1;
  const art = l ? a.draw() : lotArt(bd, true);
  // Expanding shows: bunting from level 2, flower pots from level 3, a gold star at level 5.
  let bling = '';
  // Expanding shows: flag poles from level 2, flower pots from level 3, fairy lights over the roof
  // from level 4 and a gold star at level 5.
  if (l >= 2) bling += [-10, a.w + 10].map((x, i) => `<path d="M${x} ${a.h} V${a.h * 0.25}" ${st(1.6)}/><path d="M${x} ${a.h * 0.25} l${i ? -11 : 11} 4 l${i ? 11 : -11} 4" fill="${i ? '#9fdcc4' : '#ff8fb1'}" ${st(1)}/>`).join('');
  if (l >= 3) bling += [[-16, a.h - 12], [a.w + 4, a.h - 12]].map(([x, y]) => `<path d="M${x} ${y + 12} l2 -9 h8 l2 9Z" fill="#e3ad74" ${st(1.2)}/><circle cx="${x + 6}" cy="${y}" r="5" fill="${l >= 4 ? '#ff8fb1' : '#8fd16f'}" ${st(1.2)}/>`).join('');
  if (l >= 4) bling += `<path d="M-10 ${a.h * 0.25} L${a.w + 10} ${a.h * 0.25}" fill="none" stroke="${O}" stroke-width="1"/>` + Array.from({ length: 9 }, (_, i) => `<circle class="bay-blink" style="animation-delay:${i * 0.15}s" cx="${-10 + (i + 0.5) * ((a.w + 20) / 9)}" cy="${a.h * 0.25 + 2}" r="2.2" fill="${['#fff3b0', '#ffc9dc', '#bfe8d6'][i % 3]}" stroke="${O}" stroke-width=".7"/>`).join('');
  if (l >= 5) bling += `<g class="bay-glint"><path d="${starPath(-10, a.h * 0.2 - 10, 9)}" fill="#ffd36e" ${st(1.4)}/></g>`;
  const cx = bd.x + a.w / 2;
  return `<g class="bay-spot" data-b="${bd.id}" role="button" tabindex="0" aria-label="${esc(bd.name)}"><g transform="translate(${bd.x + a.w * (1 - sc) / 2} ${bd.y + a.h * (1 - sc)}) scale(${sc})">${art}${bling}</g>${label(cx, bd.y + a.h + 16, bd.name.replace('Bay branch bookshop', 'Bay branch'), !!(l && (bd.id === 'hotel' ? hotelNeeds(s) : bd.id === 'hospital' ? hospNeeds(s) : bd.id === 'aquarium' ? aquaNeeds(s) || playsLeft(bd.id, s) : bd.id === 'cinema' ? cineNeeds(s) || playsLeft(bd.id, s) : BAY_GAMES[bd.id] && playsLeft(bd.id, s))), l ? stars(l) : money(bd.cost))}${l && BAY_GAMES[bd.id] ? `<g transform="translate(${bd.x + a.w - 4} ${bd.y + a.h * 0.42})" pointer-events="none"><circle r="12" fill="#fffdf9" ${st(1.8)}/><text y="4.5" font-size="13" text-anchor="middle">${BAY_GAMES[bd.id].icon}</text></g>` : ''}</g>`;
}
function areaCover(a) {
  // Clouds over a district you have not reached yet, with a signpost to clear the path.
  const cx = a.x + a.w / 2; const cy = a.y + a.h / 2;
  let g = `<g class="bay-spot bay-fog" data-area="${a.id}" role="button" tabindex="0" aria-label="Clear the path to ${esc(a.name)}"><rect x="${a.x}" y="${a.y}" width="${a.w}" height="${a.h}" fill="#f3f7fb" opacity=".86"/>`;
  for (let i = 0; i < 9; i++) g += cloud(a.x + 60 + ((i * 137) % (a.w - 100)), a.y + 50 + ((i * 89) % (a.h - 90)), 0.9 + (i % 3) * 0.3);
  g += `<g transform="translate(${cx} ${cy})"><path d="M0 46 V-6" stroke="#b4835a" stroke-width="5" stroke-linecap="round"/><rect x="-84" y="-40" width="168" height="58" rx="12" fill="#fffdf9" ${st(2.4)}/><text x="0" y="-18" font-family="Cherry Bomb One, Sour Gummy, sans-serif" font-size="15" fill="#e0709a" text-anchor="middle">${a.icon} ${esc(a.name)}</text><text x="0" y="4" font-family="Sour Gummy, sans-serif" font-weight="800" font-size="11" fill="${O}" text-anchor="middle">Clear the path: ${money(a.cost)}</text></g>`;
  return g + '</g>';
}
function mapSVG(s) {
  let g = `<defs><pattern id="bayGrass" width="26" height="26" patternUnits="userSpaceOnUse"><rect width="26" height="26" fill="#d4f0c4"/><path d="M5 9 l2 -4 l2 4 M17 21 l2 -4 l2 4" stroke="#a9d88f" stroke-width="1.4" fill="none"/></pattern>
    <pattern id="bayWave" width="60" height="22" patternUnits="userSpaceOnUse"><rect width="60" height="22" fill="#9fd6f2"/><path d="M0 12 q7.5 -6 15 0 t15 0 t15 0 t15 0" stroke="#d9f1fb" stroke-width="2" fill="none"/></pattern>
    <pattern id="bayPlaza" width="24" height="24" patternUnits="userSpaceOnUse"><rect width="24" height="24" fill="#f6ead8"/><rect width="12" height="12" fill="#efe0ca"/><rect x="12" y="12" width="12" height="12" fill="#efe0ca"/></pattern></defs>
    <rect width="${W}" height="${H}" fill="url(#bayGrass)"/>`;
  // Hills behind Hilltop.
  g += `<path d="M520 160 Q600 40 690 120 Q780 10 880 100 Q950 30 1000 70 V0 H520Z" fill="#bfe3a6" ${st(2)}/><path d="M520 160 Q600 40 690 120 Q780 10 880 100 Q950 30 1000 70" fill="none" stroke="#fff" stroke-width="2" opacity=".5"/>`;
  // Mall Square plaza, and the path down from the hospital.
  g += `<path d="M271 138 C262 200 296 240 284 300" stroke="#f3e2c6" stroke-width="18" fill="none"/>`;
  g += `<rect x="20" y="290" width="480" height="70" rx="16" fill="url(#bayPlaza)" ${st(1.6)}/>`;
  // Roads: the main street across the middle and a lane up the hill.
  g += `<path d="M0 400 C200 392 600 408 1000 398" stroke="#f3e2c6" stroke-width="34" fill="none"/><path d="M0 400 C200 392 600 408 1000 398" stroke="#fff" stroke-width="2.4" stroke-dasharray="9 9" fill="none"/>`;
  g += `<path d="M520 400 C530 330 610 300 660 250 C720 200 800 230 900 280" stroke="#f3e2c6" stroke-width="20" fill="none"/><path d="M520 400 V600" stroke="#f3e2c6" stroke-width="18"/>`;
  // The railway in from home, along the left edge to the station.
  g += `<path d="M14 0 V420" stroke="#b4835a" stroke-width="12" fill="none"/>${Array.from({ length: 22 }, (_, i) => `<rect x="4" y="${i * 19 + 4}" width="20" height="5" rx="1" fill="#8a6a55"/>`).join('')}<path d="M9 0 V420 M19 0 V420" stroke="#8d8a94" stroke-width="2"/>`;
  // Promenade, beach and sea along the bottom, with the pier.
  g += `<path d="M0 548 C250 540 700 556 1000 546 V590 C700 600 250 584 0 592Z" fill="#f6ead8" ${st(1.4)}/>`;
  g += `<path d="M0 592 C250 584 700 600 1000 590 V680 C700 690 250 672 0 680Z" fill="#fbe3b4"/>`;
  g += `<path d="M0 668 C150 650 300 690 500 668 S850 650 1000 670 V${H} H0Z" fill="url(#bayWave)" ${st(2)}/>`;
  g += `<rect x="318" y="600" width="44" height="180" fill="#d9a873" ${st(2)}/>${Array.from({ length: 12 }, (_, i) => `<path d="M318 ${610 + i * 15} H362" stroke="#b4835a" stroke-width="1.4"/>`).join('')}<path d="M318 660 V780 M362 660 V780" stroke="${O}" stroke-width="2"/>`;
  g += `<g class="bay-boat"><path d="M150 720 h60 l-10 16 h-40Z" fill="#fff" ${st(1.8)}/><path d="M180 720 V680 L206 716Z" fill="#ff8fb1" ${st(1.6)}/></g>`;
  g += `<g class="bay-gull"><path d="M600 700 q6 -6 12 0 q6 -6 12 0" fill="none" ${st(1.6)}/></g><g class="bay-gull" style="animation-delay:-3s"><path d="M860 720 q5 -5 10 0 q5 -5 10 0" fill="none" ${st(1.4)}/></g>`;
  // Trees and palms.
  g += tree(40, 60) + tree(470, 40, 0.9, '#ffc9dc') + tree(130, 116, 0.8) + tree(500, 250, 0.8) + tree(560, 250, 1, '#ffc9dc') + tree(980, 230, 0.9) + tree(730, 380, 0.7);
  g += palm(500, 500) + palm(960, 500, 0.9) + palm(720, 520, 0.8) + palm(30, 470, 0.8) + palm(110, 600, 0.7);
  // Station and train.
  g += `<g class="bay-spot" data-station="1" role="button" tabindex="0" aria-label="Train home"><g transform="translate(24 418)">${BAY_ART.station.draw()}</g><g class="bay-train" transform="translate(-2 330)">${TRAIN()}</g>${label(74, 526, 'Station')}</g>`;
  // Buildings, decor and finds in open districts.
  for (const d of DECOR) if (bs(s).decor[d.id] && areaOpen(s, d.area)) g += d.at.map(([x, y]) => `<g transform="translate(${x} ${y})" pointer-events="none">${DECOR_ART[d.id]()}</g>`).join('');
  for (const bd of BUILDINGS) if (areaOpen(s, bd.area)) g += buildingOnMap(s, bd);
  // Cows out for a stroll.
  const kinds = COWS.slice(0, 12);
  WALKERS.forEach(([area, x, y, dist, secs], i) => {
    if (!areaOpen(s, area)) return;
    const c = kinds[(i * 5) % kinds.length];
    g += `<g pointer-events="none" transform="translate(${x} ${y - 34})"><g class="bay-walk" style="--dist:${dist}px;animation-duration:${secs}s;animation-delay:-${i * 2.3}s"><svg width="32" height="36" viewBox="0 0 100 112">${inner(cowSVG(c, 'happy'))}</svg></g></g>`;
  });
  const got = foundToday(s);
  for (const p of todaysSpots(s)) if (!got.includes(p.key)) g += `<g class="bay-spot bay-find" data-find="${p.key}" role="button" tabindex="0" aria-label="Something sparkly"><circle cx="${p.x}" cy="${p.y}" r="22" fill="transparent"/><g transform="translate(${p.x} ${p.y})"><g class="bay-twinkle"><path d="M0 -14 Q2 -2 14 0 Q2 2 0 14 Q-2 2 -14 0 Q-2 -2 0 -14Z" fill="#fff6a8" ${st(1.4)}/></g></g></g>`;
  const tidied = tidiedToday(s);
  for (const p of todaysLitter(s)) if (!tidied.includes(p.key)) g += litterSVG(p);
  for (const a of AREAS) if (!areaOpen(s, a.id)) g += areaCover(a);
  if (boostOn(s)) g += `<g pointer-events="none" transform="translate(${W - 150} 16)"><rect width="134" height="26" rx="13" fill="#fff3b0" ${st(1.8)}/><text x="67" y="17.5" font-family="Sour Gummy, sans-serif" font-weight="800" font-size="11" fill="${O}" text-anchor="middle">🍦 ${bs(s).boost.mult}x until ${new Date(bs(s).boost.until).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })}</text></g>`;
  return `<svg class="bay-svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg">${g}</svg>`;
}

// ---------- the bay screen ----------
let wrap = null; let timer = null; let onLeave = null;
const tillText = (s) => `${ico('coin')} <b>${money(bs(s).till)}</b><small>${tillFull(s) ? 'Full!' : 'Collect'}</small>`;
function refreshBar() {
  if (!wrap) return; const s = G.state; tickBay(s);
  const t = wrap.querySelector('#bayTill'); t.innerHTML = tillText(s); t.classList.toggle('full', tillFull(s)); t.disabled = bs(s).till < 1;
  wrap.querySelector('#bayRate').textContent = `${money(bayRate(s))}/min`;
  const n = FINDS.filter((f) => bs(s).journal[f.id] > 0).length;
  wrap.querySelector('#bayJournal').innerHTML = `🧭 <b>${n}/${FINDS.length}</b>${findsLeft(s) ? `<i class="bay-n">${findsLeft(s)}</i>` : ''}`;
}
function drawMap() {
  if (!wrap) return;
  const sc = wrap.querySelector('#bayScroll'); const l = sc.scrollLeft; const t = sc.scrollTop;
  sc.innerHTML = mapSVG(G.state); sc.scrollLeft = l; sc.scrollTop = t;
  refreshBar();
}
export function closeBay() {
  if (!wrap) return;
  clearInterval(timer); timer = null; wrap.remove(); wrap = null;
  save(); changed('money');
  const cb = onLeave; onLeave = null; if (cb) cb();
}
export function openBay(leave) {
  const s = G.state;
  if (!bayOpen(s)) { openingCard(leave); return; }
  if (wrap) { drawMap(); return; }
  onLeave = leave || null;
  tickBay(s);
  wrap = document.createElement('div');
  wrap.className = 'bay-wrap';
  wrap.innerHTML = `<div class="bay-top"><button class="pill small" id="bayHome" aria-label="Take the train home">🚂 Home</button><div class="bay-title">Buttercup Bay</div><button class="pill small" id="bayList" aria-label="All places in the bay">📋 Places</button></div>
    <div class="bay-bar"><button class="bay-till" id="bayTill"></button><span class="bay-rate" id="bayRate"></span><button class="pill small" id="bayJournal" aria-label="Explorer's journal"></button></div>
    <div class="bay-scroll" id="bayScroll"></div>
    <p class="bay-hint">Scroll around to explore. Tap a building to buy or expand it, look for sparkles (little finds every day), and tidy the beach for hearts.</p>`;
  document.body.appendChild(wrap);
  drawMap();
  // Start at the Harbour, where the train pulls in.
  const sc = wrap.querySelector('#bayScroll'); sc.scrollLeft = 0; sc.scrollTop = Math.max(0, 470 - sc.clientHeight / 2);
  wrap.querySelector('#bayHome').onclick = closeBay;
  wrap.querySelector('#bayList').onclick = openPlaces;
  wrap.querySelector('#bayJournal').onclick = openJournal;
  wrap.querySelector('#bayTill').onclick = () => { const n = collectTill(); if (n) { toast(`💰 Collected <b>${money(n)}</b> from the bay!`); refreshBar(); } };
  sc.addEventListener('click', (e) => {
    const el = e.target.closest('[data-b], [data-area], [data-find], [data-station], [data-litter]'); if (!el) return;
    if (el.dataset.litter) {
      const r = tidyLitter(el.dataset.litter); if (!r) return;
      el.remove(); refreshBar();
      toast(r.clean ? `🏖️ You tidied ${esc(r.what)}. The beach is spotless! +${r.hearts} ${ico('heart')}` : `🧹 You tidied ${esc(r.what)} off the beach. +${r.hearts} ${ico('heart')} <small>(${litterLeft(G.state)} left today)</small>`, 3000);
      return;
    }
    if (el.dataset.b) openBuilding(el.dataset.b);
    else if (el.dataset.area) openArea(el.dataset.area);
    else if (el.dataset.station) openStation();
    else if (el.dataset.find) {
      const r = takeFind(el.dataset.find); if (!r) return;
      el.remove(); refreshBar();
      openModal(`<h2>${r.first ? 'A new find!' : 'You found something!'}</h2><div class="bay-find-art">${findSVG(r.f.id)}</div>
        <p style="text-align:center"><b>${esc(r.f.name)}</b>${RARE_FINDS.has(r.f.id) ? ' ✨ (rare!)' : ''}</p>
        <div class="van-haul"><span>${ico('coin')} <b>+${money(r.coins)}</b></span><span>${ico('heart')} <b>+${r.hearts}</b></span></div>
        <p class="hint" style="text-align:center">${r.done ? `🧭 <b>Your explorer's journal is full!</b> The whole bay now earns ${Math.round(EXPLORER_BONUS * 100)}% more, for good.` : r.first ? 'It goes in your explorer\'s journal (+10 hearts for a first find).' : `You have found ${bs(G.state).journal[r.f.id]} of these.`} ${findsLeft(G.state) ? `${findsLeft(G.state)} more sparkle${findsLeft(G.state) === 1 ? '' : 's'} around town today.` : 'That was the last sparkle today. New ones tomorrow!'}</p>
        <div class="btns"><button class="pill go" id="fdOk">Lovely!</button></div>`).querySelector('#fdOk').onclick = closeModal;
    }
  });
  timer = setInterval(refreshBar, 1000);
}

function openingCard(leave) {
  const s = G.state; const can = s.money >= BAY_COST;
  const m = openModal(`<h2>🚂 Open a new branch</h2>
    <div class="bay-hero"><svg viewBox="-10 -40 240 160">${`<g transform="translate(0 0)">${BAY_ART.branch.draw()}</g><g transform="translate(118 50) scale(.8)">${TRAIN()}</g>`}</svg></div>
    <p style="text-align:center">A train ride away is <b>Buttercup Bay</b>, a sunny seaside town with no bookshop at all. Time for a second Dairy Tale!</p>
    <ul class="kn-pitch"><li>🗺️ A brand new town map to scroll around and explore, with districts hidden under clouds until you clear the path.</li><li>🏗️ Buildings to buy and expand: a carousel, a food decorating café, a cinema, a cosy hospital, a hotel, a spa, an aquarium and an arcade. They all earn into the bay's till, even while you are away.</li><li>🛍️ A mini mall with five shops: furniture for coins, hearts, ice creams, souvenirs and gifts for your cow friends.</li><li>✨ Sparkles hide little finds around town every day.</li></ul>
    <p class="hint" style="text-align:center">Nothing at home changes: your bookshop, town and apartment stay just as they are.</p>
    <div class="btns bay-btns"><button class="pill go" id="bayBuy" ${can ? '' : 'disabled'}>Open it for ${ico('coin')} ${money(BAY_COST)}</button><button class="pill" id="bayClose">Not yet</button></div>`);
  m.querySelector('#bayClose').onclick = closeModal;
  m.querySelector('#bayBuy').onclick = () => {
    if (!openBranch()) return;
    closeModal(); openBay(leave);
    setTimeout(() => toast('🎉 <b>The Bay branch is open!</b> Scroll around town and tap the sparkles.', 4600), 300);
  };
}

function openStation() {
  const m = openModal(`<h2>🚂 Buttercup Bay station</h2><div class="bay-hero"><svg viewBox="-6 -40 110 90">${TRAIN()}</svg></div>
    <p style="text-align:center">The little train runs back home whenever you like. The bay keeps earning while you are gone.</p>
    <div class="btns"><button class="pill go" id="stHome">Ride home</button><button class="pill" id="stStay">Stay a while</button></div>`);
  m.querySelector('#stHome').onclick = () => { closeModal(); closeBay(); };
  m.querySelector('#stStay').onclick = closeModal;
}

function openArea(id) {
  const s = G.state; const a = AREAS.find((x) => x.id === id);
  const inside = BUILDINGS.filter((b) => b.area === id).map((b) => b.name).join(', ');
  const m = openModal(`<h2>${a.icon} ${esc(a.name)}</h2>
    <p style="text-align:center">${esc(a.blurb)}</p>
    <p class="hint" style="text-align:center">Clearing the path opens the district: ${esc(inside)}${id === 'mallsq' ? ' (the mini mall opens straight away)' : ''}, new sparkles, and new spots for souvenirs.</p>
    <div class="btns bay-btns"><button class="pill go" id="arBuy" ${s.money < a.cost ? 'disabled' : ''}>Clear the path for ${ico('coin')} ${money(a.cost)}</button><button class="pill" id="arClose">Close</button></div>`);
  m.querySelector('#arClose').onclick = closeModal;
  m.querySelector('#arBuy').onclick = () => {
    if (!clearArea(id)) return;
    closeModal(); drawMap();
    toast(`☁️ The clouds lifted over <b>${esc(a.name)}</b>!${id === 'mallsq' ? ' The mini mall is open.' : ''}`, 4200);
  };
}

export function openBuilding(id) {
  const s = G.state; const bd = BUILDINGS.find((x) => x.id === id); const l = lvlOf(s, id);
  const c = l ? (l < MAX_LVL ? upCost(bd, l) : 0) : bd.cost;
  const mult = bayMult(s);
  const now = buildRate(s, bd, l) * mult; const next = buildRate(s, bd, Math.min(MAX_LVL, l + 1)) * mult;
  const m = openModal(`<h2>${esc(bd.name)}</h2>
    <div class="bay-hero ${l ? '' : 'dim'}">${buildingSVG(id)}</div>
    <p style="text-align:center">${esc(bd.what)}</p>
    ${l ? `<p class="bay-stars">${stars(l)} <small>${LVL_NAMES[l]}</small></p><div class="van-haul"><span>Earns <b>${money(now)}/min</b></span>${l < MAX_LVL ? `<span>Next level: <b>${money(next)}/min</b></span>` : '<span>Fully expanded!</span>'}</div>` : `<div class="van-haul"><span>Will earn <b>${money(next)}/min</b></span></div>`}
    <div class="btns bay-btns">${id === 'hotel' && l ? `<button class="pill pink" id="bdHotel">🏨 Go inside and run the hotel${hotelNeeds(s) ? ` <small>(${hotelNeeds(s)} waiting)</small>` : ''}</button>` : ''}${id === 'cafe' && l ? `<button class="pill pink" id="bdSweet">🧁 Go inside and decorate <small>(${ordersLeft(s) ? `${ordersLeft(s)} paid orders left` : 'for fun'})</small></button>` : ''}${id === 'hospital' && l ? `<button class="pill pink" id="bdHosp">Go inside and see patients <small>(${hospNeeds(s) ? `${hospNeeds(s)} waiting for you` : paidLeft(s) ? `${paidLeft(s)} paid patients left` : 'for fun'})</small></button>` : ''}${id === 'spa' && l ? `<button class="pill pink" id="bdSpa">Go inside and run the spa <small>(${spaNeeds(s) ? `${spaNeeds(s)} waiting for you` : spaPaidLeft(s) ? `${spaPaidLeft(s)} paid guests left` : 'for fun'})</small></button>` : ''}${id === 'aquarium' && l ? `<button class="pill pink" id="bdAqua">Go inside and run it${aquaNeeds(s) ? ` <small>(${aquaNeeds(s)} waiting)</small>` : ''}</button>` : ''}${id === 'cinema' && l ? `<button class="pill pink" id="bdCine">Go inside and run it${cineNeeds(s) ? ` <small>(${cineNeeds(s)} waiting)</small>` : ''}</button>` : ''}${l && BAY_GAMES[id] && id !== 'hotel' ? `<button class="pill pink" id="bdGame">${BAY_GAMES[id].icon} Play ${esc(BAY_GAMES[id].name)} <small>(${playsLeft(id) ? `${playsLeft(id)} left today` : 'for fun'})</small></button>` : ''}${id === 'mall' && l ? '<button class="pill pink" id="bdMall">🛍️ Go inside</button>' : ''}${l < MAX_LVL ? `<button class="pill go" id="bdBuy" ${s.money < c ? 'disabled' : ''}>${l ? `Expand to ${LVL_NAMES[l + 1].toLowerCase()}` : 'Buy it'} for ${ico('coin')} ${money(c)}</button>` : ''}<button class="pill" id="bdClose">Close</button></div>`);
  m.querySelector('#bdClose').onclick = closeModal;
  const mb = m.querySelector('#bdMall'); if (mb) mb.onclick = () => openMall();
  const gb = m.querySelector('#bdGame'); if (gb) gb.onclick = () => openBayGame(id);
  const wb = m.querySelector('#bdSweet'); if (wb) wb.onclick = () => { closeModal(); openSweet(() => { if (wrap) drawMap(); }); };
  const pb = m.querySelector('#bdHosp'); if (pb) pb.onclick = () => { closeModal(); openHospital(() => { if (wrap) drawMap(); }); };
  const sb = m.querySelector('#bdSpa'); if (sb) sb.onclick = () => { closeModal(); openSpa(() => { if (wrap) drawMap(); }); };
  const ab = m.querySelector('#bdAqua'); if (ab) ab.onclick = () => { closeModal(); openAqua(() => { if (wrap) drawMap(); }); };
  const cb = m.querySelector('#bdCine'); if (cb) cb.onclick = () => { closeModal(); openCine(() => { if (wrap) drawMap(); }); };
  const hb = m.querySelector('#bdHotel'); if (hb) hb.onclick = () => { closeModal(); openHotel(); };
  const b = m.querySelector('#bdBuy');
  if (b) b.onclick = () => {
    if (!buyBuilding(id)) return;
    drawMap(); openBuilding(id);
    toast(l ? `✨ <b>${esc(bd.name)}</b> grew to level ${l + 1}!` : `🎉 <b>${esc(bd.name)}</b> is yours! It earns into the bay's till.`, 3600);
  };
}

function openPlaces() {
  const s = G.state;
  const rows = AREAS.map((a) => {
    if (!areaOpen(s, a.id)) return `<div class="row dim"><span class="van-ico">${a.icon}</span><div class="grow"><div class="name">${esc(a.name)}</div><div class="sub">☁️ Under clouds. Clear the path for ${money(a.cost)}</div></div><button class="buy" data-ar="${a.id}">Look</button></div>`;
    return `<div class="swatch-head">${a.icon} ${esc(a.name)}</div>` + BUILDINGS.filter((b) => b.area === a.id).map((b) => { const l = lvlOf(s, b.id); return `<div class="row"><div class="grow"><div class="name">${esc(b.name)} <small>${l ? stars(l) : 'for sale'}</small></div><div class="sub">${l ? `${money(buildRate(s, b) * bayMult(s))}/min` : `${money(b.cost)} to buy`}</div></div><button class="buy" data-bd="${b.id}">${l ? (l < MAX_LVL ? 'Expand' : 'View') : 'Buy'}</button></div>`; }).join('');
  }).join('');
  const m = openModal(`<h2>📋 Around the bay</h2>
    <div class="van-haul"><span>Earning <b>${money(bayRate(s))}/min</b></span><span>Till holds <b>12 hours</b></span></div>
    ${bayMult(s) > 1 ? `<p class="hint" style="text-align:center">Bonuses: ${[decorBonus(s) ? `souvenirs +${Math.round(decorBonus(s) * 100)}%` : '', journalDone(s) ? `explorer +${EXPLORER_BONUS * 100}%` : '', curioBayBonus(s) ? `treasures +${Math.round(curioBayBonus(s) * 100)}%` : ''].filter(Boolean).join(', ')}</p>` : ''}
    ${rows}
    <p class="hint" style="text-align:center">${money(bs(s).earned)} collected from the bay so far.</p>
    <div class="btns"><button class="pill" id="plClose">Close</button></div>`);
  m.querySelector('#plClose').onclick = closeModal;
  m.querySelectorAll('[data-bd]').forEach((b) => { b.onclick = () => openBuilding(b.dataset.bd); });
  m.querySelectorAll('[data-ar]').forEach((b) => { b.onclick = () => openArea(b.dataset.ar); });
}

function openJournal() {
  const s = G.state; const j = bs(s).journal; const n = FINDS.filter((f) => j[f.id] > 0).length;
  const m = openModal(`<h2>🧭 Explorer's journal</h2>
    <p style="text-align:center">Sparkles hide around every open district, two in each, every day. Find all ${FINDS.length} things and the whole bay earns ${EXPLORER_BONUS * 100}% more, for good.</p>
    <div class="bay-journal">${FINDS.map((f) => (j[f.id] > 0 ? `<div class="bay-jcell">${findSVG(f.id)}<b>${esc(f.name)}</b><small>× ${j[f.id]}</small></div>` : '<div class="bay-jcell unknown"><span>?</span><b>Not found yet</b></div>')).join('')}</div>
    <p class="hint" style="text-align:center">${n}/${FINDS.length} found${journalDone(s) ? ' · explorer bonus on!' : ''} · ${findsLeft(s) ? `${findsLeft(s)} sparkle${findsLeft(s) === 1 ? '' : 's'} left today` : 'all found today'}</p>
    <div class="btns"><button class="pill" id="jnClose">Close</button></div>`);
  m.querySelector('#jnClose').onclick = closeModal;
}

// ---------- inside the mini mall ----------
const STORES = [
  { id: 'home', name: 'Home & Co', what: 'Furniture for your apartment, for coins' },
  { id: 'gems', name: 'Sparkle Gems', what: 'Trade coins for hearts' },
  { id: 'scoops', name: 'Sweet Scoops', what: 'Ice creams that speed up the bay' },
  { id: 'souvenir', name: 'Bay Souvenirs', what: 'Decor for the bay, each a lasting bonus' },
  { id: 'gifts', name: 'Petal & Post', what: 'Gift boxes for your cow friends' },
  { id: 'pets', name: 'Paws & Purrs', what: 'Pet beds and treat hampers for your pets' },
  { id: 'curio', name: 'Curio corner', what: 'Rare treasures and treats for the whole town' },
];
export function openMall() {
  const m = openModal(`<h2>🛍️ The mini mall</h2>
    <p style="text-align:center">Seven little shops under a glass roof, each with something special.</p>
    <div class="mall-grid">${STORES.map((x) => `<button class="mall-front" data-store="${x.id}">${MALL_FRONTS[x.id]()}<b>${esc(x.name)}</b><small>${esc(x.what)}</small></button>`).join('')}
</div>
    ${cardHTML(G.state)}
    <div class="btns"><button class="pill" id="mlClose">Back to the bay</button></div>`);
  m.querySelector('#mlClose').onclick = closeModal;
  m.querySelectorAll('[data-store]').forEach((b) => { b.onclick = () => openStore(b.dataset.store); });
  const cc = m.querySelector('#cardClaim'); if (cc) cc.onclick = () => {
    const s = G.state; const mm = bs(s).mall; if ((mm.stamps || 0) < CARD_STAMPS) return;
    const r = cardReward(s); mm.stamps -= CARD_STAMPS; mm.cards = (mm.cards || 0) + 1; mm.cardFull = mm.stamps >= CARD_STAMPS ? 1 : 0;
    s.hearts += r.hearts; earn(r.coins);
    if (r.scoop && !boostOn(s)) { tickBay(s); bs(s).boost = { until: Date.now() + 120 * 60000, mult: 3 }; drawMap(); }
    play('yay'); confetti(100); save(); changed('money'); changed('hearts');
    toast(`🎫 Loyalty reward: +${r.hearts} ${ico('heart')} and ${money(r.coins)}${r.scoop ? ', plus a Golden scoop: the bay earns 3x for 2 hours!' : ''}`, 4800); openMall();
  };
}
function cardHTML(s) {
  const m = bs(s).mall; const n = Math.min(CARD_STAMPS, m.stamps || 0); const r = cardReward(s);
  return `<div class="mall-card"><div class="mall-card-head"><b>🎫 Mini mall loyalty card</b><small>${m.cards ? `${m.cards} card${m.cards === 1 ? '' : 's'} filled` : 'A stamp for every purchase'}</small></div>
    <div class="mall-stamps">${Array.from({ length: CARD_STAMPS }, (_, i) => `<i class="${i < n ? 'on' : ''}">${i < n ? '🐮' : i + 1}</i>`).join('')}</div>
    ${n >= CARD_STAMPS ? `<button class="pill go" id="cardClaim">Claim: +${r.hearts} hearts and ${money(r.coins)}${r.scoop ? ' and a Golden scoop' : ''}</button>` : `<small class="mall-card-next">Fill it for ${r.hearts} hearts and ${money(r.coins)}${r.scoop ? ', plus a Golden scoop (3x for 2 hours)' : '. Every third card adds a Golden scoop!'}</small>`}</div>`;
}
function storeShell(id, body, foot = '') {
  const x = STORES.find((y) => y.id === id);
  const m = openModal(`<h2>${esc(x.name)}</h2>${keeperHTML(id)}${body}${foot}
    <div class="btns"><button class="pill" id="stBack">‹ Back to the mall</button></div>`);
  m.querySelector('#stBack').onclick = openMall;
  return m;
}
function openStore(id) {
  const s = G.state;
  if (id === 'home') {
    const stock = homeStock(s); const hot = todayPick('homepick', stock); const hp = (f) => Math.round(furnPrice(f) * (f === hot ? 0.7 : 1) / 1000) * 1000;
    const m = storeShell(id, `<p style="text-align:center">Lovely furniture, paid for in coins instead of hearts. Six new pieces every morning.</p>
      <div class="mall-items">${stock.map((f) => { const k = `home:${f.id}`; const got = boughtToday(s, k); const own = s.apartment.owned[f.id] || 0; const c = hp(f); return `<div class="mall-item ${f === hot ? 'special' : ''}">${f === hot ? '<span class="mall-deal">30% off today</span>' : ''}<div class="mall-thumb">${furnitureSVG(f.id, COWS)}</div><b>${esc(f.name)}</b><small>${own ? `You have ${own}` : 'New for you!'}</small>${got ? '<span class="secret-tag">Bought today</span>' : `<button class="buy" data-home="${f.id}" data-cost="${c}" ${s.money < c ? 'disabled' : ''}>${ico('coin')} ${money(c)}</button>`}</div>`; }).join('')}</div>
      <p class="hint" style="text-align:center">Pieces go to your apartment Storage.</p>`);
    m.querySelectorAll('[data-home]').forEach((b) => { b.onclick = () => {
      const s2 = G.state; const f = FURNITURE.find((x) => x.id === b.dataset.home); const k = `home:${f.id}`;
      if (boughtToday(s2, k) || !spend(s2, hp(f))) return;
      s2.apartment.owned[f.id] = (s2.apartment.owned[f.id] || 0) + 1; markBought(s2, k);
      play('yay'); save(); changed('money'); changed('apartment');
      toast(`🛋️ <b>${esc(f.name)}</b> is on its way to your apartment Storage!`); openStore(id);
    }; });
  } else if (id === 'gems') {
    const gemDay = todayPick('gem', GEMS); const gh = (g) => (g === gemDay ? Math.round(g.hearts * 1.25) : g.hearts);
    const m = storeShell(id, `<p style="text-align:center">Sparkly heart jewellery. Each piece can be bought once a day, and turns into hearts for you to spend.</p>
      ${GEMS.map((g) => { const got = boughtToday(s, `gem:${g.id}`); return `<div class="row"><span class="van-ico">💖</span><div class="grow"><div class="name">${esc(g.name)}</div><div class="sub">+${gh(g)} hearts${g === gemDay ? ' · ✨ gem of the day, 25% more' : ''}</div></div>${got ? '<span class="secret-tag">Tomorrow</span>' : `<button class="buy" data-gem="${g.id}" data-cost="${g.cost}" ${s.money < g.cost ? 'disabled' : ''}>${ico('coin')} ${money(g.cost)}</button>`}</div>`; }).join('')}`);
    m.querySelectorAll('[data-gem]').forEach((b) => { b.onclick = () => {
      const s2 = G.state; const g = GEMS.find((x) => x.id === b.dataset.gem); const k = `gem:${g.id}`;
      if (boughtToday(s2, k) || !spend(s2, g.cost)) return;
      s2.hearts += gh(g); markBought(s2, k);
      play('yay'); confetti(30); save(); changed('money'); changed('hearts');
      toast(`💖 +${gh(g)} ${ico('heart')} from the <b>${esc(g.name)}</b>!`); openStore(id);
    }; });
  } else if (id === 'scoops') {
    const on = boostOn(s); const bo = bs(s).boost; const flav = todayPick('scoop', SCOOPS); const sc = (s2, x) => Math.round(scoopCost(s2, x) * (x === flav ? 0.75 : 1) / 1000) * 1000;
    const m = storeShell(id, `<p style="text-align:center">An ice cream for every cow in the bay! While it lasts, every building earns faster. One boost at a time, and each ice cream once a day.</p>
      ${on ? `<div class="cb-news">🍦 The bay is earning <b>${bo.mult}x</b> until ${new Date(bo.until).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })}.</div>` : ''}
      ${SCOOPS.map((x) => { const got = boughtToday(s, `scoop:${x.id}`); const c = sc(s, x); return `<div class="row"><span class="van-ico">🍦</span><div class="grow"><div class="name">${esc(x.name)}${x === flav ? ' <small class="mall-deal-in">flavour of the day, 25% off</small>' : ''}</div><div class="sub">The bay earns ${x.mult}x for ${x.mins >= 60 ? `${x.mins / 60} hour${x.mins > 60 ? 's' : ''}` : `${x.mins} minutes`} (about ${money(bayRate(s) * x.mins * (x.mult - 1))} extra)</div></div>${got ? '<span class="secret-tag">Tomorrow</span>' : `<button class="buy" data-scoop="${x.id}" data-cost="${c}" ${s.money < c || on ? 'disabled' : ''}>${ico('coin')} ${money(c)}</button>`}</div>`; }).join('')}
      <p class="hint" style="text-align:center">Collect the till now and then, so it has room for the extra.</p>`);
    m.querySelectorAll('[data-scoop]').forEach((b) => { b.onclick = () => {
      const s2 = G.state; const x = SCOOPS.find((y) => y.id === b.dataset.scoop); const k = `scoop:${x.id}`;
      if (boughtToday(s2, k) || boostOn(s2) || !spend(s2, sc(s2, x))) return;
      tickBay(s2); bs(s2).boost = { until: Date.now() + x.mins * 60000, mult: x.mult }; markBought(s2, k);
      play('yay'); confetti(40); save(); changed('money'); drawMap();
      toast(`🍦 <b>${esc(x.name)}</b> for everyone! The bay earns ${x.mult}x for a while.`); openStore(id);
    }; });
  } else if (id === 'souvenir') {
    const m = storeShell(id, `<p style="text-align:center">Pretty things for the town itself. Each one goes up around the bay and makes everything there earn a little more, for good.</p>
      <div class="mall-items">${DECOR.map((d) => { const own = !!bs(s).decor[d.id]; const open = areaOpen(s, d.area); const a = AREAS.find((x) => x.id === d.area); return `<div class="mall-item ${open ? '' : 'dim'}"><div class="mall-thumb"><svg viewBox="-6 -10 ${d.id === 'bunting' ? 132 : d.id === 'umbrellas' ? 112 : 56} 64">${DECOR_ART[d.id]()}</svg></div><b>${esc(d.name)}</b><small>+${Math.round(d.bonus * 100)}% bay earnings</small>${own ? '<span class="secret-tag">In town ✓</span>' : !open ? `<span class="secret-tag">Opens with ${esc(a.name)}</span>` : `<button class="buy" data-dec="${d.id}" data-cost="${d.cost}" ${s.money < d.cost ? 'disabled' : ''}>${ico('coin')} ${money(d.cost)}</button>`}</div>`; }).join('')}</div>`);
    m.querySelectorAll('[data-dec]').forEach((b) => { b.onclick = () => {
      const s2 = G.state; const d = DECOR.find((x) => x.id === b.dataset.dec);
      if (bs(s2).decor[d.id] || !areaOpen(s2, d.area) || !spend(s2, d.cost)) return;
      tickBay(s2); bs(s2).decor[d.id] = Date.now(); stampCard(s2);
      play('yay'); confetti(40); save(); changed('money'); drawMap();
      toast(`🎀 The <b>${esc(d.name.toLowerCase())}</b> went up around the bay!`); openStore(id);
    }; });
  } else if (id === 'gifts') {
    const cows = giftCows(s); const star = todayPick('giftcow', cows); const pts = (c) => (c === star ? GIFT_PTS * 2 : GIFT_PTS);
    const m = storeShell(id, `<p style="text-align:center">Send a gift box of flowers and treats to a cow friend back home: +${GIFT_PTS} friendship. One box per cow a day.</p>
      ${cows.length ? cows.map((c) => { const f = (s.friends || {})[c.id] || { pts: 0 }; const lv = LEVELS[levelFor(f.pts || 0)].name; const got = boughtToday(s, `gift:${c.id}`); return `<div class="row"><svg class="mall-cow" viewBox="0 0 100 112">${inner(cowSVG(c, 'happy'))}</svg><div class="grow"><div class="name">${esc(c.name)}</div><div class="sub">${esc(lv)}${c === star ? ' · 💝 cow of the day: double friendship' : ''}</div></div>${got ? '<span class="secret-tag">Sent today</span>' : `<button class="buy" data-gift="${c.id}" data-cost="${GIFT_COST}" ${s.money < GIFT_COST ? 'disabled' : ''}>${ico('coin')} ${money(GIFT_COST)}</button>`}</div>`; }).join('') : '<p class="hint" style="text-align:center">Meet some regular cows in the bookshop first.</p>'}`);
    m.querySelectorAll('[data-gift]').forEach((b) => { b.onclick = () => {
      const s2 = G.state; const c = COWS.find((x) => x.id === b.dataset.gift); const k = `gift:${c.id}`;
      if (boughtToday(s2, k) || !spend(s2, GIFT_COST)) return;
      const giftCows2 = giftCows(s2); const star2 = todayPick('giftcow', giftCows2); const n = star2 && star2.id === c.id ? GIFT_PTS * 2 : GIFT_PTS;
      markBought(s2, k); friendClub(c.id, n);
      play('pat'); save(); changed('money');
      toast(`💌 <b>${esc(c.name)}</b> loved her gift box! +${n} friendship.`); openStore(id);
    }; });
  } else if (id === 'curio') {
    openCurio(); return;
  } else if (id === 'pets') {
    const beds = petBedStock(s); const hamper = boughtToday(s, 'pets:hamper');
    const m = storeShell(id, `<p style="text-align:center">Everything for the pets back home. Three cosy pet beds a day, paid for in coins, and a treat hamper.</p>
      <div class="row"><div class="mall-hamper">${PET_TREATS.slice(0, 4).map((t) => petTreatSVG(t.id)).join('')}</div><div class="grow"><div class="name">Treat hamper</div><div class="sub">${HAMPER_N} treats of every kind for your pets' treat jar</div></div>${hamper ? '<span class="secret-tag">Tomorrow</span>' : `<button class="buy" data-hamper="1" data-cost="${HAMPER_COST}" ${s.money < HAMPER_COST ? 'disabled' : ''}>${ico('coin')} ${money(HAMPER_COST)}</button>`}</div>
      <div class="mall-items">${beds.map((f) => { const k = `pets:${f.id}`; const got = boughtToday(s, k); const own = s.apartment.owned[f.id] || 0; const c = furnPrice(f); return `<div class="mall-item"><div class="mall-thumb">${furnitureSVG(f.id, COWS)}</div><b>${esc(f.name)}</b><small>${own ? `You have ${own}` : 'New for you!'}</small>${got ? '<span class="secret-tag">Bought today</span>' : `<button class="buy" data-bed="${f.id}" data-cost="${c}" ${s.money < c ? 'disabled' : ''}>${ico('coin')} ${money(c)}</button>`}</div>`; }).join('') || '<p class="hint">You have every pet bed already!</p>'}</div>
      <p class="hint" style="text-align:center">Beds go to your apartment Storage. Muffin the shop cat is asleep in the window.</p>`);
    const hb = m.querySelector('[data-hamper]'); if (hb) hb.onclick = () => {
      const s2 = G.state; if (boughtToday(s2, 'pets:hamper') || !spend(s2, HAMPER_COST)) return;
      for (const t of PET_TREATS) s2.pet.treats[t.id] = (s2.pet.treats[t.id] || 0) + HAMPER_N;
      markBought(s2, 'pets:hamper'); play('yay'); save(); changed('money');
      toast(`🧺 A treat hamper: ${HAMPER_N} of every treat went into your pets' treat jar!`); openStore(id);
    };
    m.querySelectorAll('[data-bed]').forEach((b) => { b.onclick = () => {
      const s2 = G.state; const f = FURNITURE.find((x) => x.id === b.dataset.bed); const k = `pets:${f.id}`;
      if (boughtToday(s2, k) || !spend(s2, furnPrice(f))) return;
      s2.apartment.owned[f.id] = (s2.apartment.owned[f.id] || 0) + 1; markBought(s2, k);
      play('yay'); save(); changed('money'); changed('apartment');
      toast(`🐾 <b>${esc(f.name)}</b> is in your apartment Storage!`); openStore(id);
    }; });
  }
}
const HAMPER_N = 3;
const HAMPER_COST = 100000;
function petBedStock(s) {
  const pool = FURNITURE.filter((f) => f.group === 'petbeds' && f.hearts > 0 && !f.flower && !f.secret && !f.exclusive);
  const fresh = pool.filter((f) => !(s.apartment.owned[f.id] > 0)); const src = fresh.length >= 3 ? fresh : pool;
  const r = seeded(`beds:${dayKey()}`); const left = src.slice(); const out = [];
  while (out.length < 3 && left.length) out.push(left.splice(Math.floor(r() * left.length), 1)[0]);
  return out;
}

// The Curio corner: a glass cabinet of treasures (one on sale at a time) and a treat for the town.
function openCurio() {
  const s = G.state; const c = curioState(s); const nx = nextTreasure(s); const n = treasureCount(s);
  const party = todaysParty(); const pc = partyCost(s); const done = partyDone(s);
  const cells = TREASURES.map((t) => (c.got[t.id] ? `<div class="curio-cell got" title="${esc(t.name)}"><span>${t.icon}</span><small>${esc(t.name)}</small></div>` : `<div class="curio-cell ${nx && nx.id === t.id ? 'next' : ''}"><span>${nx && nx.id === t.id ? t.icon : '?'}</span><small>${nx && nx.id === t.id ? 'On sale' : 'Coming later'}</small></div>`)).join('');
  const perk = (t) => (t.perk === 'shop' ? `books sell ${Math.round(t.bonus * 100)}% more` : `the bay earns ${Math.round(t.bonus * 100)}% more`);
  const m = storeShell('curio', `<p style="text-align:center">Rare treasures for your spare millions, and a treat for the whole town once a day.</p>
    <div class="swatch-head">🗝️ The treasure cabinet <small>${n}/${TREASURES.length}</small></div>
    <div class="curio-cab">${cells}</div>
    ${nx ? `<div class="row curio-offer"><span class="van-ico">${nx.icon}</span><div class="grow"><div class="name">${esc(nx.name)}</div><div class="sub">"${esc(nx.note)}"<br>+${nx.hearts} hearts, and ${perk(nx)}, for good.</div></div><button class="buy" id="cuBuy" ${s.money < nx.cost ? 'disabled' : ''}>${ico('coin')} ${money(nx.cost)}</button></div>`
      : `<div class="cb-news">✨ Your cabinet is full! Books sell ${Math.round(CABINET_BONUS.shop * 100)}% more on top of every treasure's own bonus.</div>`}
    ${nx ? `<p class="hint" style="text-align:center">Fill the whole cabinet for ${CABINET_BONUS.hearts} hearts and books selling ${Math.round(CABINET_BONUS.shop * 100)}% more.</p>` : ''}
    <div class="swatch-head">🎉 Treat the town</div>
    <div class="row curio-offer"><span class="van-ico">${party.icon}</span><div class="grow"><div class="name">Today: ${esc(party.name)}</div><div class="sub">${esc(party.what)}<br>+${PARTY_HEARTS} hearts, +${PARTY_FRIEND} friendship with every cow friend you have met, and the bay earns 2x for an hour.</div></div>${done ? '<span class="secret-tag">Tomorrow</span>' : `<button class="buy" id="cuParty" ${s.money < pc ? 'disabled' : ''}>${ico('coin')} ${money(pc)}</button>`}</div>
    <p class="hint" style="text-align:center">A town treat costs about 5% of your coins (from ${money(1000000)} up to ${money(25000000)}).${c.parties ? ` You have treated the town ${c.parties} time${c.parties === 1 ? '' : 's'}.` : ''}</p>`);
  const b = m.querySelector('#cuBuy'); if (b) b.onclick = () => {
    const r = buyTreasure(nx.id); if (!r) return;
    play('yay'); confetti(r.full ? 160 : 70); drawMap();
    toast(r.full ? `🗝️ <b>${esc(r.t.name)}</b> completes your cabinet! +${r.t.hearts + CABINET_BONUS.hearts} ${ico('heart')} and books sell ${Math.round(CABINET_BONUS.shop * 100)}% more.` : `🗝️ <b>${esc(r.t.name)}</b> is in your cabinet! +${r.t.hearts} ${ico('heart')}`, 4200);
    openCurio();
  };
  const pb = m.querySelector('#cuParty'); if (pb) pb.onclick = () => {
    const r = throwParty(); if (!r) return;
    play('yay'); confetti(140); drawMap();
    toast(`${party.icon} <b>${esc(party.name)}</b>! The whole town came. +${PARTY_HEARTS} ${ico('heart')}${r.cows ? `, ${r.cows} cow friend${r.cows === 1 ? '' : 's'} had a lovely time` : ''}${r.boost ? ', and the bay earns 2x for an hour' : ''}.`, 4800);
    openCurio();
  };
}

// One line for the town map and the Today list.
export function bayPlace(s = G.state) {
  if (!bayShows(s)) return null;
  if (!bayOpen(s)) return { id: 'bay', icon: '🚂', name: 'Buttercup Bay', ready: s.money >= BAY_COST, text: s.money >= BAY_COST ? 'Ready to open a new branch!' : `Open a new branch for ${money(BAY_COST)}` };
  tickBay(s);
  const left = findsLeft(s); const games = anyPlaysLeft(s); const guests = hotelNeeds(s);
  return { id: 'bay', icon: '🚂', name: 'Buttercup Bay', ready: tillFull(s), text: tillFull(s) ? 'The bay\'s till is full' : `${money(bs(s).till)} in the till${left ? ` · ${left} sparkle${left === 1 ? '' : 's'} to find` : ''}${guests ? ` · the hotel needs you` : ''}${hospNeeds(s) ? ' · the hospital needs you' : ''}${spaNeeds(s) ? ' · the spa needs you' : ''}${aquaNeeds(s) ? ' · the aquarium needs you' : ''}${cineNeeds(s) ? ' · the cinema needs you' : ''}${games ? ` · ${games} game${games === 1 ? '' : 's'} to play` : ''}` };
}
