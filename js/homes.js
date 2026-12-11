// Bigger homes: move from the little studio upstairs to bigger and bigger places. Each home is wider
// (more room for furniture, and you scroll the room sideways), and has its own built-in look: archways
// into the next room, lamps, beams, skylights, panelling, a fireplace and a staircase.
// Furniture keeps its place: positions are measured in studio widths (0 to 100 is the studio), and a
// bigger home just adds more room to the right.
import { G, save, changed } from './game.js?v=202612111707';
import { esc, money, ico, confetti, toast } from './ui.js?v=202612111707';
import { play } from './audio.js?v=202612111707';

// w: how many studio widths wide. cost: coins. look: the built-in features drawn in the room.
export const HOMES = [
  { id: 'studio', name: 'Studio', icon: '🛏️', w: 1, cost: 0, blurb: 'The little room over the bookshop where it all started.', look: [] },
  { id: 'flat', name: 'Cosy flat', icon: '🪴', w: 1.5, cost: 1500000, blurb: 'Knock through to the room next door: an archway and a second little sitting room.', look: ['arch', 'lamp'] },
  { id: 'loft', name: 'Garden loft', icon: '🌤️', w: 2, cost: 4000000, blurb: 'Two big rooms under the roof, with wooden beams and skylights full of sky.', look: ['arch', 'beams', 'sky', 'lamp'] },
  { id: 'townhouse', name: 'Townhouse', icon: '🏡', w: 2.5, cost: 10000000, blurb: 'Three rooms, crown moulding, panelled walls and a staircase at the end.', look: ['arch', 'crown', 'panel', 'lamp', 'stairs'] },
  { id: 'cottage', name: 'Country cottage', icon: '🌾', w: 3, cost: 20000000, blurb: 'Three wide rooms with oak beams, panelled walls and a big stone fireplace.', look: ['arch', 'beams', 'panel', 'lamp', 'fire'] },
  { id: 'manor', name: 'Farmhouse manor', icon: '🏰', w: 4, cost: 40000000, blurb: 'Four grand rooms with chandeliers, a fireplace and a sweeping staircase.', look: ['arch', 'crown', 'panel', 'chandelier', 'fire', 'grandstairs'] },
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

// A tiny picture of each home: its width and look.
function homeThumb(h) {
  const W = 20 + h.w * 16;
  const arches = h.look.includes('arch') ? Array.from({ length: Math.ceil(h.w) - 1 }, (_, i) => { const x = 4 + (i + 1) * 16; return `<path d="M${x - 3} 20 V12 Q${x} 8 ${x + 3} 12 V20" fill="rgba(107,74,63,.12)" stroke="#6b4a3f" stroke-width="1"/>`; }).join('') : '';
  return `<svg viewBox="0 0 ${W} 28" aria-hidden="true"><path d="M2 12 L${W / 2} 2 L${W - 2} 12Z" fill="#ff9fbf" stroke="#6b4a3f" stroke-width="1.4" stroke-linejoin="round"/><rect x="4" y="12" width="${W - 8}" height="14" fill="#fff6e8" stroke="#6b4a3f" stroke-width="1.4"/><rect x="4" y="20" width="${W - 8}" height="6" fill="#e8c9a0" stroke="#6b4a3f" stroke-width="1"/>${arches}</svg>`;
}

// ---------- the built-in look, drawn behind the furniture ----------
const O = '#6b4a3f';
// One piece: x and w in studio units, y and h in % of the room height. The SVG is drawn in a box of vw by vh.
const piece = (aw, x, w, y, h, vw, vh, svg, cls = '') => `<div class="arch-pc ${cls}" style="left:${(x / aw).toFixed(3)}%;width:${(w / aw).toFixed(3)}%;top:${y}%;height:${h}%"><svg viewBox="0 0 ${vw} ${vh}" preserveAspectRatio="none" aria-hidden="true">${svg}</svg></div>`;
const ARCH = `<path d="M4 100 V34 Q4 4 30 4 Q56 4 56 34 V100" fill="rgba(107,74,63,.10)"/><path d="M0 100 V34 Q0 0 30 0 Q60 0 60 34 V100 H52 V34 Q52 9 30 9 Q8 9 8 34 V100Z" fill="#fffaf2" stroke="${O}" stroke-width="1.6" vector-effect="non-scaling-stroke"/>`;
const LAMP = `<path d="M20 0 V30" stroke="${O}" stroke-width="1.4" vector-effect="non-scaling-stroke"/><path d="M6 46 Q6 28 20 28 Q34 28 34 46Z" fill="#ffd6e5" stroke="${O}" stroke-width="1.8" vector-effect="non-scaling-stroke"/><ellipse cx="20" cy="50" rx="6" ry="4" fill="#fff6a8" opacity=".9"/>`;
const CHANDELIER = `<path d="M30 0 V22" stroke="${O}" stroke-width="1.4" vector-effect="non-scaling-stroke"/><path d="M6 36 Q30 52 54 36" fill="none" stroke="#e8b84a" stroke-width="2.4" vector-effect="non-scaling-stroke"/><path d="M30 22 V44" stroke="#e8b84a" stroke-width="2" vector-effect="non-scaling-stroke"/>${[6, 18, 30, 42, 54].map((x) => `<rect x="${x - 2}" y="${x === 30 ? 38 : 28}" width="4" height="8" fill="#fffdf9" stroke="${O}" stroke-width="1" vector-effect="non-scaling-stroke"/><ellipse cx="${x}" cy="${x === 30 ? 34 : 24}" rx="2.6" ry="4" fill="#ffd36e"/>`).join('')}`;
const FIRE = `<rect x="0" y="8" width="100" height="92" rx="3" fill="#d9cfc4" stroke="${O}" stroke-width="1.8" vector-effect="non-scaling-stroke"/>${[[6, 18], [30, 14], [58, 20], [80, 16], [8, 46], [76, 44], [10, 74], [78, 72]].map(([x, y]) => `<rect x="${x}" y="${y}" width="16" height="12" rx="3" fill="#c7bbb0" stroke="${O}" stroke-width="1" vector-effect="non-scaling-stroke"/>`).join('')}<rect x="-4" y="2" width="108" height="10" rx="2" fill="#b4835a" stroke="${O}" stroke-width="1.6" vector-effect="non-scaling-stroke"/><path d="M26 100 V58 Q26 40 50 40 Q74 40 74 58 V100Z" fill="#4a3a36" stroke="${O}" stroke-width="1.6" vector-effect="non-scaling-stroke"/><path d="M40 100 Q36 84 46 74 Q46 84 52 80 Q50 70 58 64 Q64 80 60 100Z" fill="#ffb03a"/><path d="M46 100 Q46 90 52 86 Q56 92 54 100Z" fill="#fff07a"/>`;
const STAIRS = (grand) => `${Array.from({ length: 7 }, (_, i) => `<rect x="${i * 14}" y="${88 - i * 13}" width="${100 - i * 14}" height="13" fill="${grand ? '#e8c9a0' : '#d9b48a'}" stroke="${O}" stroke-width="1.2" vector-effect="non-scaling-stroke"/>`).join('')}<path d="M4 70 L96 -8" stroke="${grand ? '#c9a24a' : '#b4835a'}" stroke-width="3" vector-effect="non-scaling-stroke"/>${Array.from({ length: 7 }, (_, i) => `<path d="M${8 + i * 14} ${66 - i * 12.6} V${88 - i * 13}" stroke="${O}" stroke-width="1" vector-effect="non-scaling-stroke"/>`).join('')}${grand ? `<path d="M0 100 Q-4 84 6 80" fill="none" stroke="#c9a24a" stroke-width="3" vector-effect="non-scaling-stroke"/>` : ''}`;

export function homeLookHTML(s = G.state) {
  const h = homeOf(s); const aw = h.w; const L = new Set(h.look);
  if (!L.size) return '';
  const walls = Math.ceil(aw) - 1; // archways between the rooms
  let out = '';
  // Strips across the whole home: crown moulding at the top, panelling on the lower wall, beams in the ceiling.
  if (L.has('panel')) out += `<div class="arch-panel"></div>`;
  if (L.has('crown')) out += `<div class="arch-crown"></div>`;
  if (L.has('beams')) out += `<div class="arch-beams"></div>`;
  if (L.has('sky')) for (let r = 0; r < Math.ceil(aw); r++) for (const dx of [22, 62]) { const x = r * 100 + dx; if (x + 16 < aw * 100) out += piece(aw, x, 16, 1, 9, 40, 20, `<rect x="1" y="1" width="38" height="18" rx="2" fill="#cfeefe" stroke="${O}" stroke-width="1.6" vector-effect="non-scaling-stroke"/><path d="M20 1 V19" stroke="${O}" stroke-width="1.2" vector-effect="non-scaling-stroke"/><path d="M4 14 Q10 8 16 12" stroke="#fff" stroke-width="2" fill="none"/>`, 'sky'); }
  if (L.has('arch')) for (let i = 1; i <= walls; i++) out += piece(aw, i * 100 - 9, 18, 8, 54, 60, 100, ARCH);
  // Built-ins in the new rooms (not in the studio part, so old furniture isn't hidden behind them).
  if (L.has('fire')) out += piece(aw, 150 - 13, 26, 30, 32, 100, 100, FIRE);
  if (L.has('stairs')) out += piece(aw, aw * 100 - 30, 28, 22, 40, 100, 100, STAIRS(false));
  if (L.has('grandstairs')) out += piece(aw, aw * 100 - 38, 36, 14, 48, 100, 100, STAIRS(true));
  const lights = Math.ceil(aw);
  for (let r = 0; r < lights; r++) {
    if (r === 0) continue; // the studio keeps its own look
    const cx = (r * 100 + Math.min((r + 1) * 100, aw * 100)) / 2; // the middle of each new room
    if (L.has('lamp')) out += piece(aw, cx - 5, 10, 0, 16, 40, 54, LAMP, 'light');
    if (L.has('chandelier')) out += piece(aw, cx - 8, 16, 0, 18, 60, 54, CHANDELIER, 'light');
  }
  return out;
}
