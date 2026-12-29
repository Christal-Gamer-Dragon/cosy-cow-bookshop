// The Seaview room designer's catalogue: furniture (hand-drawn, many in several colours), floors, bed
// frames and bedding, curtains, lighting, ready-made sets, and the style score that rates a room.
// Pieces are drawn on the room's back wall grid (100 x 62, the floor line at y 62; the floor in front
// runs down to y 114, see floorSpot in hotelart.js), with x/y the bottom middle of the piece.

import { SWEET_ITEMS, SWEET_THEME_STYLE } from './sweetprizes.js?v=202612290234';

const O = '#6b4a3f';
const st = (w = 1) => `stroke="${O}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`;
const shade = (hex, k) => { const n = parseInt(hex.slice(1), 16); const f = (v) => Math.max(0, Math.min(255, Math.round(v * k))); return `#${[(n >> 16) & 255, (n >> 8) & 255, n & 255].map((v) => f(v).toString(16).padStart(2, '0')).join('')}`; };

export const STYLES = {
  cosy: { name: 'Cosy', icon: '🧸' }, beach: { name: 'Beach', icon: '🐚' }, romantic: { name: 'Romantic', icon: '💗' },
  starry: { name: 'Starry', icon: '⭐' }, garden: { name: 'Garden', icon: '🌿' }, fun: { name: 'Fun', icon: '🎈' }, royal: { name: 'Royal', icon: '👑' },
};
// Each room decor (the wallpaper) leans towards a style.
export const THEME_STYLE = { plain: 'cosy', beach: 'beach', rose: 'romantic', starry: 'starry', cottage: 'garden', candy: 'fun', mermaid: 'beach', jungle: 'garden', ginger: 'cosy', galaxy: 'starry', blossom: 'romantic', sunny: 'beach', maple: 'cosy', chalet: 'cosy', ...SWEET_THEME_STYLE };

const P = { pink: '#ffb3cf', mint: '#9fdcc4', butter: '#ffe08a', sky: '#a9d4f5', lilac: '#c6a8f0', coral: '#ff9f80', cream: '#fff3dc', navy: '#5b6aa8', red: '#e86a6a', sage: '#a9c98f', gold: '#f2c14e', white: '#fffdf9', wood: '#c98b5a', dark: '#8a5a3a', teal: '#6fc6c0' };
const SOFT = [P.pink, P.mint, P.butter, P.sky, P.lilac];
const WOODS = [P.wood, P.dark, '#e6c79a', P.white];

// cat: seating, tables, storage, beds & rugs, plants, lights, wall, fun, pets
export const CATS = [
  ['seating', '🪑', 'Seating'], ['tables', '🍵', 'Tables'], ['storage', '🗄️', 'Storage'], ['plants', '🪴', 'Plants'],
  ['lights', '💡', 'Lights'], ['wall', '🖼️', 'Wall'], ['fun', '🎈', 'Fun'], ['pets', '🐾', 'Pets'],
];
export const ITEMS = [
  // seating
  { id: 'armchair', name: 'Armchair', cat: 'seating', style: 'cosy', cost: 200000, colors: SOFT, art: (x, y, c) => `<path d="M${x - 10} ${y} V${y - 14} q0 -6 6 -6 h8 q6 0 6 6 V${y}Z" fill="${c}" ${st(1.2)}/><rect x="${x - 12}" y="${y - 9}" width="24" height="7" rx="3" fill="${shade(c, 1.08)}" ${st(1.1)}/><path d="M${x - 9} ${y} v2 M${x + 9} ${y} v2" ${st(1.2)}/>` },
  { id: 'sofa', name: 'Squishy sofa', cat: 'seating', style: 'cosy', cost: 350000, colors: [P.sage, P.pink, P.sky, P.coral, P.navy], art: (x, y, c) => `<path d="M${x - 18} ${y - 2} V${y - 16} q0 -4 4 -4 h28 q4 0 4 4 V${y - 2}Z" fill="${c}" ${st(1.2)}/><rect x="${x - 20}" y="${y - 10}" width="7" height="9" rx="3" fill="${shade(c, .9)}" ${st(1)}/><rect x="${x + 13}" y="${y - 10}" width="7" height="9" rx="3" fill="${shade(c, .9)}" ${st(1)}/><rect x="${x - 13}" y="${y - 8}" width="26" height="6" rx="2" fill="${shade(c, 1.1)}" ${st(1)}/><path d="M${x} ${y - 8} v6" ${st(.7)}/><path d="M${x - 16} ${y - 2} v2.5 M${x + 16} ${y - 2} v2.5" ${st(1.2)}/><circle cx="${x - 8}" cy="${y - 13}" r="2.6" fill="#fff" ${st(.7)}/>` },
  { id: 'beanbag', name: 'Bean bag', cat: 'seating', style: 'fun', cost: 140000, colors: [P.coral, P.butter, P.mint, P.lilac], art: (x, y, c) => `<path d="M${x - 10} ${y} q-3 -12 6 -15 q8 -3 12 4 q4 6 2 11Z" fill="${c}" ${st(1.1)}/><path d="M${x - 4} ${y - 9} q4 -2 8 1" stroke="#fff" stroke-width="1" fill="none" opacity=".7"/>` },
  { id: 'rocker', name: 'Rocking sheep', cat: 'seating', style: 'fun', cost: 160000, colors: [P.white, P.pink, P.butter], art: (x, y, c) => `<path d="M${x - 10} ${y} q10 3 20 0" stroke="${P.wood}" stroke-width="2" fill="none"/><path d="M${x - 6} ${y - 1} V${y - 8} M${x + 6} ${y - 1} V${y - 8}" ${st(1.2)}/><ellipse cx="${x}" cy="${y - 10}" rx="9" ry="4.5" fill="${c}" ${st(1)}/>${[-5, 0, 5].map((d) => `<circle cx="${x + d}" cy="${y - 13}" r="2.4" fill="${c}" ${st(.6)}/>`).join('')}<path d="M${x + 7} ${y - 14} q5 -1 5 4 q-3 1 -5 -1Z" fill="#6b5a55" ${st(.6)}/>` },
  { id: 'throne', name: 'Velvet throne', cat: 'seating', style: 'royal', cost: 600000, colors: [P.red, P.lilac, P.navy], art: (x, y, c) => `<path d="M${x - 8} ${y} V${y - 26} q8 -6 16 0 V${y}Z" fill="${P.gold}" ${st(1.2)}/><path d="M${x - 5} ${y - 6} V${y - 22} q5 -4 10 0 V${y - 6}Z" fill="${c}" ${st(.9)}/><rect x="${x - 10}" y="${y - 8}" width="20" height="5" rx="2" fill="${c}" ${st(1)}/><path d="M${x - 3} ${y - 28} l1.5 -3 l1.5 2 l1.5 -2 l1.5 3Z" fill="${P.gold}" ${st(.6)}/>` },
  { id: 'deckchair', name: 'Deck chair', cat: 'seating', style: 'beach', cost: 130000, colors: [P.sky, P.coral, P.butter, P.mint], art: (x, y, c) => `<path d="M${x - 8} ${y} L${x + 4} ${y - 18} M${x + 8} ${y} L${x - 2} ${y - 9}" stroke="${P.wood}" stroke-width="2"/><path d="M${x - 5} ${y - 6} L${x + 5} ${y - 17} L${x + 8} ${y - 15} L${x - 1} ${y - 4}Z" fill="${c}" ${st(.8)}/><path d="M${x - 3} ${y - 8} L${x + 6} ${y - 16}" stroke="#fff" stroke-width="1.4"/>` },
  // tables
  { id: 'sidetable', name: 'Bedside table & lamp', cat: 'tables', style: 'cosy', cost: 120000, colors: WOODS, art: (x, y, c) => `<rect x="${x - 6}" y="${y - 12}" width="12" height="12" rx="1.5" fill="${c}" ${st(1)}/><path d="M${x - 6} ${y - 6} h12" ${st(.6)}/><circle cx="${x}" cy="${y - 4}" r=".8" fill="${O}"/><path d="M${x} ${y - 12} v-5" ${st(.9)}/><path d="M${x - 4} ${y - 17} l1.5 -5 h5 l1.5 5Z" fill="#fff3b0" ${st(.8)}/>` },
  { id: 'coffeetable', name: 'Coffee table', cat: 'tables', style: 'cosy', cost: 150000, colors: WOODS, art: (x, y, c) => `<ellipse cx="${x}" cy="${y - 7}" rx="12" ry="3" fill="${c}" ${st(1)}/><path d="M${x - 9} ${y - 6} V${y} M${x + 9} ${y - 6} V${y}" ${st(1.3)}/><path d="M${x - 3} ${y - 9} h5 v-3 h-5Z" fill="#fff" ${st(.6)}/><path d="M${x + 4} ${y - 9} q2 -4 4 0" fill="${P.pink}" ${st(.5)}/>` },
  { id: 'desk', name: 'Writing desk', cat: 'tables', style: 'cosy', cost: 260000, colors: WOODS, art: (x, y, c) => `<rect x="${x - 14}" y="${y - 16}" width="28" height="3" rx="1" fill="${c}" ${st(1)}/><path d="M${x - 12} ${y - 13} V${y} M${x + 12} ${y - 13} V${y}" ${st(1.3)}/><rect x="${x + 2}" y="${y - 13}" width="10" height="7" fill="${shade(c, .9)}" ${st(.8)}/><rect x="${x - 10}" y="${y - 22}" width="7" height="6" fill="#fff" ${st(.6)}/><path d="M${x - 1} ${y - 16} l4 -6" stroke="${P.navy}" stroke-width="1"/>` },
  { id: 'teatable', name: 'Tea for two', cat: 'tables', style: 'romantic', cost: 220000, colors: [P.white, P.pink, P.mint], art: (x, y, c) => `<ellipse cx="${x}" cy="${y - 12}" rx="9" ry="2.6" fill="${c}" ${st(1)}/><path d="M${x} ${y - 12} V${y} M${x - 5} ${y} h10" ${st(1.3)}/><path d="M${x - 5} ${y - 14} h5 v-2 q0 -2 -2.5 -2 q-2.5 0 -2.5 2Z" fill="#fff" ${st(.6)}/><path d="M${x + 2} ${y - 14} h4 l-.5 -2 h-3Z" fill="${P.pink}" ${st(.5)}/>` },
  { id: 'vanity', name: 'Vanity & mirror', cat: 'tables', style: 'romantic', cost: 320000, colors: [P.white, P.pink, P.gold], art: (x, y, c) => `<rect x="${x - 11}" y="${y - 13}" width="22" height="4" rx="1.5" fill="${c}" ${st(1)}/><path d="M${x - 9} ${y - 9} V${y} M${x + 9} ${y - 9} V${y}" ${st(1.2)}/><ellipse cx="${x}" cy="${y - 22}" rx="6" ry="8" fill="#e6f4fb" stroke="${c === P.white ? P.gold : c}" stroke-width="2"/><path d="M${x - 2} ${y - 26} l3 -2" stroke="#fff" stroke-width="1.2"/><circle cx="${x - 7}" cy="${y - 14.5}" r="1.4" fill="${P.pink}"/>` },
  // storage
  { id: 'bookcase', name: 'Bookcase', cat: 'storage', style: 'cosy', cost: 220000, colors: WOODS, art: (x, y, c) => `<rect x="${x - 9}" y="${y - 30}" width="18" height="30" rx="1" fill="${c}" ${st(1.1)}/>${[0, 1, 2].map((r) => `<path d="M${x - 9} ${y - 20 + r * 10} H${x + 9}" ${st(.8)}/>${[0, 1, 2, 3].map((i) => `<rect x="${x - 7.5 + i * 3.8}" y="${y - 29 + r * 10}" width="3" height="8" fill="${['#f48fb1', '#9fd8c4', '#ffd36e', '#a9c8f5'][(i + r) % 4]}" stroke="${O}" stroke-width=".4"/>`).join('')}`).join('')}` },
  { id: 'dresser', name: 'Chest of drawers', cat: 'storage', style: 'cosy', cost: 200000, colors: [P.white, P.mint, P.pink, P.wood], art: (x, y, c) => `<rect x="${x - 10}" y="${y - 18}" width="20" height="18" rx="1.5" fill="${c}" ${st(1.1)}/>${[0, 1, 2].map((i) => `<path d="M${x - 10} ${y - 12 + i * 6} h20" ${st(.6)}/><circle cx="${x}" cy="${y - 15 + i * 6}" r=".9" fill="${O}"/>`).join('')}<path d="M${x - 6} ${y - 18} q0 -5 3 -5 q3 0 3 5Z" fill="${P.butter}" ${st(.6)}/>` },
  { id: 'wardrobe', name: 'Tall wardrobe', cat: 'storage', style: 'cosy', cost: 300000, colors: [P.white, P.sky, P.wood, P.lilac], art: (x, y, c) => `<rect x="${x - 11}" y="${y - 36}" width="22" height="36" rx="2" fill="${c}" ${st(1.2)}/><path d="M${x} ${y - 36} V${y}" ${st(.8)}/><circle cx="${x - 2}" cy="${y - 18}" r=".9" fill="${O}"/><circle cx="${x + 2}" cy="${y - 18}" r=".9" fill="${O}"/><path d="M${x - 8} ${y - 32} q3 6 0 12 M${x + 8} ${y - 32} q-3 6 0 12" stroke="#fff" stroke-width="1" fill="none" opacity=".6"/>` },
  { id: 'toychest', name: 'Toy chest', cat: 'storage', style: 'fun', cost: 150000, colors: [P.sky, P.coral, P.mint], art: (x, y, c) => `<rect x="${x - 10}" y="${y - 11}" width="20" height="11" rx="2" fill="${c}" ${st(1)}/><path d="M${x - 10} ${y - 7} h20" stroke="#fff" stroke-width="1.4"/><circle cx="${x - 4}" cy="${y - 14}" r="3.5" fill="${P.butter}" ${st(.7)}/><path d="M${x + 2} ${y - 11} l2 -7 l3 1 l-1 6Z" fill="${P.red}" ${st(.6)}/>` },
  { id: 'treasure', name: 'Treasure chest', cat: 'storage', style: 'beach', cost: 280000, colors: [P.wood, P.dark], art: (x, y, c) => `<rect x="${x - 10}" y="${y - 10}" width="20" height="10" rx="1" fill="${c}" ${st(1)}/><path d="M${x - 10} ${y - 10} q10 -10 20 0" fill="${shade(c, .9)}" ${st(1)}/><path d="M${x - 10} ${y - 10} h20 M${x - 4} ${y - 10} v10 M${x + 4} ${y - 10} v10" stroke="${P.gold}" stroke-width="1.4"/><circle cx="${x - 2}" cy="${y - 13}" r="1.5" fill="${P.gold}"/><circle cx="${x + 2}" cy="${y - 14}" r="1.2" fill="#fff"/>` },
  // plants
  { id: 'plant', name: 'Potted plant', cat: 'plants', style: 'garden', cost: 120000, colors: [P.coral, P.white, P.sky, P.butter], art: (x, y, c) => `<path d="M${x - 5} ${y} l1.5 -8 h7 l1.5 8Z" fill="${c}" ${st(1)}/><path d="M${x} ${y - 8} q-9 -6 -5 -18 q5 6 5 18 q0 -14 6 -20 q4 10 -6 20" fill="#8fd16f" ${st(1)}/>` },
  { id: 'palm', name: 'Indoor palm', cat: 'plants', style: 'beach', cost: 180000, colors: [P.white, P.coral, P.wood], art: (x, y, c) => `<path d="M${x - 5} ${y} l1 -7 h8 l1 7Z" fill="${c}" ${st(1)}/><path d="M${x} ${y - 7} q-1 -10 1 -20" stroke="${P.wood}" stroke-width="2.2" fill="none"/>${[-150, -110, -70, -30, 10].map((a) => `<path d="M${x + 1} ${y - 27} q${Math.cos(a * Math.PI / 180) * 6} ${Math.sin(a * Math.PI / 180) * 6 - 3} ${Math.cos(a * Math.PI / 180) * 12} ${Math.sin(a * Math.PI / 180) * 12 + 3}" stroke="#6fbf6a" stroke-width="2.6" stroke-linecap="round" fill="none"/>`).join('')}` },
  { id: 'cactus', name: 'Little cactus', cat: 'plants', style: 'fun', cost: 90000, colors: [P.pink, P.butter, P.sky], art: (x, y, c) => `<path d="M${x - 4} ${y} l1 -5 h6 l1 5Z" fill="${c}" ${st(.9)}/><path d="M${x} ${y - 5} V${y - 15} q0 -3 2 -3 q2 0 2 3 V${y - 5}Z M${x} ${y - 11} h-3 V${y - 14}" fill="#7fc98f" ${st(.8)}/><circle cx="${x + 2}" cy="${y - 18.5}" r="1.4" fill="${P.pink}"/>` },
  { id: 'vase', name: 'Flower vase', cat: 'plants', style: 'romantic', cost: 110000, colors: [P.sky, P.white, P.pink, P.butter], art: (x, y, c) => `<path d="M${x - 3} ${y} q-3 -6 0 -10 h6 q3 4 0 10Z" fill="${c}" ${st(.9)}/>${[[-4, -16, P.pink], [0, -18, P.butter], [4, -16, P.lilac], [-2, -13, P.coral], [3, -12, P.pink]].map(([dx, dy, f]) => `<path d="M${x} ${y - 10} L${x + dx} ${y + dy}" stroke="#6fa856" stroke-width=".8"/><circle cx="${x + dx}" cy="${y + dy}" r="2" fill="${f}" ${st(.5)}/>`).join('')}` },
  { id: 'blossomtree', name: 'Blossom tree', cat: 'plants', style: 'romantic', cost: 300000, colors: [P.pink, P.white, P.lilac], art: (x, y, c) => `<path d="M${x - 6} ${y} l1.5 -6 h9 l1.5 6Z" fill="${P.wood}" ${st(.9)}/><path d="M${x} ${y - 6} q-1 -8 2 -16 M${x + 1} ${y - 14} q4 -3 6 -8" stroke="${P.dark}" stroke-width="1.8" fill="none"/><g ${st(.8)}>${[[-6, -24], [4, -27], [9, -21], [-1, -31], [-8, -17]].map(([dx, dy]) => `<circle cx="${x + dx}" cy="${y + dy}" r="5" fill="${c}"/>`).join('')}</g>` },
  { id: 'hanging', name: 'Hanging plant', cat: 'plants', style: 'garden', cost: 130000, wall: true, colors: [P.white, P.coral, P.butter], art: (x, y, c) => `<path d="M${x} ${y - 24} V${y - 16} M${x - 4} ${y - 12} L${x} ${y - 20} L${x + 4} ${y - 12}" stroke="${O}" stroke-width=".6" fill="none"/><path d="M${x - 5} ${y - 12} h10 q0 5 -5 5 q-5 0 -5 -5Z" fill="${c}" ${st(.8)}/><path d="M${x - 4} ${y - 8} q-2 6 0 10 M${x} ${y - 7} q1 6 -1 11 M${x + 4} ${y - 8} q2 5 0 9" stroke="#6fbf6a" stroke-width="2" fill="none" stroke-linecap="round"/>` },
  // lights
  { id: 'lamp', name: 'Floor lamp', cat: 'lights', style: 'cosy', cost: 120000, colors: [P.butter, P.pink, P.mint, P.white], art: (x, y, c) => `<path d="M${x} ${y} V${y - 24}" ${st(1.3)}/><path d="M${x - 6} ${y - 24} L${x - 3} ${y - 32} H${x + 3} L${x + 6} ${y - 24}Z" fill="${c}" ${st(1.1)}/><ellipse cx="${x}" cy="${y}" rx="5" ry="1.6" fill="${O}"/><circle cx="${x}" cy="${y - 26}" r="10" fill="#fff3b0" opacity=".3"/>` },
  { id: 'candles', name: 'Candle stand', cat: 'lights', style: 'romantic', cost: 140000, colors: [P.gold, P.white], art: (x, y, c) => `<path d="M${x} ${y} V${y - 14} M${x - 6} ${y - 14} q6 4 12 0" stroke="${c}" stroke-width="1.6" fill="none"/><path d="M${x - 4} ${y} h8" ${st(1.2)}/>${[-6, 0, 6].map((d) => `<rect x="${x + d - 1}" y="${y - 20 + (d ? 2 : 0)}" width="2" height="5" fill="#fffdf9" ${st(.4)}/><ellipse class="sv-twinkle" cx="${x + d}" cy="${y - 21.5 + (d ? 2 : 0)}" rx="1" ry="1.8" fill="#ffc04d"/>`).join('')}<circle cx="${x}" cy="${y - 18}" r="9" fill="#fff3b0" opacity=".3"/>` },
  { id: 'lavalamp', name: 'Lava lamp', cat: 'lights', style: 'fun', cost: 110000, colors: [P.pink, P.lilac, P.teal], art: (x, y, c) => `<path d="M${x - 3} ${y} l-1 -3 h8 l-1 3Z" fill="${P.navy}" ${st(.6)}/><path d="M${x - 3} ${y - 3} q-2 -8 1 -14 h4 q3 6 1 14Z" fill="${shade(c, 1.15)}" ${st(.7)}/><circle class="sv-bob" cx="${x}" cy="${y - 10}" r="1.8" fill="${c}"/><circle class="sv-bob" style="animation-delay:.6s" cx="${x + .6}" cy="${y - 14}" r="1.2" fill="${c}"/><circle cx="${x}" cy="${y - 10}" r="8" fill="${c}" opacity=".2"/>` },
  { id: 'shelllamp', name: 'Seashell lamp', cat: 'lights', style: 'beach', cost: 130000, colors: [P.pink, P.cream, P.sky], art: (x, y, c) => `<path d="M${x} ${y} V${y - 10}" ${st(1)}/><path d="M${x - 4} ${y} h8" ${st(1.1)}/><path d="M${x} ${y - 9} q-9 0 -8 -8 q8 -5 16 0 q1 8 -8 8Z" fill="${c}" ${st(.8)}/><path d="M${x} ${y - 9} L${x - 6} ${y - 16} M${x} ${y - 9} L${x} ${y - 18} M${x} ${y - 9} L${x + 6} ${y - 16}" stroke="${shade(c, .85)}" stroke-width=".7"/><circle cx="${x}" cy="${y - 13}" r="9" fill="#fff3b0" opacity=".3"/>` },
  { id: 'chandelier', name: 'Crystal chandelier', cat: 'lights', style: 'royal', cost: 500000, wall: true, colors: [P.gold, P.white], art: (x, y, c) => `<path d="M${x} ${y - 40} V${y - 32}" ${st(.7)}/><path d="M${x - 10} ${y - 28} q10 6 20 0 M${x - 6} ${y - 31} q6 3 12 0" fill="none" stroke="${c}" stroke-width="1.6"/>${[-10, -5, 0, 5, 10].map((d, i) => `<path d="M${x + d} ${y - 28 + (i % 2 ? 2 : i === 2 ? 3 : 0)} v3" stroke="#cfeefb" stroke-width="1.4"/><circle class="sv-twinkle" style="animation-delay:${i * .2}s" cx="${x + d}" cy="${y - 30 + (i % 2 ? 2 : i === 2 ? 3 : 0)}" r="1.2" fill="#fff3b0"/>`).join('')}<circle cx="${x}" cy="${y - 28}" r="14" fill="#fff3b0" opacity=".25"/>` },
  { id: 'stringlights', name: 'String lights', cat: 'lights', style: 'starry', cost: 100000, wall: true, colors: ['#fff3b0', P.pink, P.sky], art: (x, y, c) => `<path d="M${x - 16} ${y - 22} q16 10 32 0" fill="none" stroke="${O}" stroke-width=".5"/>${Array.from({ length: 9 }, (_, i) => { const t = (i + 0.5) / 9; const px = x - 16 + t * 32; const py = y - 22 + Math.sin(t * Math.PI) * 7.5; return `<circle class="sv-twinkle" style="animation-delay:${(i % 3) * .3}s" cx="${px.toFixed(1)}" cy="${(py + 1.2).toFixed(1)}" r="1.4" fill="${c}"/>`; }).join('')}` },
  // wall
  { id: 'painting', name: 'Seaside painting', cat: 'wall', style: 'beach', cost: 150000, wall: true, colors: [P.gold, P.wood, P.white], art: (x, y, c) => `<rect x="${x - 9}" y="${y - 14}" width="18" height="14" rx="1" fill="#fff6e0" stroke="${c}" stroke-width="2"/><path d="M${x - 7} ${y - 3} l5 -6 l4 4 l3 -3 l4 5Z" fill="#8fd0f0"/><circle cx="${x + 4}" cy="${y - 10}" r="1.6" fill="#ffd36e"/>` },
  { id: 'portrait', name: 'Cow portrait', cat: 'wall', style: 'royal', cost: 240000, wall: true, colors: [P.gold, P.dark], art: (x, y, c) => `<ellipse cx="${x}" cy="${y - 9}" rx="8" ry="10" fill="#fff6e0" stroke="${c}" stroke-width="2.4"/><ellipse cx="${x}" cy="${y - 9}" rx="4.5" ry="5" fill="#fff" ${st(.7)}/><ellipse cx="${x}" cy="${y - 6.5}" rx="3" ry="2" fill="#ffc9dc"/><circle cx="${x - 1.6}" cy="${y - 10.5}" r=".7" fill="${O}"/><circle cx="${x + 1.6}" cy="${y - 10.5}" r=".7" fill="${O}"/><path d="M${x - 5} ${y - 13} l-2 -2 M${x + 5} ${y - 13} l2 -2" ${st(.8)}/>` },
  { id: 'mirror', name: 'Gold mirror', cat: 'wall', style: 'romantic', cost: 160000, wall: true, colors: [P.gold, P.white, P.pink], art: (x, y, c) => `<ellipse cx="${x}" cy="${y - 10}" rx="6" ry="9" fill="#e6f4fb" stroke="${c}" stroke-width="2"/><path d="M${x - 2} ${y - 15} l3 -2 M${x - 3} ${y - 11} l5 -3.5" stroke="#fff" stroke-width="1.2"/>` },
  { id: 'clock', name: 'Cuckoo clock', cat: 'wall', style: 'cosy', cost: 140000, wall: true, colors: [P.wood, P.mint, P.pink], art: (x, y, c) => `<path d="M${x - 6} ${y - 6} V${y - 14} L${x} ${y - 19} L${x + 6} ${y - 14} V${y - 6}Z" fill="${c}" ${st(.9)}/><circle cx="${x}" cy="${y - 11}" r="3" fill="#fff" ${st(.6)}/><path d="M${x} ${y - 11} v-2 M${x} ${y - 11} h1.6" ${st(.5)}/><path d="M${x - 2} ${y - 6} v6 M${x + 2} ${y - 6} v4" ${st(.5)}/><circle cx="${x - 2}" cy="${y}" r="1" fill="${P.gold}"/><circle cx="${x + 2}" cy="${y - 2}" r="1" fill="${P.gold}"/>` },
  { id: 'lifering', name: 'Life ring', cat: 'wall', style: 'beach', cost: 100000, wall: true, colors: [P.red, P.coral, P.navy], art: (x, y, c) => `<circle cx="${x}" cy="${y - 9}" r="7" fill="#fff" ${st(1)}/><circle cx="${x}" cy="${y - 9}" r="3.4" fill="#ffffff00" ${st(.8)}/>${[45, 135, 225, 315].map((a) => `<path d="M${x + Math.cos(a * Math.PI / 180) * 3.6} ${y - 9 + Math.sin(a * Math.PI / 180) * 3.6} L${x + Math.cos(a * Math.PI / 180) * 6.8} ${y - 9 + Math.sin(a * Math.PI / 180) * 6.8}" stroke="${c}" stroke-width="3"/>`).join('')}<circle cx="${x}" cy="${y - 9}" r="7" fill="none" ${st(1)}/>` },
  { id: 'starmap', name: 'Star chart', cat: 'wall', style: 'starry', cost: 160000, wall: true, colors: [P.navy, '#2e2a5c'], art: (x, y, c) => `<rect x="${x - 9}" y="${y - 16}" width="18" height="16" rx="1" fill="${c}" stroke="${P.gold}" stroke-width="1.4"/>${[[-5, -12], [-1, -8], [4, -11], [6, -5], [-4, -4]].map(([dx, dy], i, a) => `${i ? `<path d="M${x + a[i - 1][0]} ${y + a[i - 1][1]} L${x + dx} ${y + dy}" stroke="#fff" stroke-width=".4" opacity=".7"/>` : ''}<circle cx="${x + dx}" cy="${y + dy}" r=".9" fill="#fff3b0"/>`).join('')}` },
  { id: 'garland', name: 'Paper garland', cat: 'wall', style: 'fun', cost: 90000, wall: true, colors: [P.pink, P.butter, P.sky], art: (x, y, c) => `<path d="M${x - 16} ${y - 20} q16 8 32 0" fill="none" stroke="${O}" stroke-width=".5"/>${Array.from({ length: 7 }, (_, i) => { const t = (i + 0.5) / 7; const px = x - 16 + t * 32; const py = y - 20 + Math.sin(t * Math.PI) * 6; return `<path d="M${(px - 2.5).toFixed(1)} ${py.toFixed(1)} h5 l-2.5 5Z" fill="${[c, '#fff', shade(c, .85)][i % 3]}" stroke="${O}" stroke-width=".4"/>`; }).join('')}` },
  // fun
  { id: 'teddy', name: 'Giant teddy', cat: 'fun', style: 'cosy', cost: 80000, colors: ['#d9a77a', P.white, P.pink], art: (x, y, c) => `<circle cx="${x}" cy="${y - 5}" r="5" fill="${c}" ${st(1)}/><circle cx="${x}" cy="${y - 13}" r="4" fill="${c}" ${st(1)}/><circle cx="${x - 3.5}" cy="${y - 16}" r="1.6" fill="${c}" ${st(.8)}/><circle cx="${x + 3.5}" cy="${y - 16}" r="1.6" fill="${c}" ${st(.8)}/><circle cx="${x}" cy="${y - 12}" r="1.2" fill="#fff"/><path d="M${x - 3} ${y - 9} l3 1.5 l3 -1.5" stroke="#ff6f91" stroke-width="1.2" fill="none"/>` },
  { id: 'tv', name: 'Little TV', cat: 'fun', style: 'fun', cost: 250000, colors: [P.wood, P.white, P.pink], art: (x, y, c) => `<rect x="${x - 9}" y="${y - 7}" width="18" height="7" rx="1" fill="${c}" ${st(1)}/><rect x="${x - 10}" y="${y - 21}" width="20" height="13" rx="2" fill="#4a4a8a" ${st(1.1)}/><rect x="${x - 8}" y="${y - 19}" width="16" height="9" rx="1" fill="#8fd0f0"/><path d="M${x - 6} ${y - 12} q3 -4 6 0 q3 -3 6 0" stroke="#fff" stroke-width=".8" fill="none"/>` },
  { id: 'piano', name: 'Upright piano', cat: 'fun', style: 'royal', cost: 450000, colors: [P.dark, P.white, '#3a3a4a'], art: (x, y, c) => `<rect x="${x - 13}" y="${y - 24}" width="26" height="24" rx="1.5" fill="${c}" ${st(1.1)}/><rect x="${x - 13}" y="${y - 13}" width="26" height="4" fill="#fff" ${st(.7)}/>${Array.from({ length: 6 }, (_, i) => `<rect x="${x - 11 + i * 4.2}" y="${y - 13}" width="2" height="2.4" fill="${O}"/>`).join('')}<path d="M${x - 11} ${y} v-9 M${x + 11} ${y} v-9" ${st(.8)}/><text x="${x + 6}" y="${y - 18}" font-size="5">🎵</text>` },
  { id: 'gramophone', name: 'Gramophone', cat: 'fun', style: 'cosy', cost: 200000, colors: [P.gold, P.pink, P.teal], art: (x, y, c) => `<rect x="${x - 6}" y="${y - 6}" width="12" height="6" rx="1" fill="${P.wood}" ${st(.9)}/><path d="M${x} ${y - 6} q1 -6 4 -8" ${st(1)}/><path d="M${x + 2} ${y - 13} q2 -10 12 -10 q-2 8 -8 14Z" fill="${c}" ${st(.9)}/>` },
  { id: 'telescope', name: 'Telescope', cat: 'fun', style: 'starry', cost: 260000, colors: [P.navy, P.gold, P.white], art: (x, y, c) => `<path d="M${x} ${y - 12} L${x - 6} ${y} M${x} ${y - 12} L${x + 6} ${y} M${x} ${y - 12} V${y}" ${st(1)}/><path d="M${x - 9} ${y - 10} L${x + 9} ${y - 20} L${x + 10} ${y - 17} L${x - 8} ${y - 8}Z" fill="${c}" ${st(.9)}/><path d="M${x + 8} ${y - 21} l3 4" stroke="${P.gold}" stroke-width="2"/>` },
  { id: 'globe', name: 'Globe', cat: 'fun', style: 'cosy', cost: 140000, colors: [P.sky, P.butter], art: (x, y, c) => `<path d="M${x - 4} ${y} h8 l-2 -3 h-4Z" fill="${P.wood}" ${st(.8)}/><path d="M${x} ${y - 3} v-3" ${st(1)}/><circle cx="${x}" cy="${y - 11}" r="6" fill="${c}" ${st(1)}/><path d="M${x - 4} ${y - 13} q3 -1 4 2 q2 2 4 0 M${x - 3} ${y - 8} q2 1 3 -1" stroke="#8fd16f" stroke-width="1.6" fill="none"/>` },
  { id: 'surfboard', name: 'Surfboard', cat: 'fun', style: 'beach', cost: 150000, colors: [P.coral, P.sky, P.butter], art: (x, y, c) => `<path d="M${x} ${y} q-6 -16 0 -32 q6 16 0 32Z" fill="${c}" ${st(1)}/><path d="M${x} ${y - 2} V${y - 30}" stroke="#fff" stroke-width="1.2"/>` },
  { id: 'aquarium', name: 'Fish tank', cat: 'fun', style: 'beach', cost: 320000, colors: [P.wood, P.white], art: (x, y, c) => `<rect x="${x - 12}" y="${y - 9}" width="24" height="9" fill="${c}" ${st(1)}/><rect x="${x - 11}" y="${y - 23}" width="22" height="14" rx="1" fill="#bfe9f7" ${st(1)}/><path d="M${x - 11} ${y - 20} h22" stroke="#8fd0f0" stroke-width=".8"/><path d="M${x - 6} ${y - 15} q2 -2 4 0 q-2 2 -4 0Z M${x - 2} ${y - 15} l2 -1.4 v2.8Z" fill="#ff9f40"/><path d="M${x + 3} ${y - 13} q2 -2 4 0 q-2 2 -4 0Z" fill="${P.pink}"/><path d="M${x + 8} ${y - 9} q-2 -4 0 -8 M${x - 9} ${y - 9} q2 -3 0 -6" stroke="#6fbf6a" stroke-width="1.2" fill="none"/>` },
  { id: 'easel', name: 'Painting easel', cat: 'fun', style: 'garden', cost: 170000, colors: [P.wood, P.white], art: (x, y, c) => `<path d="M${x - 6} ${y} L${x} ${y - 26} L${x + 6} ${y} M${x} ${y - 26} V${y}" fill="none" stroke="${c}" stroke-width="1.6"/><rect x="${x - 8}" y="${y - 24}" width="16" height="12" fill="#fff" ${st(.8)}/><circle cx="${x - 3}" cy="${y - 19}" r="2.4" fill="${P.pink}"/><path d="M${x - 6} ${y - 14} q6 -5 12 0" stroke="#8fd16f" stroke-width="1.4" fill="none"/>` },
  // pets
  { id: 'petbed', name: 'Pet bed', cat: 'pets', style: 'cosy', cost: 150000, pet: true, colors: [P.pink, P.sky, P.mint, P.butter], art: (x, y, c) => `<ellipse cx="${x}" cy="${y - 3}" rx="10" ry="4" fill="${c}" ${st(1.1)}/><ellipse cx="${x}" cy="${y - 4}" rx="7" ry="2.4" fill="#fff" opacity=".8"/>` },
  { id: 'cattower', name: 'Cat tower', cat: 'pets', style: 'fun', cost: 200000, pet: true, colors: [P.lilac, P.mint, P.cream], art: (x, y, c) => `<rect x="${x - 8}" y="${y - 3}" width="16" height="3" rx="1" fill="${c}" ${st(.8)}/><rect x="${x - 2}" y="${y - 26}" width="4" height="23" fill="#e6c79a" ${st(.7)}/><path d="M${x - 2} ${y - 22} h4 M${x - 2} ${y - 17} h4 M${x - 2} ${y - 12} h4 M${x - 2} ${y - 7} h4" stroke="#c9a77a" stroke-width=".6"/><rect x="${x - 7}" y="${y - 16}" width="9" height="3" rx="1" fill="${c}" ${st(.7)}/><rect x="${x - 3}" y="${y - 29}" width="11" height="3" rx="1" fill="${c}" ${st(.7)}/><circle cx="${x + 6}" cy="${y - 12}" r="1.6" fill="${P.coral}"/><path d="M${x + 6} ${y - 16} v2.4" ${st(.4)}/>` },
  { id: 'doghouse', name: 'Dog house', cat: 'pets', style: 'garden', cost: 220000, pet: true, colors: [P.red, P.sky, P.wood], art: (x, y, c) => `<path d="M${x - 10} ${y} V${y - 12} L${x} ${y - 20} L${x + 10} ${y - 12} V${y}Z" fill="${P.cream}" ${st(1)}/><path d="M${x - 12} ${y - 11} L${x} ${y - 21} L${x + 12} ${y - 11}" fill="none" stroke="${c}" stroke-width="3" stroke-linejoin="round"/><path d="M${x - 4} ${y} V${y - 7} q4 -4 8 0 V${y}Z" fill="${O}" opacity=".75"/>` },
  // star prizes from Sprinkle & Stack
  ...SWEET_ITEMS,
];
export const itemOf = (id) => ITEMS.find((x) => x.id === (id === 'fishbowl' ? 'aquarium' : id));
export const MAX_ITEMS = 12;
export const SCORED_ITEMS = 8; // the style score counts a room's best 8 pieces; any more are just for looks

// Floors (bought once, use in any room): fill colour and a pattern drawn over it.
export const FLOORS = [
  { id: 'oak', name: 'Honey oak', cost: 0, style: 'cosy', fill: '#e8c9a3', line: '#d4b08a' },
  { id: 'white', name: 'Whitewashed boards', cost: 150000, style: 'beach', fill: '#f4ece2', line: '#ddd0c0' },
  { id: 'walnut', name: 'Dark walnut', cost: 200000, style: 'royal', fill: '#a8774f', line: '#8f6240' },
  { id: 'checker', name: 'Checkerboard', cost: 200000, style: 'fun', fill: '#fffaf3', line: '#f2b8c9', check: true },
  { id: 'tiles', name: 'Sea-blue tiles', cost: 180000, style: 'beach', fill: '#cde9f3', line: '#a7d3e3', grid: true },
  { id: 'pinkcarpet', name: 'Pink carpet', cost: 160000, style: 'romantic', fill: '#f8c8d8', line: '#f0b3c6', soft: true },
  { id: 'mosscarpet', name: 'Moss carpet', cost: 160000, style: 'garden', fill: '#bfe0a6', line: '#a9cf8f', soft: true },
  { id: 'starcarpet', name: 'Night-sky carpet', cost: 220000, style: 'starry', fill: '#4f5a9e', line: '#3f4a8a', soft: true, stars: true },
  { id: 'marble', name: 'Marble', cost: 300000, style: 'royal', fill: '#f3f1f6', line: '#d9d4e2', grid: true },
];
export const floorOf = (id) => FLOORS.find((f) => f.id === id) || FLOORS[0];
// Bed frames, and colours for the bedding.
export const BED_FRAMES = [
  { id: 'wood', name: 'Wooden frame', cost: 0, style: 'cosy' },
  { id: 'white', name: 'White iron', cost: 200000, style: 'romantic' },
  { id: 'canopy', name: 'Four-poster canopy', cost: 400000, style: 'royal' },
  { id: 'velvet', name: 'Velvet headboard', cost: 300000, style: 'romantic' },
  { id: 'cloud', name: 'Cloud headboard', cost: 250000, style: 'starry' },
  { id: 'driftwood', name: 'Driftwood', cost: 250000, style: 'beach' },
  { id: 'leafy', name: 'Leafy bower', cost: 250000, style: 'garden' },
  { id: 'racecar', name: 'Race-car bed', cost: 300000, style: 'fun' },
];
export const BEDDING = ['', '#ffffff', '#ffb3cf', '#9fdcc4', '#ffe08a', '#a9d4f5', '#c6a8f0', '#ff9f80', '#e86a6a', '#5b6aa8', '#f2c14e'];
export const CURTAINS = [
  { id: 'drapes', name: 'Drapes', cost: 0 }, { id: 'tied', name: 'Tied back', cost: 80000 },
  { id: 'blinds', name: 'Blinds', cost: 80000 }, { id: 'shutters', name: 'Shutters', cost: 120000 }, { id: 'none', name: 'No curtains', cost: 0 },
];
export const CURTAIN_COLORS = ['', '#ffb3cf', '#9fdcc4', '#ffe08a', '#a9d4f5', '#c6a8f0', '#e86a6a', '#5b6aa8', '#fffdf9'];
export const LIGHTING = [
  { id: '', name: 'Daylight', icon: '☀️', cost: 0 }, { id: 'warm', name: 'Warm glow', icon: '🕯️', cost: 60000 },
  { id: 'rose', name: 'Rose pink', icon: '🌸', cost: 60000 }, { id: 'ocean', name: 'Ocean blue', icon: '🌊', cost: 60000 }, { id: 'fairy', name: 'Fairy lights', icon: '✨', cost: 120000 },
];
// Ready-made sets: a wallpaper, floor, bed, curtains, lighting and pieces, all in one style.
export const SETS = [
  { id: 'beachhut', name: 'Beach hut', style: 'beach', theme: 'beach', floor: 'white', frame: 'driftwood', bedding: '#a9d4f5', curtain: ['blinds', '#fffdf9'], light: 'ocean',
    items: [['palm', 8, 62, 0], ['surfboard', 94, 62, 1], ['painting', 22, 30, 0], ['lifering', 84, 26, 0], ['shelllamp', 84, 82, 0]] },
  { id: 'princess', name: 'Princess suite', style: 'royal', theme: 'rose', floor: 'marble', frame: 'canopy', bedding: '#ffb3cf', curtain: ['tied', '#ffb3cf'], light: 'warm',
    items: [['chandelier', 50, 42, 0], ['throne', 12, 82, 1], ['vanity', 88, 62, 0], ['portrait', 22, 28, 0]] },
  { id: 'stargazer', name: 'Stargazer', style: 'starry', theme: 'starry', floor: 'starcarpet', frame: 'cloud', bedding: '#5b6aa8', curtain: ['drapes', '#5b6aa8'], light: 'fairy',
    items: [['telescope', 12, 82, 0], ['starmap', 82, 28, 0], ['stringlights', 22, 30, 0], ['lavalamp', 92, 64, 1], ['globe', 88, 84, 0]] },
  { id: 'cottage', name: 'Garden cottage', style: 'garden', theme: 'cottage', floor: 'mosscarpet', frame: 'leafy', bedding: '#9fdcc4', curtain: ['tied', '#9fdcc4'], light: 'warm',
    items: [['plant', 8, 62, 0], ['hanging', 22, 26, 0], ['easel', 92, 62, 0], ['vase', 12, 84, 2], ['doghouse', 86, 84, 0]] },
  { id: 'playroom', name: 'Playroom', style: 'fun', theme: 'candy', floor: 'checker', frame: 'racecar', bedding: '#ffe08a', curtain: ['shutters', '#a9d4f5'], light: 'rose',
    items: [['beanbag', 12, 84, 0], ['toychest', 92, 64, 0], ['garland', 50, 26, 0], ['tv', 88, 84, 2], ['cactus', 6, 62, 0]] },
  { id: 'reading', name: 'Reading nook', style: 'cosy', theme: 'ginger', floor: 'oak', frame: 'wood', bedding: '#ff9f80', curtain: ['drapes', '#e86a6a'], light: 'warm',
    items: [['bookcase', 7, 62, 0], ['armchair', 86, 84, 3], ['lamp', 95, 64, 0], ['clock', 24, 28, 0], ['teddy', 14, 84, 0]] },
  { id: 'romance', name: 'Honeymoon hideaway', style: 'romantic', theme: 'rose', floor: 'pinkcarpet', frame: 'velvet', bedding: '#e86a6a', curtain: ['tied', '#fffdf9'], light: 'rose',
    items: [['teatable', 14, 84, 1], ['candles', 92, 62, 0], ['vase', 86, 84, 2], ['mirror', 24, 28, 2], ['blossomtree', 6, 62, 0]] },
];

// The style score: how well a room's look goes together. Its style is the one with the most points
// (the wallpaper counts 2); every piece in that style scores 2, any other piece 1, and a matching
// floor, bed frame or set of curtains and lighting score more.
export function roomStyle(r) {
  const pts = {}; const add = (k, n) => { if (k) pts[k] = (pts[k] || 0) + n; };
  add(THEME_STYLE[r.theme] || 'cosy', 2);
  for (const it of r.items || []) { const x = itemOf(it.id); if (x) add(x.style, 1); }
  if (r.floor) add(floorOf(r.floor).style, 1);
  if (r.frame && r.frame !== 'wood') add((BED_FRAMES.find((f) => f.id === r.frame) || {}).style, 1);
  const style = Object.keys(pts).sort((a, b) => pts[b] - pts[a])[0] || 'cosy';
  let score = 0;
  const each = (r.items || []).map((it) => itemOf(it.id)).filter(Boolean).map((x) => (x.style === style ? 2 : 1)).sort((a, b) => b - a);
  for (const n of each.slice(0, SCORED_ITEMS)) score += n;
  if (THEME_STYLE[r.theme] === style) score += 2;
  if (r.floor && floorOf(r.floor).style === style) score += 2;
  if (r.frame && (BED_FRAMES.find((f) => f.id === r.frame) || {}).style === style) score += 2;
  if (r.bedding) score += 1;
  if (r.curtain && r.curtain.color) score += 1;
  if (r.light) score += 1;
  const stars = score >= 20 ? 5 : score >= 14 ? 4 : score >= 9 ? 3 : score >= 5 ? 2 : 1;
  const next = [5, 9, 14, 20][stars - 1] || 0;
  return { style, score, stars, next };
}
export const STYLE_PAY = 0.05; // each style star above the first makes stays pay 5% more
export const stylePay = (r) => 1 + STYLE_PAY * (roomStyle(r).stars - 1);

// A small picture of a piece for the catalogue.
export const itemThumb = (x, c) => `<svg viewBox="${x.wall ? '-20 -44 40 46' : '-20 -38 40 42'}">${x.art(0, x.wall ? 0 : 2, c || x.colors[0])}</svg>`;
