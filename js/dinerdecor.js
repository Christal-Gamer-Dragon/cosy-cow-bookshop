// Restaurant decor: everything you can buy with hearts to make the diner your own, and the art for it.
// Each kind is a list of items; the first item of each list is free and is what a new diner starts with.
// Items also add cosiness, which brings cows in a little faster and makes them tip a little more (restaurant.js).
// The same art is used in the room itself, on the decor swatches and in the little preview on the decor screen.
import { cowSVG } from './art.js?v=202612191934';
import { COWS } from './data.js?v=202612191934';

const O = '#6b4a3f';
const st = (w = 2) => `stroke="${O}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`;
const heart = (x, y, k = 1, fill = '#ffb3c9') => `<path d="M${x} ${y + 5 * k} C${x - 7 * k} ${y} ${x - 6 * k} ${y - 5 * k} ${x - 3 * k} ${y - 5 * k} C${x - 1.5 * k} ${y - 5 * k} ${x - 0.5 * k} ${y - 4 * k} ${x} ${y - 3 * k} C${x + 0.5 * k} ${y - 4 * k} ${x + 1.5 * k} ${y - 5 * k} ${x + 3 * k} ${y - 5 * k} C${x + 6 * k} ${y - 5 * k} ${x + 7 * k} ${y} ${x} ${y + 5 * k}Z" fill="${fill}"/>`;
const sparkle = (x, y, r, fill) => `<path d="M${x} ${y - r} Q${x} ${y} ${x + r} ${y} Q${x} ${y} ${x} ${y + r} Q${x} ${y} ${x - r} ${y} Q${x} ${y} ${x} ${y - r}Z" fill="${fill}"/>`;
const berry = (x, y) => `<path d="M${x} ${y + 7} C${x - 6} ${y + 3} ${x - 6} ${y - 3} ${x} ${y - 2} C${x + 6} ${y - 3} ${x + 6} ${y + 3} ${x} ${y + 7}Z" fill="#ff7b90"/><path d="M${x - 3.5} ${y - 2} L${x} ${y - 5} L${x + 3.5} ${y - 2}Z" fill="#6cbf5c"/><circle cx="${x - 1.6}" cy="${y + 1}" r=".7" fill="#fff3b0"/><circle cx="${x + 1.8}" cy="${y + 2}" r=".7" fill="#fff3b0"/><circle cx="${x}" cy="${y + 4}" r=".7" fill="#fff3b0"/>`;

// ---------- the catalogue ----------
// Wallpaper and floors are pattern tiles: { bg, w, h, tile } (tile is drawn on top of the bg colour).
export const WALLS = [
  { id: 'stripes', name: 'Pink stripes', price: 0, bg: '#fde8ef', w: 24, h: 24, tile: '<rect width="12" height="24" fill="#fff5f8"/>' },
  { id: 'dots', name: 'Butter dots', price: 30, bg: '#fff8e6', w: 22, h: 22, tile: '<circle cx="5.5" cy="5.5" r="3" fill="#ffd98a"/><circle cx="16.5" cy="16.5" r="3" fill="#ffd98a"/>' },
  { id: 'mint', name: 'Mint scallops', price: 40, bg: '#e7f7ee', w: 24, h: 12, tile: '<path d="M0 12 A12 12 0 0 1 24 12" fill="none" stroke="#b9e3cb" stroke-width="2.4"/>' },
  { id: 'gingham', name: 'Cherry gingham', price: 40, bg: '#fffafa', w: 20, h: 20, tile: '<rect width="10" height="20" fill="#ffd2d6"/><rect width="20" height="10" fill="#ffd2d6" opacity=".8"/><rect width="10" height="10" fill="#ffb3ba"/>' },
  { id: 'hearts', name: 'Little hearts', price: 50, bg: '#fff0f5', w: 26, h: 26, tile: `${heart(7, 8, 0.9)}${heart(20, 21, 0.9)}` },
  { id: 'berries', name: 'Strawberry print', price: 60, bg: '#fffaf3', w: 30, h: 30, tile: `${berry(8, 8)}${berry(23, 22)}` },
  { id: 'stars', name: 'Starry lilac', price: 60, bg: '#ebe2fb', w: 28, h: 28, tile: `${sparkle(7, 7, 4, '#fff')}${sparkle(21, 20, 3, '#fff3b0')}<circle cx="21" cy="6" r="1.2" fill="#fff"/><circle cx="6" cy="22" r="1" fill="#fff"/>` },
];
export const FLOORS = [
  { id: 'wood', name: 'Honey wood', price: 0, bg: '#f2d6b3', w: 44, h: 20, tile: '<rect x="22" width="22" height="20" fill="#ebc89f"/><path d="M0 10 H22 M22 0 V20" stroke="#dcb488" stroke-width="1"/>' },
  { id: 'pinkcheck', name: 'Pink checker', price: 40, bg: '#fff', w: 32, h: 32, tile: '<rect width="16" height="16" fill="#ffc8d8"/><rect x="16" y="16" width="16" height="16" fill="#ffc8d8"/>' },
  { id: 'checker', name: 'Black and white checker', price: 40, bg: '#fffdf8', w: 32, h: 32, tile: '<rect width="16" height="16" fill="#4d4655"/><rect x="16" y="16" width="16" height="16" fill="#4d4655"/>' },
  { id: 'minttile', name: 'Mint tiles', price: 40, bg: '#d9f2e4', w: 28, h: 28, tile: '<path d="M0 0.5 H28 M0.5 0 V28" stroke="#fff" stroke-width="2"/>' },
  { id: 'sprinkle', name: 'Sprinkle terrazzo', price: 60, bg: '#fdf5ec', w: 36, h: 36, tile: '<rect x="4" y="6" width="5" height="2" rx="1" fill="#ff9fbd" transform="rotate(30 6 7)"/><rect x="20" y="4" width="5" height="2" rx="1" fill="#9fd8ff" transform="rotate(-20 22 5)"/><rect x="26" y="22" width="5" height="2" rx="1" fill="#ffd36e" transform="rotate(60 28 23)"/><rect x="8" y="26" width="5" height="2" rx="1" fill="#a6e3b5" transform="rotate(-40 10 27)"/><circle cx="16" cy="16" r="1.4" fill="#c9b6f2"/><circle cx="32" cy="8" r="1.2" fill="#ff9fbd"/>' },
  { id: 'hearttile', name: 'Heart tiles', price: 70, bg: '#fff4f7', w: 30, h: 30, tile: `<path d="M0 0.5 H30 M0.5 0 V30" stroke="#f6d3dd" stroke-width="1.6"/>${heart(15, 15, 1, '#ffc2d3')}` },
];
export const SEATS = [
  { id: 'chairs', name: 'Wooden chairs', price: 0 },
  { id: 'pink', name: 'Pink booths', price: 40, c: '#ffadc6', d: '#e9789d' },
  { id: 'red', name: 'Cherry booths', price: 40, c: '#f36b7f', d: '#c94458' },
  { id: 'mint', name: 'Mint booths', price: 40, c: '#9fdcbc', d: '#65b38e' },
  { id: 'butter', name: 'Butter booths', price: 40, c: '#ffe08f', d: '#e2b54e' },
  { id: 'cloud', name: 'Cloud cushions', price: 80 },
];
export const COUNTERS = [
  { id: 'wood', name: 'Wooden counter', price: 0, stool: '#d9a066' },
  { id: 'retro', name: 'Retro chrome', price: 60, stool: '#f0566c' },
  { id: 'pastel', name: 'Pastel stripes', price: 50, stool: '#ffadc6' },
  { id: 'marble', name: 'Marble and gold', price: 90, stool: '#6cc3b4' },
];
export const CORNERS = [
  { id: 'none', name: 'Nothing', price: 0 },
  { id: 'gumball', name: 'Gumball machine', price: 60 },
  { id: 'shake', name: 'Milkshake machine', price: 70 },
  { id: 'cakes', name: 'Cake display', price: 80 },
  { id: 'jukebox', name: 'Jukebox', price: 120 },
];
export const ARTS = [
  { id: 'none', name: 'Bare wall', price: 0 },
  { id: 'cowpic', name: 'Cow portrait', price: 30 },
  { id: 'clock', name: 'Pie clock', price: 40 },
  { id: 'window', name: 'Window with curtains', price: 50 },
  { id: 'shelf', name: 'Plant shelf', price: 50 },
  { id: 'neon', name: 'Neon heart', price: 60 },
];
export const PLANTS = [
  { id: 'none', name: 'No plant', price: 0 },
  { id: 'cactus', name: 'Tiny cacti', price: 25 },
  { id: 'fern', name: 'Potted fern', price: 25 },
  { id: 'tulips', name: 'Tulip pots', price: 35 },
  { id: 'lemon', name: 'Lemon tree', price: 70 },
];
export const CLOTHS = [
  { id: 'pink', name: 'Rose pink', top: '#fff', skirt: '#ffd6e5', price: 0 },
  { id: 'gingham', name: 'Blue gingham', top: '#eaf3ff', skirt: '#b9d4f5', check: '#8fb6e8', price: 20 },
  { id: 'mint', name: 'Mint', top: '#f2fff6', skirt: '#c9eccf', price: 20 },
  { id: 'lavender', name: 'Lavender', top: '#faf6ff', skirt: '#ddd0f7', price: 20 },
  { id: 'peach', name: 'Peach', top: '#fff8f1', skirt: '#ffd4b8', price: 20 },
  { id: 'cherry', name: 'Cherry gingham', top: '#fff2f3', skirt: '#ffb9c0', check: '#ec5a6d', price: 30 },
  { id: 'gold', name: 'Golden damask', top: '#fffbe8', skirt: '#ffe08a', price: 40 },
  { id: 'berrydot', name: 'Strawberry dots', top: '#fff', skirt: '#ff9fb4', dots: '#fff', price: 40 },
];
export const LAMPS = [
  { id: 'none', name: 'No lamps', price: 0 },
  { id: 'candles', name: 'Table candles', price: 30 },
  { id: 'fairy', name: 'Fairy lights', price: 30 },
  { id: 'globes', name: 'Milk glass globes', price: 40 },
  { id: 'lanterns', name: 'Paper lanterns', price: 40 },
  { id: 'neon', name: 'Neon tubes', price: 50 },
  { id: 'chandelier', name: 'Crystal chandelier', price: 80 },
];
export const AWNINGS = [
  { id: 'pink', name: 'Pink stripes', price: 0, a: '#ff9fbd', b: '#fff' },
  { id: 'cherry', name: 'Cherry red', price: 30, a: '#ef5b6f', b: '#fff' },
  { id: 'mint', name: 'Mint', price: 30, a: '#8fd6b0', b: '#fff' },
  { id: 'lemon', name: 'Lemon', price: 30, a: '#ffd76a', b: '#fff' },
  { id: 'lilac', name: 'Lilac', price: 30, a: '#c3a9f2', b: '#fff' },
  { id: 'rainbow', name: 'Rainbow', price: 60, a: '', b: '#fff' },
];

// Every kind, in the order the decor screen shows its tabs. The default is each list's first item.
export const DECOR_KINDS = [
  ['wall', 'Walls', WALLS], ['floor', 'Floor', FLOORS], ['seat', 'Seats', SEATS], ['cloth', 'Tablecloths', CLOTHS],
  ['lamp', 'Lamps', LAMPS], ['art', 'Wall art', ARTS], ['counter', 'Counter', COUNTERS], ['corner', 'Corner', CORNERS],
  ['plant', 'Plants', PLANTS], ['awning', 'Awning', AWNINGS],
];
export const decorList = (kind) => (DECOR_KINDS.find((k) => k[0] === kind) || [])[2] || null;
export const decorItem = (kind, id) => { const l = decorList(kind) || []; return l.find((x) => x.id === id) || l[0]; };
// Cosiness: one point for every 10 hearts of decor in use (not just owned).
export const cosyPoints = (d) => DECOR_KINDS.reduce((n, [k]) => n + Math.round((decorItem(k, d[k]) || { price: 0 }).price / 10), 0);
export const COSY_STEPS = [6, 16, 28, 42, 56];   // points for each cosiness heart, up to 5
export const cosyLevel = (d) => COSY_STEPS.filter((p) => cosyPoints(d) >= p).length;
export const COSY_MAX = DECOR_KINDS.reduce((n, [, , l]) => n + Math.round(Math.max(...l.map((x) => x.price)) / 10), 0);

// ---------- art ----------
const tileSVG = (t) => `<svg xmlns="http://www.w3.org/2000/svg" width="${t.w}" height="${t.h}">${t.tile}</svg>`;
// A pattern as a CSS background, for the room's wall and floor.
export const patternCSS = (t) => `background-color:${t.bg};background-image:url('data:image/svg+xml,${encodeURIComponent(tileSVG(t))}')`;
// The same pattern as an SVG <pattern>, for the preview and the swatches.
export const patternDef = (pid, t, k = 1) => `<pattern id="${pid}" width="${t.w * k}" height="${t.h * k}" patternUnits="userSpaceOnUse"><g transform="scale(${k})"><rect width="${t.w}" height="${t.h}" fill="${t.bg}"/>${t.tile}</g></pattern>`;
export const wallCSS = (id) => patternCSS(decorItem('wall', id));
export const floorCSS = (id) => patternCSS(decorItem('floor', id));

// The striped awning over the sign, with a scalloped edge (360 by 34).
export function awningSVG(id, cls = 'rs-awning') {
  const a = decorItem('awning', id); const n = 15; const w = 360 / n;
  const rain = ['#ff8fae', '#ffb27a', '#ffd76a', '#9fdcae', '#8fc4f2', '#c3a9f2'];
  const col = (i) => (a.id === 'rainbow' ? (i % 2 ? '#fff' : rain[(i / 2) % rain.length]) : i % 2 ? a.b : a.a);
  return `<svg viewBox="0 0 360 34" class="${cls}" aria-hidden="true" preserveAspectRatio="none">${Array.from({ length: n }, (_, i) => `<path d="M${i * w} 0 H${(i + 1) * w} V20 A${w / 2} ${w / 2.4} 0 0 1 ${i * w} 20Z" fill="${col(i)}" stroke="${O}" stroke-width="1.6" stroke-linejoin="round"/>`).join('')}<path d="M0 1 H360" stroke="${O}" stroke-width="2.4"/></svg>`;
}

// A seat back, drawn behind a table (100 by 70).
export function seatSVG(id, cls = 'rs-seat') {
  const s = decorItem('seat', id); let g;
  if (s.id === 'chairs') g = `<g fill="#d9a066" ${st(2.2)}><rect x="22" y="14" width="8" height="56" rx="3"/><rect x="70" y="14" width="8" height="56" rx="3"/><rect x="18" y="6" width="64" height="13" rx="6"/><rect x="26" y="28" width="48" height="6" rx="3"/><rect x="26" y="42" width="48" height="6" rx="3"/></g><path d="M24 10 H70" stroke="#f0c48e" stroke-width="2.4" stroke-linecap="round"/>`;
  else if (s.id === 'cloud') g = `<path d="M14 70 V44 Q4 40 8 28 Q10 16 24 18 Q28 4 44 8 Q52 0 62 8 Q78 4 80 18 Q96 18 92 32 Q98 44 86 46 V70Z" fill="#fff" ${st(2.2)}/><path d="M22 30 Q30 24 40 28 M58 22 Q66 20 72 26" stroke="#cfe6fb" stroke-width="3" fill="none" stroke-linecap="round"/>${heart(50, 46, 1.1, '#ffc2d3')}`;
  else g = `<rect x="6" y="4" width="88" height="70" rx="20" fill="${s.c}" ${st(2.2)}/><rect x="12" y="10" width="76" height="64" rx="15" fill="none" stroke="#fff" stroke-width="2" opacity=".7"/>${[30, 50, 70].map((x) => `<path d="M${x} 14 V66" stroke="${s.d}" stroke-width="2.2" stroke-linecap="round"/>`).join('')}${[[30, 30], [50, 30], [70, 30], [30, 50], [50, 50], [70, 50]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="2" fill="${s.d}"/>`).join('')}`;
  return `<svg viewBox="0 0 100 74" class="${cls}" aria-hidden="true">${g}</svg>`;
}

// A table with its cloth (88 by 110), optionally with a candle on top.
export function tableSVG(clothId, candle = false, cls = 'rs-table-art') {
  const c = decorItem('cloth', clothId);
  const check = c.check ? `<path d="M14 66 v14 M26 70 v14 M38 72 v14 M50 72 v14 M62 70 v14 M74 66 v14" stroke="${c.check}" stroke-width="3" opacity=".7"/>` : '';
  const dots = c.dots ? [[14, 70], [28, 77], [44, 80], [60, 77], [74, 70], [21, 75], [52, 72], [36, 73], [67, 74]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="2" fill="${c.dots}"/>`).join('') : '';
  const cnd = candle ? `<rect x="68" y="44" width="6" height="14" rx="2" fill="#fff6e0" ${st(1.4)}/><path d="M71 44 q-3 -5 0 -9 q3 4 0 9Z" fill="#ffb84a" stroke="${O}" stroke-width=".8"/>` : '';
  return `<svg viewBox="0 0 88 110" class="${cls}"><path d="M44 78 V104 M28 104 H60" ${st(4)}/><ellipse cx="44" cy="62" rx="40" ry="11" fill="${c.top}" ${st(2.5)}/><path d="M4 62 V70 Q44 92 84 70 V62" fill="${c.skirt}" ${st(2.5)}/>${check}${dots}${cnd}</svg>`;
}

// Lights strung across the top of the wall, in a 360-wide box (height 46).
export function lampLayer(id) {
  if (id === 'fairy') return `<path d="M0 4 Q90 26 180 6 Q270 26 360 4" stroke="${O}" stroke-width="1.6" fill="none"/>${Array.from({ length: 13 }, (_, i) => { const x = 14 + i * 26; const y = 4 + Math.sin((x / 360) * Math.PI * 2 - 1.6) * -9 + 9; return `<circle cx="${x}" cy="${y + 4}" r="4" fill="${['#ffe08a', '#ff9fbd', '#9fd8ff', '#c9f0b0'][i % 4]}" stroke="${O}" stroke-width="1"/>`; }).join('')}`;
  if (id === 'lanterns') return [60, 180, 300].map((x, i) => `<path d="M${x} 0 V10" stroke="${O}" stroke-width="1.6"/><ellipse cx="${x}" cy="26" rx="15" ry="16" fill="${['#ff9fbd', '#ffe08a', '#ffb48a'][i]}" ${st(1.8)}/><path d="M${x - 15} 26 H${x + 15} M${x} 10 V42" stroke="${O}" stroke-width="1" opacity=".4"/><rect x="${x - 6}" y="8" width="12" height="4" fill="${O}"/>`).join('');
  if (id === 'globes') return [45, 135, 225, 315].map((x) => `<path d="M${x} 0 V14" stroke="${O}" stroke-width="1.6"/><circle cx="${x}" cy="27" r="16" fill="#fff8d6" opacity=".55"/><path d="M${x - 5} 14 H${x + 5} L${x + 4} 18 H${x - 4}Z" fill="#e8b84a" ${st(1.4)}/><circle cx="${x}" cy="27" r="10" fill="#fffdf4" ${st(1.8)}/><path d="M${x - 5} 23 q2 -4 6 -4" stroke="#ffe8a0" stroke-width="2" fill="none" stroke-linecap="round"/>`).join('');
  if (id === 'neon') return `<path d="M10 12 Q60 2 110 12 T210 12 T310 12 T360 10" stroke="#ff6fa5" stroke-width="9" fill="none" opacity=".22" stroke-linecap="round"/><path d="M10 12 Q60 2 110 12 T210 12 T310 12 T360 10" stroke="#ff6fa5" stroke-width="3.4" fill="none" stroke-linecap="round"/><path d="M10 12 Q60 2 110 12 T210 12 T310 12 T360 10" stroke="#ffe3ee" stroke-width="1.2" fill="none" stroke-linecap="round"/>${heart(180, 28, 1.6, 'none').replace('fill="none"', 'fill="none" stroke="#ff6fa5" stroke-width="2.6"')}`;
  if (id === 'chandelier') return `<path d="M180 0 V12" stroke="${O}" stroke-width="1.6"/><circle cx="180" cy="28" r="26" fill="#fff6c8" opacity=".45"/><path d="M150 26 Q165 38 180 30 Q195 38 210 26" fill="none" stroke="#e8b84a" stroke-width="3" stroke-linecap="round"/><path d="M180 12 V30" stroke="#e8b84a" stroke-width="3"/>${[150, 165, 180, 195, 210].map((x, i) => `<rect x="${x - 2.5}" y="${i % 4 ? 16 : 18}" width="5" height="9" rx="1.5" fill="#fff" ${st(1)}/><path d="M${x} ${i % 4 ? 16 : 18} q-2 -4 0 -6 q2 2 0 6Z" fill="#ffb84a"/>`).join('')}${[155, 168, 180, 192, 205].map((x, i) => `<path d="M${x} ${34 + (i % 2) * 3} l2.6 4 l-2.6 4 l-2.6 -4Z" fill="#dff1ff" stroke="${O}" stroke-width=".8"/>`).join('')}`;
  return '';
}
export const lampsSVG = (id, cls = 'rs-lights') => { const l = lampLayer(id); return l ? `<svg class="${cls}" viewBox="0 0 360 46" preserveAspectRatio="xMidYMin meet" aria-hidden="true">${l}</svg>` : ''; };

// Wall art in its frame (70 by 56).
export function artInner(id) {
  if (id === 'cowpic') return `<rect x="6" y="3" width="58" height="50" rx="4" fill="#e8b84a" ${st(2)}/><rect x="12" y="9" width="46" height="38" rx="2" fill="#dff1ff" stroke="#c99a2e" stroke-width="1.4"/><ellipse cx="25" cy="22" rx="5" ry="3" fill="#fff" ${st(1.2)} transform="rotate(-25 25 22)"/><ellipse cx="45" cy="22" rx="5" ry="3" fill="#fff" ${st(1.2)} transform="rotate(25 45 22)"/><ellipse cx="35" cy="30" rx="12" ry="12" fill="#fff" ${st(1.6)}/><ellipse cx="30" cy="25" rx="4" ry="3.4" fill="#8a5a3a"/><ellipse cx="35" cy="37" rx="7.5" ry="5" fill="#ffd3c4" ${st(1.2)}/><circle cx="32" cy="37" r="1" fill="${O}"/><circle cx="38" cy="37" r="1" fill="${O}"/><circle cx="31" cy="28" r="1.4" fill="${O}"/><circle cx="39" cy="28" r="1.4" fill="${O}"/><circle cx="27" cy="32" r="2" fill="#ffb3c9" opacity=".8"/><circle cx="43" cy="32" r="2" fill="#ffb3c9" opacity=".8"/>`;
  if (id === 'clock') return `<circle cx="35" cy="28" r="24" fill="#e7a95c" ${st(2)}/><circle cx="35" cy="28" r="18" fill="#ffd9a0" stroke="#c98a4a" stroke-width="1.4"/><path d="M22 22 L48 34 M22 34 L48 22 M28 13 L42 43 M42 13 L28 43" stroke="#e7a95c" stroke-width="3" opacity=".8"/><circle cx="35" cy="28" r="10" fill="#fff8ec" stroke="#c98a4a" stroke-width="1.2"/><path d="M35 28 V21 M35 28 L40 31" ${st(1.8)}/><circle cx="35" cy="28" r="1.6" fill="${O}"/>`;
  if (id === 'window') return `<rect x="10" y="4" width="50" height="46" rx="4" fill="#cfeaff" ${st(2)}/><circle cx="46" cy="16" r="5" fill="#fff3b0"/><path d="M14 38 Q24 30 34 38 Q46 32 56 40 V46 H14Z" fill="#bfe6b0"/><path d="M35 4 V50 M10 27 H60" ${st(1.8)}/><path d="M6 4 H18 Q14 28 20 50 H6Z" fill="#ffadc6" ${st(1.6)}/><path d="M64 4 H52 Q56 28 50 50 H64Z" fill="#ffadc6" ${st(1.6)}/><path d="M4 2 H66 V9 Q60 14 54 9 Q48 14 42 9 Q35 14 28 9 Q22 14 16 9 Q10 14 4 9Z" fill="#ff8fae" ${st(1.6)}/>`;
  if (id === 'shelf') return `<rect x="4" y="38" width="62" height="6" rx="2" fill="#d9a066" ${st(1.8)}/><path d="M14 44 l4 6 M56 44 l-4 6" ${st(1.8)}/><path d="M10 38 L12 28 H22 L24 38Z" fill="#e88a6a" ${st(1.4)}/><path d="M17 28 Q12 18 8 20 M17 28 Q16 14 20 12 M17 28 Q22 18 27 20" stroke="#6cbf5c" stroke-width="3" fill="none" stroke-linecap="round"/><rect x="30" y="22" width="6" height="16" rx="1" fill="#9fc8f5" ${st(1.2)}/><rect x="36" y="25" width="6" height="13" rx="1" fill="#ffadc6" ${st(1.2)}/><rect x="42" y="20" width="5" height="18" rx="1" fill="#ffe08f" ${st(1.2)}/><path d="M52 38 L53 30 H61 L62 38Z" fill="#fff" ${st(1.4)}/><circle cx="57" cy="26" r="5" fill="#a6e3b5" ${st(1.2)}/><circle cx="57" cy="25" r="1.6" fill="#ff9fbd"/>`;
  if (id === 'neon') return `<rect x="6" y="3" width="58" height="50" rx="10" fill="#3d3550" ${st(2)}/>${heart(35, 28, 2.4, 'none').replace('fill="none"', 'fill="none" stroke="#ff6fa5" stroke-width="8" opacity=".3"')}${heart(35, 28, 2.4, 'none').replace('fill="none"', 'fill="none" stroke="#ff6fa5" stroke-width="3"')}${heart(35, 28, 2.4, 'none').replace('fill="none"', 'fill="none" stroke="#ffe3ee" stroke-width="1"')}`;
  return '';
}
export const artSVG = (id, cls = 'rs-art-piece') => { const a = artInner(id); return a ? `<svg viewBox="0 0 70 56" class="${cls}" aria-hidden="true">${a}</svg>` : ''; };

// The thing at the end of the counter (60 by 64, its bottom on the floor).
export function cornerInner(id) {
  if (id === 'gumball') return `<rect x="16" y="48" width="28" height="14" rx="3" fill="#ef5b6f" ${st(1.8)}/><rect x="22" y="36" width="16" height="13" rx="2" fill="#ef5b6f" ${st(1.6)}/><circle cx="30" cy="43" r="3" fill="#ffd76a" ${st(1.2)}/><circle cx="30" cy="20" r="17" fill="rgba(225,242,252,.8)" ${st(2)}/>${[[22, 22, '#ff8fae'], [30, 26, '#ffd76a'], [38, 22, '#8fc4f2'], [26, 30, '#9fdcae'], [34, 31, '#c3a9f2'], [30, 16, '#ff8fae'], [22, 13, '#9fdcae'], [38, 13, '#ffd76a']].map(([x, y, c]) => `<circle cx="${x}" cy="${y}" r="4" fill="${c}" stroke="${O}" stroke-width=".8"/>`).join('')}<path d="M18 12 q4 -6 10 -7" stroke="#fff" stroke-width="2.4" fill="none" stroke-linecap="round"/><rect x="26" y="1" width="8" height="5" rx="2" fill="#ef5b6f" ${st(1.4)}/>`;
  if (id === 'shake') return `<rect x="6" y="50" width="48" height="12" rx="3" fill="#cfd6e0" ${st(1.8)}/><rect x="10" y="12" width="40" height="40" rx="6" fill="#9fdcbc" ${st(2)}/><rect x="14" y="16" width="32" height="10" rx="3" fill="#fff" ${st(1.4)}/><path d="M22 26 V38 M38 26 V36" ${st(2)}/><path d="M17 38 L19 50 H25 L27 38Z" fill="#ffd3e0" ${st(1.4)}/><circle cx="22" cy="36" r="5" fill="#fff" ${st(1.2)}/><circle cx="22" cy="31" r="2.4" fill="#ef5b6f"/><rect x="34" y="36" width="8" height="12" rx="2" fill="#fff6e0" ${st(1.2)}/><path d="M14 8 H46 Q48 8 48 12 H12 Q12 8 14 8Z" fill="#ff9fbd" ${st(1.6)}/>`;
  if (id === 'cakes') return `<rect x="8" y="54" width="44" height="8" rx="3" fill="#fff" ${st(1.8)}/><path d="M30 54 V44" ${st(2)}/><ellipse cx="30" cy="44" rx="18" ry="3" fill="#fff" ${st(1.6)}/><rect x="16" y="30" width="28" height="13" rx="3" fill="#ffd3e0" ${st(1.6)}/><path d="M16 34 Q20 38 23 34 Q26 38 30 34 Q34 38 37 34 Q40 38 44 34" stroke="#fff" stroke-width="2.4" fill="none"/><rect x="21" y="20" width="18" height="10" rx="3" fill="#fff6e0" ${st(1.4)}/><circle cx="30" cy="17" r="3.4" fill="#ef5b6f" ${st(1.2)}/><path d="M8 54 V30 Q8 4 30 4 Q52 4 52 30 V54" fill="rgba(225,242,252,.45)" ${st(1.8)}/><circle cx="30" cy="3" r="2.6" fill="#e8b84a" ${st(1.2)}/><path d="M14 30 q0 -14 10 -20" stroke="#fff" stroke-width="2.4" fill="none" stroke-linecap="round"/>`;
  if (id === 'jukebox') return `<path d="M6 62 V24 Q6 2 30 2 Q54 2 54 24 V62Z" fill="#ff9fbd" ${st(2)}/>${['#ffd76a', '#9fdcae', '#8fc4f2'].map((c, i) => `<path d="M${11 + i * 4} 40 V25 Q${11 + i * 4} ${7 + i * 4} 30 ${7 + i * 4} Q${49 - i * 4} ${7 + i * 4} ${49 - i * 4} 25 V40" stroke="${c}" stroke-width="3.4" fill="none"/>`).join('')}<path d="M23 40 V27 Q23 20 30 20 Q37 20 37 27 V40Z" fill="#fff8e6" ${st(1.4)}/>${[24, 28, 32, 36].map((x) => `<path d="M${x} 24 V38" stroke="#e7a95c" stroke-width="1.2"/>`).join('')}<rect x="12" y="44" width="36" height="14" rx="3" fill="#cfd6e0" ${st(1.6)}/><path d="M16 48 H44 M16 52 H44 M16 56 H44" stroke="#9aa5b4" stroke-width="1.2"/><path d="M40 6 l1.6 3 l3 1 l-3 1 l-1.6 3 l-1.6 -3 l-3 -1 l3 -1Z" fill="#fff6a8"/>`;
  return '';
}
// A plant at the start of the counter (44 by 64, its bottom on the floor).
export function plantInner(id) {
  const pot = (x, w = 20, c = '#e88a6a') => `<path d="M${x} 50 L${x + 2} 62 H${x + w - 2} L${x + w} 50Z" fill="${c}" ${st(1.6)}/><rect x="${x - 2}" y="46" width="${w + 4}" height="5" rx="2" fill="${c}" ${st(1.4)}/>`;
  if (id === 'cactus') return `${pot(2, 18)}${pot(23, 18, '#9fc8f5')}<path d="M11 46 V28 Q11 22 15 22 Q19 22 19 28 V46" fill="#8fd16f" ${st(1.6)}/><path d="M11 36 H7 V31" fill="none" ${st(1.6)}/><circle cx="15" cy="20" r="2.4" fill="#ff8fae" ${st(1)}/><ellipse cx="32" cy="40" rx="7" ry="7" fill="#a6e3b5" ${st(1.6)}/><path d="M29 37 l1 1 M34 41 l1 1 M31 43 l1 1" stroke="${O}" stroke-width="1"/>`;
  if (id === 'fern') return `${pot(11, 22)}${[[-30, 20], [-14, 8], [0, 4], [14, 8], [30, 20]].map(([a, h]) => `<path d="M22 46 Q${22 + a * 0.5} ${h + 20} ${22 + a * 0.7} ${h}" stroke="#5fae5a" stroke-width="3.2" fill="none" stroke-linecap="round"/>`).join('')}${[[12, 26], [18, 16], [26, 16], [32, 26], [22, 12]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="4" ry="2.4" fill="#8fd16f" transform="rotate(${(x - 22) * 4} ${x} ${y})"/>`).join('')}`;
  if (id === 'tulips') return `${pot(10, 24, '#ffd3e0')}${[[14, 18, '#ff8fae'], [22, 10, '#ffd76a'], [30, 18, '#ef5b6f']].map(([x, y, c]) => `<path d="M22 46 Q${x} ${y + 16} ${x} ${y + 4}" stroke="#6cbf5c" stroke-width="2.4" fill="none"/><path d="M${x - 5} ${y} Q${x - 5} ${y + 9} ${x} ${y + 9} Q${x + 5} ${y + 9} ${x + 5} ${y} L${x + 2.5} ${y + 3} L${x} ${y - 1} L${x - 2.5} ${y + 3}Z" fill="${c}" ${st(1.2)}/>`).join('')}`;
  if (id === 'lemon') return `<rect x="8" y="48" width="28" height="14" rx="3" fill="#fff" ${st(1.6)}/><path d="M8 52 H36" stroke="#8fc4f2" stroke-width="2"/><path d="M22 48 V24" stroke="#a9744a" stroke-width="4" stroke-linecap="round"/><circle cx="22" cy="17" r="16" fill="#7ccf6c" ${st(1.8)}/><circle cx="14" cy="12" r="6" fill="#9be08a"/>${[[14, 20], [27, 12], [29, 24], [18, 8]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="3.4" ry="2.6" fill="#ffe14d" ${st(1)}/>`).join('')}`;
  return '';
}
// The front of the counter, under the plates on the pass, with stools, a plant and the corner piece (360 by 64).
export function counterInner(d) {
  const c = decorItem('counter', d.counter);
  const x0 = 48; const x1 = 292; const w = x1 - x0;
  let panel;
  if (c.id === 'retro') panel = `<rect x="${x0}" y="2" width="${w}" height="44" fill="#f7f7fa" ${st(2)}/><rect x="${x0}" y="18" width="${w}" height="10" fill="#f0566c"/><path d="M${x0} 18 H${x1} M${x0} 28 H${x1}" stroke="#c3ccd8" stroke-width="2"/>`;
  else if (c.id === 'pastel') panel = `<rect x="${x0}" y="2" width="${w}" height="44" fill="#fff" ${st(2)}/>${Array.from({ length: Math.floor(w / 16) }, (_, i) => `<rect x="${x0 + 1 + i * 16}" y="3" width="8" height="42" fill="${['#ffd3e0', '#c9eccf', '#ffe9a8'][i % 3]}"/>`).join('')}<rect x="${x0}" y="2" width="${w}" height="44" fill="none" ${st(2)}/>`;
  else if (c.id === 'marble') panel = `<rect x="${x0}" y="2" width="${w}" height="44" fill="#fbf7f2" ${st(2)}/><path d="M${x0 + 10} 10 q20 10 40 2 q20 -8 30 12 M${x0 + 120} 8 q16 18 40 10 q14 -4 30 14 M${x0 + 60} 40 q20 -12 46 -4" stroke="#d9d2cc" stroke-width="1.4" fill="none"/><path d="M${x0} 6 H${x1} M${x0} 42 H${x1}" stroke="#e8b84a" stroke-width="3"/>`;
  else panel = `<rect x="${x0}" y="2" width="${w}" height="44" fill="#e3b47c" ${st(2)}/>${Array.from({ length: Math.floor(w / 30) }, (_, i) => `<path d="M${x0 + 30 + i * 30} 4 V44" stroke="#c99560" stroke-width="1.4"/>`).join('')}`;
  const stools = [86, 140, 194, 248].map((x) => `<path d="M${x} 40 V58" stroke="#c3ccd8" stroke-width="3.4"/><path d="M${x} 40 V58" ${st(1)} fill="none"/><ellipse cx="${x}" cy="60" rx="9" ry="3" fill="#c3ccd8" ${st(1.4)}/><ellipse cx="${x}" cy="38" rx="13" ry="5" fill="${c.stool}" ${st(1.8)}/><path d="M${x - 7} 36.5 q4 -2 9 -2" stroke="#fff" stroke-width="1.6" fill="none" stroke-linecap="round" opacity=".8"/>`).join('');
  const kick = `<rect x="${x0}" y="46" width="${w}" height="6" fill="rgba(107,74,63,.25)" ${st(1.6)}/>`;
  return `${panel}${kick}${stools}<g transform="translate(0 0)">${plantInner(d.plant)}</g><g transform="translate(298 0)">${cornerInner(d.corner)}</g>`;
}
export const counterSVG = (d, cls = 'rs-counter') => `<svg viewBox="0 0 360 64" class="${cls}" aria-hidden="true">${counterInner(d)}</svg>`;

// A small picture of one item, for its swatch on the decor screen (60 by 36).
export function swatchArt(kind, it) {
  const box = (inner, vb = '0 0 60 36') => `<svg viewBox="${vb}" aria-hidden="true">${inner}</svg>`;
  if (kind === 'wall' || kind === 'floor') { const pid = `sw-${kind}-${it.id}`; return box(`<defs>${patternDef(pid, it, 0.8)}</defs><rect x="3" y="3" width="54" height="30" rx="6" fill="url(#${pid})" ${st(1.8)}/>`); }
  if (kind === 'seat') return seatSVG(it.id, 'rs-sw-seat');
  if (kind === 'cloth') return box(`<ellipse cx="30" cy="12" rx="26" ry="8" fill="${it.top}" ${st(1.8)}/><path d="M4 12 V18 Q30 34 56 18 V12" fill="${it.skirt}" ${st(1.8)}/>${it.check ? `<path d="M14 18 v8 M24 21 v9 M36 21 v9 M46 18 v8" stroke="${it.check}" stroke-width="2.4"/>` : ''}${it.dots ? [[12, 20], [22, 25], [32, 26], [42, 24], [50, 19]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="1.8" fill="${it.dots}"/>`).join('') : ''}`);
  if (kind === 'lamp') {
    if (it.id === 'none') return box(`<path d="M18 28 h24" ${st(2)}/>`);
    if (it.id === 'candles') return box(`<rect x="26" y="14" width="8" height="18" rx="2" fill="#fff6e0" ${st(1.6)}/><path d="M30 14 q-4 -6 0 -11 q4 5 0 11Z" fill="#ffb84a" ${st(1)}/>`);
    return box(`<g transform="${it.id === 'chandelier' ? 'translate(30 2) scale(.7) translate(-180 0)' : it.id === 'neon' ? 'translate(30 4) scale(.3) translate(-180 0)' : 'translate(0 4) scale(.3 .62)'}">${lampLayer(it.id)}</g>`);
  }
  if (kind === 'art') return it.id === 'none' ? box(`<rect x="12" y="4" width="36" height="28" rx="3" fill="none" stroke="${O}" stroke-width="1.6" stroke-dasharray="3 3" opacity=".5"/>`) : box(artInner(it.id), '0 0 70 56');
  if (kind === 'counter') return box(counterInner({ counter: it.id, plant: 'none', corner: 'none' }), '62 -2 124 66');
  if (kind === 'corner') return it.id === 'none' ? box(`<path d="M18 28 h24" ${st(2)}/>`) : box(cornerInner(it.id), '-4 0 68 64');
  if (kind === 'plant') return it.id === 'none' ? box(`<path d="M18 28 h24" ${st(2)}/>`) : box(plantInner(it.id), '-6 0 56 64');
  if (kind === 'awning') return box(awningSVG(it.id).replace(/^<svg[^>]*>|<\/svg>$/g, ''), '0 -4 96 40');
  return '';
}

// The whole diner in one picture, for the top of the decor screen (360 by 300).
export function previewSVG(d, name = '', cls = 'rs-preview') {
  const W = decorItem('wall', d.wall); const F = decorItem('floor', d.floor);
  const cow = (id, x, y, k) => { const c = COWS.find((q) => q.id === id) || COWS[0]; return `<g transform="translate(${x} ${y}) scale(${k})">${cowSVG(c).replace(/^<svg[^>]*>|<\/svg>$/g, '')}</g>`; };
  const table = (x, withCow) => `<g transform="translate(${x - 35} 216) scale(.7)">${seatSVG(d.seat).replace(/^<svg[^>]*>|<\/svg>$/g, '')}</g>${withCow ? cow(withCow, x - 24, 210, 0.6) : ''}<g transform="translate(${x - 31} 230) scale(.7)">${tableSVG(d.cloth, d.lamp === 'candles').replace(/^<svg[^>]*>|<\/svg>$/g, '')}</g>`;
  const nm = String(name).replace(/[<>&"]/g, '');
  const cowA = (COWS.find((c) => !c.draw) || COWS[0]).id; const cowB = (COWS.filter((c) => !c.draw)[3] || COWS[1] || COWS[0]).id;
  return `<svg viewBox="0 0 360 312" class="${cls}" aria-hidden="true"><defs>${patternDef(`pv-wall-${W.id}`, W)}${patternDef(`pv-floor-${F.id}`, F)}</defs>
    <rect x="0" y="30" width="360" height="124" fill="url(#pv-wall-${W.id})"/>
    <rect x="96" y="22" width="168" height="26" rx="10" fill="#fff3f7" ${st(2.2)}/><text x="180" y="40" text-anchor="middle" font-family="sans-serif" font-weight="800" font-size="13" fill="#d9467a">${nm}</text>
    ${awningSVG(d.awning).replace(/^<svg[^>]*>/, '<svg x="0" y="0" width="360" height="30" viewBox="0 0 360 34" preserveAspectRatio="none">')}
    <g transform="translate(0 50)">${lampLayer(d.lamp)}</g>
    <g transform="translate(118 74)"><rect width="124" height="62" rx="6" fill="#5b6b5e" stroke="#a9744a" stroke-width="4"/><text x="62" y="16" text-anchor="middle" font-family="sans-serif" font-weight="800" font-size="10" fill="#fff">Today's menu</text>${[26, 37, 48].map((y, i) => `<path d="M12 ${y} H${70 + i * 8}" stroke="#fff" stroke-width="2.2" stroke-linecap="round" opacity=".75"/><path d="M98 ${y} H112" stroke="#ffe08a" stroke-width="2.2" stroke-linecap="round"/>`).join('')}</g>
    ${artInner(d.art) ? `<g transform="translate(22 76)">${artInner(d.art)}</g>` : ''}
    <g transform="translate(270 84) scale(.9)"><rect width="66" height="52" rx="8" fill="#fffbe8" stroke="#e8b84a" stroke-width="2"/><text x="33" y="14" text-anchor="middle" font-family="sans-serif" font-weight="800" font-size="7.4" fill="#c98a00">Today's special</text><ellipse cx="33" cy="38" rx="20" ry="5" fill="#fff" ${st(1.4)}/><path d="M18 36 Q18 22 33 22 Q48 22 48 36Z" fill="#f2b56b" ${st(1.4)}/><path d="M24 28 h18 M22 32 h22" stroke="#d98a3a" stroke-width="1.4"/></g>
    <rect x="0" y="146" width="360" height="10" fill="#fffaf0" ${st(2)}/>
    <g transform="translate(70 128) scale(.5)"><ellipse cx="30" cy="50" rx="25" ry="6.5" fill="#fff" ${st(2)}/><path d="M12 48 Q12 26 30 26 Q48 26 48 48Z" fill="#f7a9c1" ${st(2)}/></g><g transform="translate(118 128) scale(.5)"><ellipse cx="30" cy="50" rx="25" ry="6.5" fill="#fff" ${st(2)}/><path d="M12 48 Q12 26 30 26 Q48 26 48 48Z" fill="#ffd36e" ${st(2)}/></g>
    <rect x="0" y="156" width="360" height="156" fill="url(#pv-floor-${F.id})"/>
    <g transform="translate(0 154) scale(1 .9)">${counterInner(d)}</g>
    ${table(96, cowA)}${table(264, cowB)}
    <rect x="1" y="1" width="358" height="310" rx="14" fill="none" ${st(2.4)}/></svg>`;
}

// ---------- the dining room, as one scene ----------
// The live dining room and the decor preview are drawn from this one layout, so what you pick in Decor is
// exactly what your cows see. Units: the scene is 360 wide; its height grows with the number of tables.
// The wall runs from 30 to 152, the counter top sits at 150 to 160 and the floor starts at 196.
export const SCENE = {
  W: 360,
  sign: [104, 14, 152, 32],      // the name sign hanging under the awning
  door: [8, 70, 46, 82],         // the swinging door to the kitchen
  art: [56, 78, 70, 56],         // wall art, if any
  board: [134, 52, 112, 62],     // today's menu (opens the recipe book)
  special: [254, 60, 76, 46],    // today's special card
  jar: [50, 118, 30, 40],        // the tip jar, on the counter
  machine: [252, 112, 42, 46],   // the coffee machine, on the counter
  plates: [84, 164],             // the pass: plates sit on the counter between the jar and the machine
  plant: [0, 158, 44, 64],
  corner: [298, 158, 60, 64],
};
// Where each table goes: two to a row up to four tables, three to a row for five or six.
export function sceneLayout(tables) {
  const cols = tables > 4 ? 3 : 2; const rows = Math.ceil(tables / cols);
  const k = cols === 3 ? 0.84 : 1; const rowH = cols === 3 ? 92 : 106; const top = 222;
  const xs = cols === 3 ? [66, 180, 294] : [92, 262];
  const slots = Array.from({ length: tables }, (_, i) => {
    const r = Math.floor(i / cols); const c = i % cols; const shift = cols === 2 ? (r % 2 ? 14 : -6) : 0;
    const w = 80 * k; const h = 100 * k;
    return { x: xs[c] + shift - w / 2, y: top + r * rowH, w, h };
  });
  return { H: top + rows * rowH + 8, slots, k };
}
const doorSVG = (x, y, w, h) => `<g transform="translate(${x} ${y})"><rect x="-3" y="-3" width="${w + 6}" height="${h + 3}" rx="6" fill="#fffaf0" ${st(2)}/><rect width="${w}" height="${h}" rx="4" fill="#f7c9d6" ${st(2)}/><rect x="${w / 2 - 1}" y="0" width="2" height="${h}" fill="${O}" opacity=".5"/><circle cx="${w / 4}" cy="30" r="8" fill="#dff1ff" ${st(1.8)}/><circle cx="${w * 3 / 4}" cy="30" r="8" fill="#dff1ff" ${st(1.8)}/><path d="M${w / 4 - 4} 27 q3 -4 7 -3 M${w * 3 / 4 - 4} 27 q3 -4 7 -3" stroke="#fff" stroke-width="1.8" fill="none" stroke-linecap="round"/><rect x="${w / 4 - 6}" y="${h - 22}" width="12" height="3" rx="1.5" fill="#e8b84a"/><rect x="${w * 3 / 4 - 6}" y="${h - 22}" width="12" height="3" rx="1.5" fill="#e8b84a"/><rect x="2" y="-15" width="${w - 4}" height="12" rx="4" fill="#fff3f7" ${st(1.4)}/><text x="${w / 2}" y="-6" text-anchor="middle" font-family="sans-serif" font-weight="800" font-size="7.4" fill="#d9467a">KITCHEN</text></g>`;
const machineSVG = (x, y) => `<g transform="translate(${x} ${y})"><rect x="2" y="40" width="38" height="6" rx="2" fill="#cfd6e0" ${st(1.6)}/><rect x="4" y="4" width="34" height="36" rx="6" fill="#ffb3c9" ${st(2)}/><rect x="9" y="9" width="24" height="9" rx="3" fill="#fff" ${st(1.3)}/><circle cx="15" cy="13.5" r="2" fill="#9fdcae"/><circle cx="21" cy="13.5" r="2" fill="#ffd76a"/><circle cx="27" cy="13.5" r="2" fill="#8fc4f2"/><path d="M15 18 V24 H27 V18" fill="#cfd6e0" ${st(1.3)}/><path d="M16 30 H26 L25 39 H17Z" fill="#fff" ${st(1.4)}/><path d="M26 32 q4 0 3 3 q-1 2 -3 1.6" fill="none" ${st(1.2)}/><path d="M18 1 q-3 -6 1 -10 M24 1 q-3 -6 1 -10" stroke="#fff" stroke-width="2" fill="none" stroke-linecap="round" class="dn-steam"/></g>`;
// The scene behind the cows: awning, wall, kitchen door, art, lamps (behind the menu board so they never cover it), menu board, counter, plant, corner piece and floor.
export function sceneSVG(d, tables, pid = 'dn') {
  const W = decorItem('wall', d.wall); const F = decorItem('floor', d.floor);
  const { H } = sceneLayout(tables); const S = SCENE;
  const [bx, by, bw, bh] = S.board; const [sx, sy, sw, sh] = S.special;
  return `<svg class="dn-back" viewBox="0 0 360 ${H}" preserveAspectRatio="none" aria-hidden="true"><defs>${patternDef(`${pid}-wall-${W.id}`, W)}${patternDef(`${pid}-floor-${F.id}`, F)}</defs>
    <rect x="0" y="0" width="360" height="160" fill="url(#${pid}-wall-${W.id})"/>
    <rect x="0" y="190" width="360" height="${H - 190}" fill="url(#${pid}-floor-${F.id})"/>
    <path d="M0 194 H360" ${st(2)}/>
    ${doorSVG(...S.door)}
    ${artInner(d.art) ? `<g transform="translate(${S.art[0]} ${S.art[1]})">${artInner(d.art)}</g>` : ''}
    <g transform="translate(0 30)">${lampLayer(d.lamp)}</g>
    <g transform="translate(${bx} ${by})"><rect width="${bw}" height="${bh}" rx="6" fill="#5b6b5e" stroke="#a9744a" stroke-width="4"/><rect x="4" y="4" width="${bw - 8}" height="${bh - 8}" rx="3" fill="none" stroke="#7a8a7c" stroke-width="1"/></g>
    <g transform="translate(${sx} ${sy})"><rect width="${sw}" height="${sh}" rx="8" fill="#fffbe8" stroke="#e8b84a" stroke-width="2"/></g>
    <rect x="0" y="146" width="360" height="6" fill="#fffaf0" ${st(1.6)}/>
    <rect x="42" y="150" width="256" height="10" rx="3" fill="#fffaf0" ${st(2)}/>
    <g transform="translate(0 158)">${counterInner(d)}</g>
    ${machineSVG(S.machine[0], S.machine[1])}
    ${awningSVG(d.awning).replace(/^<svg[^>]*>/, '<svg x="0" y="0" width="360" height="28" viewBox="0 0 360 34" preserveAspectRatio="none">')}
  </svg>`;
}
