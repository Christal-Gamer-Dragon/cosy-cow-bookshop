// Butterbun's ovens and the pastry cart: a second part of the Butter & Bun Bakery that opens once the
// Farmers Market is open. Bake fruit and veggies from your market basket into trays of pastries.
// Finished trays go into the pastry case on the cart beside the tea house, and tea house cows buy from
// it all day (even while you are away), paying into the bread tin. Cows also come to the cart with
// orders: hand them their pastries for a tip, a heart and friendship.
// A pastry sells for about 1.4x the produce it is made from, but the cart sells about as many pieces
// an hour as the market stall, so it is a better use of produce rather than a much bigger shop.
import { G, save, changed, earn, E, dayKey } from './game.js?v=202612192139';
import { COWS } from './data.js?v=202612192139';
import { cowSVG } from './art.js?v=202612192139';
import { esc, money, ico, openModal, closeModal, toast, confetti } from './ui.js?v=202612192139';
import { play } from './audio.js?v=202612192139';
import { friendPat, isRegular } from './friends.js?v=202612192139';
import { CROPS, cropOf, cropUnlocked, produceSVG } from './crops.js?v=202612192139';
import { marketOpen, inSeason } from './market.js?v=202612192139';
import { BAKER, openBakery } from './bakery.js?v=202612192139';

export const OVENS_OPEN_COST = 150000;
export const PASTRY_MULT = 1.4;
const H = 3600000;
const O = '#6b4a3f';
const st = (w = 2) => `stroke="${O}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`;

// ---------- recipes ----------
// needs: produce from the market basket. makes: pastries per tray. mins: time in the oven.
export const RECIPES = [
  { id: 'rolls', one: 'garden roll', name: 'Garden rolls', many: 'garden rolls', needs: { lettuce: 3 }, makes: 3, mins: 20 },
  { id: 'carrotcake', one: 'slice of carrot cake', name: 'Carrot cake', many: 'slices of carrot cake', needs: { carrot: 3 }, makes: 4, mins: 40 },
  { id: 'pasty', one: 'pea pasty', name: 'Pea pasties', many: 'pea pasties', needs: { peas: 4 }, makes: 3, mins: 30 },
  { id: 'tartlet', one: 'tomato tartlet', name: 'Tomato tartlets', many: 'tomato tartlets', needs: { tomato: 3 }, makes: 4, mins: 45 },
  { id: 'muffin', one: 'blueberry muffin', name: 'Blueberry muffins', many: 'blueberry muffins', needs: { blueberry: 3 }, makes: 6, mins: 50 },
  { id: 'cornbread', one: 'square of cornbread', name: 'Cornbread', many: 'squares of cornbread', needs: { corn: 2 }, makes: 4, mins: 60 },
  { id: 'pumpkinpie', one: 'slice of pumpkin pie', name: 'Pumpkin pie', many: 'slices of pumpkin pie', needs: { pumpkin: 1 }, makes: 6, mins: 90 },
  { id: 'melonpuff', one: 'watermelon cream puff', name: 'Watermelon cream puffs', many: 'watermelon cream puffs', needs: { watermelon: 1 }, makes: 8, mins: 90 },
  { id: 'applepie', one: 'slice of apple pie', name: 'Apple pie', many: 'slices of apple pie', needs: { apple: 4 }, makes: 6, mins: 120 },
  // Seasonal bakes, from the seasonal fruit.
  { id: 'strawtart', one: 'strawberry tart', name: 'Strawberry tarts', many: 'strawberry tarts', needs: { strawberries: 3 }, makes: 4, mins: 40, season: 'spring' },
  { id: 'cobbler', one: 'bowl of peach cobbler', name: 'Peach cobbler', many: 'bowls of peach cobbler', needs: { peach: 2 }, makes: 4, mins: 60, season: 'summer' },
  { id: 'crumble', one: 'pear crumble', name: 'Spiced pear crumble', many: 'pear crumbles', needs: { pear: 2 }, makes: 4, mins: 60, season: 'fall' },
  { id: 'scone', one: 'cranberry scone', name: 'Cranberry scones', many: 'cranberry scones', needs: { cranberry: 4 }, makes: 6, mins: 50, season: 'winter' },
  // Fish dishes, from what you catch at the park pond. Each one is in the recipe book as soon as you
  // have caught that fish once (fish.js).
  { id: 'fishcakes', one: 'minnow fishcake', name: 'Minnow fishcakes', many: 'minnow fishcakes', needs: { minnow: 4 }, makes: 4, mins: 30, fish: true },
  { id: 'perchpie', one: 'perch pot pie', name: 'Perch pot pie', many: 'perch pot pies', needs: { perch: 2 }, makes: 3, mins: 40, fish: true },
  { id: 'troutbake', one: 'lemon trout bake', name: 'Lemon trout bake', many: 'lemon trout bakes', needs: { trout: 1 }, makes: 2, mins: 40, fish: true },
  { id: 'chowder', one: 'bowl of catfish chowder', name: 'Catfish chowder', many: 'bowls of catfish chowder', needs: { catfish: 1 }, makes: 2, mins: 45, fish: true },
  { id: 'carpbuns', one: 'golden carp bun', name: 'Golden carp buns', many: 'golden carp buns', needs: { carp: 1 }, makes: 3, mins: 50, fish: true },
  { id: 'moonrolls', one: 'moonfish roll', name: 'Moonfish rolls', many: 'moonfish rolls', needs: { moonfish: 1 }, makes: 3, mins: 50, fish: true },
  // Honey dishes, from the jars your beehives make (bees.js). They are in the recipe book as soon as you
  // have a beehive. Honey always comes first in needs.
  { id: 'honeycake', one: 'slice of honey cake', name: 'Honey cake', many: 'slices of honey cake', needs: { honey: 2 }, makes: 4, mins: 40, honey: true },
  { id: 'honeycarrots', one: 'plate of honey glazed carrots', name: 'Honey glazed carrots', many: 'plates of honey glazed carrots', needs: { honey: 1, carrot: 2 }, makes: 3, mins: 30, honey: true },
  { id: 'honeypancakes', one: 'stack of blueberry honey pancakes', name: 'Blueberry honey pancakes', many: 'stacks of blueberry honey pancakes', needs: { honey: 1, blueberry: 2 }, makes: 4, mins: 35, honey: true },
];
export const recipeOf = (id) => RECIPES.find((r) => r.id === id);
const mainCrop = (r) => cropOf(Object.keys(r.needs)[0]);
export const recipeOpen = (s, r) => Object.keys(r.needs).every((id) => cropOf(id) && cropUnlocked(s, cropOf(id)));
export const pastryWord = (r, n) => `${n} ${n === 1 ? r.one : r.many}`;

// Pastry art, in the game's outlined pastel style (viewBox 0 0 60 60).
const ART = {
  rolls: `<ellipse cx="22" cy="36" rx="14" ry="11" fill="#f2cf8b" ${st()}/><ellipse cx="40" cy="38" rx="13" ry="10" fill="#e8b878" ${st()}/><path d="M12 30 q5 -6 12 -4 M32 32 q4 -5 11 -3" stroke="#b8e68f" stroke-width="4" fill="none" stroke-linecap="round"/><path d="M16 32 q6 -4 12 0 M34 34 q6 -4 12 0" stroke="#fff" stroke-width="2" fill="none"/>`,
  carrotcake: `<path d="M10 44 L30 18 L50 44Z" fill="#e8a865" ${st()}/><path d="M14 39 H46 M18 33 H42" stroke="#fffaf0" stroke-width="3"/><path d="M10 44 L30 18 L50 44Z" fill="none" ${st()}/><path d="M27 18 q3 -6 6 -2 q-3 2 -6 2Z" fill="#ff9a3c" ${st(1.2)}/><path d="M30 14 l-2 -4 M31 14 l2 -4" stroke="#6cbf5c" stroke-width="2" stroke-linecap="round"/>`,
  pasty: `<path d="M8 40 Q8 18 30 18 Q52 18 52 40Z" fill="#f2cf8b" ${st()}/><path d="M8 40 H52" ${st()}/><path d="M14 34 q4 -6 8 0 q4 -6 8 0 q4 -6 8 0 q4 -6 8 0" stroke="#c98a4a" stroke-width="2" fill="none"/><circle cx="24" cy="26" r="2.4" fill="#8fd16f" ${st(1)}/><circle cx="34" cy="25" r="2.4" fill="#8fd16f" ${st(1)}/>`,
  tartlet: `<path d="M10 34 Q10 46 30 46 Q50 46 50 34Z" fill="#e8b878" ${st()}/><ellipse cx="30" cy="34" rx="20" ry="7" fill="#fff6c8" ${st(1.8)}/>${[[22, 32], [30, 30], [38, 33]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="4.5" fill="#ff5c5c" ${st(1.2)}/><circle cx="${x - 1.5}" cy="${y - 1.5}" r="1.2" fill="#fff" opacity=".6"/>`).join('')}<path d="M26 26 q2 -3 4 0" stroke="#6cbf5c" stroke-width="2" fill="none"/>`,
  muffin: `<path d="M16 34 L20 52 H40 L44 34Z" fill="#ffc9dc" ${st()}/><path d="M22 36 V50 M30 36 V50 M38 36 V50" stroke="#ff9fbf" stroke-width="1.6"/><path d="M12 36 Q10 16 30 16 Q50 16 48 36Z" fill="#f2cf8b" ${st()}/>${[[22, 26], [32, 22], [38, 30], [26, 32], [30, 28]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="2.6" fill="#6f8ff0" ${st(1)}/>`).join('')}`,
  cornbread: `${[[8, 30], [30, 34]].map(([x, y]) => `<path d="M${x} ${y} l10 -8 h16 l-10 8Z" fill="#ffe680" ${st(1.6)}/><path d="M${x} ${y} h16 v12 h-16Z" fill="#ffd84a" ${st(1.6)}/><path d="M${x + 16} ${y} l10 -8 v12 l-10 8Z" fill="#e6b42a" ${st(1.6)}/>${[[5, 4], [10, 8], [3, 9]].map(([dx, dy]) => `<circle cx="${x + dx}" cy="${y + dy}" r=".9" fill="#c98a1a"/>`).join('')}`).join('')}<path d="M40 22 l4 -3 h5 l-4 3Z" fill="#fff6c8" ${st(1.1)}/>`,
  pumpkinpie: `<path d="M8 42 L44 22 Q54 32 50 44Z" fill="#ff9f43" ${st()}/><path d="M8 42 L50 44" stroke="#e8b878" stroke-width="6"/><path d="M8 42 L44 22 Q54 32 50 44Z" fill="none" ${st()}/><ellipse cx="40" cy="30" rx="6" ry="3" fill="#fff" ${st(1.2)}/>`,
  melonpuff: `${[[20, 36, '#ffb3c7'], [40, 36, '#c9f0b0'], [30, 24, '#ff8fa3']].map(([x, y, c]) => `<circle cx="${x}" cy="${y}" r="11" fill="#f2cf8b" ${st(1.8)}/><path d="M${x - 9} ${y - 2} Q${x} ${y + 4} ${x + 9} ${y - 2}" fill="${c}" ${st(1.2)}/>`).join('')}<circle cx="30" cy="16" r="1.4" fill="${O}"/>`,
  strawtart: `<path d="M10 34 Q10 46 30 46 Q50 46 50 34Z" fill="#e8b878" ${st()}/><ellipse cx="30" cy="34" rx="20" ry="7" fill="#fff6e0" ${st(1.8)}/>${[[20, 31], [30, 28], [40, 31], [25, 35], [35, 35]].map(([x, y]) => `<path d="M${x} ${y - 4} Q${x + 4} ${y - 4} ${x + 3.5} ${y} Q${x + 2} ${y + 3.5} ${x} ${y + 4} Q${x - 2} ${y + 3.5} ${x - 3.5} ${y} Q${x - 4} ${y - 4} ${x} ${y - 4}Z" fill="#ff5c7a" ${st(1)}/>`).join('')}<path d="M28 22 l2 -3 2 3" stroke="#6cbf5c" stroke-width="2" fill="none" stroke-linecap="round"/>`,
  cobbler: `<path d="M8 32 Q8 50 30 50 Q52 50 52 32Z" fill="#ffd6e5" ${st()}/><path d="M8 32 H52" ${st()}/><ellipse cx="30" cy="31" rx="21" ry="6" fill="#ffb48a" ${st(1.4)}/>${[[18, 28], [30, 25], [42, 28], [24, 32], [37, 32]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="5" fill="#f2cf8b" ${st(1.2)}/>`).join('')}<path d="M16 40 q4 3 8 0 q4 3 8 0 q4 3 8 0 q4 3 8 0" stroke="#ff9fbf" stroke-width="1.8" fill="none"/>`,
  crumble: `<path d="M10 30 H50 L46 48 H14Z" fill="#fff" ${st()}/><path d="M12 38 H48" stroke="#a9c8f5" stroke-width="2.4"/><ellipse cx="30" cy="30" rx="20" ry="6" fill="#c9e26a" ${st(1.4)}/>${[[16, 27], [24, 25], [32, 26], [40, 27], [20, 30], [28, 30], [36, 30], [44, 29]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="3.2" fill="#e8b878" ${st(1)}/>`).join('')}<path d="M38 18 q2 -4 5 -4" stroke="${O}" stroke-width="1.6" fill="none"/><path d="M34 22 l6 -4 M36 24 l6 -4" stroke="#b4835a" stroke-width="2.4" stroke-linecap="round"/>`,
  scone: `${[[20, 36], [40, 38]].map(([x, y]) => `<path d="M${x - 12} ${y + 8} Q${x - 13} ${y - 10} ${x} ${y - 11} Q${x + 13} ${y - 10} ${x + 12} ${y + 8}Z" fill="#f2cf8b" ${st(1.8)}/><path d="M${x - 11} ${y} H${x + 11}" stroke="#e8b878" stroke-width="2"/>${[[-5, -5], [3, -6], [6, 3], [-4, 4]].map(([dx, dy]) => `<circle cx="${x + dx}" cy="${y + dy}" r="2.1" fill="#d8324f" stroke="${O}" stroke-width=".8"/>`).join('')}`).join('')}`,
  fishcakes: `${[[20, 38], [40, 38], [30, 28]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="11" ry="7" fill="#e8b25a" ${st()}/><ellipse cx="${x}" cy="${y - 2}" rx="8" ry="3.5" fill="#f2cf8b"/>`).join('')}<path d="M40 18 q4 -4 8 0 q-4 4 -8 0Z" fill="#fff36b" ${st(1.2)}/><path d="M16 22 q2 -3 4 0" stroke="#6cbf5c" stroke-width="2" fill="none"/>`,
  perchpie: `<path d="M8 34 Q8 50 30 50 Q52 50 52 34Z" fill="#e8b878" ${st()}/><ellipse cx="30" cy="33" rx="22" ry="9" fill="#f2cf8b" ${st()}/><path d="M18 31 q6 -5 12 0 q-6 5 -12 0Z M34 33 l5 -3 v6Z" fill="#ffd86b" ${st(1.2)}/><circle cx="21" cy="31" r=".9" fill="${O}"/><path d="M14 40 q4 3 8 0 q4 3 8 0 q4 3 8 0 q4 3 8 0" stroke="#c98a4a" stroke-width="1.8" fill="none"/>`,
  troutbake: `<rect x="6" y="28" width="48" height="18" rx="6" fill="#fff" ${st()}/><path d="M12 34 Q22 26 36 30 Q44 32 44 36 Q44 40 36 42 Q22 46 12 38Z" fill="#c8e3c0" ${st(1.6)}/><path d="M44 36 l6 -5 v10Z" fill="#9cc98f" ${st(1.2)}/><path d="M14 36 Q26 33 40 36" stroke="#ff8fb1" stroke-width="2.4" fill="none"/><circle cx="17" cy="34" r="1.2" fill="${O}"/><circle cx="24" cy="22" r="5" fill="#fff36b" ${st(1.2)}/><path d="M24 17 V27 M19 22 H29" stroke="#e8d23a" stroke-width="1"/>`,
  chowder: `<path d="M8 30 Q8 50 30 50 Q52 50 52 30Z" fill="#a9c8f5" ${st()}/><ellipse cx="30" cy="30" rx="22" ry="7" fill="#fff6e0" ${st(1.6)}/>${[[20, 29], [30, 31], [40, 28], [26, 27]].map(([x, y], i) => `<circle cx="${x}" cy="${y}" r="2.6" fill="${i % 2 ? '#ffd84a' : '#ffb48a'}" ${st(1)}/>`).join('')}<path d="M24 20 q-2 -5 1 -9 M32 20 q-2 -5 1 -9" stroke="#d9d0c4" stroke-width="2" fill="none" stroke-linecap="round"/>`,
  carpbuns: `${[[20, 38], [40, 38], [30, 26]].map(([x, y]) => `<path d="M${x - 11} ${y + 6} Q${x - 12} ${y - 9} ${x} ${y - 9} Q${x + 12} ${y - 9} ${x + 11} ${y + 6}Z" fill="#fff6e8" ${st(1.8)}/><path d="M${x - 5} ${y - 1} q4 -4 8 0 q-4 4 -8 0Z M${x + 3} ${y - 1} l3 -2 v4Z" fill="#ffc43d" stroke="${O}" stroke-width="1"/>`).join('')}`,
  moonrolls: `${[[18, 36], [30, 36], [42, 36]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="7" fill="#2f3a6b" ${st(1.6)}/><circle cx="${x}" cy="${y}" r="4.6" fill="#fff"/><circle cx="${x}" cy="${y}" r="2.4" fill="#c9c6f5"/>`).join('')}<path d="M34 16 a6 6 0 1 0 5 9 a4.5 4.5 0 1 1 -5 -9Z" fill="#fff6b8" ${st(1.2)}/>`,
  honeycake: `<path d="M8 44 L30 16 L52 44Z" fill="#f2cf8b" ${st()}/><path d="M13 38 H47 M19 30 H41" stroke="#ffc43d" stroke-width="3.4"/><path d="M8 44 L30 16 L52 44Z" fill="none" ${st()}/><path d="M24 22 Q30 18 36 22 Q36 28 33 27 Q32 32 30 30 Q28 27 26 28 Q23 27 24 22Z" fill="#ffc43d" ${st(1.3)}/><g transform="translate(42 14)"><ellipse rx="5" ry="3.6" fill="#ffd84a" ${st(1.2)}/><path d="M-1.5 -3.4 V3.4 M1.5 -3.4 V3.4" stroke="${O}" stroke-width="1.3"/><ellipse cx="-1" cy="-4.6" rx="2.6" ry="1.8" fill="#fff" ${st(.9)}/><ellipse cx="2" cy="-4.6" rx="2.6" ry="1.8" fill="#fff" ${st(.9)}/></g>`,
  honeycarrots: `<ellipse cx="30" cy="40" rx="24" ry="10" fill="#fff" ${st()}/><ellipse cx="30" cy="39" rx="18" ry="6.5" fill="#eaf6ff"/>${[[-14, 6, -16], [-2, 2, 8], [10, 6, -6]].map(([dx, dy, r]) => `<g transform="translate(${30 + dx} ${32 + dy}) rotate(${r})"><path d="M-3 -2 Q0 -4 3 -2 L1 13 Q0 14 -1 13Z" fill="#ff9a3c" ${st(1.3)}/><path d="M-2 -3 l-2 -4 M0 -3 V-8 M2 -3 l2 -4" stroke="#6cbf5c" stroke-width="1.6" stroke-linecap="round"/></g>`).join('')}<path d="M14 40 Q22 36 30 41 Q38 36 46 40" stroke="#ffc43d" stroke-width="2.6" fill="none" stroke-linecap="round" opacity=".9"/><circle cx="40" cy="30" r="1.4" fill="#6cbf5c"/><circle cx="20" cy="30" r="1.4" fill="#6cbf5c"/>`,
  honeypancakes: `<ellipse cx="30" cy="46" rx="22" ry="6" fill="#fff" ${st()}/>${[40, 34, 28].map((y) => `<ellipse cx="30" cy="${y}" rx="17" ry="5.5" fill="#f2cf8b" ${st(1.6)}/>`).join('')}<path d="M16 26 Q30 20 44 26 Q44 31 40 30 Q40 36 37 34 Q35 30 32 31 Q30 37 27 33 Q25 30 22 31 Q20 34 18 31 Q15 31 16 26Z" fill="#ffc43d" ${st(1.3)}/>${[[24, 22], [32, 21], [38, 24]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="2.8" fill="#6f8ff0" ${st(1)}/>`).join('')}<rect x="27" y="15" width="7" height="5" rx="1.4" fill="#fff6c8" ${st(1)}/>`,
  applepie: `<path d="M8 36 Q8 48 30 48 Q52 48 52 36Z" fill="#e8b878" ${st()}/><ellipse cx="30" cy="34" rx="22" ry="9" fill="#f2cf8b" ${st()}/><path d="M14 34 H46 M30 26 V42 M19 28 L41 40 M41 28 L19 40" stroke="#c98a4a" stroke-width="2.4"/><path d="M28 22 q2 -6 6 -6" stroke="${O}" stroke-width="1.8" fill="none"/><circle cx="26" cy="22" r="4" fill="#ff5c6c" ${st(1.2)}/>`,
};
// Fresh from the oven: two soft curls of steam drift up (animated in style.css).
const STEAM = '<g class="pie-steam" fill="none" stroke="#c9b3a8" stroke-width="1.8" stroke-linecap="round"><path d="M25 14 q-3 -4 0 -7 q3 -3 0 -6"/><path d="M35 14 q-3 -4 0 -7 q3 -3 0 -6"/></g>';
export const pieSVG = (id) => `<svg viewBox="0 0 60 60" class="pastry"><ellipse cx="30" cy="53" rx="19" ry="3.5" fill="rgba(107,74,63,.14)"/>${ART[id] || ART.rolls}${STEAM}</svg>`;
const pieInner = (id) => ART[id] || ART.rolls;

// ---------- state and money ----------
export const OVEN_UPS = [
  { id: 'ovens', name: 'More ovens', what: (l) => `${2 + l} ovens`, max: 2, base: 12000, mult: 1.9 },
  { id: 'rise', name: 'Quick-rise yeast', what: (l) => (l ? `Everything bakes ${15 * l}% faster` : 'Slow and steady baking'), max: 3, base: 9000, mult: 1.8 },
  { id: 'glaze', name: 'Sugar glaze', what: (l) => (l ? `Pastries sell for ${15 * l}% more` : 'Plain pastries'), max: 3, base: 12000, mult: 1.9 },
  { id: 'cart', name: 'Bigger cart', what: (l) => `Cows buy ${buyRateAt(l)} pastries an hour from the case`, max: 3, base: 10000, mult: 1.8 },
];
export const ovenUpCost = (u, l) => Math.round(u.base * Math.pow(u.mult, l) / 100) * 100;
const buyRateAt = (l) => 10 + 5 * l;
const ORDER_MINS = 15;
const MAX_ORDERS = 3;
export const DAILY_GOAL = 5;
export function os(s = G.state) {
  if (!s.ovens || typeof s.ovens !== 'object') s.ovens = {};
  const o = s.ovens; o.up = o.up || {}; o.slots = o.slots || []; o.case = o.case || {}; o.orders = o.orders || []; o.baked = o.baked || {};
  return o;
}
const lvl = (s, id) => os(s).up[id] || 0;
// The ovens and pastry cart have closed: cooking moved to your own restaurant kitchen in the Bookshop wing.
// The recipes, prices and basket helpers here are still what the restaurant uses.
export const ovensUnlocked = () => false;
export const ovensOpen = () => false;
const wasOpen = (s) => !!(s.ovens && s.ovens.open && !s.ovens.retired);
export const ovenCount = (s = G.state) => 2 + lvl(s, 'ovens');
export const buyRate = (s = G.state) => buyRateAt(lvl(s, 'cart'));
export const bakeMs = (s, r) => r.mins * 60000 * (1 - 0.15 * lvl(s, 'rise'));
// Prices grow with the bookshop, like every other shop in town.
const shopScale = (s) => E.shopScale(s);
export const baseValue = (r) => Object.entries(r.needs).reduce((a, [id, n]) => a + cropOf(id).value * n, 0) * PASTRY_MULT / r.makes;
export function pastryPrice(s, id) {
  const r = recipeOf(id); if (!r) return 0;
  return baseValue(r) * shopScale(s) * (1 + 0.15 * lvl(s, 'glaze')) * E.townSales(s, 'bakery') * (inSeason(mainCrop(r)) ? 1.2 : 1);
}
export const caseCount = (s = G.state) => Object.values(os(s).case).reduce((a, b) => a + (b || 0), 0);
const basket = (s) => (s.market && s.market.inv) || {};
const crates = (s) => (s.market && s.market.crates) || [];
// Produce you can bake with: the market basket, then anything still in the stall's crates.
// Fish from the park pond wait in their own cool box (s.fish.inv).
const coolbox = (s) => (s.fish && s.fish.inv) || {};
// Honey from the beehives waits on its own shelf (s.bees.jars).
const jars = (s) => Math.max(0, Math.floor((s.bees && s.bees.jars) || 0));
export const haveCrop = (s, id) => (id === 'honey' ? jars(s) : (basket(s)[id] || 0) + (coolbox(s)[id] || 0) + crates(s).reduce((a, c) => a + (c && c.id === id ? c.n : 0), 0));
export const canBake = (s, r) => recipeOpen(s, r) && Object.entries(r.needs).every(([id, n]) => haveCrop(s, id) >= n);
export function takeCrop(s, id, n) {
  if (id === 'honey') { if (jars(s) < n) return false; s.bees.jars -= n; s.bees.used = (s.bees.used || 0) + n; return true; }
  const m = s.market || (s.market = {}); m.inv = m.inv || {};
  const box = coolbox(s);
  for (let k = 0; k < n; k++) {
    if (box[id] > 0) { box[id] -= 1; continue; }
    if (m.inv[id] > 0) { m.inv[id] -= 1; continue; }
    const c = (m.crates || []).find((x) => x && x.id === id && x.n > 0);
    if (!c) return false;
    c.n -= 1;
  }
  m.crates = (m.crates || []).map((x) => (x && x.n > 0 ? x : null));
  return true;
}

// Ovens finish, cows buy from the case, and new orders arrive, for the time since the last tick.
// Closing the ovens, once, for a save that had them open. You get back everything they were worth:
// the opening cost, every upgrade bought (but Sugar glaze, which the restaurant keeps using), the coins in the bread tin, and the pastries in the case and
// in the ovens at their cart price. Waiting orders are dropped. Runs on load and from any old ovens call.
export function retireOvens(s = G.state) {
  if (!wasOpen(s)) return 0;
  const o = os(s);
  settleOvens(s);
  // Sugar glaze is kept, not refunded: it still makes restaurant dishes sell for more.
  const ups = OVEN_UPS.filter((u) => u.id !== 'glaze').reduce((a, u) => { let c = 0; for (let l = 0; l < (o.up[u.id] || 0); l++) c += ovenUpCost(u, l); return a + c; }, 0);
  const inCase = Object.entries(o.case).reduce((a, [id, n]) => a + pastryPrice(s, id) * (n || 0), 0);
  const inOvens = o.slots.reduce((a, b) => { const r = b && recipeOf(b.r); return a + (r ? pastryPrice(s, r.id) * r.makes : 0); }, 0);
  const refund = Math.round(OVENS_OPEN_COST + ups + (o.tin || 0) + inCase + inOvens);
  s.money += refund;
  Object.assign(o, { open: false, retired: true, retiredAt: Date.now(), refund, told: false, tin: 0, case: {}, slots: [], orders: [], up: { glaze: o.up.glaze || 0 } });
  save(); changed('money');
  return refund;
}
// The one-time note after the ovens closed.
export function ovensNote(s = G.state) {
  const o = s.ovens;
  if (!o || !o.retired || o.told) return '';
  o.told = true; save();
  return `🍽️ Butterbun's ovens have closed, now that you cook in your own restaurant kitchen. You got back ${money(o.refund || 0)} for the ovens, their upgrades and the pastries left on the cart.${o.up && o.up.glaze ? ' Your Sugar glaze now makes restaurant dishes sell for more.' : ''}`;
}
export function tickOvens() { retireOvens(G.state); return 0; }
function settleOvens(s, now = Date.now()) {
  if (!wasOpen(s)) return 0;
  const o = os(s);
  // Finished trays go straight into the pastry case.
  o.slots = Array.from({ length: ovenCount(s) }, (_, i) => o.slots[i] || null);
  for (let i = 0; i < o.slots.length; i++) {
    const b = o.slots[i]; if (!b || b.end > now) continue;
    const r = recipeOf(b.r);
    if (r) { o.case[r.id] = (o.case[r.id] || 0) + r.makes; o.baked[r.id] = (o.baked[r.id] || 0) + r.makes; o.trays = (o.trays || 0) + 1; }
    o.slots[i] = null;
  }
  const dt = Math.max(0, now - (o.t || now)) / H;
  o.t = now;
  let got = 0;
  o.acc = (o.acc || 0) + buyRate(s) * dt;
  while (o.acc >= 1) {
    const kinds = Object.keys(o.case).filter((id) => o.case[id] > 0);
    if (!kinds.length) { o.acc = 0; break; }
    const id = kinds[(o.rr = ((o.rr || 0) + 1) % kinds.length)];
    const p = pastryPrice(s, id);
    o.case[id] -= 1; o.tin = (o.tin || 0) + p; got += p; o.sold = (o.sold || 0) + 1; o.acc -= 1;
  }
  for (const id of Object.keys(o.case)) if (!o.case[id]) delete o.case[id];
  // A new order every 15 minutes, up to three, once you have baked something.
  const gap = ORDER_MINS * 60000;
  if (!o.orderAt) o.orderAt = now + gap;
  if (Object.keys(o.baked).length) {
    while (o.orders.length < MAX_ORDERS && o.orderAt <= now) { o.orders.push(newOrder(s)); o.orderAt += gap; }
  }
  if (o.orders.length >= MAX_ORDERS && o.orderAt < now) o.orderAt = now + gap;
  return got;
}
export const tinCoins = (s = G.state) => (ovensOpen(s) ? os(s).tin || 0 : 0);
export const ordersWaiting = (s = G.state) => (ovensOpen(s) ? os(s).orders.length : 0);
export const idleOvens = (s = G.state) => (ovensOpen(s) ? Array.from({ length: ovenCount(s) }, (_, i) => os(s).slots[i]).filter((x) => !x).length : 0);
export const canBakeAny = (s = G.state) => RECIPES.some((r) => canBake(s, r));
// Worth a visit: an order to fill, or an empty oven and produce to bake with.
export const ovensWant = (s = G.state) => ovensOpen(s) && (ordersWaiting(s) > 0 || (idleOvens(s) > 0 && canBakeAny(s)));

export function collectBreadTin() {
  const s = G.state; settleOvens(s);
  const o = os(s); const n = o.tin || 0;
  if (n < 1) return 0;
  earn(n); o.tin = 0; o.earned = (o.earned || 0) + n;
  play('coin'); save(); changed('money');
  return n;
}

function bake(i, id) {
  const s = G.state; const o = os(s); const r = recipeOf(id);
  if (!r || o.slots[i] || !canBake(s, r)) return false;
  tickOvens();
  for (const [cid, n] of Object.entries(r.needs)) if (!takeCrop(s, cid, n)) return false;
  o.slots[i] = { r: r.id, start: Date.now(), end: Date.now() + bakeMs(s, r) };
  o.last = r.id;
  play('pat'); save(); changed('market');
  return true;
}
// Fill every empty oven, with the last recipe first, then whatever you have produce for.
function bakeAll() {
  const s = G.state; const o = os(s); let n = 0;
  for (let i = 0; i < ovenCount(s); i++) {
    if (o.slots[i]) continue;
    const pick = [recipeOf(o.last), ...RECIPES].find((r) => r && canBake(s, r));
    if (!pick) break;
    if (bake(i, pick.id)) n += 1;
  }
  return n;
}

// ---------- orders ----------
const pick = (a) => a[Math.floor(Math.random() * a.length)];
const NOTES = ['For my afternoon tea!', 'A treat for the book club.', 'My calves have been so good today.', 'Something sweet for a rainy day.', 'It smells too good to walk past!', 'A little picnic by the fountain.'];
let nextId = 1;
function newOrder(s) {
  const recent = os(s).orders.map((x) => x.cow);
  const pool = COWS.filter((c) => !recent.includes(c.id));
  const cow = (pick(pool.length ? pool : COWS)).id;
  // Things you have baked before, so orders can be filled.
  // Seasonal bakes only out of season if you can still make them.
  const fair = (r) => !r.season || inSeason(mainCrop(r)) || canBake(s, r);
  const known = RECIPES.filter((r) => os(s).baked[r.id] > 0 && fair(r));
  const from = known.length ? known : RECIPES.filter((r) => recipeOpen(s, r) && fair(r));
  const kinds = Math.min(from.length, Math.random() < 0.35 ? 2 : 1);
  const bag = [...from].sort(() => Math.random() - 0.5).slice(0, kinds);
  const items = bag.map((r) => ({ id: r.id, n: 1 + Math.floor(Math.random() * 3) }));
  return { id: `${Date.now().toString(36)}${nextId++}`, cow, items, note: pick(NOTES) };
}
export const orderPay = (s, x) => x.items.reduce((a, it) => a + pastryPrice(s, it.id) * it.n, 0) * 1.6;
function dayOf(s) { const o = os(s); const k = dayKey(); if (!o.day || o.day.key !== k) o.day = { key: k, n: 0 }; return o.day; }
const orderWords = (x) => x.items.map((it) => pastryWord(recipeOf(it.id), it.n)).join(', ');
const ready = (s, x) => x.items.every((it) => (os(s).case[it.id] || 0) >= it.n);

function fillOrder(id) {
  const s = G.state; const o = os(s); const x = o.orders.find((q) => q.id === id);
  if (!x) return;
  tickOvens();
  if (!ready(s, x)) { toast(`You need ${esc(x.items.filter((it) => (o.case[it.id] || 0) < it.n).map((it) => recipeOf(it.id).many).join(' and '))} in the case first. Bake some in the ovens!`); return; }
  for (const it of x.items) { o.case[it.id] -= it.n; if (!o.case[it.id]) delete o.case[it.id]; }
  o.orders = o.orders.filter((q) => q.id !== x.id);
  if (o.orders.length < MAX_ORDERS && (!o.orderAt || o.orderAt > Date.now() + ORDER_MINS * 60000)) o.orderAt = Date.now() + ORDER_MINS * 60000;
  const pay = orderPay(s, x);
  earn(pay); o.earned = (o.earned || 0) + pay; o.done = (o.done || 0) + 1; o.sold = (o.sold || 0) + x.items.reduce((a, it) => a + it.n, 0);
  s.hearts += 1;
  const friend = isRegular(x.cow); if (friend) friendPat(x.cow);
  const d = dayOf(s); d.n += 1;
  let extra = '';
  if (d.n === DAILY_GOAL) {
    const bonus = pay; earn(bonus); o.earned += bonus; s.hearts += 5;
    extra = `<br>🥧 Daily goal done! Butterbun adds <b>${money(bonus)}</b> and 5 ${ico('heart')}.`;
  }
  play('yay'); confetti(d.n === DAILY_GOAL ? 60 : 30);
  save(); changed('money'); changed('hearts');
  const cow = COWS.find((c) => c.id === x.cow) || COWS[0];
  const mod = openModal(`<div class="kn-done"><div class="kn-cow">${cowSVG(cow, 'happy')}</div><div class="ov-done">${x.items.map((it) => pieSVG(it.id)).join('')}</div></div>
    <h2>Order ready!</h2><p style="text-align:center"><b>${esc(cow.name)}</b> takes a big sniff of the paper bag. +<b>${money(pay)}</b> and 1 ${ico('heart')}${friend ? '. Your friendship grows.' : '.'}${extra}</p>
    <div class="btns"><button class="pill go" id="ovOk">Back to the cart</button></div>`);
  mod.querySelector('#ovOk').onclick = () => openOvens();
}

// ---------- the scene ----------
const inner = (svg) => svg.replace(/^<svg[^>]*>|<\/svg>$/g, '');
function ovenSVG(b, now) {
  const r = b && recipeOf(b.r);
  const frac = b ? Math.min(1, (now - b.start) / Math.max(1, b.end - b.start)) : 0;
  return `<svg viewBox="0 0 80 74" aria-hidden="true"><rect x="4" y="4" width="72" height="66" rx="8" fill="#ffb3c7" ${st()}/><rect x="10" y="10" width="60" height="8" rx="3" fill="#fff6e8" ${st(1.4)}/>${[22, 40, 58].map((x) => `<circle cx="${x}" cy="14" r="2.4" fill="#fff" ${st(1)}/>`).join('')}
    <rect x="12" y="24" width="56" height="38" rx="6" fill="${b ? '#ffd27a' : '#6b4a3f'}" ${st(1.8)}/>${b ? `<rect x="14" y="26" width="52" height="34" rx="5" fill="#ffb84a" class="ov-glow"/><g transform="translate(22 28) scale(.6)">${pieInner(r ? r.id : 'rolls')}</g>` : '<path d="M18 50 H62" stroke="#8a6a5a" stroke-width="2"/>'}
    <rect x="12" y="24" width="56" height="38" rx="6" fill="none" ${st(1.8)}/>${b ? `<rect x="12" y="66" width="56" height="3" rx="1.5" fill="#fff"/><rect x="12" y="66" width="${56 * frac}" height="3" rx="1.5" fill="#ff8fb1"/>` : ''}</svg>`;
}
function scene(s) {
  const o = os(s);
  const bun = inner(cowSVG(BAKER, 'happy'));
  const shown = Object.keys(o.case).filter((id) => o.case[id] > 0).slice(0, 5);
  return `<div class="kn-scene ov-scene"><svg viewBox="0 0 360 190" aria-hidden="true">
    <rect width="360" height="190" fill="#eaf6ff"/><circle cx="40" cy="28" r="14" fill="#fff3b0"/>
    <g transform="translate(220 22)"><rect x="10" y="40" width="120" height="80" rx="4" fill="#f6fbef" ${st()}/><path d="M-4 44 Q8 46 16 36 L70 6 L124 36 Q132 46 144 44 L130 50 H10Z" fill="#6fa86a" ${st()}/><circle cx="70" cy="90" r="20" fill="#ffd6e5" ${st(1.8)}/><path d="M50 120 H90" ${st(1.8)}/><text x="70" y="32" font-size="14" text-anchor="middle">🍵</text></g>
    <path d="M0 132 Q90 124 180 132 T360 130 V190 H0Z" fill="#c9eab4"/><rect y="156" width="360" height="34" fill="#f3e2c6"/><path d="M0 156 H360" ${st(2)}/>
    <g transform="translate(30 70)"><path d="M8 18 V62 M172 18 V62" stroke="#b4835a" stroke-width="4"/>
      <svg x="56" y="2" width="68" height="76" viewBox="0 0 100 112">${bun}<path d="M34 22 Q26 8 38 6 Q42 -4 50 2 Q58 -4 62 6 Q74 8 66 22Z" fill="#fff" ${st(2.4)}/><rect x="34" y="18" width="32" height="8" rx="3" fill="#fff" ${st(2.2)}/></svg>
      <rect x="0" y="56" width="180" height="40" rx="6" fill="#fff6e8" ${st()}/><rect x="10" y="60" width="160" height="26" rx="5" fill="#eaf6ff" ${st(1.4)}/>
      ${shown.map((id, i) => `<g transform="translate(${16 + i * 31} 58) scale(.48)">${pieInner(id)}</g>`).join('')}${shown.length ? '' : '<text x="90" y="78" font-family="Sour Gummy, sans-serif" font-weight="800" font-size="10" fill="#9a8a80" text-anchor="middle">the case is empty</text>'}
      <circle cx="26" cy="100" r="9" fill="#fff" ${st(1.6)}/><circle cx="154" cy="100" r="9" fill="#fff" ${st(1.6)}/>
      <path d="M0 18 H180" stroke="#b4835a" stroke-width="5"/>${Array.from({ length: 6 }, (_, i) => `<path d="M${i * 30} 6 h30 v10 a15 7 0 0 1 -30 0Z" fill="${i % 2 ? '#fff' : '#ffb86b'}" ${st(1.4)}/>`).join('')}<rect x="-2" y="0" width="184" height="8" rx="3" fill="#e8a865" ${st(1.6)}/></g>
  </svg>
  <button class="kn-basket ov-tin ${o.tin >= 1 ? 'full' : ''}" id="ovTin">🪙<b>${money(o.tin || 0)}</b></button></div>`;
}

export const bakeryTabs = (on) => `<div class="seg"><button class="seg-btn ${on === 'menu' ? 'on' : ''}" data-bktab="menu">🥐 Today's bakes</button><button class="seg-btn ${on === 'ovens' ? 'on' : ''}" data-bktab="ovens">🥧 Ovens and cart</button></div>`;
export function bindBakeryTabs(m) {
  m.querySelectorAll('[data-bktab]').forEach((b) => { b.onclick = () => { if (b.dataset.bktab === 'ovens') openOvens(); else openBakery(); }; });
}

function openingCard(s) {
  const ok = ovensUnlocked(s);
  const m = openModal(`<h2>🥧 Butterbun's ovens</h2>${bakeryTabs('ovens')}
    <div class="kn-scene locked"><svg viewBox="0 0 360 120" aria-hidden="true"><rect width="360" height="120" fill="#fff3d6"/><svg x="140" y="10" width="86" height="100" viewBox="0 0 100 112">${inner(cowSVG(BAKER, 'happy'))}</svg>
      <g transform="translate(46 34) scale(1.1)">${pieInner('applepie')}</g><g transform="translate(250 34) scale(1.1)">${pieInner('muffin')}</g></svg></div>
    <p style="text-align:center"><b>Butterbun</b> wants to bake with the fruit and veggies from your garden, and sell them from a little cart beside the tea house.</p>
    <ul class="kn-pitch"><li>🔥 Bake produce from your market basket into trays of pastries: carrot cake, blueberry muffins, pumpkin pie, apple pie and more.</li><li>🥧 Pastries sell for more than the produce they are made from. Tea house cows buy them from the cart all day, even while you are away.</li><li>🛍️ Cows bring orders to the cart. Hand them their pastries for a tip, a heart and friendship.</li></ul>
    ${ok ? '' : '<p class="hint" style="text-align:center">🔒 The ovens open once the Farmers Market is open.</p>'}
    <div class="btns">${ok ? `<button class="pill go" id="ovOpen" ${s.money < OVENS_OPEN_COST ? 'disabled' : ''}>Open for ${ico('coin')} ${money(OVENS_OPEN_COST)}</button>` : ''}<button class="pill" id="ovClose">Close</button></div>`);
  bindBakeryTabs(m);
  m.querySelector('#ovClose').onclick = closeModal;
  const b = m.querySelector('#ovOpen');
  if (b) b.onclick = () => {
    if (G.state.money < OVENS_OPEN_COST || !ovensUnlocked(G.state)) return;
    G.state.money -= OVENS_OPEN_COST;
    const o = os(G.state); o.open = true; o.openedAt = Date.now(); o.t = Date.now(); o.orderAt = Date.now() + ORDER_MINS * 60000;
    // A welcome gift: a tray of garden rolls already in the case, and a few lettuces to bake more.
    o.case.rolls = 3; o.baked.rolls = 3;
    const inv = G.state.market.inv; inv.lettuce = (inv.lettuce || 0) + 3;
    play('yay'); confetti(90); save(); changed('money'); changed('all');
    openOvens();
    toast('🥧 <b>The ovens are lit!</b> Butterbun put a tray of garden rolls in the case and left you 3 lettuces to bake with.', 4200);
  };
}

export function openOvens() {
  const s = G.state;
  retireOvens(s);
  if (!ovensOpen(s)) { openBakery(); return; }
  tickOvens();
  const o = os(s); const d = dayOf(s); const now = Date.now();
  const n = ovenCount(s);
  const nextIn = o.orders.length < MAX_ORDERS && Object.keys(o.baked).length ? Math.max(1, Math.ceil((o.orderAt - now) / 60000)) : 0;
  const inCase = RECIPES.filter((r) => (o.case[r.id] || 0) > 0);
  const canAny = RECIPES.some((r) => canBake(s, r));
  const mod = openModal(`<h2>🥧 Ovens and cart</h2>${bakeryTabs('ovens')}${scene(s)}
    <p class="small" style="text-align:center">Tea house cows buy ${buyRate(s)} pastries an hour from the cart · ${caseCount(s)} in the case</p>
    <div class="swatch-head">🔥 Ovens <small>${n - idleOvens(s)}/${n} baking</small></div>
    <div class="ov-ovens">${Array.from({ length: n }, (_, i) => { const b = o.slots[i]; const r = b && recipeOf(b.r); const left = b ? Math.max(1, Math.ceil((b.end - now) / 60000)) : 0;
      return `<button class="ov-oven ${b ? 'busy' : ''}" data-oven="${i}" ${b || canAny ? '' : 'disabled'}>${ovenSVG(b, now)}<small>${b ? `${esc(r.name)} · ${left} min` : canAny ? 'Tap to bake' : 'Empty'}</small></button>`; }).join('')}</div>
    ${canAny && idleOvens(s) ? '<div class="btns" style="margin-top:0"><button class="pill go" id="ovAll">Fill every oven</button></div>' : ''}
    <div class="mk-inv"><b>Case:</b> ${inCase.length ? inCase.map((r) => `<span class="mk-chip ov-chip">${pieSVG(r.id)}x${o.case[r.id]}</span>`).join('') : '<small>Empty. Bake something!</small>'}</div>
    <div class="swatch-head">🛍️ Orders <small>${o.orders.length}/${MAX_ORDERS}</small></div>
    <div class="kn-goal"><span>Today</span><span class="kn-goal-row">${Array.from({ length: DAILY_GOAL }, (_, i) => `<i class="${i < d.n ? 'on' : ''}">${i < d.n ? '🥧' : ''}</i>`).join('')}</span><small>${d.n >= DAILY_GOAL ? 'Daily goal done!' : `${d.n}/${DAILY_GOAL} for a bonus`}</small></div>
    ${o.orders.length ? o.orders.map((x) => { const c = COWS.find((y) => y.id === x.cow) || COWS[0]; const ok = ready(s, x); return `<button class="kn-order ${ok ? 'mk-ready' : ''}" data-order="${x.id}"><div class="kn-cow">${cowSVG(c, 'normal')}</div><div class="grow"><b>${esc(c.name)}</b><span class="mk-want">${x.items.map((it) => `<i>${pieSVG(it.id)}${it.n}</i>`).join('')}</span><small>${ok ? '✓ Tap to hand it over!' : esc(orderWords(x))}</small></div><div class="kn-pay"><small>${money(orderPay(s, x))}</small></div></button>`; }).join('') : `<p class="hint" style="text-align:center">${Object.keys(o.baked).length ? 'No orders right now. Cows bring new ones all day.' : 'Bake your first tray and cows will start ordering.'}</p>`}
    ${nextIn ? `<p class="hint" style="text-align:center">Next order in about ${nextIn} minute${nextIn === 1 ? '' : 's'}.</p>` : ''}
    <div class="swatch-head">📖 Recipes</div>
    <div class="ov-recipes">${RECIPES.map((r) => recipeRow(s, r)).join('')}</div>
    <div class="swatch-head">Upgrades</div>
    ${OVEN_UPS.map((u) => { const l = lvl(s, u.id); const c = l < u.max ? ovenUpCost(u, l) : null; return `<div class="row"><div class="grow"><div class="name">${esc(u.name)} <small>${l}/${u.max}</small></div><div class="sub">${esc(u.what(l))}</div></div>${c ? `<button class="buy" data-oup="${u.id}" data-cost="${c}" ${s.money < c ? 'disabled' : ''}>${ico('coin')} ${money(c)}</button>` : '<span class="secret-tag">Max</span>'}</div>`; }).join('')}
    <p class="hint" style="text-align:center">🌟 Pastries made from in-season produce sell for 20% more.${o.sold ? ` ${o.sold} pastries sold so far.` : ''}</p>
    <div class="btns"><button class="pill" id="ovClose">Close</button></div>`);
  bindBakeryTabs(mod);
  mod.querySelector('#ovClose').onclick = closeModal;
  mod.querySelector('#ovTin').onclick = () => { const c = collectBreadTin(); if (c) { confetti(20); toast(`Collected <b>${money(c)}</b> from the bread tin!`); } else toast('The bread tin fills up as tea house cows buy pastries from the cart, even while you are away.'); openOvens(); };
  const all = mod.querySelector('#ovAll');
  if (all) all.onclick = () => { const k = bakeAll(); if (k) toast(`🔥 ${k} tray${k === 1 ? '' : 's'} in the oven!`); openOvens(); };
  mod.querySelectorAll('[data-oven]').forEach((b) => { b.onclick = () => { const i = +b.dataset.oven; if (os(s).slots[i]) toast('Smells wonderful! It goes into the case by itself when it is done.'); else openRecipes(i); }; });
  mod.querySelectorAll('[data-order]').forEach((b) => { b.onclick = () => fillOrder(b.dataset.order); });
  mod.querySelectorAll('[data-oup]').forEach((b) => { b.onclick = () => {
    const u = OVEN_UPS.find((x) => x.id === b.dataset.oup); const l = lvl(s, u.id); if (l >= u.max) return;
    const c = ovenUpCost(u, l); if (s.money < c) return;
    tickOvens(); s.money -= c; o.up[u.id] = l + 1;
    play('yay'); save(); changed('money'); openOvens();
  }; });
}

function needsHTML(s, r) {
  return Object.entries(r.needs).map(([id, n]) => { const h = haveCrop(s, id); return `<span class="ov-need ${h >= n ? 'ok' : ''}">${produceSVG(id)}${Math.min(h, n)}/${n}</span>`; }).join('');
}
function recipeRow(s, r) {
  const open = recipeOpen(s, r);
  const c = mainCrop(r);
  return `<div class="row ov-recipe ${open ? '' : 'locked'}"><div class="thumb">${pieSVG(r.id)}</div><div class="grow"><div class="name">${esc(r.name)}${inSeason(c) ? ' 🌟' : ''}</div>
    <div class="sub">${open ? `${needsHTML(s, r)} → ${r.makes}, ${money(pastryPrice(s, r.id))} each · ${Math.round(bakeMs(s, r) / 60000)} min` : `Grow ${esc(c.many)} first (they open at the Farmers Market)`}</div></div></div>`;
}

// Pick what goes in one oven.
function openRecipes(i) {
  const s = G.state;
  const list = RECIPES.filter((r) => recipeOpen(s, r));
  const mod = openModal(`<h2>🔥 What shall we bake?</h2>
    <p class="hint" style="text-align:center">Produce comes from your market basket first, then the stall's crates.</p>
    <div class="cat-grid ov-pick">${list.map((r) => { const ok = canBake(s, r); return `<button class="cat" data-bake="${r.id}" ${ok ? '' : 'disabled'}>${pieSVG(r.id)}${esc(r.name)}<small class="ov-needs">${needsHTML(s, r)}</small><small>${r.makes} × ${money(pastryPrice(s, r.id))} · ${Math.round(bakeMs(s, r) / 60000)} min</small></button>`; }).join('')}</div>
    ${list.some((r) => canBake(s, r)) ? '' : '<p class="hint" style="text-align:center">Your basket needs more produce. Grow fruit and veggies on the patio.</p>'}
    <div class="btns"><button class="pill" id="ovBack">Back</button></div>`);
  mod.querySelector('#ovBack').onclick = () => openOvens();
  mod.querySelectorAll('[data-bake]').forEach((b) => { b.onclick = () => {
    const r = recipeOf(b.dataset.bake);
    if (bake(i, r.id)) toast(`🔥 ${esc(r.name)} in the oven! Ready in ${Math.round(bakeMs(s, r) / 60000)} minutes.`);
    openOvens();
  }; });
}
