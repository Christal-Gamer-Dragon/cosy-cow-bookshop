// Looks: a choice of colour schemes for each shop and town building. A look recolours the
// building on the town map and gives the place's own screen a matching frame. Classic, the
// original art, is always free; each other look costs hearts, once per place, and kept for good,
// so switching between looks you own is free.
import { G, changed } from './game.js?v=202612121642';

export const LOOK_HEARTS = 40;

export const LOOKS = [
  { id: 'classic', name: 'Classic', icon: '🏠', what: 'The original look' },
  { id: 'pastel', name: 'Pastel', icon: '🎀', what: 'Soft pinks and creams' },
  { id: 'frosty', name: 'Frosty', icon: '❄️', what: 'Icy blues and snowy whites' },
  { id: 'harvest', name: 'Harvest', icon: '🍂', what: 'Warm oranges and toffee browns' },
  { id: 'garden', name: 'Garden', icon: '🌿', what: 'Leafy greens and mint' },
  { id: 'starlight', name: 'Starlight', icon: '🌙', what: 'Navy night with glowing windows' },
];
export const lookById = (id) => LOOKS.find((l) => l.id === id) || LOOKS[0];

// Every place that can have a look, as named in the game.
export const PLACE_NAMES = {
  shop: 'Bookshop', toys: 'Toy shelf', flowers: 'Flower Shop', pets: 'Pet Shop', bakery: 'Bakery', cart: 'Pastry cart',
  store: 'Home Store', van: 'Library van', tea: 'Tea house', yarn: 'Woolly Nook', market: 'Farmers Market',
  fountain: 'Fountain', library: 'Library', bandstand: 'Bandstand', clock: 'Clock tower',
  theatre: 'Theatre', bookwing: 'Book wing', glasshouse: 'Glasshouse', wheel: 'Big wheel', hall: 'Grand hall',
};

const L = (s) => s.looks || (s.looks = { owned: {}, cur: {} });
export const lookOf = (s, place) => lookById(L(s).cur[place]).id;
export const ownsLook = (s, place, id) => id === 'classic' || (L(s).owned[place] || []).includes(id);

// Show a look you own (free), or buy it first. Returns 'set', 'bought' or false.
export function pickLook(place, id) {
  const s = G.state; const lk = L(s);
  if (!PLACE_NAMES[place] || !LOOKS.some((l) => l.id === id)) return false;
  let r = 'set';
  if (!ownsLook(s, place, id)) {
    if (s.hearts < LOOK_HEARTS) return false;
    s.hearts -= LOOK_HEARTS;
    (lk.owned[place] = lk.owned[place] || []).push(id);
    r = 'bought';
    changed('hearts');
  }
  if (id === 'classic') delete lk.cur[place]; else lk.cur[place] = id;
  changed('looks');
  return r;
}

// ---------- recolouring building art ----------
const O = '#6b4a3f'; // the outline colour stays put, so every look keeps the cosy drawn lines
const hex2 = (h) => { h = h.slice(1); if (h.length === 3) h = h.split('').map((c) => c + c).join(''); return [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16)); };
const toHex = (c) => `#${c.map((v) => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0')).join('')}`;
const mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
const lum = (c) => (0.299 * c[0] + 0.587 * c[1] + 0.114 * c[2]) / 255;
const grey = (c, t) => { const g = lum(c) * 255; return mix(c, [g, g, g], t); };
const tint = (c, to, t) => { const k = lum(c); const tg = hex2(to); return mix(c, tg.map((v) => v * (0.55 + k * 0.6)), t); };

const RECIPES = {
  pastel: (c) => mix(tint(c, '#ffc9de', 0.32), [255, 255, 255], 0.38),
  frosty: (c) => mix(tint(grey(c, 0.45), '#bcd8f5', 0.45), [244, 250, 255], 0.22),
  harvest: (c) => tint(c, '#e8955a', 0.45),
  garden: (c) => tint(c, '#9ed8a8', 0.45),
  // Window glass (pale blues) glows warm yellow; pale walls turn moonlit lilac; everything else goes deep navy.
  starlight: (c) => (lum(c) > 0.8 && c[2] > c[0] ? mix(c, [255, 222, 130], 0.8)
    : lum(c) > 0.86 ? mix(c, [196, 202, 240], 0.6) : mix(tint(c, '#4a5ca8', 0.5), [30, 36, 76], 0.45)),
};

const memo = new Map();
export function recolor(svg, look) {
  const f = RECIPES[look]; if (!f) return svg;
  return svg.replace(/#[0-9a-fA-F]{6}\b|#[0-9a-fA-F]{3}\b/g, (h) => {
    const k = `${look}${h.toLowerCase()}`;
    if (memo.has(k)) return memo.get(k);
    const c = hex2(h.toLowerCase());
    const out = h.toLowerCase() === O ? h : toHex(f(c));
    memo.set(k, out);
    return out;
  });
}
// Called as recolorPlace(place, svg). Classic, and any place without a look, gives back the art as it is.
export const recolorPlace = (place, svg) => (typeof svg === 'string' ? recolor(svg, lookOf(G.state, place)) : '');

// ---------- which place's screen is open ----------
// The map router names the place it opens, so the place's popup gets its frame and a 🎨 button.
let cur = null; let reopen = null;
export function setPlace(place, again) { cur = place; reopen = again || null; }
export const curPlace = () => cur;
export const reopenPlace = () => { if (reopen) reopen(); };
