// Bigger homes: move from the little studio upstairs to bigger and bigger places. Each home is wider
// (more room for furniture, and you scroll the room sideways), and has its own built-in look, drawn in
// homeart.js: nooks, shelves, window seats, a sleeping platform, fireplaces, stairs and a conservatory.
// Furniture keeps its place: positions are measured in studio widths (0 to 100 is the studio), and a
// bigger home just adds more room to the right.
// You can move back and forth between homes you own. Each home keeps its own furniture where you left it
// (apartment.layouts holds the homes you are not living in), and every piece in every home still counts
// as decor. Each home also has things to tap: a light switch for a cosy evening, curtains, a fireplace and more.
import { G, save, changed } from './game.js?v=202612131812';
import { esc, money, ico, confetti, toast } from './ui.js?v=202612131812';
import { play } from './audio.js?v=202612131812';
import { homeArtSVG, homeFxSVG, homeNightSVG, fxDefs, fxValue } from './homeart.js?v=202612131812';
import { furnitureSVG } from './art.js?v=202612131812';
import { COWS } from './data.js?v=202612131812';
import { FURNITURE } from './data.js?v=202612131812';

// w: how many studio widths wide. cost: coins (about a quarter of the first prices, so the manor is
// weeks of everyday play, not months).
export const HOMES = [
  { id: 'studio', name: 'Studio', icon: '🛏️', w: 1, cost: 0, blurb: 'The little room over the bookshop where it all started.' },
  { id: 'flat', name: 'Cosy flat', icon: '🪴', w: 1.5, cost: 400000, blurb: 'A reading nook under a sloping ceiling: built-in bookshelves, fairy lights and a window seat over the rooftops.' },
  { id: 'loft', name: 'Garden loft', icon: '🌤️', w: 2, cost: 1000000, blurb: 'An attic with a sleeping platform up a ladder, a cosy den underneath and tall glass doors onto the garden.' },
  { id: 'townhouse', name: 'Townhouse', icon: '🏡', w: 2.5, cost: 2500000, blurb: 'A library wall with a rolling ladder, a bay window seat over the street, a raised dining nook and stairs up.' },
  { id: 'cottage', name: 'Country cottage', icon: '🌾', w: 3, cost: 5000000, blurb: 'A farmhouse kitchen with a range and a dresser, a stable door, a big inglenook fireplace and a glass conservatory.' },
  { id: 'manor', name: 'Farmhouse manor', icon: '🏰', w: 4, cost: 10000000, blurb: 'A grand hall with a sweeping staircase up to a gallery, a two-storey library and an orangery of orange trees.' },
];
export const homeOf = (s = G.state) => HOMES.find((h) => h.id === (s.apartment && s.apartment.home)) || HOMES[0];
export const homeIndex = (s = G.state) => HOMES.indexOf(homeOf(s));
export const aptWidth = (s = G.state) => homeOf(s).w;
// The biggest home you have bought (you can live in a smaller one).
export const bestIndex = (s = G.state) => Math.max(homeIndex(s), ...Object.keys((s.apartment && s.apartment.homes) || {}).map((id) => HOMES.findIndex((h) => h.id === id)));
export const ownsHome = (s, id) => { const i = HOMES.findIndex((h) => h.id === id); return i >= 0 && i <= bestIndex(s); };
export const nextHome = (s = G.state) => HOMES[bestIndex(s) + 1] || null;
const layouts = (s) => s.apartment.layouts || (s.apartment.layouts = {});
// Furniture standing in the homes you are not living in right now.
export const elsewhere = (s = G.state) => Object.values((s.apartment && s.apartment.layouts) || {}).flat();
export const piecesIn = (s, id) => (id === homeOf(s).id ? s.apartment.placed : (layouts(s)[id] || [])).length;
// A home you own but have not lived in since homes kept their own furniture.
export const needsChoice = (s, id) => id !== homeOf(s).id && !layouts(s)[id];

// Move to a home you own. bring: for a home with no furniture of its own yet, bring along the
// pieces that fit (true) or start it empty (false). Pieces that stay behind keep their places.
export function moveHome(id, bring = true) {
  const s = G.state; const a = s.apartment; const h = HOMES.find((x) => x.id === id);
  if (!h || !ownsHome(s, id) || id === homeOf(s).id) return false;
  const L = layouts(s); const from = homeOf(s).id;
  if (L[id]) {
    L[from] = a.placed; a.placed = L[id]; delete L[id];
  } else {
    const fits = (p) => bring && p.x <= h.w * 100 - 2;
    const go = a.placed.filter(fits); const stay = a.placed.filter((p) => !fits(p));
    if (stay.length) L[from] = stay; else delete L[from];
    a.placed = go;
  }
  // the home you left keeps an empty layout, so it never asks again
  if (!L[from]) L[from] = [];
  a.home = h.id;
  play('yay'); save(); changed('apartment');
  return true;
}
// Put every piece in a home you are not living in back into Storage.
export function packHome(id) {
  const s = G.state; const L = layouts(s);
  if (id === homeOf(s).id || !L[id] || !L[id].length) return 0;
  const n = L[id].length; L[id] = []; save(); changed('apartment');
  return n;
}

// Buy the next home and move straight in, bringing everything from the home you are in.
export function buyHome(id) {
  const s = G.state; const h = HOMES.find((x) => x.id === id);
  if (!h || h !== nextHome(s) || s.money < h.cost) return false;
  s.money -= h.cost;
  s.apartment.homes = s.apartment.homes || {};
  s.apartment.homes[h.id] = Date.now();
  moveHome(h.id, true);
  play('yay'); confetti(120); save(); changed('money'); changed('apartment');
  toast(`🏡 <b>Welcome to your ${esc(h.name.toLowerCase())}!</b> Scroll the room sideways to see all the new space.`, 4500);
  return true;
}

// ---------- things to tap ----------
export const fxOf = (s, id) => { const a = s.apartment; a.fx = a.fx || {}; return a.fx[id] || (a.fx[id] = {}); };
export const FX_HEART_DAY = 1;    // hearts for the first tap of each thing, once a day
export function tapFx(key) {
  const s = G.state; const h = homeOf(s); const d = fxDefs(h.id).find((f) => f.key === key);
  if (!d) return null;
  const fx = fxOf(s, h.id); const v = fxValue(h.id, fx, key);
  fx[key] = d.kind === 'cycle' ? (v + 1) % d.n : !v;
  const a = s.apartment; const day = new Date().toDateString();
  if (!a.fxDay || a.fxDay.day !== day) a.fxDay = { day, keys: [] };
  const k = `${h.id}:${key}`; let heart = 0;
  if (!a.fxDay.keys.includes(k)) { a.fxDay.keys.push(k); heart = FX_HEART_DAY; s.hearts += heart; changed('hearts'); }
  save(); changed('apartment');
  return { key, value: fx[key], heart, label: d.label };
}
const fxNew = (s, h, key) => { const a = s.apartment; const day = new Date().toDateString(); return !(a.fxDay && a.fxDay.day === day && a.fxDay.keys.includes(`${h.id}:${key}`)); };
// Tap areas, laid over the room under the furniture. A little sparkle shows the ones not tapped today.
export function homeHotHTML(s = G.state) {
  const h = homeOf(s); const aw = h.w;
  return fxDefs(h.id).map((f) => `<button class="home-hot" data-fx="${f.key}" style="left:${f.x / aw}%;top:${f.y}%;width:${f.w / aw}%;height:${f.h}%" aria-label="${esc(f.label)}">${fxNew(s, h, f.key) ? '<i class="hot-spark">✦</i>' : ''}</button>`).join('');
}
export function homeNightHTML(s = G.state) {
  const h = homeOf(s); const fx = fxOf(s, h.id);
  return fxValue(h.id, fx, 'night') ? homeNightSVG(h.id, h.w, fx) : '';
}
export const FX_SAY = {
  night: (v) => (v ? '🌙 A cosy evening in' : '☀️ Lights back to day'),
  curtains: (v) => (v ? 'Curtains closed, snug as a bug' : 'Curtains open'),
  twinkle: (v) => (v ? '✨ The fairy lights twinkle' : 'Fairy lights steady'),
  cat: (v) => (v ? '🐈 The cat wakes up and purrs' : '🐈 Back to sleep, little cat'),
  table: (v) => (v ? '🥧 Dinner is on the table' : 'Table cleared'),
  fire: (v) => (v ? '🔥 The fire crackles' : 'Fire out'),
  door: (v) => ['Top door open', '🐮 A cow pops by to say moo!', 'Stable door shut'][v],
  chandelier: (v) => (v ? '🕯️ The chandelier sparkles' : 'Chandelier dimmed'),
};

// ---------- the panel in the apartment ----------
export function homesPanelHTML(s = G.state) {
  const cur = homeIndex(s); const best = bestIndex(s);
  return `<p class="hint">Live in any home you own and move back and forth whenever you like. Each home keeps its furniture just where you left it. Tap the little sparkles in a home to switch on lights, fires and more.</p>
    <div class="home-list">${HOMES.map((h, i) => {
    const here = i === cur; const owned = i <= best; const next = i === best + 1;
    const n = owned ? piecesIn(s, h.id) : 0;
    const act = here ? '<span class="home-here-tag">🏡 You live here</span>'
      : owned ? `<button class="pill go home-move" data-move="${h.id}">Move here</button>`
      : next ? `<button class="buy" data-home="${h.id}" data-cost="${h.cost}" ${s.money < h.cost ? 'disabled' : ''}>${ico('coin')} ${money(h.cost)}</button>`
      : `<span class="home-lock">🔒 ${money(h.cost)}</span>`;
    const extra = owned && !here && n ? `<button class="home-pack" data-pack="${h.id}">Pack into Storage</button>` : '';
    return `<div class="home-card ${here ? 'here' : ''} ${owned ? 'owned' : ''} ${i > best + 1 ? 'later' : ''}">
      <div class="home-pic">${homeMini(s, h)}</div>
      <div class="home-info"><div class="home-name">${h.icon} ${esc(h.name)} <small>${h.w === 1 ? '1 room' : `${h.w}× the studio`}</small></div>
      <div class="sub">${esc(h.blurb)}</div>
      ${owned ? `<div class="home-meta"><span>🛋️ ${n} piece${n === 1 ? '' : 's'} of furniture</span><span>${fxDefs(h.id).map((f) => f.icon).join(' ')}</span></div>` : ''}
      <div class="home-acts">${act}${extra}</div></div></div>`;
  }).join('')}</div>`;
}
const fdef = (id) => FURNITURE.find((f) => f.id === id);
// A little picture of a whole home, with its own furniture in it for homes you own.
function homeMini(s, h) {
  const a = s.apartment; const owned = ownsHome(s, h.id);
  const items = !owned ? [] : h.id === homeOf(s).id ? a.placed : (layouts(s)[h.id] || []);
  const fx = fxOf(s, h.id);
  const art = h.w > 1 ? homeArtSVG(h.id, h.w, { prefix: `m${h.id}`, line: 0.6 }) : '';
  const fxs = homeFxSVG(h.id, h.w, fx, { prefix: `m${h.id}`, line: 0.6 });
  const things = items.slice(0, 80).map((p) => { const f = fdef(p.id); if (!f) return ''; return `<div class="mini-item ${f.kind === 'rug' ? 'rug' : ''} ${p.flip ? 'flip' : ''}" style="left:${p.x / h.w}%;top:${p.y}%;width:${f.w / h.w}%;z-index:${f.kind === 'rug' ? 1 : f.kind === 'wall' ? 2 : 3 + Math.round(p.y)}">${furnitureSVG(p.id, COWS)}</div>`; }).join('');
  const night = fxValue(h.id, fx, 'night') ? homeNightSVG(h.id, h.w, fx, { prefix: `m${h.id}` }) : '';
  return `<div class="home-mini" style="--aw:${h.w}"><div class="room-wall wp-${owned ? a.wallpaper : 'cream'}"></div><div class="room-floor fl-${owned ? a.floor : 'oak'}"></div><div class="mini-arch">${art}${fxs}</div><div class="mini-items">${things}</div><div class="mini-night">${night}</div>${owned ? '' : '<div class="mini-lock">🔒</div>'}</div>`;
}

// ---------- the built-in look, drawn behind the furniture ----------
export function homeLookHTML(s = G.state) {
  const h = homeOf(s);
  return (h.w > 1 ? homeArtSVG(h.id, h.w) : '') + homeFxSVG(h.id, h.w, fxOf(s, h.id));
}
