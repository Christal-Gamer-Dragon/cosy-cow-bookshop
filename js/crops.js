// Fruit and veggie seeds for the patio garden. They grow in the same pots as flowers, but harvest
// into a produce basket instead of the Flower Inventory, and sell at the Farmers Market.
// Each crop gives a few pieces per harvest (yield). value is what one piece sells for at the market
// before market upgrades, and a whole harvest always sells for at least 2.5x the seed price
// (about 3x to 3.8x), with profit per hour of growing a little ahead of flowers, since the market comes later.
// unlock.sold: pieces of produce sold at the market before the seed opens up.
import { fishOf, FISH_ART } from './fishdata.js?v=202612190333';
const O = '#6b4a3f';
const st = (w = 1.6) => `stroke="${O}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`;

export const CROPS = [
  { id: 'lettuce', name: 'Butter lettuce', one: 'lettuce', many: 'lettuces', kind: 'veg', price: 20, hours: 1, yield: 2, value: 32, peak: 'spring' },
  { id: 'carrot', name: 'Carrots', one: 'carrot', many: 'carrots', kind: 'veg', price: 30, hours: 2, yield: 3, value: 38, peak: 'winter' },
  { id: 'peas', name: 'Sweet peas', one: 'pea pod', many: 'pea pods', kind: 'veg', price: 45, hours: 3, yield: 4, value: 42, peak: 'spring' },
  { id: 'tomato', name: 'Cherry tomatoes', one: 'tomato', many: 'tomatoes', kind: 'veg', price: 70, hours: 4, yield: 4, value: 62, peak: 'summer' },
  { id: 'blueberry', name: 'Blueberries', one: 'punnet of blueberries', many: 'punnets of blueberries', kind: 'fruit', price: 90, hours: 4, yield: 5, value: 50, peak: 'summer' },
  { id: 'corn', name: 'Sweetcorn', one: 'corn cob', many: 'corn cobs', kind: 'veg', price: 110, hours: 5, yield: 3, value: 125, peak: 'summer', unlock: { sold: 25 } },
  { id: 'pumpkin', name: 'Pumpkins', one: 'pumpkin', many: 'pumpkins', kind: 'veg', price: 160, hours: 7, yield: 2, value: 290, peak: 'fall', unlock: { sold: 25 } },
  { id: 'watermelon', name: 'Watermelon', one: 'watermelon', many: 'watermelons', kind: 'fruit', price: 180, hours: 8, yield: 1, value: 640, peak: 'summer', unlock: { sold: 60 } },
  { id: 'apple', name: 'Little apple tree', one: 'apple', many: 'apples', kind: 'fruit', price: 300, hours: 10, yield: 6, value: 165, peak: 'fall', unlock: { sold: 120 } },
  // Seasonal fruit: their seeds only grow in their season (or all year with a Glass greenhouse), and in
  // season they sell for +20% like every crop at its peak.
  { id: 'strawberries', name: 'Strawberries', one: 'punnet of strawberries', many: 'punnets of strawberries', kind: 'fruit', price: 60, hours: 3, yield: 4, value: 55, peak: 'spring', season: 'spring' },
  { id: 'peach', name: 'Little peach tree', one: 'peach', many: 'peaches', kind: 'fruit', price: 120, hours: 5, yield: 3, value: 135, peak: 'summer', season: 'summer' },
  { id: 'pear', name: 'Little pear tree', one: 'pear', many: 'pears', kind: 'fruit', price: 140, hours: 6, yield: 3, value: 160, peak: 'fall', season: 'fall' },
  { id: 'cranberry', name: 'Cranberries', one: 'scoop of cranberries', many: 'scoops of cranberries', kind: 'fruit', price: 80, hours: 4, yield: 6, value: 46, peak: 'winter', season: 'winter' },
];
for (const c of CROPS) c.crop = true;
// Honey from the beehives by the garden (bees.js) is an ingredient too: jars wait in the honey shelf
// (s.bees.jars) and go into the honey dishes at the diner. It is never planted or sold at the market.
export const HONEY = { id: 'honey', kind: 'honey', name: 'Honey', one: 'jar of honey', many: 'jars of honey', value: 60 };
// Fish from the park pond count as ingredients too, so restaurant recipes can use them.
export const cropOf = (id) => CROPS.find((c) => c.id === id) || (id === 'honey' ? HONEY : fishOf(id));
export const cropWord = (c, n) => `${n} ${n === 1 ? c.one : c.many}`;
const SEASON_NOW = (t = Date.now()) => ['winter', 'winter', 'spring', 'spring', 'spring', 'summer', 'summer', 'summer', 'fall', 'fall', 'fall', 'winter'][new Date(t).getMonth()];
const SEASON_NAMES = { spring: ['spring', 'March'], summer: ['summer', 'June'], fall: ['fall', 'September'], winter: ['winter', 'December'] };
// Seasonal fruit can be planted in its season, or any time with a Glass greenhouse.
export const cropSeasonOK = (s, c) => !c.season || c.season === SEASON_NOW() || ((s.garden && s.garden.up && s.garden.up.glass) || 0) >= 1;
export const cropSeasonText = (c) => (c.season ? `Grows in ${SEASON_NAMES[c.season][0]} (from ${SEASON_NAMES[c.season][1]})` : '');

// Market open, and enough produce sold for the bigger crops.
export const cropUnlocked = (s, c) => (c.kind === 'honey' ? ((s.bees && s.bees.hives) || 0) >= 1 : c.kind === 'fish' ? !!(s.fish && s.fish.seen && s.fish.seen[c.id]) : !!(s.market && s.market.open) && (!c.unlock || ((s.market.sold || 0) >= c.unlock.sold)));
export function cropLockText(s, c) {
  if (!(s.market && s.market.open)) return 'Opens with the Farmers Market';
  if (c.unlock) return `Sell ${c.unlock.sold} produce (${Math.min(s.market.sold || 0, c.unlock.sold)}/${c.unlock.sold})`;
  return '';
}

// ---------- art: one piece of produce (viewBox 0 0 40 40) ----------
const PIECE = {
  lettuce: `<circle cx="20" cy="22" r="14" fill="#b8e68f" ${st()}/><path d="M9 18 Q14 12 20 16 Q26 10 31 18" fill="#d6f5b0" ${st(1.3)}/><path d="M12 27 Q20 22 28 27 M20 16 V33" stroke="#7cbf5c" stroke-width="1.4" fill="none"/><circle cx="20" cy="22" r="5" fill="#e8fbc8" ${st(1.2)}/>`,
  carrot: `<path d="M14 6 Q16 12 19 14 M20 4 V14 M26 6 Q24 12 21 14" stroke="#6cbf5c" stroke-width="2.4" fill="none" stroke-linecap="round"/><path d="M12 15 Q20 11 28 15 L21 37 Q20 38.5 19 37Z" fill="#ff9a3c" ${st()}/><path d="M16 21 h4 M18 27 h4 M19 32 h2" stroke="#d9702a" stroke-width="1.3" stroke-linecap="round"/>`,
  peas: `<path d="M5 24 Q8 12 22 12 Q34 12 36 18 Q30 28 16 29 Q8 29 5 24Z" fill="#8fd16f" ${st()}/>${[12, 19, 26].map((x) => `<circle cx="${x}" cy="${20 - (x - 19) * 0.15}" r="3.6" fill="#b8e68f" ${st(1.1)}/>`).join('')}<path d="M34 16 q4 -4 2 -8" stroke="#6cbf5c" stroke-width="1.8" fill="none" stroke-linecap="round"/>`,
  tomato: `<circle cx="20" cy="23" r="13" fill="#ff5c5c" ${st()}/><path d="M20 12 l-6 -2 4 4 -6 2 6 0 -1 5 3 -4 3 4 -1 -5 6 0 -6 -2 4 -4 -6 2Z" fill="#6cbf5c" stroke="${O}" stroke-width="1"/><ellipse cx="14" cy="22" rx="2.4" ry="3.6" fill="#fff" opacity=".5"/>`,
  blueberry: `<path d="M6 30 h28 l-3 7 h-22Z" fill="#fff4dc" ${st(1.3)}/>${[[13, 24], [22, 22], [29, 26], [17, 17], [25, 15]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="5.4" fill="#6f8ff0" ${st(1.2)}/><path d="M${x - 1.4} ${y - 2.6} h2.8" stroke="#3f5ab8" stroke-width="1.2"/>`).join('')}`,
  corn: `<path d="M20 4 Q30 10 28 26 Q26 36 20 37 Q14 36 12 26 Q10 10 20 4Z" fill="#ffd84a" ${st()}/>${[10, 15, 20, 25, 30].map((y) => `<path d="M13 ${y} Q20 ${y + 2} 27 ${y}" stroke="#e6b42a" stroke-width="1.2" fill="none"/>`).join('')}<path d="M8 38 Q6 22 14 12 Q14 26 20 38Z M32 38 Q34 22 26 12 Q26 26 20 38Z" fill="#8fd16f" ${st(1.3)}/>`,
  pumpkin: `<path d="M20 8 q1 -4 4 -5" stroke="#6b8a3f" stroke-width="2.6" fill="none" stroke-linecap="round"/><ellipse cx="20" cy="23" rx="16" ry="12" fill="#ff9f43" ${st()}/><path d="M20 11 Q13 23 20 35 Q27 23 20 11 M10 14 Q6 23 10 32 M30 14 Q34 23 30 32" stroke="#e07a1f" stroke-width="1.4" fill="none"/><path d="M24 7 q6 -2 8 2 q-5 2 -8 -2Z" fill="#8fd16f" ${st(1)}/>`,
  watermelon: `<path d="M3 14 H37 A17 17 0 0 1 3 14Z" fill="#6cbf5c" ${st()}/><path d="M6 14 H34 A14 14 0 0 1 6 14Z" fill="#ff6f8a"/><path d="M3 14 H37" ${st()}/>${[[13, 19], [20, 23], [27, 19], [17, 27], [24, 27]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="1" ry="1.7" fill="${O}"/>`).join('')}`,
  strawberries: `<path d="M20 10 Q32 10 31 20 Q29 32 20 37 Q11 32 9 20 Q8 10 20 10Z" fill="#ff5c7a" ${st()}/><path d="M12 10 l4 3 4 -5 4 5 4 -3 -2 5 h-12Z" fill="#6cbf5c" ${st(1.1)}/>${[[15, 18], [22, 17], [18, 24], [25, 23], [20, 30], [14, 25]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx=".9" ry="1.4" fill="#ffe680"/>`).join('')}<ellipse cx="14" cy="17" rx="2" ry="3.4" fill="#fff" opacity=".4"/>`,
  peach: `<circle cx="20" cy="23" r="13.5" fill="#ffb48a" ${st()}/><path d="M20 10 Q15 22 19 36" stroke="#f28a6a" stroke-width="1.6" fill="none"/><ellipse cx="27" cy="22" rx="5" ry="7" fill="#ffd0b0" opacity=".8"/><path d="M20 10 q0 -4 2 -6" stroke="${O}" stroke-width="1.8" fill="none" stroke-linecap="round"/><path d="M21 8 q7 -5 11 1 q-6 3 -11 -1Z" fill="#8fd16f" ${st(1)}/>`,
  pear: `<path d="M20 9 Q26 9 26 17 Q26 20 29 24 Q34 32 27 37 Q20 40 13 37 Q6 32 11 24 Q14 20 14 17 Q14 9 20 9Z" fill="#c9e26a" ${st()}/><path d="M20 9 q-1 -4 1 -6" stroke="${O}" stroke-width="1.8" fill="none" stroke-linecap="round"/><path d="M21 6 q6 -4 9 1 q-5 2 -9 -1Z" fill="#8fd16f" ${st(1)}/><ellipse cx="15" cy="28" rx="2.4" ry="4" fill="#fff" opacity=".45"/><ellipse cx="26" cy="31" rx="3" ry="2" fill="#f2a46a" opacity=".5"/>`,
  cranberry: `<path d="M6 30 h28 l-3 7 h-22Z" fill="#fff4dc" ${st(1.3)}/>${[[12, 25], [20, 23], [28, 26], [16, 18], [24, 17], [20, 12]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="4.6" fill="#d8324f" ${st(1.1)}/><circle cx="${x - 1.4}" cy="${y - 1.6}" r="1.1" fill="#fff" opacity=".55"/>`).join('')}`,
  honey: `<path d="M11 14 H29 V33 Q29 37 25 37 H15 Q11 37 11 33Z" fill="#ffc43d" ${st()}/><path d="M13 22 Q20 19 27 22 V31 Q20 34 13 31Z" fill="#fff6e0" ${st(1.1)}/><path d="M17 25 l3 -2 3 2 v3 l-3 2 -3 -2Z" fill="#ffd86b" stroke="${O}" stroke-width="1"/><rect x="10" y="9" width="20" height="6" rx="2" fill="#ff9fbf" ${st(1.4)}/><path d="M10 11 Q8 15 12 16 M30 11 Q32 15 28 16" stroke="${O}" stroke-width="1.2" fill="#ff9fbf"/><path d="M14 15 q0 4 2 4 q2 0 2 -4" fill="#ffc43d" ${st(1.1)}/><ellipse cx="14.5" cy="30" rx="1.4" ry="2.6" fill="#fff" opacity=".55"/>`,
  apple: `<path d="M20 12 Q12 6 7 14 Q2 24 10 33 Q15 38 20 35 Q25 38 30 33 Q38 24 33 14 Q28 6 20 12Z" fill="#ff5c6c" ${st()}/><path d="M20 12 q0 -5 3 -8" stroke="${O}" stroke-width="1.8" fill="none" stroke-linecap="round"/><path d="M22 8 q6 -4 10 0 q-5 4 -10 0Z" fill="#8fd16f" ${st(1)}/><ellipse cx="13" cy="20" rx="2.4" ry="4" fill="#fff" opacity=".45"/>`,
};
export const produceSVG = (id) => `<svg viewBox="0 0 40 40" class="produce">${PIECE[id] || FISH_ART[id] || ''}</svg>`;

// ---------- art: the ripe plant in a pot (the patio's 60 x 100 space, plant above y = 66) ----------
const leaf = (x, y, r = 0, s = 1) => `<path d="M0 0 C-6 -4 -10 -1 -12 -6 C-6 -9 -2 -6 0 0Z" transform="translate(${x} ${y}) rotate(${r}) scale(${s})" fill="#8fd16f" ${st(1.3)}/>`;
const piece = (id, x, y, sc = 0.42) => `<g transform="translate(${x - 20 * sc} ${y - 20 * sc}) scale(${sc})">${PIECE[id]}</g>`;
const vine = (d) => `<path d="${d}" stroke="#6cbf5c" stroke-width="2.6" fill="none" stroke-linecap="round"/>`;
const stake = (x, top) => `<path d="M${x} 66 V${top}" stroke="#c99a6b" stroke-width="3" stroke-linecap="round"/>`;
const PLANT = {
  lettuce: () => [[-50, 18], [-20, 24], [20, 36], [50, 42], [5, 30]].map(([r, x]) => `<ellipse cx="${x}" cy="54" rx="9" ry="12" transform="rotate(${r * 0.6} ${x} 62)" fill="${x % 2 ? '#b8e68f' : '#a6dc7c'}" ${st(1.4)}/>`).join('') + `<ellipse cx="30" cy="56" rx="9" ry="8" fill="#d6f5b0" ${st(1.4)}/><path d="M26 54 Q30 50 34 54" stroke="#7cbf5c" stroke-width="1.2" fill="none"/>`,
  carrot: () => [20, 30, 40].map((x, i) => `<path d="M${x} 62 Q${x - 6} ${44 - i * 2} ${x - 8} ${36 - i * 3} M${x} 62 Q${x} ${42} ${x + 1} ${32 - i * 2} M${x} 62 Q${x + 6} ${46} ${x + 9} ${38 - i}" stroke="#6cbf5c" stroke-width="2.2" fill="none" stroke-linecap="round"/><path d="M${x - 5.5} 66 Q${x - 5} 55 ${x} 54 Q${x + 5} 55 ${x + 5.5} 66Z" fill="#ff9a3c" ${st(1.3)}/><path d="M${x - 3} 59 h3" stroke="#d9702a" stroke-width="1.1"/>`).join(''),
  peas: () => stake(16, 20) + stake(44, 20) + `<path d="M14 24 H46" stroke="#c99a6b" stroke-width="2"/>` + vine('M30 66 Q20 52 24 40 Q30 28 22 22 M30 66 Q42 54 36 40 Q32 30 40 22') + leaf(22, 44, 20) + leaf(38, 36, 160) + leaf(26, 30, -10, 0.8) +
    [[20, 50, 70], [38, 46, 110], [30, 30, 80]].map(([x, y, r]) => `<g transform="rotate(${r - 90} ${x} ${y})">${piece('peas', x, y, 0.4)}</g>`).join(''),
  tomato: () => stake(30, 14) + vine('M30 66 Q22 50 28 36 Q34 24 30 16 M28 50 Q40 46 42 36') + leaf(24, 46, 30) + leaf(40, 40, 150) + leaf(30, 22, 200, 0.8) +
    [[22, 34], [38, 30], [42, 44], [28, 52], [18, 44]].map(([x, y]) => piece('tomato', x, y, 0.32)).join(''),
  blueberry: () => `<ellipse cx="30" cy="48" rx="22" ry="17" fill="#8fd16f" ${st(1.6)}/><ellipse cx="22" cy="42" rx="8" ry="6" fill="#a6dc7c"/>` +
    [[16, 46], [24, 38], [34, 42], [42, 50], [28, 54], [38, 34], [20, 56]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="3.6" fill="#6f8ff0" ${st(1)}/>`).join(''),
  corn: () => [22, 38].map((x, i) => `<path d="M${x} 66 V${14 + i * 6}" stroke="#6cbf5c" stroke-width="3" stroke-linecap="round"/><path d="M${x} ${16 + i * 6} l-3 -6 M${x} ${16 + i * 6} l3 -6 M${x} ${16 + i * 6} v-7" stroke="#e6b42a" stroke-width="1.6" stroke-linecap="round"/>` + leaf(x, 54 - i * 4, i ? 150 : 30, 1.1) + leaf(x, 40, i ? 30 : 150, 0.9)).join('') +
    piece('corn', 27, 38, 0.42) + piece('corn', 43, 46, 0.36),
  pumpkin: () => vine('M30 66 Q14 60 12 46 Q10 40 16 36 M30 66 Q48 62 50 50') + leaf(14, 42, 40, 1.2) + leaf(50, 50, 140, 1.1) + piece('pumpkin', 31, 52, 0.72),
  watermelon: () => vine('M30 66 Q12 58 10 46 M30 66 Q48 58 52 46') + leaf(12, 48, 40, 1.1) + leaf(50, 48, 140, 1.1) +
    `<ellipse cx="30" cy="56" rx="17" ry="11" fill="#6cbf5c" ${st(1.8)}/>${[-10, -4, 2, 8].map((dx) => `<path d="M${30 + dx} 46 Q${30 + dx * 1.3} 56 ${30 + dx} 66" stroke="#3f8a3a" stroke-width="2.2" fill="none"/>`).join('')}<ellipse cx="24" cy="52" rx="4" ry="2.4" fill="#fff" opacity=".35"/>`,
  strawberries: () => `<ellipse cx="30" cy="56" rx="24" ry="10" fill="#8fd16f" ${st(1.6)}/>` + leaf(14, 52, 30, 1.1) + leaf(46, 52, 150, 1.1) + leaf(30, 46, 90, 1) + vine('M22 58 Q16 50 14 58 M40 58 Q46 50 48 58') +
    [[16, 58], [27, 54], [38, 58], [46, 60]].map(([x, y]) => piece('strawberries', x, y, 0.34)).join(''),
  peach: () => `<path d="M30 66 V40 M30 50 L22 42 M30 46 L38 38" stroke="#b4835a" stroke-width="4" stroke-linecap="round"/><circle cx="30" cy="28" r="20" fill="#9ad67a" ${st(1.8)}/><circle cx="20" cy="24" r="8" fill="#b4e290"/>` +
    [[18, 30], [32, 20], [40, 34], [26, 38]].map(([x, y]) => piece('peach', x, y, 0.3)).join('') + `<circle cx="38" cy="18" r="2" fill="#ffc9dc"/><circle cx="16" cy="40" r="2" fill="#ffc9dc"/>`,
  pear: () => `<path d="M30 66 V40 M30 50 L22 42 M30 46 L38 38" stroke="#b4835a" stroke-width="4" stroke-linecap="round"/><ellipse cx="30" cy="28" rx="19" ry="22" fill="#e8b84a" ${st(1.8)}/><ellipse cx="22" cy="22" rx="7" ry="9" fill="#f2cf6a"/>` +
    [[19, 30], [33, 22], [40, 36], [26, 40]].map(([x, y]) => piece('pear', x, y, 0.3)).join(''),
  cranberry: () => `<ellipse cx="30" cy="52" rx="24" ry="14" fill="#6ca85a" ${st(1.6)}/><ellipse cx="22" cy="46" rx="9" ry="5" fill="#86c070"/>` + leaf(10, 52, 40, 0.8) + leaf(50, 52, 140, 0.8) +
    [[14, 50], [22, 44], [30, 50], [38, 44], [46, 52], [26, 58], [36, 58], [18, 58]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="3.4" fill="#d8324f" ${st(1)}/>`).join(''),
  apple: () => `<path d="M30 66 V40 M30 50 L22 42 M30 46 L38 38" stroke="#b4835a" stroke-width="4" stroke-linecap="round"/><circle cx="30" cy="28" r="20" fill="#8fd16f" ${st(1.8)}/><circle cx="20" cy="24" r="8" fill="#a6dc7c"/>` +
    [[18, 30], [30, 18], [40, 30], [26, 38], [38, 40], [22, 20]].map(([x, y]) => piece('apple', x, y, 0.26)).join(''),
};
export const cropPlantSVG = (id) => (PLANT[id] ? PLANT[id]() : '');
