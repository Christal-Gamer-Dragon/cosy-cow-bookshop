// Back patio garden: pots and seeds bought with money. Flowers grow in real time, even while
// the game is closed, and stay on the patio as decor once they bloom.
import { heart } from './cowstyles.js?v=202612202115';

import { bluify } from './midnight.js?v=202612202115';
import { cropOf, cropPlantSVG } from './crops.js?v=202612202115';
const OUT = '#6b4a3f';
const esc2 = (t) => String(t).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);

export const POTS = [
  { id: 'terracotta', name: 'Terracotta pot', price: 60 },
  { id: 'golden', name: "Golden collector's pot", price: 0, book: true },
  { id: 'gingham', name: 'Pink gingham pot', price: 150 },
  { id: 'teacup', name: 'Teacup planter', price: 300 },
  { id: 'milk', name: 'Milk bottle planter', price: 450 },
  { id: 'cowprint', name: 'Cow-print pot', price: 800 },
  { id: 'k-bat', name: 'Bat-wing pot', price: 900, set: 'katrina' },
  { id: 'k-cauldron', name: 'Little cauldron', price: 1200, set: 'katrina' },
  { id: 'k-moon', name: 'Moonlit urn', price: 1500, set: 'katrina' },
  { id: 'k-bat-blue', name: 'Bat-wing pot (blue-black)', price: 900, set: 'katrina' },
  { id: 'k-cauldron-blue', name: 'Little cauldron (blue-black)', price: 1200, set: 'katrina' },
  { id: 'k-moon-blue', name: 'Moonlit urn (blue-black)', price: 1500, set: 'katrina' },
];

// rarity: common, uncommon, rare, legendary. value: what one harvested flower is worth (for flower sales later).
// Every flower sells for at least 2.5x its seed price, and profit per hour of growing climbs with rarity:
// about $35-40 an hour for commons, $45-50 uncommon, $60-85 rare, $105-120 legendary and $200+ mythic.
// unlock: { up: [upgradeId, level] } or { sticker: id }. Seeds without one are always plantable.
export const SEEDS = [
  { id: 'daisy', name: 'Daisies', price: 20, hours: 1, rarity: 'common', value: 55 },
  { id: 'tulip', name: 'Tulips', price: 30, hours: 2, rarity: 'common', value: 110 },
  { id: 'lavender', name: 'Lavender', price: 45, hours: 3, rarity: 'common', value: 165 },
  { id: 'sunflower', name: 'Sunflower', price: 60, hours: 4, rarity: 'uncommon', value: 230 },
  { id: 'strawberry', name: 'Strawberry plant', price: 100, hours: 5, rarity: 'uncommon', value: 340 },
  { id: 'rose', name: 'Pink roses', price: 130, hours: 6, rarity: 'uncommon', value: 430 },
  { id: 'peony', name: 'Peonies', price: 220, hours: 8, rarity: 'rare', value: 720 },
  { id: 'blackrose', name: 'Black roses', price: 300, hours: 8, set: 'katrina', rarity: 'rare', value: 860 },
  { id: 'blackrose-blue', name: 'Midnight blue roses', price: 300, hours: 8, set: 'katrina', rarity: 'rare', value: 860 },
  { id: 'starlily', name: 'Starlilies', price: 450, hours: 10, rarity: 'rare', value: 1300, unlock: { up: ['lucky', 1], text: 'Lucky Clover upgrade' } },
  { id: 'moonbloom', name: 'Moonbloom', price: 700, hours: 14, rarity: 'legendary', value: 2200, unlock: { sticker: 'moongarden', text: 'Moon gardener sticker' } },
  // Only Clue Cow can unlock this one: solve his riddles to earn clue points.
  // Mutations: never planted, only made by cross-pollination when a flower finishes growing.
  { id: 'rainbow', name: 'Rainbow Flower', price: 0, hours: 8, rarity: 'mutant', value: 3000, mutant: true, unlock: { mutant: true, text: 'Cross-pollination only' } },
  { id: 'ruby', name: 'Ruby Gem Flower', price: 0, hours: 8, rarity: 'mutant', value: 6000, mutant: true, unlock: { mutant: true, text: 'Cross-pollination only' } },
  { id: 'riddlebloom', name: 'Riddlebloom', price: 700, hours: 16, rarity: 'legendary', value: 2600, unlock: { clue: 10, text: '10 Clue Cow points' } },
  // Mythic: the rarest flowers you can buy. A long 24-hour grow (before upgrades or fertilizer) for a very big sale.
  // They stay locked until you've sold 100 flowers, so they can't be rushed early on.
  { id: 'aurora', name: 'Aurora Orchid', price: 2000, hours: 24, rarity: 'mythic', value: 5200, unlock: { sold: 100, text: 'Sell 100 flowers' } },
  { id: 'lotus', name: 'Celestial Lotus', price: 2500, hours: 24, rarity: 'mythic', value: 6500, unlock: { sold: 100, text: 'Sell 100 flowers' } },
  // Seasonal flowers: their seeds are only sold in their US season (or all year with a Glass greenhouse),
  // and the Flower Shop only sells them in season (all year with Greenhouse level 2). In season they sell for +20%.
  { id: 'daffodil', name: 'Daffodils', price: 45, hours: 2, rarity: 'seasonal', season: 'spring', value: 135 },
  { id: 'cherry', name: 'Cherry blossoms', price: 130, hours: 5, rarity: 'seasonal', season: 'spring', value: 420 },
  { id: 'marigold', name: 'Marigolds', price: 45, hours: 2, rarity: 'seasonal', season: 'summer', value: 135 },
  { id: 'hibiscus', name: 'Hibiscus', price: 130, hours: 5, rarity: 'seasonal', season: 'summer', value: 420 },
  { id: 'aster', name: 'Asters', price: 45, hours: 2, rarity: 'seasonal', season: 'fall', value: 135 },
  { id: 'mums', name: 'Chrysanthemums', price: 130, hours: 5, rarity: 'seasonal', season: 'fall', value: 420 },
  { id: 'snowdrop', name: 'Snowdrops', price: 45, hours: 2, rarity: 'seasonal', season: 'winter', value: 135 },
  { id: 'poinsettia', name: 'Poinsettias', price: 130, hours: 5, rarity: 'seasonal', season: 'winter', value: 420 },
];

// Rare colours: found by cross-pollination when a flower grows next to its partner flower.
// map recolours the base flower's art. Seasonal colours follow their base flower's season in the shop.
export const COLOURS = [
  { id: 'tulip-purple', name: 'Purple tulips', base: 'tulip', partner: 'lavender', hint: 'something purple', value: 300, map: { '#ff8fb1': '#b48ae8', '#ffd86b': '#8e6fd8' } },
  { id: 'daisy-pink', name: 'Pink daisies', base: 'daisy', partner: 'rose', hint: 'something pink and romantic', value: 160, map: { 'fill="#fff"': 'fill="#ffb3cc"' } },
  { id: 'lavender-white', name: 'White lavender', base: 'lavender', partner: 'daisy', hint: 'something white and friendly', value: 420, map: { '#b9a3ec': '#fbf7ff' } },
  { id: 'sunflower-red', name: 'Red sunflowers', base: 'sunflower', partner: 'strawberry', hint: 'something red and sweet', value: 580, map: { '#ffd36e': '#e8604f' } },
  { id: 'rose-gold', name: 'Golden roses', base: 'rose', partner: 'sunflower', hint: 'something tall and golden', value: 1050, map: { '#ff8fb1': '#ffcf4a' } },
  { id: 'peony-lilac', name: 'Lilac peonies', base: 'peony', partner: 'lavender', hint: 'something purple', value: 1700, map: { '#ffc9d9': '#dccbff', '#ff9fbd': '#b9a3ec' } },
  { id: 'daffodil-pink', name: 'Pink daffodils', base: 'daffodil', partner: 'tulip', hint: 'a cup-shaped flower', value: 360, season: 'spring', map: { '#fff3a0': '#ffd0e0', '#ffb347': '#ff8fb1' } },
  { id: 'hibiscus-blue', name: 'Blue hibiscus', base: 'hibiscus', partner: 'lavender', hint: 'something purple', value: 1000, season: 'summer', map: { '#ff6f8f': '#7fb2ee', '#ffb3c4': '#cfe2ff' } },
  { id: 'mums-copper', name: 'Copper mums', base: 'mums', partner: 'sunflower', hint: 'something tall and golden', value: 1000, season: 'fall', map: { '#f2b13c': '#c8733a', '#ffd36e': '#e8995a' } },
  { id: 'poinsettia-white', name: 'Snow-white poinsettias', base: 'poinsettia', partner: 'snowdrop', hint: 'a little white winter flower', value: 1000, season: 'winter', map: { '#e8384f': '#fbf7ff', '#c22a40': '#e6e0ee' } },
];
for (const c of COLOURS) SEEDS.push({ id: c.id, name: c.name, price: 0, hours: SEEDS.find((x) => x.id === c.base).hours, rarity: 'colour', value: c.value, mutant: true, colour: true, season: c.season, unlock: { mutant: true, text: 'Cross-pollination only' } });

// A flower or a fruit and veggie crop, for anything that grows in a pot.
export const plantInfo = (id) => SEEDS.find((x) => x.id === id) || cropOf(id);

export const RARITY = { common: '#9fd8a8', uncommon: '#a9c8f5', rare: '#b79ad6', legendary: '#f2b63c', mythic: '#8fd3f4', mutant: '#ff9e7a', seasonal: '#ffb38a', colour: '#f7a8d8' };

// ---------- seasons, by the US calendar on your device ----------
export const SEASONS = {
  spring: { name: 'Spring', icon: '🌷', from: 'March' },
  summer: { name: 'Summer', icon: '☀️', from: 'June' },
  fall: { name: 'Fall', icon: '🍂', from: 'September' },
  winter: { name: 'Winter', icon: '❄️', from: 'December' },
};
export const seasonNow = (t = Date.now()) => ['winter', 'winter', 'spring', 'spring', 'spring', 'summer', 'summer', 'summer', 'fall', 'fall', 'fall', 'winter'][new Date(t).getMonth()];
export const nextSeason = (sea = seasonNow()) => ({ winter: 'spring', spring: 'summer', summer: 'fall', fall: 'winter' })[sea];
// Older flowers have a favourite season too, when they sell for a little more.
export const PEAK = { tulip: 'spring', peony: 'spring', daisy: 'spring', sunflower: 'summer', strawberry: 'summer', lavender: 'summer', rose: 'winter', moonbloom: 'winter' };
export const SEASONAL_BONUS = 0.2;
export const peakNow = (id, t = Date.now()) => { const sd = SEEDS.find((x) => x.id === id); const sea = seasonNow(t); return !!sd && (sd.season ? sd.season === sea : PEAK[id] === sea); };
// Can this seed go in a pot today? Seasonal seeds need their season or the Glass greenhouse.
export const seasonOK = (s, sd) => !sd.season || sd.season === seasonNow() || gardenLvl(s, 'glass') >= 1;
// Out of season: a seasonal flower planted outside its season (the Glass greenhouse allows it).
// It grows 10% slower, and about 1 in 20 wilts instead of blooming.
export const OFF_SLOW = 1.1;
export const OFF_WILT = 0.05;
export const offSeason = (sd) => !!(sd && sd.season && !sd.crop && sd.season !== seasonNow());
export const plantableNow = (s, sd) => !sd.mutant && seedUnlocked(s, sd) && seasonOK(s, sd);
export const colourOf = (id) => COLOURS.find((c) => c.id === id);

export function seedUnlocked(s, seed) {
  const u = seed.unlock;
  if (!u) return true;
  if (u.mutant) return false;
  if (u.up) return ((s.garden && s.garden.up[u.up[0]]) || 0) >= u.up[1];
  if (u.clue) return ((s.fshop && s.fshop.clue && s.fshop.clue.points) || 0) >= u.clue;
  if (u.sold) return ((s.fshop && s.fshop.sold) || 0) >= u.sold;
  return !!(s.stickers && s.stickers[u.sticker]);
}

// What a locked seed card says, with progress where there is some to show (like "Sell 100 flowers (42/100)").
export function unlockText(s, seed) {
  const u = seed.unlock;
  if (!u) return '';
  if (u.sold) return `${u.text} (${Math.min((s.fshop && s.fshop.sold) || 0, u.sold)}/${u.sold})`;
  return u.text;
}

// Sixteen pot spots in four rows of four. The first four are free; the rest open in order for money
// (the "More plots" upgrade). SLOT_COSTS is by spot number, not slot index.
export const SLOT_COSTS = [0, 0, 0, 0, 1500, 2250, 3400, 5100, 8000, 12000, 18000, 27000, 40000, 60000, 90000, 135000];
// The Glass greenhouse adds 4 more pot spots inside it (slots 8 to 11).
export const GH_FIRST = 8;
export const GH_POTS = 4;
export const isGh = (i) => i >= GH_FIRST && i < GH_FIRST + GH_POTS;
// The Botanical glasshouse (a grand town building) is a second greenhouse: 6 pots in two rows of 3 (slots 20 to 25).
export const GLASS_FIRST = 20;
export const GLASS_POTS = 6;
export const isGlass = (i) => i >= GLASS_FIRST && i < GLASS_FIRST + GLASS_POTS;
export const isHouse = (i) => isGh(i) || isGlass(i);
export const zoneOf = (i) => (isGh(i) ? 'gh' : isGlass(i) ? 'glass' : 'garden');
export const glasshouseBuilt = (s) => !!(s.town && s.town.built && s.town.built.glasshouse);
// Anything grown under glass (either greenhouse) gives 5 times the harvest.
export const HOUSE_MULT = 5;
export const harvestMult = (i) => (isHouse(i) ? HOUSE_MULT : 1);
// Spots 1 to 8 are the old slots 0 to 7, so older saves keep their pots where they were.
// Spots 9 to 16 come after the greenhouse, as slots 12 to 19.
export const PATIO_SLOTS = [0, 1, 2, 3, 4, 5, 6, 7, 12, 13, 14, 15, 16, 17, 18, 19];
export const spotOf = (i) => PATIO_SLOTS.indexOf(i);
export const slotOpen = (s, i) => (isGh(i) ? gardenLvl(s, 'glass') >= 1 : isGlass(i) ? glasshouseBuilt(s) : spotOf(i) >= 0 && spotOf(i) < s.patio.unlocked);
// Every save gets room for all 26 slots (16 patio + 4 greenhouse + 6 glasshouse); empty ones are null.
export function ensureGhSlots(s) { while (s.patio.slots.length < GLASS_FIRST + GLASS_POTS) s.patio.slots.push(null); }
export const BLOOM_REWARD = { hearts: 2, points: 5 };

// Garden upgrades bought with money. cost(l) is the price of going from level l to l+1.
export const GARDEN_UPS = [
  { id: 'sunny', name: 'Sunny patio', what: (l) => `Flowers grow ${l * 8}% faster`, max: 5, base: 800, mult: 1.5 },
  { id: 'bumper', name: 'Bumper crop', what: (l) => `+${l} flower${l === 1 ? '' : 's'} every harvest`, max: 3, base: 2500, mult: 1.6 },
  { id: 'hive', name: 'Bee hive', what: (l) => `+${(l * 0.5).toFixed(1)}% cross-pollination`, max: 3, base: 3000, mult: 1.5 },
  { id: 'dome', name: 'Greenhouse dome', what: (l) => `+${(l * 0.4).toFixed(1)}% cross-pollination`, max: 3, base: 5000, mult: 1.5 },
  { id: 'pgarden', name: 'Pollinator garden', what: (l) => `Mixed neighbours give +${(0.5 + l * 0.25).toFixed(2)}% each`, max: 2, base: 4000, mult: 1.6 },
  { id: 'can', name: 'Copper watering can', what: (l) => `Tending gives +${3 + l}% growth, every ${10 - 2 * l} min`, max: 3, base: 600, mult: 1.5 },
  { id: 'border', name: 'Wildflower border', what: (l) => `Bees and butterflies visit ${l * 20}% more often`, max: 3, base: 1500, mult: 1.5 },
  { id: 'lucky', name: 'Lucky clover', what: (l) => `${l * 4}% chance of a bonus rare flower`, max: 5, base: 1500, mult: 1.45 },
  { id: 'glass', name: 'Glass greenhouse', what: (l) => ['No greenhouse', "4 greenhouse pots with 5 times the harvest, and grow every season's flowers all year", 'All year growing, and sell out-of-season flowers', 'All of that, and flowers grow 15% faster in fall and winter'][l], max: 3, base: 3000, mult: 1.7 },
];
export const upCost = (u, l) => Math.round(u.base * Math.pow(u.mult, l) / 50) * 50;
export const gardenLvl = (s, id) => (s.garden && s.garden.up[id]) || 0;

// Fertilizers: buy them into your supply, then use one on a growing plant (one of each kind per planting).
export const FERTILIZERS = [
  { id: 'speed', name: 'Grow-fast fertilizer', price: 10, what: 'Grows twice as fast' },
  { id: 'boost', name: 'Bloom-boost fertilizer', price: 15, what: '+1 flower at harvest' },
  { id: 'pollen', name: 'Pollinator mix', price: 40, what: '+2% cross-pollination' },
  { id: 'rainbow', name: 'Rainbow dust', price: 60, what: '+1.5% cross-pollination, always a Rainbow Flower' },
  { id: 'ruby', name: 'Ruby powder', price: 120, what: '+1% cross-pollination, Ruby odds 20% to 50%' },
];
export const fertKey = (id) => 'fert' + id[0].toUpperCase() + id.slice(1);

// Cross-pollination. Chance is for an 8-hour flower; quicker flowers get a share (a 1-hour daisy gets 1/8),
// so mutations stay a rare treat and never beat growing big flowers.
export const MUT_BASE = 0.015;
export const MUT_CAP = 0.15;

// ---------- weather: one per day, picked from the real date ----------
export const WEATHER = {
  sunny: { icon: '☀️', name: 'Sunny', what: 'Busy bees visit twice as often (+0.5% cross-pollination and +3% rare colour chance), and sun-loving flowers (daisy, tulip, lavender, sunflower, strawberry) have a 35% chance of +1 flower at harvest' },
  rainy: { icon: '🌧️', name: 'Rainy', what: 'The rain waters every growing plant for you, and flowers planted today grow 10% faster' },
  breezy: { icon: '🍃', name: 'Breezy', what: '+0.5% cross-pollination' },
};
// The same weather, dressed for the season (matches the park's weather report).
const WX_LOOK = {
  sunny: { winter: ['☀️', 'Crisp and sunny'], spring: ['🌤️', 'Sunny and mild'], summer: ['☀️', 'Hot and sunny'], fall: ['🌤️', 'Golden sunshine'] },
  rainy: { winter: ['🌨️', 'Snow day'], spring: ['🌦️', 'Spring showers'], summer: ['⛈️', 'Warm summer rain'], fall: ['🌧️', 'Drizzly'] },
  breezy: { winter: ['🌬️', 'Frosty breeze'], spring: ['🍃', 'Kite-flying breeze'], summer: ['🍃', 'Gentle breeze'], fall: ['🍂', 'Blustery'] },
};
export function gardenWeather(t = Date.now()) {
  const id = weatherToday(t); const sea = seasonNow(t); const [icon, name] = WX_LOOK[id][sea];
  const what = id === 'rainy' && sea === 'winter' ? 'Snow melts into your pots and waters every growing plant for you, and flowers planted today grow 10% faster' : WEATHER[id].what;
  return { id, sea, icon, name, what };
}
export const SUN_LOVERS = ['daisy', 'tulip', 'lavender', 'sunflower', 'strawberry'];
const localDay = (t = Date.now()) => { const d = new Date(t); return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`; };
// For checking the look of each weather: ?debug&wx=rainy (or sunny, breezy) on today's date only.
const WX_TRY = (() => { try { const q = new URLSearchParams(location.search); return q.has('debug') ? q.get('wx') : null; } catch { return null; } })();
export function weatherToday(t = Date.now()) {
  if (WX_TRY && ['sunny', 'rainy', 'breezy'].includes(WX_TRY) && localDay(t) === localDay()) return WX_TRY;
  let h = 11; for (const ch of 'wx' + localDay(t)) h = (h * 33 + ch.charCodeAt(0)) >>> 0;
  // Mix the bits so days don't just cycle sunny, rainy, breezy in order.
  h ^= h >>> 16; h = Math.imul(h, 0x45d9f3b) >>> 0; h ^= h >>> 16; h = Math.imul(h, 0x45d9f3b) >>> 0; h = (h ^ (h >>> 16)) >>> 0;
  return ['sunny', 'rainy', 'breezy'][h % 3];
}

// ---------- tending: tap a growing plant for a little boost, then it rests a while ----------
export const tendCooldownMs = (s) => (10 - 2 * ((s.garden.up.can) || 0)) * 60000;
export const tendBoost = (s) => 0.03 + 0.01 * ((s.garden.up.can) || 0);
export const canTend = (s, slot, now = Date.now()) => !!slot && !!slot.seed && growth(slot, now) < 1 && now - (slot.tended || 0) >= tendCooldownMs(s);

// ---------- seed packets ----------
export const PACKETS = [
  { id: 'mystery', name: 'Mystery seed packet', price: 250, what: 'Open it for a free rare or legendary seed, with a tiny chance of a mythic one' },
  { id: 'dust', name: 'Pollen-dusted packet', price: 250, what: 'Sprinkle on a growing plant: +3% cross-pollination' },
];

// ---------- Flower Collection Book ----------
export const BOOK_BLURBS = {
  daisy: 'The friendliest flower. Says hello to every bee by name.',
  tulip: 'Shaped like a teacup, so of course cows try to sip from it.',
  lavender: 'Smells like a nap. Three sniffs and you are yawning.',
  sunflower: 'Follows the sun all day, then gets a stiff neck at night.',
  strawberry: 'A flower AND a snack. Very efficient.',
  rose: 'Classic, romantic, and a tiny bit prickly about it.',
  peony: 'A big fluffy hug in petal form.',
  blackrose: 'Dramatic. Wears black. Writes poetry. Katrina approves.',
  'blackrose-blue': 'The blackrose cousin who moved to the ocean.',
  starlily: 'A star that fell into the garden and decided to stay.',
  moonbloom: 'Glows softly at night so nobody trips over the watering can.',
  riddlebloom: 'Clue Cow\'s pride. Nobody knows how it grows, which is the point.',
  aurora: 'Shimmers green, pink and blue, like the northern lights moved into a flowerpot.',
  lotus: 'Opens only once the whole town is asleep, and hums a little lullaby while it does.',
  daffodil: 'Trumpets the arrival of spring. Quite loudly, for a flower.',
  cherry: 'Blooms for a week and makes everyone stop for a picnic.',
  marigold: 'Small, sunny and fiercely orange. Bugs keep their distance.',
  hibiscus: 'Smells like a beach holiday you never went on.',
  aster: 'A starry little flower for the first cool evenings.',
  mums: 'Shows up in fall in every colour of a cosy sweater.',
  snowdrop: 'Pokes through the snow to check if spring is here yet.',
  poinsettia: 'Red, festive, and the best-dressed plant at every holiday party.',
  'tulip-purple': 'A tulip who spent too long next to the lavender.',
  'daisy-pink': 'Blushed bright pink when a rose said hello.',
  'lavender-white': 'So pale it looks like it is made of moonlight.',
  'sunflower-red': 'A sunflower who ate too many strawberries.',
  'rose-gold': 'Fit for a cow queen. Shines on the windowsill.',
  'peony-lilac': 'Twice the fluff, half the pink.',
  'daffodil-pink': 'A daffodil in its Sunday best.',
  'hibiscus-blue': 'The colour of a swimming pool on the hottest day.',
  'mums-copper': 'Like a fall leaf that decided to bloom.',
  'poinsettia-white': 'A poinsettia dreaming of a white Christmas.',
  rainbow: 'Two flowers fell in love and made every colour at once.',
  ruby: 'Sparkles like a gem. Do not try to put it in a ring.',
};
export const BOOK_SECTIONS = [['common', 'Common'], ['uncommon', 'Uncommon'], ['rare', 'Rare'], ['legendary', 'Legendary'], ['mythic', 'Mythic'], ['mutant', 'Mutations'], ['seasonal', 'Seasonal'], ['colour', 'Rare colours']];
// The whole-book prize only needs the first five pages, so the new pages never take it away.
export const BOOK_CORE = ['common', 'uncommon', 'rare', 'legendary', 'mutant'];
// The Flower Collection Book, shown in the Cowlection.
export function bookHTML(s) {
  const b = s.garden.book || {};
  const seen = SEEDS.filter((x) => bookSeen(s, x.id)).length;
  return `<div class="swatch-head">Flower Collection Book</div><p class="hint">${seen} of ${SEEDS.length} flowers grown. Finish a page for 20 hearts and a Mystery seed packet. Finish the whole book for a special prize!${b.all ? ' <b>Book complete! 🏆</b>' : ''}</p>` +
    BOOK_SECTIONS.map(([r, name]) => { const list = SEEDS.filter((x) => x.rarity === r); return `<div class="book-page"><b>${name} ${b[r] ? '✓' : `(${list.filter((x) => bookSeen(s, x.id)).length}/${list.length})`}</b><div class="cow-grid">${list.map((x) => bookSeen(s, x.id)
      ? `<div class="cow-card book-card">${flowerSVG(x.id)}<div class="name">${x.name}</div><div class="sub">${BOOK_BLURBS[x.id] || ''}</div></div>`
      : `<div class="cow-card book-card unmet"><div class="mystery-q">?</div><div class="name">???</div><div class="sub">${x.colour ? `Grow ${esc2(SEEDS.find((y) => y.id === colourOf(x.id).base).name)} next to ${colourOf(x.id).hint}` : x.mutant ? 'Made by cross-pollination' : x.season ? `A ${SEASONS[x.season].name.toLowerCase()} flower` : 'Not grown yet'}</div></div>`).join('')}</div></div>`; }).join('');
}
export const bookSeen = (s, id) => ((s.garden.grown || {})[id] || 0) > 0 || (s.garden.inv[id] || 0) > 0;
export function mutationChance(s, i) {
  const slots = s.patio.slots; const slot = slots[i];
  // Fruit and veggies never cross-pollinate.
  if (slot && slot.seed && cropOf(slot.seed)) return { chance: 0, full: 0, neighbours: 0, ruby: 0 };
  const nb = neighbours(slots, i).filter((x) => x && x.seed && slot && x.seed !== slot.seed).length;
  const lv = (id) => (s.garden.up[id] || 0);
  let c = MUT_BASE + nb * (0.005 + 0.0025 * lv('pgarden')) + 0.005 * lv('hive') + 0.004 * lv('dome');
  if (slot && slot.fertPollen) c += 0.02;
  if (slot && slot.fertRainbow) c += 0.015;
  if (slot && slot.fertRuby) c += 0.01;
  if (slot && slot.fertDust) c += 0.03;
  if (weatherToday() === 'breezy' || weatherToday() === 'sunny') c += 0.005;
  if ((s.garden.critterUntil || 0) > Date.now()) c += 0.01;
  c = Math.min(MUT_CAP, c);
  const sd = slot && slot.seed && SEEDS.find((x) => x.id === slot.seed);
  const scale = sd ? Math.min(1, sd.hours / 8) : 1;
  return { chance: c * scale, full: c, neighbours: nb, ruby: slot && slot.fertRuby ? 0.5 : slot && slot.fertRainbow ? 0 : 0.2 };
}
// Rare colours: a flower with its partner flower next door may come out a rare colour when it finishes.
export const COLOUR_BASE = 0.15;
export const COLOUR_CAP = 0.4;
// Patio spots sit in four rows of four (spot k is row k/4, column k%4). Greenhouse pots 8-11 sit in one row of their own.
function neighbours(slots, i) {
  if (isGh(i)) return [i - 1, i + 1].filter((k) => isGh(k)).map((k) => slots[k]);
  if (isGlass(i)) { const k = i - GLASS_FIRST; const c = k % 3; const r = Math.floor(k / 3);
    return [[c - 1, r], [c + 1, r], [c, r - 1], [c, r + 1]].filter(([x, y]) => x >= 0 && x < 3 && y >= 0 && y < 2).map(([x, y]) => slots[GLASS_FIRST + y * 3 + x]); }
  const k = spotOf(i); if (k < 0) return [];
  const col = k % 4; const row = Math.floor(k / 4);
  return [[col - 1, row], [col + 1, row], [col, row - 1], [col, row + 1]].filter(([c, r]) => c >= 0 && c < 4 && r >= 0 && r < 4).map(([c, r]) => slots[PATIO_SLOTS[r * 4 + c]]);
}
export function colourChance(s, i) {
  const slot = s.patio.slots[i];
  if (!slot || !slot.seed) return null;
  const nb = neighbours(s.patio.slots, i).filter((x) => x && x.seed).map((x) => x.seed);
  const c = COLOURS.find((x) => x.base === slot.seed && nb.includes(x.partner));
  if (!c) return null;
  let p = COLOUR_BASE + 0.02 * gardenLvl(s, 'hive') + 0.02 * gardenLvl(s, 'pgarden');
  if (slot.fertPollen) p += 0.05;
  if (slot.fertDust) p += 0.05;
  if (weatherToday() === 'sunny') p += 0.03;
  if ((s.garden.critterUntil || 0) > Date.now()) p += 0.02;
  return { id: c.id, chance: Math.min(COLOUR_CAP, p) };
}

// slot.gs is the Sunny patio speed when it was planted (older plantings have none, so 1).
export function growMs(slot) {
  const seed = plantInfo(slot.seed);
  return seed.hours * 3600 * 1000 * (slot.watered ? 0.75 : 1) * (slot.fertSpeed ? 0.5 : 1) * (slot.gs || 1) * (slot.rain ? 0.9 : 1);
}
export function growth(slot, now = Date.now()) {
  if (!slot || !slot.seed) return 0;
  return Math.min(1, Math.max(0, (now - slot.planted) / growMs(slot)));
}

export function stageOf(g) {
  return g >= 1 ? 3 : g >= 0.66 ? 2 : g >= 0.33 ? 1 : 0;
}

export function timeLeft(slot, now = Date.now()) {
  return Math.max(0, slot.planted + growMs(slot) - now) / 1000;
}

// ---------- art ----------
function potSVG(id) {
  if (id.endsWith('-blue')) return bluify(potSVG(id.slice(0, -5)));
  switch (id) {
    case 'golden':
      return `<path d="M14 70 H46 L42 96 H18Z" fill="#f2c94c" stroke="${OUT}" stroke-width="2.4" stroke-linejoin="round"/><rect x="11" y="65" width="38" height="8" rx="3" fill="#ffe08a" stroke="${OUT}" stroke-width="2.2"/>
        <path d="M30 76 l2 4 4.5 .6 -3.3 3.1 .8 4.5 -4 -2.2 -4 2.2 .8 -4.5 -3.3 -3.1 4.5 -.6Z" fill="#fff8d6" stroke="${OUT}" stroke-width="1.1"/><path d="M19 74 L21 92" stroke="#fff3b0" stroke-width="2"/>`;
    case 'gingham':
      return `<defs><pattern id="pg" width="6" height="6" patternUnits="userSpaceOnUse"><rect width="6" height="6" fill="#fff"/><rect width="3" height="6" fill="#ff8fb1" opacity=".55"/><rect width="6" height="3" fill="#ff8fb1" opacity=".55"/></pattern></defs>
        <path d="M14 70 H46 L42 96 H18Z" fill="url(#pg)" stroke="${OUT}" stroke-width="2.4" stroke-linejoin="round"/><rect x="11" y="65" width="38" height="8" rx="3" fill="#ff8fb1" stroke="${OUT}" stroke-width="2.2"/>`;
    case 'teacup':
      return `<path d="M10 68 H50 Q50 92 30 92 Q10 92 10 68Z" fill="#fff" stroke="${OUT}" stroke-width="2.4"/>
        <path d="M50 72 Q58 72 57 79 Q56 85 48 84" stroke="${OUT}" stroke-width="2.4" fill="none"/>
        <ellipse cx="30" cy="95" rx="22" ry="3.5" fill="#ffc9d9" stroke="${OUT}" stroke-width="2"/>${heart(30, 79, 10, '#ff8fb1')}
        <path d="M12 68 H48" stroke="#a9c8f5" stroke-width="3"/>`;
    case 'milk':
      return `<path d="M22 62 H38 V66 Q46 70 46 78 V94 Q46 97 43 97 H17 Q14 97 14 94 V78 Q14 70 22 66Z" fill="#fdfcff" stroke="${OUT}" stroke-width="2.4" stroke-linejoin="round"/>
        <rect x="20" y="60" width="20" height="5" rx="2" fill="#9fd8c4" stroke="${OUT}" stroke-width="2"/>
        <rect x="18" y="80" width="24" height="9" rx="2" fill="#9fd8c4"/><path d="M22 84.5 H38" stroke="#fff" stroke-width="1.6"/>`;
    case 'cowprint':
      return `<path d="M12 70 H48 L44 96 H16Z" fill="#fff" stroke="${OUT}" stroke-width="2.4" stroke-linejoin="round"/>
        <ellipse cx="22" cy="80" rx="5" ry="4" fill="${OUT}"/><ellipse cx="38" cy="88" rx="4" ry="3" fill="${OUT}"/><circle cx="36" cy="76" r="2.4" fill="${OUT}"/>
        <rect x="9" y="65" width="42" height="8" rx="3" fill="#ffc9d9" stroke="${OUT}" stroke-width="2.2"/>`;
    case 'k-bat':
      return `<path d="M14 70 C6 64 2 68 3 74 C6 72 8 74 9 77 C11 74 13 74 14 76Z M46 70 C54 64 58 68 57 74 C54 72 52 74 51 77 C49 74 47 74 46 76Z" fill="#2e2236" stroke="${OUT}" stroke-width="1.8" stroke-linejoin="round"/>
        <path d="M14 70 H46 L42 96 H18Z" fill="#4a2a66" stroke="${OUT}" stroke-width="2.4" stroke-linejoin="round"/>
        <rect x="11" y="65" width="38" height="8" rx="3" fill="#2e2236" stroke="${OUT}" stroke-width="2.2"/>
        <circle cx="25" cy="82" r="1.8" fill="#f3eaff"/><circle cx="35" cy="82" r="1.8" fill="#f3eaff"/><path d="M27 87 Q30 89.5 33 87" stroke="#f3eaff" stroke-width="1.4" fill="none" stroke-linecap="round"/>
        <ellipse cx="21" cy="86" rx="2.2" ry="1.3" fill="#d58ad6" opacity=".7"/><ellipse cx="39" cy="86" rx="2.2" ry="1.3" fill="#d58ad6" opacity=".7"/>`;
    case 'k-cauldron':
      return `<path d="M8 70 H52 Q54 96 30 96 Q6 96 8 70Z" fill="#2e2236" stroke="${OUT}" stroke-width="2.4" stroke-linejoin="round"/>
        <rect x="6" y="65" width="48" height="7" rx="3.5" fill="#3d2b4d" stroke="${OUT}" stroke-width="2.2"/>
        <path d="M16 96 L13 100 M44 96 L47 100" stroke="${OUT}" stroke-width="2.6" stroke-linecap="round"/>
        <path d="M10 74 Q14 79 18 74 Q22 79 26 74" stroke="#a6e3a1" stroke-width="2.4" fill="none" stroke-linecap="round" opacity=".85"/>
        ${heart(32, 85, 9, '#b79ad6')}<circle cx="44" cy="80" r="1.5" fill="#e8d3ff"/><circle cx="17" cy="88" r="1.2" fill="#e8d3ff"/>`;
    case 'k-moon':
      return `<path d="M20 66 H40 Q50 74 46 86 Q44 94 38 96 H22 Q16 94 14 86 Q10 74 20 66Z" fill="#5b3580" stroke="${OUT}" stroke-width="2.4" stroke-linejoin="round"/>
        <rect x="17" y="62" width="26" height="6" rx="3" fill="#2e2236" stroke="${OUT}" stroke-width="2"/>
        <path d="M27 76 A7 7 0 1 0 33 88 A5.5 5.5 0 1 1 27 76Z" fill="#fff3b0" stroke="${OUT}" stroke-width="1.3"/>
        <path d="M18 92 H42" stroke="#b79ad6" stroke-width="2"/>${[[19, 74], [41, 79], [38, 72]].map(([x, y]) => `<path d="M${x} ${y - 2.5} L${x + 0.8} ${y - 0.8} L${x + 2.5} ${y} L${x + 0.8} ${y + 0.8} L${x} ${y + 2.5} L${x - 0.8} ${y + 0.8} L${x - 2.5} ${y} L${x - 0.8} ${y - 0.8}Z" fill="#e8d3ff"/>`).join('')}`;
    default:
      return `<path d="M14 70 H46 L42 96 H18Z" fill="#e08a5a" stroke="${OUT}" stroke-width="2.4" stroke-linejoin="round"/>
        <rect x="11" y="65" width="38" height="8" rx="3" fill="#f0a070" stroke="${OUT}" stroke-width="2.2"/>`;
  }
}

const stem = (h, x = 30) => `<path d="M${x} 66 V${66 - h}" stroke="#6cbf5c" stroke-width="3" stroke-linecap="round"/>`;
const leafPair = (y) => `<path d="M30 ${y} C22 ${y - 6} 16 ${y - 2} 16 ${y - 8} C24 ${y - 10} 28 ${y - 6} 30 ${y}Z M30 ${y} C38 ${y - 6} 44 ${y - 2} 44 ${y - 8} C36 ${y - 10} 32 ${y - 6} 30 ${y}Z" fill="#8fd16f" stroke="${OUT}" stroke-width="1.6"/>`;
const petals = (x, y, n, rx, ry, d, c, center) => `<g transform="translate(${x} ${y})">${Array.from({ length: n }, (_, i) => `<ellipse rx="${rx}" ry="${ry}" transform="rotate(${(360 / n) * i}) translate(0 -${d})" fill="${c}" stroke="${OUT}" stroke-width="1.4"/>`).join('')}<circle r="${d * 0.7}" fill="${center}" stroke="${OUT}" stroke-width="1.3"/></g>`;

function recolour(svg, map) { return Object.entries(map).reduce((a, [f, t]) => a.split(f).join(t), svg); }
function bloomSVG(seed) {
  if (seed.endsWith('-blue')) return bluify(bloomSVG(seed.slice(0, -5)));
  if (cropOf(seed)) return cropPlantSVG(seed);
  const col = colourOf(seed);
  if (col) return recolour(bloomSVG(col.base), col.map) + '<path d="M49 18 l1 2 2 1 -2 1 -1 2 -1 -2 -2 -1 2 -1Z M10 26 l.8 1.6 1.6 .8 -1.6 .8 -.8 1.6 -.8 -1.6 -1.6 -.8 1.6 -.8Z" fill="#ff9fd0"/>';
  switch (seed) {
    case 'daisy':
      return stem(22, 22) + stem(30, 38) + leafPair(56) + petals(22, 42, 8, 2.6, 5, 5, '#fff', '#ffd86b') + petals(38, 34, 8, 2.6, 5, 5, '#fff', '#ffd86b');
    case 'tulip':
      return stem(26, 20) + stem(32, 40) + leafPair(58) + [[20, 40, '#ff8fb1'], [40, 34, '#ffd86b']].map(([x, y, c]) => `<path d="M${x - 7} ${y} Q${x - 7} ${y - 12} ${x - 3} ${y - 10} L${x} ${y - 14} L${x + 3} ${y - 10} Q${x + 7} ${y - 12} ${x + 7} ${y} Q${x} ${y + 6} ${x - 7} ${y}Z" fill="${c}" stroke="${OUT}" stroke-width="1.8" stroke-linejoin="round"/>`).join('');
    case 'lavender':
      return [18, 30, 42].map((x, i) => `<path d="M${x} 66 V${30 + i * 2}" stroke="#6cbf5c" stroke-width="2.4"/>${Array.from({ length: 5 }, (_, k) => `<ellipse cx="${x}" cy="${32 + i * 2 + k * 5}" rx="3.4" ry="3" fill="#b9a3ec" stroke="${OUT}" stroke-width="1.1"/>`).join('')}`).join('');
    case 'sunflower':
      return stem(44) + leafPair(52) + petals(30, 20, 12, 3, 6.5, 9, '#ffd36e', '#8a5a3a');
    case 'strawberry':
      return stem(18, 22) + stem(22, 38) + `<ellipse cx="18" cy="46" rx="9" ry="5" fill="#8fd16f" stroke="${OUT}" stroke-width="1.6"/><ellipse cx="42" cy="42" rx="9" ry="5" fill="#8fd16f" stroke="${OUT}" stroke-width="1.6"/>` +
        [[24, 52], [36, 56], [30, 44]].map(([x, y]) => `<path d="M${x} ${y - 5} C${x - 6} ${y - 5} ${x - 6} ${y + 3} ${x} ${y + 7} C${x + 6} ${y + 3} ${x + 6} ${y - 5} ${x} ${y - 5}Z" fill="#ff5c7a" stroke="${OUT}" stroke-width="1.5"/><path d="M${x - 3} ${y - 5} L${x} ${y - 8} L${x + 3} ${y - 5}Z" fill="#6cc46c"/>`).join('') + petals(14, 36, 5, 2.4, 3.6, 3.6, '#fff', '#ffd86b');
    case 'rose':
      return stem(28, 22) + stem(36, 38) + leafPair(58) + [[22, 36], [38, 28]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="8" fill="#ff8fb1" stroke="${OUT}" stroke-width="1.8"/><path d="M${x - 4} ${y} Q${x} ${y - 6} ${x + 4} ${y - 1} Q${x} ${y + 4} ${x - 2} ${y - 1}" stroke="${OUT}" stroke-width="1.4" fill="none"/>`).join('');
    case 'peony':
      return stem(30) + leafPair(56) + `<g transform="translate(30 28)">${[0, 60, 120, 180, 240, 300].map((a) => `<ellipse rx="8" ry="10" transform="rotate(${a}) translate(0 -6)" fill="#ffc9d9" stroke="${OUT}" stroke-width="1.4"/>`).join('')}
        ${[30, 150, 270].map((a) => `<ellipse rx="5" ry="6.5" transform="rotate(${a}) translate(0 -3)" fill="#ff9fbd" stroke="${OUT}" stroke-width="1.3"/>`).join('')}<circle r="3" fill="#ffd86b" stroke="${OUT}" stroke-width="1.2"/></g>`;
    case 'blackrose': {
      const rose = (x, y, r) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#2a1f33" stroke="${OUT}" stroke-width="1.8"/>
        <path d="M${x - r * 0.55} ${y + 1} Q${x} ${y - r * 0.8} ${x + r * 0.55} ${y - 0.5} Q${x} ${y + r * 0.5} ${x - r * 0.2} ${y - 1}" stroke="#7a5a96" stroke-width="1.5" fill="none"/>
        <path d="M${x - r * 0.85} ${y + 2} Q${x} ${y + r * 1.1} ${x + r * 0.85} ${y + 2}" stroke="#4a3a5a" stroke-width="1.3" fill="none"/>`;
      return `<path d="M22 66 V40 M38 66 V30 M30 66 V46" stroke="#3f6b45" stroke-width="3" stroke-linecap="round"/>
        <path d="M30 56 C22 50 16 54 16 48 C24 46 28 50 30 56Z M30 56 C38 50 44 54 44 48 C36 46 32 50 30 56Z" fill="#4f7d55" stroke="${OUT}" stroke-width="1.6"/>
        ${rose(22, 38, 7)}${rose(38, 28, 8)}${rose(30, 46, 5.5)}
        <path d="M46 36 l1 2 2 1 -2 1 -1 2 -1 -2 -2 -1 2 -1Z M12 30 l.8 1.6 1.6 .8 -1.6 .8 -.8 1.6 -.8 -1.6 -1.6 -.8 1.6 -.8Z" fill="#d8b8ff"/>`;
    }
    case 'starlily':
      return stem(26, 22) + stem(34, 38) + leafPair(58) + [[22, 38, 7], [38, 30, 8.5]].map(([x, y, r]) => `<path d="${Array.from({ length: 10 }, (_, k) => { const a = (Math.PI / 5) * k - Math.PI / 2; const d = k % 2 ? r * 0.45 : r; return `${k ? 'L' : 'M'}${(x + d * Math.cos(a)).toFixed(1)} ${(y + d * Math.sin(a)).toFixed(1)}`; }).join(' ')}Z" fill="#fff3b0" stroke="${OUT}" stroke-width="1.6" stroke-linejoin="round"/><circle cx="${x}" cy="${y}" r="${r * 0.28}" fill="#ff9fbd"/>`).join('') +
        `<path d="M47 22 l1 2 2 1 -2 1 -1 2 -1 -2 -2 -1 2 -1Z M10 30 l.8 1.6 1.6 .8 -1.6 .8 -.8 1.6 -.8 -1.6 -1.6 -.8 1.6 -.8Z" fill="#ffd86b"/>`;
    case 'moonbloom':
      return `<circle cx="30" cy="26" r="17" fill="#e8f0ff" opacity=".55"/>` + stem(36) + leafPair(58) + leafPair(48) +
        `<g transform="translate(30 26)">${[0, 72, 144, 216, 288].map((a) => `<ellipse rx="6" ry="10" transform="rotate(${a}) translate(0 -7)" fill="#dfe8ff" stroke="${OUT}" stroke-width="1.4"/>`).join('')}
        <path d="M-2 -5 A5.5 5.5 0 1 0 4 4 A4.2 4.2 0 1 1 -2 -5Z" fill="#fff3b0" stroke="${OUT}" stroke-width="1.2"/></g>
        <path d="M48 14 l1 2 2 1 -2 1 -1 2 -1 -2 -2 -1 2 -1Z M11 20 l.8 1.6 1.6 .8 -1.6 .8 -.8 1.6 -.8 -1.6 -1.6 -.8 1.6 -.8Z M46 40 l.7 1.4 1.4 .7 -1.4 .7 -.7 1.4 -.7 -1.4 -1.4 -.7 1.4 -.7Z" fill="#b79ad6"/>`;
    case 'rainbow':
      return stem(34) + leafPair(58) + leafPair(46) + `<g transform="translate(30 26)">${['#ff6f7f', '#ffa45c', '#ffd86b', '#8fd16f', '#6fb8e8', '#b79ad6'].map((c, k) => `<ellipse rx="5.5" ry="10" transform="rotate(${k * 60}) translate(0 -8)" fill="${c}" stroke="${OUT}" stroke-width="1.4"/>`).join('')}<circle r="5" fill="#fff" stroke="${OUT}" stroke-width="1.3"/></g>
        <path d="M48 12 l1 2 2 1 -2 1 -1 2 -1 -2 -2 -1 2 -1Z M10 22 l1 2 2 1 -2 1 -1 2 -1 -2 -2 -1 2 -1Z" fill="#ffd86b"/>`;
    case 'ruby':
      return stem(34) + leafPair(58) + leafPair(46) + `<g transform="translate(30 26)">${[0, 72, 144, 216, 288].map((a) => `<path d="M0 -4 L-6 -12 L0 -20 L6 -12Z" transform="rotate(${a})" fill="#e0304f" stroke="${OUT}" stroke-width="1.4" stroke-linejoin="round"/><path d="M0 -6 L-3 -12 L0 -17Z" transform="rotate(${a})" fill="#ff8fa3"/>`).join('')}
        <path d="M0 -6 L5 -2 L3 5 L-3 5 L-5 -2Z" fill="#ff5c7a" stroke="${OUT}" stroke-width="1.3"/><path d="M-1.5 -3 L1 -1" stroke="#fff" stroke-width="1.4" stroke-linecap="round"/></g>
        <path d="M47 16 l1 2 2 1 -2 1 -1 2 -1 -2 -2 -1 2 -1Z M11 30 l.8 1.6 1.6 .8 -1.6 .8 -.8 1.6 -.8 -1.6 -1.6 -.8 1.6 -.8Z" fill="#fff"/>`;
    case 'riddlebloom':
      return stem(34) + leafPair(58) + leafPair(46) +
        `<g transform="translate(30 26)">${[0, 90, 180, 270].map((a) => `<path d="M0 0 C-9 -6 -9 -16 0 -17 C9 -16 9 -6 0 0Z" transform="rotate(${a + 45})" fill="#c6b3f0" stroke="${OUT}" stroke-width="1.4"/>`).join('')}
        ${[0, 90, 180, 270].map((a) => `<path d="M0 0 C-5 -4 -5 -10 0 -11 C5 -10 5 -4 0 0Z" transform="rotate(${a})" fill="#ff9fbd" stroke="${OUT}" stroke-width="1.2"/>`).join('')}
        <circle r="4.2" fill="#ffd86b" stroke="${OUT}" stroke-width="1.2"/><path d="M-1.6 -1.4 Q-1.6 -3 0 -3 Q1.7 -3 1.7 -1.5 Q1.7 -.4 0 .2 V1" stroke="${OUT}" stroke-width="1.1" fill="none" stroke-linecap="round"/><circle cy="2.3" r=".6" fill="${OUT}"/></g>
        <path d="M47 20 q3 -4 6 0 q-3 4 -6 0Z M9 34 q2.5 -3 5 0 q-2.5 3 -5 0Z" fill="#b79ad6"/>`;
    case 'aurora':
      return `<circle cx="30" cy="28" r="19" fill="#d8f7ef" opacity=".6"/>` + stem(36) + leafPair(58) + leafPair(48) +
        `<g transform="translate(30 28)">${[['#9fe8d0', -60], ['#a9c8f5', 60], ['#ffb3d9', 180]].map(([c, a]) => `<path d="M0 0 C-11 -4 -12 -18 0 -19 C12 -18 11 -4 0 0Z" transform="rotate(${a})" fill="${c}" stroke="${OUT}" stroke-width="1.4"/><path d="M0 -3 V-15" transform="rotate(${a})" stroke="#fff" stroke-width="1.4" opacity=".8" stroke-linecap="round"/>`).join('')}
        ${[['#c6a8f0', 0], ['#8fd3f4', 120], ['#b8f0c8', 240]].map(([c, a]) => `<path d="M0 0 C-6 -3 -7 -12 0 -13 C7 -12 6 -3 0 0Z" transform="rotate(${a})" fill="${c}" stroke="${OUT}" stroke-width="1.2"/>`).join('')}
        <path d="M-4 1 Q0 9 4 1 Q0 -2 -4 1Z" fill="#ff8fb1" stroke="${OUT}" stroke-width="1.1"/><circle cy="-1" r="2" fill="#fff3b0" stroke="${OUT}" stroke-width=".9"/></g>
        <path d="M48 12 l1 2 2 1 -2 1 -1 2 -1 -2 -2 -1 2 -1Z M10 22 l1 2 2 1 -2 1 -1 2 -1 -2 -2 -1 2 -1Z M47 44 l.7 1.4 1.4 .7 -1.4 .7 -.7 1.4 -.7 -1.4 -1.4 -.7 1.4 -.7Z" fill="#8fd3f4"/>`;
    case 'lotus':
      return `<circle cx="30" cy="32" r="20" fill="#efe6ff" opacity=".65"/><ellipse cx="30" cy="50" rx="22" ry="5" fill="#8fd16f" stroke="${OUT}" stroke-width="1.6"/><path d="M30 50 L44 47" stroke="${OUT}" stroke-width="1.2"/>` +
        `<g transform="translate(30 44)">${[-70, -35, 35, 70].map((a) => `<path d="M0 0 C-6 -6 -6 -18 0 -22 C6 -18 6 -6 0 0Z" transform="rotate(${a})" fill="#e6dcff" stroke="${OUT}" stroke-width="1.3"/>`).join('')}
        ${[-20, 20].map((a) => `<path d="M0 0 C-6 -7 -6 -20 0 -25 C6 -20 6 -7 0 0Z" transform="rotate(${a})" fill="#ffd0e8" stroke="${OUT}" stroke-width="1.3"/>`).join('')}
        <path d="M0 0 C-6 -8 -6 -22 0 -28 C6 -22 6 -8 0 0Z" fill="#fff" stroke="${OUT}" stroke-width="1.4"/><path d="M0 -6 V-22" stroke="#ffd0e8" stroke-width="1.6" stroke-linecap="round"/></g>
        <circle cx="30" cy="12" r="2.4" fill="#fff3b0" stroke="${OUT}" stroke-width="1"/>
        <path d="M49 18 l1.2 2.4 2.4 1.2 -2.4 1.2 -1.2 2.4 -1.2 -2.4 -2.4 -1.2 2.4 -1.2Z M9 26 l1 2 2 1 -2 1 -1 2 -1 -2 -2 -1 2 -1Z M44 6 l.7 1.4 1.4 .7 -1.4 .7 -.7 1.4 -.7 -1.4 -1.4 -.7 1.4 -.7Z" fill="#c6a8f0"/>`;
    // ----- seasonal flowers -----
    case 'daffodil':
      return stem(26, 20) + stem(34, 40) + leafPair(58) + [[20, 40], [40, 32]].map(([x, y]) => `<g transform="translate(${x} ${y})">${[0, 60, 120, 180, 240, 300].map((a) => `<ellipse rx="3.6" ry="6.4" transform="rotate(${a}) translate(0 -5.5)" fill="#fff3a0" stroke="${OUT}" stroke-width="1.3"/>`).join('')}
        <circle r="4.6" fill="#ffb347" stroke="${OUT}" stroke-width="1.4"/><circle r="2.2" fill="#ff9a2e" stroke="${OUT}" stroke-width="1"/></g>`).join('');
    case 'cherry':
      return `<path d="M30 66 C30 52 26 46 18 38 M29 52 C34 44 40 40 46 30 M24 44 C22 36 26 28 30 22" stroke="#8a5a3a" stroke-width="3.2" fill="none" stroke-linecap="round"/>` +
        [[18, 36], [46, 28], [30, 20], [38, 40], [22, 50], [12, 30]].map(([x, y], k) => petals(x, y, 5, k % 2 ? 2.6 : 3, k % 2 ? 3.4 : 4, k % 2 ? 3.4 : 4, k % 3 ? '#ffd0e0' : '#ffe6ef', '#ff8fb1')).join('') +
        `<path d="M50 50 q3 -2 4 1 q-3 2 -4 -1Z M8 44 q3 -2 4 1 q-3 2 -4 -1Z" fill="#ffd0e0" stroke="${OUT}" stroke-width=".8"/>`;
    case 'marigold':
      return stem(26, 20) + stem(32, 40) + leafPair(58) + [[20, 40, 7], [40, 33, 8]].map(([x, y, r]) => `<g transform="translate(${x} ${y})">${Array.from({ length: 10 }, (_, k) => `<circle r="${r * 0.42}" transform="rotate(${k * 36}) translate(0 -${r * 0.62})" fill="${k % 2 ? '#ff9a2e' : '#ffb347'}" stroke="${OUT}" stroke-width="1.1"/>`).join('')}
        ${Array.from({ length: 6 }, (_, k) => `<circle r="${r * 0.32}" transform="rotate(${k * 60 + 30}) translate(0 -${r * 0.3})" fill="#ff8a1f" stroke="${OUT}" stroke-width="1"/>`).join('')}<circle r="${r * 0.22}" fill="#e8701a"/></g>`).join('');
    case 'hibiscus':
      return stem(30) + leafPair(58) + leafPair(48) + `<g transform="translate(30 28)">${[0, 72, 144, 216, 288].map((a) => `<path d="M0 0 C-10 -6 -10 -18 0 -17 C10 -18 10 -6 0 0Z" transform="rotate(${a})" fill="#ff6f8f" stroke="${OUT}" stroke-width="1.4"/>`).join('')}
        <circle r="4.5" fill="#ffb3c4"/><path d="M0 0 L9 -12" stroke="${OUT}" stroke-width="1.8" stroke-linecap="round"/><circle cx="9.5" cy="-12.5" r="2" fill="#ffd86b" stroke="${OUT}" stroke-width="1"/></g>`;
    case 'aster':
      return stem(26, 20) + stem(32, 40) + leafPair(58) + petals(20, 40, 14, 1.5, 5.4, 6, '#b79ad6', '#ffd86b') + petals(40, 33, 14, 1.6, 6, 6.6, '#c9b6f2', '#ffd86b');
    case 'mums':
      return stem(30) + leafPair(58) + leafPair(48) + `<g transform="translate(30 28)">${Array.from({ length: 16 }, (_, k) => `<ellipse rx="2.2" ry="8" transform="rotate(${k * 22.5}) translate(0 -8)" fill="#f2b13c" stroke="${OUT}" stroke-width="1.1"/>`).join('')}
        ${Array.from({ length: 10 }, (_, k) => `<ellipse rx="1.9" ry="5" transform="rotate(${k * 36 + 10}) translate(0 -4)" fill="#ffd36e" stroke="${OUT}" stroke-width="1"/>`).join('')}<circle r="2.4" fill="#e8995a"/></g>`;
    case 'snowdrop':
      return `<path d="M20 66 V40 Q20 30 26 30 M38 66 V34 Q38 24 44 25" stroke="#6cbf5c" stroke-width="2.6" fill="none" stroke-linecap="round"/>` + leafPair(60) +
        [[26, 31], [44, 26]].map(([x, y]) => `<path d="M${x} ${y} C${x - 7} ${y + 2} ${x - 6} ${y + 14} ${x} ${y + 16} C${x + 6} ${y + 14} ${x + 7} ${y + 2} ${x} ${y}Z" fill="#fff" stroke="${OUT}" stroke-width="1.5"/><path d="M${x - 2.5} ${y + 13} Q${x} ${y + 9} ${x + 2.5} ${y + 13}" fill="#bfe8c8" stroke="${OUT}" stroke-width="1"/><circle cx="${x}" cy="${y - 1}" r="1.6" fill="#8fd16f"/>`).join('') +
        `<path d="M8 62 h44" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity=".9"/><circle cx="12" cy="20" r="1.4" fill="#cfe8ff"/><circle cx="50" cy="44" r="1.2" fill="#cfe8ff"/>`;
    case 'poinsettia':
      return stem(26) + `<g transform="translate(30 32)">${[0, 60, 120, 180, 240, 300].map((a) => `<path d="M0 0 C-6 -8 -3 -18 0 -22 C3 -18 6 -8 0 0Z" transform="rotate(${a + 30})" fill="#6cbf5c" stroke="${OUT}" stroke-width="1.2"/>`).join('')}
        ${[0, 60, 120, 180, 240, 300].map((a) => `<path d="M0 0 C-6 -6 -4 -15 0 -18 C4 -15 6 -6 0 0Z" transform="rotate(${a})" fill="#e8384f" stroke="${OUT}" stroke-width="1.3"/><path d="M0 -3 V-14" transform="rotate(${a})" stroke="#c22a40" stroke-width="1"/>`).join('')}
        ${[[0, -2], [2.4, 1.4], [-2.4, 1.4]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="1.6" fill="#ffd86b" stroke="${OUT}" stroke-width=".8"/>`).join('')}</g>`;
    default:
      return '';
  }
}

// A flower on its own, for the Flower Inventory.
export function flowerSVG(id) {
  if (id === 'rainbow' || id === 'ruby' || id === 'aurora' || id === 'lotus') return `<svg viewBox="0 6 60 62" class="mut-${id}">${bloomSVG(id)}</svg>`; return `<svg viewBox="0 6 60 62">${bloomSVG(id)}</svg>`; }

function growingSVG(stage) {
  if (stage === 0) return `<path d="M30 66 V58" stroke="#6cbf5c" stroke-width="3" stroke-linecap="round"/><path d="M30 60 C26 56 22 58 22 54 C26 52 29 55 30 60Z M30 60 C34 56 38 58 38 54 C34 52 31 55 30 60Z" fill="#8fd16f" stroke="${OUT}" stroke-width="1.4"/>`;
  if (stage === 1) return stem(22) + leafPair(60) + leafPair(50);
  return stem(32) + leafPair(60) + leafPair(48) + `<ellipse cx="30" cy="32" rx="5" ry="7" fill="#9bd48a" stroke="${OUT}" stroke-width="1.6"/><path d="M27 30 Q30 24 33 30" fill="#ffc9d9" stroke="${OUT}" stroke-width="1.2"/>`;
}

// A flower that wilted: a bent brown stem, a drooping head and petals on the soil.
const WILTED = `<path d="M30 66 C30 52 31 44 36 38 C40 34 42 36 41 42" stroke="#a88a5a" stroke-width="3" fill="none" stroke-linecap="round"/>`
  + `<path d="M30 58 C25 55 21 58 20 62 C25 63 28 61 30 58Z" fill="#c4b07a" stroke="${OUT}" stroke-width="1.3"/><path d="M31 52 C35 50 39 52 40 56 C36 57 33 55 31 52Z" fill="#b9a46c" stroke="${OUT}" stroke-width="1.3"/>`
  + `<ellipse cx="41" cy="45" rx="4.5" ry="3.4" fill="#b98a6a" stroke="${OUT}" stroke-width="1.4"/><path d="M38 47 q-1 4 1 6 M42 48 q1 4 -1 6 M44 46 q3 3 2 6" stroke="#c9a07a" stroke-width="2" fill="none" stroke-linecap="round"/>`
  + `<ellipse cx="20" cy="66" rx="3" ry="1.4" fill="#d6a98c" stroke="${OUT}" stroke-width="1"/><ellipse cx="40" cy="67" rx="3" ry="1.4" fill="#d6a98c" stroke="${OUT}" stroke-width="1" transform="rotate(14 40 67)"/>`;

export function slotSVG(slot, g) {
  if (!slot || !slot.pot) {
    return `<svg viewBox="0 0 60 100"><ellipse cx="30" cy="92" rx="20" ry="6" fill="rgba(107,74,63,.18)" stroke="${OUT}" stroke-width="1.6" stroke-dasharray="4 3"/>
      <text x="30" y="80" text-anchor="middle" font-size="20" font-weight="800" fill="${OUT}" opacity=".45" font-family="Cherry Bomb One, sans-serif">+</text></svg>`;
  }
  const stage = stageOf(g);
  const plant = !slot.seed ? '' : stage === 3 ? (slot.wilt ? WILTED : bloomSVG(slot.mut || slot.seed)) : growingSVG(stage);
  const soil = slot.seed ? `<ellipse cx="30" cy="68" rx="16" ry="3" fill="#8a5a3a"/>` : '';
  return `<svg viewBox="0 0 60 100"><ellipse cx="30" cy="97" rx="18" ry="3" fill="rgba(107,74,63,.2)"/>${plant}${potSVG(slot.pot)}${soil}</svg>`;
}

export function potPreviewSVG(id) {
  return `<svg viewBox="0 0 60 100">${potSVG(id)}</svg>`;
}

export function seedPreviewSVG(id) {
  return `<svg viewBox="0 0 60 100">${bloomSVG(id)}${potSVG(SEEDS.find((x) => x.id === id)?.set === 'katrina' ? (id.endsWith('-blue') ? 'k-moon-blue' : 'k-moon') : 'terracotta')}</svg>`;
}
