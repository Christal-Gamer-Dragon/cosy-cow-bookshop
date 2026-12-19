// Pure economy formulas. No DOM here, so the pacing can be simulated outside the browser.
import { SHELVES, UPGRADES, UPGRADE_GROWTH, STAR_STEPS, FURNITURE, SETS, RESTOCK_MAX } from './data.js?v=202612192216';
import { seasonShelf, IN_DEMAND } from './seasonal.js?v=202612192216';
import { curioShopBonus } from './curiodata.js?v=202612192216';

export const TUNING = {
  arrivalSeconds: 34,      // seconds between cows at 1 star, before upgrades
  awayPerHour: 12.5,       // books sold per hour while you are away, at 1 star (about 12% of active play)
  churnCapSeconds: 43200,  // the Milk Churn holds 12 hours, plus 4 more for each Creamier Churn level
  saleHeartChance: 0.10,
  restockStep: 0.2,
  baseCapacity: 4,
};

export function starInfo(points) {
  let cur = STAR_STEPS[0];
  let next = null;
  for (let i = 0; i < STAR_STEPS.length; i++) {
    if (points >= STAR_STEPS[i].points) { cur = STAR_STEPS[i]; next = STAR_STEPS[i + 1] || null; }
  }
  return { stars: cur.stars, mult: cur.mult, next, cur };
}

export const isUnlocked = (s, id) => (id === 'toys' ? !!s.toyShelf : s.shelves[id] !== undefined);
export const unlockedShelves = (s) => SHELVES.filter((sh) => isUnlocked(s, sh.id));
export const nextLockedShelf = (s) => SHELVES.find((sh) => !isUnlocked(s, sh.id)) || null;

export function shelfPrice(s, id) {
  const sh = SHELVES.find((x) => x.id === id);
  // The season's favourite shelf sells for a little more (seasonal.js).
  return (sh.price + TUNING.restockStep * (s.shelves[id] || 0)) * (seasonShelf() === id ? 1 + IN_DEMAND : 1);
}

export function restockCost(s, id) {
  const lvl = s.shelves[id] || 0;
  if (lvl >= RESTOCK_MAX) return null;
  return Math.round(40 * Math.pow(1.35, lvl));
}

export function upgradeLevel(s, id) { return s.upgrades[id] || 0; }

export function upgradeCost(s, id) {
  const u = UPGRADES.find((x) => x.id === id);
  const lvl = upgradeLevel(s, id);
  if (lvl >= u.max) return null;
  return u.costs[lvl];
}

export function tipMult(s) { return 1 + 0.06 * upgradeLevel(s, 'tip'); }
export function secondBookChance(s) { return 0.05 * upgradeLevel(s, 'nook'); }
export function saleHeartChance(s) { return TUNING.saleHeartChance + 0.08 * upgradeLevel(s, 'fireplace'); }
// Bakery display case: a Coffee Rush prize for finishing café day 25. +5% on every sale.
export const BAKERY_DAY = 25;
export const hasBakery = (s) => ((s.games && s.games.cafe && s.games.cafe.day) || 1) > BAKERY_DAY;
export function bakeryMult(s) { return hasBakery(s) ? 1.05 : 1; }
// In the bookshop every paid wallpaper, floor and churn costs the same.
export const SHOP_LOOK_HEARTS = 30;
export const shopLookHearts = (item) => (item && item.hearts > 0 ? SHOP_LOOK_HEARTS : 0);
export function fireMult(s) { return (1 + 0.05 * upgradeLevel(s, 'fireplace')) * (s.toyShelf ? 1.1 : 1); }
export const TOY_SHELF_COST = 90000;
export function storyEvery(s) { return 720 - 120 * upgradeLevel(s, 'storytime'); }
export function storyGroup(s) { return 2 + 2 * upgradeLevel(s, 'storytime') + (built(s, 'library') ? 2 : 0); }
export function capacity(s) { return TUNING.baseCapacity + 2 * upgradeLevel(s, 'cushions') + (built(s, 'bookwing') ? 2 : 0); }

export function placedDecor(s) {
  // Pet beds out in the park, and furniture in your other homes, still count as decor.
  return [...(s.apartment.placed || []), ...Object.values(s.apartment.layouts || {}).flat(), ...((s.park && s.park.beds) || [])].filter((p) => {
    const f = FURNITURE.find((x) => x.id === p.id);
    return f && !f.starter && !p.scratch;
  });
}

export function completedSets(s) {
  const placedIds = new Set(placedDecor(s).map((p) => p.id));
  return SETS.filter((set) => FURNITURE.filter((f) => f.set === set.id).every((f) => placedIds.has(f.id)));
}

// Harvested flowers brighten the shop: +1% sales each, up to 8 (as when blooms stayed in their pots).
export function bloomedFlowers(s) {
  return Math.min(8, (s.garden && s.garden.harvested) || 0);
}

// Each Book Fair hosted adds 15% to every sale, forever.
export const FAIR_BONUS = 0.15;
export function fairMult(s) { return 1 + FAIR_BONUS * (s.fairs || 0); }
// The Book Fair stays locked for a new shop's first few days.
export const FAIR_MIN_DAYS = 5;
export function fairDaysLeft(s, now = Date.now()) {
  const start = s.createdAt || now;
  return Math.max(0, Math.ceil(FAIR_MIN_DAYS - (now - start) / 86400000));
}
export function canHostFair(s) { return !nextLockedShelf(s) && starInfo(s.reviewPoints).stars >= 5 && fairDaysLeft(s) === 0; }

// Town links: a pet keeping you company in the bookshop (+5%) and fresh flowers in the counter vase
// (+10% for a bouquet, +5% for a single stem) brighten every sale.
export const SHOP_PET_BONUS = 0.05;
export const hasShopPet = (s) => Object.values(s.pets || {}).some((p) => p && p.id);
export const vaseFresh = (s, now = Date.now()) => !!(s.links && s.links.vase && s.links.vase.until > now);
// Bakery power-ups and finished town projects.
export const buffOn = (s, key, now = Date.now()) => !!(s.buffs && s.buffs[key] > now);
export const built = (s, id) => !!(s.town && s.town.built && s.town.built[id]);
// Town project bonuses to sales: the fountain lifts every shop, the library books, the bandstand flowers, pets and knits.
export function townSales(s, place) {
  let m = 1 + (built(s, 'fountain') ? 0.05 : 0);
  if (place === 'books' && built(s, 'library')) m += 0.1;
  // Book club rare editions: books sell 1% more for each one on the rare shelf.
  if (place === 'books' && s.club && s.club.rare) m += 0.01 * Object.keys(s.club.rare).length;
  // The Cow Collector rosette, for filling in the whole Cow book.
  if (place === 'books' && s.cowbook && s.cowbook.done) m += 0.03;
  if ((place === 'flowers' || place === 'pets' || place === 'yarn' || place === 'market') && built(s, 'bandstand')) m += 0.1;
  // The grand buildings, worth millions each.
  if (built(s, 'theatre')) m += 0.05;
  if (place === 'books' && built(s, 'bookwing')) m += 0.1;
  if ((place === 'flowers' || place === 'market') && built(s, 'glasshouse')) m += 0.15;
  if (built(s, 'wheel')) m += 0.05;
  if (built(s, 'hall')) m += 0.1;
  return m;
}
export function linkMult(s, now = Date.now()) {
  return 1 + (hasShopPet(s) ? SHOP_PET_BONUS : 0) + (vaseFresh(s, now) ? s.links.vase.bonus || 0 : 0) + (buffOn(s, 'shopSales', now) ? 0.15 : 0) + (townSales(s, 'books') - 1);
}

export function decorMult(s) {
  return 1 + 0.01 * placedDecor(s).length + 0.05 * completedSets(s).length + 0.01 * bloomedFlowers(s) + curioShopBonus(s);
}

// Average money from one cow's visit, including tips, second books and decor.
export function avgSale(s) {
  const shelves = unlockedShelves(s);
  const mean = shelves.reduce((a, sh) => a + shelfPrice(s, sh.id), 0) / shelves.length;
  return mean * tipMult(s) * fireMult(s) * bakeryMult(s) * (1 + secondBookChance(s)) * decorMult(s) * fairMult(s) * linkMult(s);
}

export function arrivalSeconds(s) {
  const star = starInfo(s.reviewPoints);
  return TUNING.arrivalSeconds / (star.mult * (1 + 0.10 * upgradeLevel(s, 'bell')));
}

export function awayBooksPerHour(s) {
  const star = starInfo(s.reviewPoints);
  return TUNING.awayPerHour * star.mult * (1 + 0.5 * upgradeLevel(s, 'churn') + (built(s, 'clock') ? 0.15 : 0) + (built(s, 'wheel') ? 0.15 : 0)); // up to about 30% of active play (32% with the clock tower)
}

// How long the Milk Churn keeps filling while you are away: 12 hours, up to 24 with the Creamier Churn.
export function churnCap(s) { return TUNING.churnCapSeconds + 4 * 3600 * upgradeLevel(s, 'churn') + (built(s, 'clock') ? 4 * 3600 : 0); }
export const churnCapHours = (s) => Math.round(churnCap(s) / 3600);

export function churnMoneyPerSecond(s) { return (awayBooksPerHour(s) / 3600) * avgSale(s); }

export function activeMoneyPerMinute(s) { return (60 / arrivalSeconds(s)) * avgSale(s); }

// The garden grows with the bookshop, like the tea house, the Woolly Nook and the market: flowers sell for
// more as the shop earns more, so every pot stays worth planting. 1 until the bookshop makes about
// $1,000 an hour.
// Every side shop (tea house, Woolly Nook, market, bakery, toy store) grows the same way, a little more
// gently than the bookshop itself (the 0.9 power), so a very big shop doesn't flood you with coins.
export const shopScale = (s) => Math.max(1, (activeMoneyPerMinute(s) * 60 * 0.2) / 200) ** 0.9;
export const gardenScale = shopScale;
// Seeds rise more gently than flowers (the square root of the same growth), so a big shop never makes
// seeds feel scary, and each pot earns a little more as the shop grows.
export const seedScale = (s) => Math.sqrt(gardenScale(s));
export const seedCost = (s, sd) => (sd && sd.price ? Math.max(1, Math.round(sd.price * seedScale(s))) : 0);
export const flowerValue = (s, sd) => (sd ? sd.value * gardenScale(s) : 0);

// Advance the Milk Churn by dt seconds. It fills in real time, up to the churn's cap since the last collect.
// Away sales only count while you are away (away = true): while you play, the cows pay in person,
// so the clock and the hourly hearts tick on but no extra money is added.
export function fillChurn(s, dt, away = true) {
  const room = Math.max(0, churnCap(s) - s.churn.secs);
  const t = Math.min(room, Math.max(0, dt));
  if (t <= 0) return 0;
  const before = s.churn.secs;
  s.churn.secs += t;
  if (away) {
    s.churn.money += churnMoneyPerSecond(s) * t;
    s.churn.books += (awayBooksPerHour(s) / 3600) * t;
  }
  // 1 heart per full hour of filling
  s.churn.hearts += Math.floor(s.churn.secs / 3600) - Math.floor(before / 3600);
  return t;
}

export function curiousInterval(s) {
  const base = 300 + Math.random() * 300; // 5 to 10 minutes
  return base * (1 - 0.15 * upgradeLevel(s, 'glasses'));
}

// Tricky requests pay 2.5x coins and more hearts for a perfect pick.
export const TRICKY_MULT = 2.5;
export function recommendationReward(s, quality, mode = 'cosy') {
  const fiveMin = activeMoneyPerMinute(s) * 3 * (1 + 0.3 * upgradeLevel(s, 'glasses'));
  if (quality === 'perfect' && mode === 'tricky') return { money: fiveMin * TRICKY_MULT, hearts: 8, points: 15 };
  if (quality === 'perfect') return { money: fiveMin, hearts: 5, points: 10 };
  if (quality === 'close') return { money: fiveMin / 2, hearts: 2, points: 4 };
  return { money: fiveMin / 10, hearts: 1, points: 1 };
}

export const REVIEW = { pat: 1, shelf: 25, upgrade: 5, restock: 3, decor: 5, collect: 10 };
