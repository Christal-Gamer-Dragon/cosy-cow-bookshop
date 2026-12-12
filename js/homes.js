// Bigger homes: move from the little studio upstairs to bigger and bigger places. Each home is wider
// (more room for furniture, and you scroll the room sideways), and has its own built-in look, drawn in
// homeart.js: nooks, shelves, window seats, a sleeping platform, fireplaces, stairs and a conservatory.
// Furniture keeps its place: positions are measured in studio widths (0 to 100 is the studio), and a
// bigger home just adds more room to the right.
import { G, save, changed } from './game.js?v=202612121649';
import { esc, money, ico, confetti, toast } from './ui.js?v=202612121649';
import { play } from './audio.js?v=202612121649';
import { homeArtSVG } from './homeart.js?v=202612121649';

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
export const nextHome = (s = G.state) => HOMES[homeIndex(s) + 1] || null;

// Move up one home at a time.
export function buyHome(id) {
  const s = G.state; const h = HOMES.find((x) => x.id === id);
  if (!h || h !== nextHome(s) || s.money < h.cost) return false;
  s.money -= h.cost;
  s.apartment.home = h.id;
  s.apartment.homes = s.apartment.homes || {};
  s.apartment.homes[h.id] = Date.now();
  play('yay'); confetti(120); save(); changed('money'); changed('apartment');
  toast(`🏡 <b>Welcome to your ${esc(h.name.toLowerCase())}!</b> Scroll the room sideways to see all the new space.`, 4500);
  return true;
}

// ---------- the panel in the apartment ----------
export function homesPanelHTML(s = G.state) {
  const cur = homeIndex(s);
  return `<p class="hint">Move to a bigger home. Your furniture comes with you, and every home adds more room to decorate. Scroll the room sideways to see it all.</p>
    <div class="home-list">${HOMES.map((h, i) => {
    const here = i === cur; const past = i < cur; const next = i === cur + 1;
    const right = here ? '<span class="secret-tag">You live here</span>' : past ? '<span class="secret-tag">✓</span>'
      : next ? `<button class="buy" data-home="${h.id}" data-cost="${h.cost}" ${s.money < h.cost ? 'disabled' : ''}>${ico('coin')} ${money(h.cost)}</button>`
      : `<span class="home-lock">🔒 ${money(h.cost)}</span>`;
    return `<div class="row home-row ${here ? 'here' : ''} ${i > cur + 1 ? 'later' : ''}"><div class="home-thumb">${homeThumb(h)}</div><div class="grow"><div class="name">${h.icon} ${esc(h.name)} <small>${h.w === 1 ? '1 room' : `${h.w}× the studio`}</small></div><div class="sub">${esc(h.blurb)}</div></div>${right}</div>`;
  }).join('')}</div>`;
}

// A tiny picture of each home: the newest room of it, shrunk down.
function homeThumb(h) {
  const W = h.w * 100; const x0 = Math.max(0, W - 100);
  const art = h.w > 1 ? homeArtSVG(h.id, h.w, { prefix: 't', line: 0.5 }).replace(/^<svg[^>]*>|<\/svg>$/g, '') : '<rect x="38" y="9" width="26" height="34" rx="12" fill="#cfeefe" stroke="#6b4a3f" stroke-width=".8" vector-effect="non-scaling-stroke"/><rect x="8" y="70" width="30" height="12" rx="3" fill="#fff" stroke="#6b4a3f" stroke-width=".8" vector-effect="non-scaling-stroke"/><rect x="64" y="72" width="14" height="12" rx="1" fill="#d9a877" stroke="#6b4a3f" stroke-width=".8" vector-effect="non-scaling-stroke"/>';
  return `<svg viewBox="${x0} 0 100 100" preserveAspectRatio="none" aria-hidden="true"><rect width="${W}" height="62" fill="#fff6e8"/><rect y="62" width="${W}" height="38" fill="#e8c9a0"/><path d="M0 62 H${W}" stroke="#6b4a3f" stroke-width=".8" vector-effect="non-scaling-stroke"/>${art}<rect x="${x0}" width="100" height="100" fill="none" stroke="#6b4a3f" stroke-width="1.6" vector-effect="non-scaling-stroke"/></svg>`;
}

// ---------- the built-in look, drawn behind the furniture ----------
export function homeLookHTML(s = G.state) {
  const h = homeOf(s);
  return h.w > 1 ? homeArtSVG(h.id, h.w) : '';
}
