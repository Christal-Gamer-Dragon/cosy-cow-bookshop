// Star prizes from Sprinkle & Stack, the decorating café in Buttercup Bay: furniture, wallpapers and a
// floor for the apartment, and furniture and room decors for the Seaview hotel. They can't be bought.
// Every order earns its 1 to 3 stars, and every dish of your own earns 1; the stars add up for good.
const O = '#6b4a3f';
const st = (w = 2.4) => `stroke="${O}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`;
const f1 = (n) => +n.toFixed(1);
const shadow = (cx, cy, rx) => `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="3.5" fill="rgba(107,74,63,.16)"/>`;
const SPR = ['#ff8fb1', '#ffd45c', '#8fd3c0', '#8fc9f0', '#c3a8f0', '#fff'];
// Sprinkles at the given spots: [x, y, turn]
const sprinkles = (list, len = 5, w = 2.6) => list.map(([x, y, a], i) => `<path d="M${-len / 2} 0 H${len / 2}" transform="translate(${x} ${y}) rotate(${a})" stroke="${SPR[i % 6]}" stroke-width="${w}" stroke-linecap="round"/>`).join('');

// ---------- for the apartment ----------
export const SWEET_SET = 'sprinkle';
export const SETS_SWEET = [{ id: SWEET_SET, name: 'Sprinkle & Stack set', secret: true }];
const F = (id, name, kind, w, sweet) => ({ id, name, set: SWEET_SET, kind, secret: true, sweet, w });
export const SWEET_DECOR = [
  F('sw-stool', 'Cupcake stool', 'floor', 12, 5), F('sw-rug', 'Giant cookie rug', 'rug', 28, 45), F('sw-lamp', 'Ice cream lamp', 'floor', 11, 80),
  F('sw-sofa', 'Macaron sofa', 'floor', 32, 185), F('sw-bed', 'Cupcake bed', 'floor', 36, 270),
];
export const SWEET_WALLS = [{ id: 'sw-sprinkles', name: 'Sprinkle party', hearts: 0, sweet: 20 }, { id: 'sw-drip', name: 'Strawberry drip', hearts: 0, sweet: 125 }];
export const SWEET_FLOORS = [{ id: 'sw-waffle', name: 'Waffle floor', hearts: 0, sweet: 125 }];

export const SWEET_ART = {
  'sw-stool': () => `<svg viewBox="0 0 80 84">${shadow(40, 79, 26)}<path d="M15 42 L22 76 Q40 82 58 76 L65 42Z" fill="#a9dfc6" ${st()}/><path d="M25 45 L30 78 M35 46 L37 79 M45 46 L43 79 M55 45 L50 78" stroke="#7fc4a5" stroke-width="2.2"/>
    <path d="M12 44 C3 34 14 25 22 25 C22 13 36 10 41 5 C45 11 59 13 59 25 C68 25 77 34 68 44 Q40 54 12 44Z" fill="#ffb6cd" ${st()}/><path d="M21 27 Q40 37 60 26 M31 14 Q42 21 53 15" fill="none" stroke="#f08fae" stroke-width="2.6" stroke-linecap="round"/><path d="M17 36 q1 -6 7 -7" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".8"/>${sprinkles([[27, 40, 20], [40, 43, 90], [54, 38, 150], [35, 24, 60], [47, 27, 10], [42, 13, 120]])}<circle cx="41" cy="5" r="4.4" fill="#e2455a" ${st(1.8)}/></svg>`,
  'sw-rug': () => `<svg viewBox="0 0 150 54"><path d="M4 27 C4 10 32 3 75 3 C120 3 146 12 146 27 C146 44 118 51 74 51 C32 51 4 43 4 27Z" fill="#c58a4a" ${st()}/><path d="M4 25 C4 9 32 2 75 2 C120 2 146 11 146 25 C146 41 118 47 74 47 C32 47 4 40 4 25Z" fill="#ecc083" ${st()}/><path d="M16 25 C16 14 40 8 75 8 C110 8 134 14 134 25" fill="none" stroke="#fff" stroke-width="3" opacity=".4" stroke-linecap="round"/>${[[34, 18, 8], [62, 12, 6], [58, 30, 9], [88, 21, 8], [112, 15, 6], [118, 31, 8], [30, 33, 6], [88, 39, 7]].map(([x, y, r]) => `<ellipse cx="${x}" cy="${y}" rx="${r}" ry="${f1(r * 0.48)}" fill="#6f4632"/><path d="M${x - r * 0.5} ${f1(y - r * 0.16)} q${r * 0.3} ${f1(-r * 0.2)} ${f1(r * 0.6)} 0" stroke="#fff" stroke-width="1.3" fill="none" opacity=".5" stroke-linecap="round"/>`).join('')}</svg>`,
  'sw-lamp': () => `<svg viewBox="0 0 70 130"><circle cx="35" cy="34" r="33" fill="#fff3b0" opacity=".45"/>${shadow(35, 126, 20)}<ellipse cx="35" cy="122" rx="18" ry="5" fill="#ffb6cd" ${st()}/><path d="M35 120 V88" ${st(4.4)}/><path d="M15 52 L35 96 L55 52Z" fill="#edbb78" ${st()}/><path d="M22 54 L42 80 M34 54 L47 70 M48 54 L28 80 M36 54 L23 70" stroke="#c88d48" stroke-width="2"/>
    <path d="M12 54 C8 34 20 24 35 24 C50 24 62 34 58 54 C54 60 50 54 47 58 C43 63 39 55 35 59 C31 63 27 55 23 58 C19 61 15 58 12 54Z" fill="#fff0b8" ${st()}/><path d="M18 34 C16 18 26 8 35 8 C44 8 54 18 52 34 C48 40 44 34 41 38 C38 42 33 35 30 38 C26 41 21 39 18 34Z" fill="#ffc4d6" ${st()}/><path d="M22 27 Q23 16 31 13 M17 48 Q17 42 20 39" fill="none" stroke="#fff" stroke-width="3.2" stroke-linecap="round"/><circle cx="35" cy="7" r="5" fill="#e2455a" ${st(1.8)}/>${sprinkles([[42, 20, 30], [36, 28, 100], [46, 30, 150], [28, 30, 60]], 4.5, 2.4)}</svg>`,
  'sw-sofa': () => `<svg viewBox="0 0 160 92">${shadow(80, 88, 70)}<path d="M26 60 V34 Q26 8 54 8 H106 Q134 8 134 34 V60Z" fill="#c9b2f0" ${st()}/><path d="M26 44 q9 8 18 0 q9 8 18 0 q9 8 18 0 q9 8 18 0 q9 8 18 0 q9 8 18 0 V56 H26Z" fill="#fff6e2" ${st(1.8)}/><path d="M38 28 Q40 16 56 15" stroke="#fff" stroke-width="4" fill="none" stroke-linecap="round" opacity=".75"/>
    <path d="M24 64 Q24 52 38 52 H122 Q136 52 136 64Z" fill="#ffb6cd" ${st()}/><path d="M26 63 q9 8 18 0 q9 8 18 0 q9 8 18 0 q9 8 18 0 q9 8 18 0 q9 8 18 0 V74 H26Z" fill="#fff6e2" ${st(1.8)}/><path d="M24 72 H136 V80 Q136 87 126 87 H34 Q24 87 24 80Z" fill="#ffb6cd" ${st()}/>
    ${[4, 128].map((x) => `<path d="M${x} 54 Q${x} 38 ${x + 14} 38 Q${x + 28} 38 ${x + 28} 54Z" fill="#a9dfc6" ${st()}/><path d="M${x + 1} 53 h26 v9 h-26Z" fill="#fff6e2" ${st(1.8)}/><path d="M${x} 62 H${x + 28} V80 Q${x + 28} 87 ${x + 14} 87 Q${x} 87 ${x} 80Z" fill="#a9dfc6" ${st()}/><path d="M${x + 6} 50 q1 -6 6 -7" stroke="#fff" stroke-width="3" fill="none" stroke-linecap="round" opacity=".8"/>`).join('')}<path d="M54 52 C39 43 43 30 54 35.5 C65 30 69 43 54 52Z" fill="#ff8fb1" ${st(1.8)}/><rect x="88" y="33" width="24" height="19" rx="6" fill="#ffe08a" transform="rotate(8 100 42)" ${st(1.8)}/></svg>`,
  'sw-bed': () => `<svg viewBox="0 0 170 116">${shadow(85, 111, 76)}<path d="M20 74 C2 66 8 46 24 45 C16 26 38 16 52 22 C56 6 78 1 85 10 C92 1 114 6 118 22 C132 16 154 26 146 45 C162 46 168 66 150 74Z" fill="#ffb6cd" ${st(2.6)}/><path d="M54 25 Q70 36 85 24 Q100 36 116 25" fill="none" stroke="#f08fae" stroke-width="3" stroke-linecap="round"/>${sprinkles([[36, 34, 30], [68, 16, 80], [104, 16, 140], [134, 34, 20], [22, 58, 110], [148, 58, 60], [85, 34, 0], [50, 36, 130], [120, 36, 100]], 7, 3.4)}<circle cx="85" cy="9" r="7.5" fill="#e2455a" ${st(2)}/><path d="M85 3 Q88 -2 94 0" fill="none" ${st(1.8)}/>
    <path d="M32 50 Q56 42 80 50 Q86 62 80 72 H32 Q26 62 32 50Z" fill="#fffdf6" ${st(2.2)}/><path d="M90 50 Q114 42 138 50 Q144 62 138 72 H90 Q84 62 90 50Z" fill="#fff0ae" ${st(2.2)}/><path d="M38 54 q8 -3 16 -3 M96 54 q8 -3 16 -3" stroke="#fff" stroke-width="3" fill="none" stroke-linecap="round"/>
    <path d="M14 74 Q50 64 85 68 Q120 64 156 74 L152 92 H18Z" fill="#c9b2f0" ${st()}/><path d="M14 74 Q50 64 85 68 Q120 64 156 74 L155 80 q-7 7 -14 0 q-7 7 -14 -1 q-7 7 -14 -1 q-7 7 -14 -1 q-7 7 -14 0 q-7 7 -14 0 q-7 7 -14 1 q-7 7 -14 1 q-7 7 -14 1 q-7 6 -13 -1Z" fill="#fff6e2" ${st(1.8)}/>
    <path d="M12 86 L24 110 H146 L158 86 Q85 98 12 86Z" fill="#a9d3f3" ${st(2.6)}/>${[30, 48, 66, 85, 104, 122, 140].map((x) => `<path d="M${x} ${f1(92.4 - ((x - 85) / 70) ** 2 * 3.6)} L${f1(85 + (x - 85) * 0.86)} 110" stroke="#fff" stroke-width="5" opacity=".75"/>`).join('')}</svg>`,
};

// ---------- for the Seaview hotel (drawn on the room grid, like hoteldecor.js) ----------
const h = (w = 1) => st(w);
export const SWEET_ITEMS = [
  { id: 'sw-pouf', name: 'Doughnut pouf', cat: 'seating', style: 'fun', cost: 250000, sweet: 12, colors: ['#ffb3cf', '#8a5a42', '#a9d4f5', '#c6a8f0'], art: (x, y, c) => `<path d="M${x - 13} ${y - 6} q0 7 13 7 q13 0 13 -7 v-3 h-26Z" fill="#e3ae6c" ${h(1.1)}/><path d="M${x - 13} ${y - 8} q0 -7 13 -7 q13 0 13 7 q-2 4 -5 1.4 q-2 4.4 -5 1.4 q-3 3.6 -6 .4 q-3 3 -5 -.6 q-3 2.4 -5 -2.6Z" fill="${c}" ${h(1)}/><ellipse cx="${x}" cy="${y - 10.4}" rx="4" ry="1.7" fill="#a8703a" ${h(0.8)}/>${sprinkles([[x - 8, y - 9, 30], [x - 4, y - 13, 80], [x + 4, y - 13, 140], [x + 8, y - 9.6, 20], [x - 1, y - 6.6, 100], [x + 5, y - 6.8, 60]], 1.8, 1.1)}` },
  { id: 'sw-gelato', name: 'Gelato lamp', cat: 'lights', style: 'fun', cost: 300000, sweet: 60, colors: ['#ffc4d6', '#bfebd6', '#fff0b8', '#a9d4f5'], art: (x, y, c) => `<circle cx="${x}" cy="${y - 27}" r="12" fill="#fff3b0" opacity=".4"/><ellipse cx="${x}" cy="${y - 0.6}" rx="5.5" ry="1.7" fill="${c}" ${h(0.9)}/><path d="M${x} ${y - 1} V${y - 12}" ${h(1.6)}/><path d="M${x - 6.4} ${y - 23} L${x} ${y - 9} L${x + 6.4} ${y - 23}Z" fill="#edbb78" ${h(0.9)}/><path d="M${x - 3.6} ${y - 22} l6 8 M${x + 3.6} ${y - 22} l-6 8" stroke="#c88d48" stroke-width=".8"/><path d="M${x - 7.4} ${y - 22} q-1 -10 7.4 -11 q8.4 1 7.4 11 q-1.6 2.6 -3.2 .4 q-2 2.8 -4.2 .2 q-2 2.6 -4 0 q-1.8 2 -3.4 -.6Z" fill="${c}" ${h(1)}/><path d="M${x - 4.6} ${y - 26} q.4 -3.6 3 -4.4" stroke="#fff" stroke-width="1.4" fill="none" stroke-linecap="round"/><circle cx="${x}" cy="${y - 34.4}" r="2" fill="#e2455a" ${h(0.7)}/>` },
  { id: 'sw-tower', name: 'Cake tower table', cat: 'tables', style: 'romantic', cost: 400000, sweet: 100, colors: ['#ffffff', '#ffc9d9', '#c3ecd8', '#d9cbf7'], art: (x, y, c) => `<ellipse cx="${x}" cy="${y - 6}" rx="13" ry="3" fill="#e6c79a" ${h(1)}/><path d="M${x} ${y - 4} V${y} M${x - 6} ${y} h12" ${h(1.6)}/>${[[10, 0, 7], [7.4, 7, 6.6], [4.8, 13.6, 6]].map(([w, b, t]) => `<path d="M${x - w} ${f1(y - 7 - b)} v${-t} h${2 * w} v${t} q${-w} 2.4 ${-2 * w} 0Z" fill="${c}" ${h(1)}/><path d="M${x - w} ${f1(y - 7 - b - t)} ${Array.from({ length: 4 }, () => `q${f1(w / 4)} 3.6 ${f1(w / 2)} 0`).join(' ')}" fill="#ff9fbf" ${h(0.8)}/>`).join('')}<path d="M${x} ${y - 28} c-4.6 -3 -2.6 -6.4 0 -4.4 c2.6 -2 4.6 1.4 0 4.4Z" fill="#ff6f91" ${h(0.8)}/>` },
  { id: 'sw-gold', name: 'Golden cupcake', cat: 'fun', style: 'royal', cost: 800000, sweet: 225, colors: ['#f2c14e', '#ffc4d6', '#d9e2ea'], art: (x, y, c) => `<path d="M${x - 9} ${y} v-5 h18 v5Z" fill="#8a5a3a" ${h(1)}/><rect x="${x - 4}" y="${y - 4}" width="8" height="2.6" rx=".6" fill="#ffe9a8" ${h(0.5)}/><path d="M${x - 8} ${y - 15} L${x - 5.6} ${y - 5} H${x + 5.6} L${x + 8} ${y - 15}Z" fill="${c}" ${h(1)}/><path d="M${x - 3.6} ${y - 14} l1 9 M${x} ${y - 14} v9 M${x + 3.6} ${y - 14} l-1 9" stroke="${O}" stroke-width=".6" opacity=".55"/><path d="M${x - 9} ${y - 14.6} q-2.6 -5 2.4 -6 q0 -4.6 4 -5.2 q1 -3 2.8 -4 q1.6 1.6 2.6 4 q4 .6 4 5.2 q5 1 2.4 6 q-9 3 -18.2 0Z" fill="${c}" ${h(1)}/><path d="M${x - 6} ${y - 20} q6 3 12 0 M${x - 2.4} ${y - 25.4} q3 1.6 5.2 0" stroke="#fff" stroke-width="1" fill="none" opacity=".85"/><path class="sv-twinkle" d="M${x + 12} ${y - 30} v5 M${x + 9.5} ${y - 27.5} h5 M${x - 12} ${y - 24} v4 M${x - 14} ${y - 22} h4" stroke="#ffd45c" stroke-width="1.1" stroke-linecap="round"/>` },
];
export const SWEET_THEMES = [
  { id: 'sprinkle', name: 'Sprinkle party', cost: 0, wall: '#fff7ee', wall2: '#ffc9dc', bed: '#a9d4f5', icon: '🧁', sweet: 30 },
  { id: 'sundae', name: 'Strawberry sundae', cost: 0, wall: '#ffe1ea', wall2: '#e3b47c', bed: '#fff3dc', icon: '🍨', sweet: 150 },
];
export const SWEET_THEME_STYLE = { sprinkle: 'fun', sundae: 'romantic' };
export const SWEET_MOTIFS = {
  sprinkle: sprinkles([[2.4, 3, 30], [8, 2, 100], [5.6, 7.4, 150], [10.2, 8.4, 60], [2, 10, 0]], 1.8, 1),
  sundae: '<path d="M6 10 C2.4 7.6 2.8 4 6 4.4 C9.2 4 9.6 7.6 6 10Z" fill="#f2607c" stroke="#c23853" stroke-width=".4"/><path d="M4 4.6 L6 5.8 L8 4.6 L6 3Z" fill="#7cc576"/><circle cx="5" cy="6.8" r=".3" fill="#ffe9a8"/><circle cx="6.9" cy="7.4" r=".3" fill="#ffe9a8"/><circle cx="0.8" cy="1.2" r=".7" fill="#fff"/><circle cx="11" cy="11" r=".7" fill="#fff"/>',
};

// ---------- the prize ladder ----------
// at: stars needed. home: furniture, walls and floors for the apartment. hotel: a piece or a room decor.
export const SWEET_PRIZES = [
  ...SWEET_DECOR.map((x) => ({ at: x.sweet, for: 'home', name: x.name, furn: x.id })),
  { at: 20, for: 'home', name: 'Sprinkle party wallpaper', wall: 'sw-sprinkles' },
  { at: 125, for: 'home', name: 'Strawberry drip wallpaper and waffle floor', wall: 'sw-drip', floor: 'sw-waffle' },
  ...SWEET_ITEMS.map((x) => ({ at: x.sweet, for: 'hotel', name: x.name, item: x.id })),
  ...SWEET_THEMES.map((x) => ({ at: x.sweet, for: 'hotel', name: `${x.name} wallpaper`, theme: x.id })),
].sort((a, b) => a.at - b.at);
export const sweetStars = (s) => (s.bay && s.bay.sweet && s.bay.sweet.stars) || 0;
export const sweetWon = (s, x) => sweetStars(s) >= x.sweet;
// Puts every apartment prize earned so far into the apartment, once each.
export function giveSweetPrizes(s) {
  const a = s.apartment; const got = (s.bay.sweet.prizes = s.bay.sweet.prizes || []); const nu = [];
  for (const p of SWEET_PRIZES) {
    if (p.at > sweetStars(s) || got.includes(p.at)) continue;
    got.push(p.at); nu.push(p);
    if (p.furn) { a.owned[p.furn] = (a.owned[p.furn] || 0) + 1; s.secrets = s.secrets || {}; s.secrets[SWEET_SET] = s.secrets[SWEET_SET] || Date.now(); }
    if (p.wall && !a.ownedWalls.includes(p.wall)) a.ownedWalls.push(p.wall);
    if (p.floor && !a.ownedFloors.includes(p.floor)) a.ownedFloors.push(p.floor);
  }
  return nu;
}
// Hotel pieces go into the hotel's storage the next time a room is designed, once each.
export function sweetToStorage(s, d) {
  d.sweet = d.sweet || [];
  for (const x of SWEET_ITEMS) if (sweetWon(s, x) && !d.sweet.includes(x.id)) { d.sweet.push(x.id); d.store[x.id] = (d.store[x.id] || 0) + 1; }
}
