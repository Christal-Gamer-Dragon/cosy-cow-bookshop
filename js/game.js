// The live game: current state plus the actions that change it.
import { giveTokens } from './festcal.js?v=202612290234';
import * as E from './economy.js?v=202612290234';
import { SHELVES, UPGRADES, FURNITURE, WALLPAPERS, FLOORS, SETS, RARE_COWS } from './data.js?v=202612290234';
import { TIERS, RARE_PRIZES, KEEPSAKES } from './rarecows.js?v=202612290234';
import { saveNow, safetyBackup } from './save.js?v=202612290234';
import { POTS, SEEDS, SLOT_COSTS, BLOOM_REWARD, growth, FERTILIZERS, growMs, seedUnlocked, GARDEN_UPS, upCost, gardenLvl, fertKey, mutationChance, weatherToday, SUN_LOVERS, canTend, tendBoost, PACKETS, BOOK_SECTIONS, BOOK_CORE, bookSeen, colourChance, seasonOK, seasonNow, slotOpen, ensureGhSlots, GH_FIRST, isGh, zoneOf, harvestMult, offSeason, OFF_SLOW, OFF_WILT } from './garden.js?v=202612290234';
import { cropOf, cropUnlocked, cropSeasonOK } from './crops.js?v=202612290234';
import { toast, confetti, money, burstAt } from './ui.js?v=202612290234';
import { play } from './audio.js?v=202612290234';
import { floralOpen } from './floral.js?v=202612290234';
import { tidyBonus } from './chores.js?v=202612290234';

export const G = {
  state: null,
  dirty: 0,          // changes since the last cloud save
  listeners: new Set(),
};

export function onChange(fn) { G.listeners.add(fn); }
export function changed(what = 'all') {
  G.dirty++;
  for (const fn of G.listeners) fn(what);
}

export function save() {
  if (!G.state) return;
  try { saveNow(G.state); } catch (e) { console.warn('Save failed', e); }
}

const today = () => new Date().toDateString();

export function addReview(points, why) {
  const s = G.state;
  const before = E.starInfo(s.reviewPoints).stars;
  s.reviewPoints += points;
  const after = E.starInfo(s.reviewPoints).stars;
  if (after > before) {
    confetti(80); burstAt(null, 'star', 18);
    play('yay');
    toast(`The Dairy Tale is now a <b>${after}-star</b> shop! More cows will visit.`, 4200);
    save();
  }
  changed('stars');
}

export function dayKey(t = Date.now()) {
  const d = new Date(t);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

// Per-day counts (books, cows, hearts) for the stats screen. Kept for about 400 days.
export function bumpDay(field, n = 1) {
  const s = G.state;
  if (!s.dayStats) s.dayStats = {};
  const k = dayKey();
  const d = s.dayStats[k] || (s.dayStats[k] = { books: 0, cows: 0, hearts: 0 });
  d[field] = (d[field] || 0) + n;
  const keys = Object.keys(s.dayStats);
  if (keys.length > 400) { keys.sort(); while (keys.length > 400) delete s.dayStats[keys.shift()]; }
}

export function earn(amount) {
  const s = G.state;
  s.money += amount;
  s.totals.earned += amount;
  const k = dayKey();
  s.daily[k] = (s.daily[k] || 0) + amount;
  const keys = Object.keys(s.daily).sort();
  while (keys.length > 400) delete s.daily[keys.shift()];
}

// A cow pays for its book(s) into the Milk Churn. Returns { amount, heart, books }.
export function sale(shelfId, extraTip = 0) {
  const s = G.state;
  let amount = E.shelfPrice(s, shelfId) * E.tipMult(s) * E.fireMult(s) * E.bakeryMult(s) * E.decorMult(s) * E.fairMult(s) * E.linkMult(s);
  let books = 1;
  if (Math.random() < E.secondBookChance(s)) { amount *= 2; books = 2; }
  amount += extraTip;
  // Every sale's money goes into the Milk Churn. Tap the churn to collect it as coins.
  // Shop sales always fit; the churn's time limit only stops the away-time filling.
  s.churn.money += amount;
  s.totals.sales += books;
  s.totals.cows += 1;
  bumpDay('books', books);
  bumpDay('cows');
  s.totals.byShelf[shelfId] = (s.totals.byShelf[shelfId] || 0) + books;
  const heart = Math.random() < E.saleHeartChance(s);
  if (heart) s.hearts += 1;
  giveTokens(s, 1, 0.06); // festival tokens, when a festival is on
  changed('money');
  return { amount, heart, books };
}

export const PAT_HEARTS_PER_DAY = 60;
export function pat() {
  const s = G.state;
  if (s.patsToday.day !== today()) s.patsToday = { day: today(), count: 0 };
  s.patsToday.count += 1;
  s.totals.pats += 1;
  // The first 60 pats each day give 2 hearts, the next 60 give 1, then pats are just for love.
  const c = s.patsToday.count;
  let heart = c <= PAT_HEARTS_PER_DAY ? 2 : c <= PAT_HEARTS_PER_DAY * 2 ? 1 : 0;
  // Strawberry milk bread from the bakery, and the fountain square's ducks (every 5th pat).
  if (heart && E.buffOn(s, 'patHeart')) heart += 1;
  if (E.built(s, 'fountain') && s.totals.pats % 5 === 0) heart += 1;
  s.hearts += heart;
  if (s.patsToday.count <= 30) addReview(E.REVIEW.pat);
  changed('hearts');
  return heart;
}

// Patting a Rare or Legendary cow: bonus hearts every time, her own wallpaper or floor the first time,
// and her keepsake decoration (Legendary: right away; Rare: a 30% chance on later pats).
export function patRare(id) {
  const s = G.state;
  const cow = RARE_COWS.find((r) => r.id === id);
  if (!cow) return null;
  const tier = TIERS[cow.tier] || TIERS.rare;
  if (!s.rarePats) s.rarePats = {};
  const first = !s.rarePats[id];
  s.rarePats[id] = (s.rarePats[id] || 0) + 1;
  s.hearts += tier.patHearts;
  const out = { hearts: tier.patHearts, tier: cow.tier, surface: null, keepsake: null };
  const prize = RARE_PRIZES[id];
  if (prize) {
    const key = prize.kind === 'wall' ? 'ownedWalls' : 'ownedFloors';
    if (!s.apartment[key].includes(prize.id)) { s.apartment[key].push(prize.id); out.surface = prize; }
  }
  const kp = KEEPSAKES.find((k) => k.keepsake === id);
  const legendary = cow.tier === 'legendary';
  if (kp && !s.apartment.owned[kp.id] && (legendary || (!first && Math.random() < tier.keepsake))) {
    s.apartment.owned[kp.id] = 1;
    if (!s.secrets) s.secrets = {};
    if (!s.secrets.keepsakes) s.secrets.keepsakes = Date.now();
    out.keepsake = kp;
  }
  save();
  changed('hearts');
  changed('apartment');
  return out;
}

export function giftPU(n) { const g = G.state.games; g.matchPU = g.matchPU || { bomb: 1, pin: 1, whisk: 0, moves: 0 }; for (const k of ['bomb', 'pin', 'whisk', 'moves']) g.matchPU[k] = (g.matchPU[k] || 0) + n; }
export function buyToyShelf() {
  const s = G.state;
  if (s.toyShelf || E.nextLockedShelf(s) || s.money < E.TOY_SHELF_COST) return false;
  s.money -= E.TOY_SHELF_COST; s.toyShelf = true;
  const a = s.apartment; for (const id of ['toy-chest', 'toy-horse']) a.owned[id] = Math.max(1, a.owned[id] || 0);
  if (!a.ownedWalls.includes('toy-blocks')) a.ownedWalls.push('toy-blocks'); if (!a.ownedFloors.includes('toy-playmat')) a.ownedFloors.push('toy-playmat');
  giftPU(2); play('yay'); confetti(60);
  toast('<b>Toy Shelf</b> open! Sales +10%, Toybox Cow visits, and new toy furniture, wallpaper and floor are in your apartment. Tap the shelf to meet Tinker and run your little toy store.', 5200);
  save(); changed('money'); return true;
}
export function unlockShelf(id) {
  const s = G.state;
  const sh = SHELVES.find((x) => x.id === id);
  if (!sh || E.isUnlocked(s, id) || s.money < sh.cost) return false;
  s.money -= sh.cost;
  s.shelves[id] = 0;
  play('yay');
  confetti(40);
  giftPU(1);
  toast(`New shelf: <b>${sh.name}</b>! Free Cake Match power-ups added.`);
  addReview(E.REVIEW.shelf);
  save();
  changed('shelves');
  return true;
}

export function restock(id) {
  const s = G.state;
  const c = E.restockCost(s, id);
  if (c == null || s.money < c) return false;
  s.money -= c;
  s.shelves[id] += 1;
  play('coin');
  addReview(E.REVIEW.restock);
  changed('shelves');
  return true;
}

export function buyUpgrade(id) {
  const s = G.state;
  const c = E.upgradeCost(s, id);
  if (c == null || s.money < c) return false;
  s.money -= c;
  s.upgrades[id] = (s.upgrades[id] || 0) + 1;
  play('coin');
  const u = UPGRADES.find((x) => x.id === id);
  const l = s.upgrades[id];
  toast(l === 1 ? `<b>${u.name}</b> moved into your shop!` : l >= u.max ? `<b>${u.name}</b> is maxed! ★` : `<b>${u.name}</b> level ${l}!`);
  addReview(E.REVIEW.upgrade);
  save();
  changed('upgrades');
  return true;
}

// Catch the Milk Churn up after time away (or a long pause).
export function catchUp(seconds, away = true) {
  return E.fillChurn(G.state, seconds, away);
}

export function collectChurn() {
  const s = G.state;
  const c = s.churn;
  if (c.money < 0.5 && c.hearts < 1) return null;
  const got = { money: c.money, hearts: c.hearts, books: Math.floor(c.books), secs: c.secs };
  earn(c.money);
  s.hearts += c.hearts;
  s.totals.sales += Math.floor(c.books);
  got.tokens = giveTokens(s, Math.min(15, Math.floor(c.books / 25)));
  const now = Date.now();
  s.churn = { secs: 0, money: 0, books: 0, hearts: 0, lastCollect: now, lastRewardedCollect: c.lastRewardedCollect };
  if (now - (c.lastRewardedCollect || 0) >= 12 * 3600 * 1000) {
    s.churn.lastRewardedCollect = now;
    addReview(E.REVIEW.collect);
  }
  play('coin');
  save();
  changed('money');
  return got;
}

export function recommend(quality, mode = 'cosy') {
  const s = G.state;
  const r = E.recommendationReward(s, quality, mode);
  earn(r.money);
  s.hearts += r.hearts;
  s.totals.recs += 1;
  if (quality === 'perfect') s.totals.perfect += 1;
  addReview(r.points);
  save();
  changed('money');
  return r;
}

export function meetCow(id) {
  const s = G.state;
  const first = !s.cowsMet[id];
  s.cowsMet[id] = (s.cowsMet[id] || 0) + 1;
  return first;
}

// ---------- apartment ----------
export function buyFurniture(id) {
  const s = G.state;
  const f = FURNITURE.find((x) => x.id === id);
  if (!f || s.hearts < f.hearts || !floralOpen(s, f)) return false;
  if (f.once && s.apartment.owned[id]) return false;
  s.hearts -= f.hearts;
  s.apartment.owned[id] = (s.apartment.owned[id] || 0) + 1;
  play('coin');
  save();
  changed('apartment');
  return true;
}

export function storageCount(id) {
  const a = G.state.apartment;
  // Pet beds put out in the park are not in Storage either.
  const inPark = ((G.state.park && G.state.park.beds) || []).filter((b) => b.id === id).length;
  // Furniture left standing in your other homes is not in Storage either.
  const away = Object.values(a.layouts || {}).reduce((n, l) => n + l.filter((p) => p.id === id).length, 0);
  return (a.owned[id] || 0) - a.placed.filter((p) => p.id === id).length - inPark - away;
}

export function placeItem(id, x, y) {
  const a = G.state.apartment;
  if (storageCount(id) <= 0) return null;
  const setsBefore = E.completedSets(G.state).map((x) => x.id);
  const item = { uid: a.nextUid++, id, x, y, flip: false };
  a.placed.push(item);
  if (!a.reviewed[id]) { a.reviewed[id] = true; addReview(E.REVIEW.decor); }
  const setsAfter = E.completedSets(G.state);
  for (const set of setsAfter) {
    if (!setsBefore.includes(set.id)) {
      confetti(70); play('yay');
      toast(`You completed the <b>${set.name}</b>! Earnings up 5%.`, 4000);
    }
  }
  save();
  changed('apartment');
  return item;
}

export function storeItem(uid) {
  const a = G.state.apartment;
  a.placed = a.placed.filter((p) => p.uid !== uid);
  save();
  changed('apartment');
}

export function buyShopStyle(kind, id, list) {
  const s = G.state;
  const key = kind === 'churn' ? 'ownedChurns' : 'ownedCounters';
  const item = list[id];
  if (!item) return false;
  const owned = s.shopLook[key] || (s.shopLook[key] = []);
  if (!owned.includes(id)) {
    // Counters cost coins, churns cost hearts.
    const coins = kind === 'counter';
    const cost = coins ? item.price || 0 : E.shopLookHearts(item);
    if ((coins ? s.money : s.hearts) < cost) return false;
    if (coins) s.money -= cost; else s.hearts -= cost;
    owned.push(id);
    play('coin');
    changed(coins ? 'money' : 'hearts');
  }
  s.shopLook[kind] = id;
  save();
  return true;
}

export function buySurface(kind, id, where = 'room') {
  const s = G.state;
  const list = kind === 'wall' ? WALLPAPERS : FLOORS;
  const ownedKey = kind === 'wall' ? 'ownedWalls' : 'ownedFloors';
  const item = list.find((x) => x.id === id);
  if (!item) return false;
  if ((item.fair || item.rareCow || item.spirit || item.dzprize || item.petPrize || item.sweet || !floralOpen(s, item)) && !s.apartment[ownedKey].includes(id)) return false;
  if (!s.apartment[ownedKey].includes(id)) {
    const cost = where === 'shop' ? E.shopLookHearts(item) : item.hearts;
    if (s.hearts < cost) return false;
    s.hearts -= cost;
    s.apartment[ownedKey].push(id);
    play('coin');
  }
  if (where === 'shop') s.shopLook[kind === 'wall' ? 'wall' : 'floor'] = id;
  else s.apartment[kind === 'wall' ? 'wallpaper' : 'floor'] = id;
  save();
  changed('apartment');
  return true;
}

// Book Fair: sell off the stock for a fresh start with a permanent bonus.
// Money, shelves, restocks and upgrades reset. Stars, hearts, home, patio, decor, cows and games all stay.
export const FAIR_PRIZES = { 1: ['wall', 'fair-bunting'], 2: ['floor', 'fair-ribbon'], 3: ['wall', 'fair-stars'] };
export function hostBookFair() {
  const s = G.state;
  if (!E.canHostFair(s)) return null;
  safetyBackup(s, 'Before Book Fair ' + ((s.fairs || 0) + 1));
  s.fairs = (s.fairs || 0) + 1;
  s.money = 0;
  s.shelves = { picture: 0 };
  s.upgrades = {};
  // The everyday Cowlection starts over, so every cow is a new friend again. Rare cows and dress-up guests stay found, and stickers stay.
  const rareIds = new Set(RARE_COWS.map((r) => r.id));
  s.cowsMet = Object.fromEntries(Object.entries(s.cowsMet || {}).filter(([id]) => rareIds.has(id) || id.startsWith('dg-')));
  s.churn.money = 0; s.churn.books = 0;
  const hearts = 40 + 10 * s.fairs;
  s.hearts += hearts;
  const prize = FAIR_PRIZES[s.fairs] || null;
  if (prize) {
    const key = prize[0] === 'wall' ? 'ownedWalls' : 'ownedFloors';
    if (!s.apartment[key].includes(prize[1])) s.apartment[key].push(prize[1]);
  }
  addReview(300);
  play('yay');
  save();
  changed('all');
  return { fairs: s.fairs, hearts, prize };
}

export function replaceState(next, label) {
  if (G.state) safetyBackup(G.state, label || 'Before restore');
  next.lastSeen = Date.now();
  G.state = next;
  save();
  changed('all');
}

export { E, SHELVES, UPGRADES, SETS, money };

// ---------- patio garden ----------
function spend(amount) {
  const s = G.state;
  if (s.money < amount) return false;
  s.money -= amount;
  return true;
}

// k is the spot number (0 to 15), and only the next spot in order can open.
export function unlockSlot(k) {
  const p = G.state.patio;
  if (k !== p.unlocked || k >= SLOT_COSTS.length || !spend(SLOT_COSTS[k])) return false;
  p.unlocked += 1;
  play('yay');
  save(); changed('patio');
  return true;
}

export function swapSlots(i, j) {
  const s = G.state; const sl = s.patio.slots;
  if (i === j || zoneOf(i) !== zoneOf(j) || !slotOpen(s, i) || !slotOpen(s, j) || !sl[i] || !sl[i].pot) return false;
  [sl[i], sl[j]] = [sl[j], sl[i]]; play('pat'); save(); changed('patio'); return true;
}
export function repot(i, potId) {
  const sl = G.state.patio.slots[i]; const pot = POTS.find((x) => x.id === potId);
  if (!sl || !sl.pot || !pot || sl.pot === potId || (pot.book && !G.state.garden.book.all) || !spend(pot.price)) return false;
  sl.pot = potId; play('coin'); save(); changed('patio'); return true;
}
export function buyPot(i, potId) {
  const p = G.state.patio;
  const pot = POTS.find((x) => x.id === potId);
  if (pot && pot.book && !G.state.garden.book.all) return false;
  if (!pot || !slotOpen(G.state, i) || (p.slots[i] && p.slots[i].pot) || !spend(pot.price)) return false;
  p.slots[i] = { pot: potId, seed: null, planted: 0, watered: false };
  play('coin');
  addReview(E.REVIEW.decor);
  save(); changed('patio');
  return true;
}

export function plantSeed(i, seedId) {
  const slot = G.state.patio.slots[i];
  const seed = SEEDS.find((x) => x.id === seedId) || cropOf(seedId);
  const free = (G.state.garden.seeds || {})[seedId] > 0;
  const open = seed && (seed.crop ? cropUnlocked(G.state, seed) && cropSeasonOK(G.state, seed) : seedUnlocked(G.state, seed) && seasonOK(G.state, seed));
  if (!seed || seed.mutant || !slot || slot.seed || !open || (!free && !spend(E.seedCost(G.state, seed)))) return false;
  if (free) G.state.garden.seeds[seedId] -= 1;
  const off = offSeason(seed);
  Object.assign(slot, { offSeason: off, wilt: off && Math.random() < OFF_WILT });
  Object.assign(slot, { seed: seedId, planted: Date.now(), watered: false, rewarded: false, fertSpeed: false, fertBoost: false, fertPollen: false, fertRainbow: false, fertRuby: false, mut: null, rolled: false, fertDust: false, rainWatered: false, tended: 0, chore: null, choreHits: 0, chores: 0, rain: weatherToday() === 'rainy', gs: (1 - 0.08 * gardenLvl(G.state, 'sunny')) * (E.built(G.state, 'glasshouse') ? 0.9 : 1) * (gardenLvl(G.state, 'glass') >= 3 && ['fall', 'winter'].includes(seasonNow()) ? 0.85 : 1) * (off ? OFF_SLOW : 1) });
  play('pat');
  save(); changed('patio');
  return true;
}

export function waterPlant(i) {
  const slot = G.state.patio.slots[i];
  if (!slot || !slot.seed || slot.watered || growth(slot) >= 1) return false;
  // Keep the progress fraction the same, then shorten what is left by a quarter.
  const g = growth(slot);
  slot.watered = true;
  slot.planted = Date.now() - g * growMs(slot);
  play('tap');
  save(); changed('patio');
  return true;
}

// Fertilizer: speed keeps the progress made so far and halves what is left; boost doubles the sale price.
export function fertilize(i, id) {
  const s = G.state;
  const slot = s.patio.slots[i];
  const f = FERTILIZERS.find((x) => x.id === id);
  if (!f || !slot || !slot.seed || growth(slot) >= 1) return false;
  const key = fertKey(id);
  const sup = s.garden.supply;
  if (slot[key] || !(sup[id] > 0)) return false;
  sup[id] -= 1;
  const g = growth(slot);
  slot[key] = true;
  if (id === 'speed') slot.planted = Date.now() - g * growMs(slot);
  play('pat');
  save(); changed('patio');
  return true;
}

// Buy one fertilizer into the supply.
export function buyFert(id) {
  const s = G.state;
  const f = FERTILIZERS.find((x) => x.id === id);
  if (!f || !spend(f.price)) return false;
  s.garden.supply[id] = (s.garden.supply[id] || 0) + 1;
  play('coin');
  save(); changed('patio'); changed('money');
  return true;
}

// Cross-pollination is rolled once, the first time a grown flower is seen. Returns new mutations.
export function settleMutations() {
  const s = G.state; const out = [];
  s.patio.slots.forEach((slot, i) => {
    if (!slot || !slot.seed || slot.rolled || growth(slot) < 1) return;
    if (cropOf(slot.seed) || slot.wilt) { slot.rolled = true; return; }
    const m = mutationChance(s, i);
    slot.rolled = true;
    // A partner flower next door may turn it a rare colour; otherwise the usual Rainbow or Ruby roll.
    const col = colourChance(s, i);
    if (col && Math.random() < col.chance) { slot.mut = col.id; s.garden.colours = (s.garden.colours || 0) + 1; out.push({ i, id: col.id, colour: true }); return; }
    if (Math.random() < m.chance) { slot.mut = Math.random() < m.ruby ? 'ruby' : 'rainbow'; s.garden.mutations = (s.garden.mutations || 0) + 1; out.push({ i, id: slot.mut }); }
  });
  if (out.length) save();
  return out;
}

// Harvest a grown pot into the Flower Inventory. The pot empties, ready to plant again.
// Returns { n, id, bonus } where bonus is a lucky rare flower id (or null).
export function harvest(i) {
  const s = G.state;
  const slot = s.patio.slots[i];
  if (!slot || !slot.seed || growth(slot) < 1) return null;
  if (cropOf(slot.seed)) return harvestCrop(s, slot, harvestMult(i));
  // A wilted out-of-season flower: clearing the pot gives nothing, and the pot is ready again.
  if (slot.wilt) {
    const id = slot.seed;
    s.garden.wilted = (s.garden.wilted || 0) + 1;
    Object.assign(slot, { seed: null, planted: 0, watered: false, rewarded: false, fertSpeed: false, fertBoost: false, fertPollen: false, fertRainbow: false, fertRuby: false, mut: null, rolled: false, gs: 1, fertDust: false, tended: 0, chore: null, choreHits: 0, chores: 0, rain: false, offSeason: false, wilt: false });
    play('tap');
    save(); changed('patio');
    return { id, n: 0, wilted: true };
  }
  const sun = weatherToday() === 'sunny' && SUN_LOVERS.includes(slot.seed) && Math.random() < 0.35 ? 1 : 0;
  const n = (1 + gardenLvl(s, 'bumper') + (slot.fertBoost ? 1 : 0) + sun + tidyBonus(slot)) * harvestMult(i);
  settleMutations();
  giveTokens(s, 1);
  const g = s.garden;
  g.grown[slot.mut || slot.seed] = (g.grown[slot.mut || slot.seed] || 0) + 1;
  g.weathers[weatherToday()] = (g.weathers[weatherToday()] || 0) + 1;
  const id = slot.seed;
  const inv = s.garden.inv;
  // A cross-pollinated pot gives one mutated flower; any extra flowers are the normal kind.
  if (slot.mut) { inv[slot.mut] = (inv[slot.mut] || 0) + 1; if (n > 1) inv[id] = (inv[id] || 0) + n - 1; }
  else inv[id] = (inv[id] || 0) + n;
  const mut = slot.mut || null;
  let bonus = null;
  if (Math.random() < 0.04 * gardenLvl(s, 'lucky')) {
    const pool = SEEDS.filter((x) => x.rarity === 'rare' && seedUnlocked(s, x));
    bonus = seedUnlocked(s, SEEDS.find((x) => x.id === 'moonbloom')) && Math.random() < 0.2 ? 'moonbloom' : pool[Math.floor(Math.random() * pool.length)].id;
    inv[bonus] = (inv[bonus] || 0) + 1;
  }
  s.garden.harvested += n + (bonus ? 1 : 0);
  if (!slot.rewarded) { s.hearts += BLOOM_REWARD.hearts; addReview(BLOOM_REWARD.points); }
  Object.assign(slot, { seed: null, planted: 0, watered: false, rewarded: false, fertSpeed: false, fertBoost: false, fertPollen: false, fertRainbow: false, fertRuby: false, mut: null, rolled: false, gs: 1 });
  Object.assign(slot, { fertDust: false, tended: 0, chore: null, choreHits: 0, chores: 0, rain: false, offSeason: false, wilt: false });
  const book = checkBook(s);
  play('yay'); confetti(bonus || mut ? 70 : 25);
  save(); changed('patio'); changed('hearts');
  return { n, id, bonus, mut, sun, book };
}

// Fruit and veggies go into the produce basket, to sell at the Farmers Market.
// A harvest gives the crop's yield, plus Bumper crop and Bloom-boost, plus one more on a sunny day (35%).
function harvestCrop(s, slot, mult = 1) {
  const c = cropOf(slot.seed);
  const sun = weatherToday() === 'sunny' && Math.random() < 0.35 ? 1 : 0;
  const n = (c.yield + gardenLvl(s, 'bumper') + (slot.fertBoost ? 1 : 0) + sun + tidyBonus(slot)) * mult;
  const m = s.market || (s.market = {});
  m.inv = m.inv || {}; m.grown = m.grown || {};
  m.inv[c.id] = (m.inv[c.id] || 0) + n;
  m.grown[c.id] = (m.grown[c.id] || 0) + n;
  giveTokens(s, 1);
  s.garden.weathers[weatherToday()] = (s.garden.weathers[weatherToday()] || 0) + 1;
  if (!slot.rewarded) { s.hearts += BLOOM_REWARD.hearts; addReview(BLOOM_REWARD.points); }
  Object.assign(slot, { seed: null, planted: 0, watered: false, rewarded: false, fertSpeed: false, fertBoost: false, fertPollen: false, fertRainbow: false, fertRuby: false, mut: null, rolled: false, gs: 1, fertDust: false, tended: 0, chore: null, choreHits: 0, chores: 0, rain: false });
  play('yay'); confetti(25);
  save(); changed('patio'); changed('hearts');
  return { n, id: c.id, crop: true, sun, bonus: null, mut: null, book: [] };
}

// Rainy (or snowy) days water every growing plant that has not been watered yet.
export function rainWater(now = Date.now()) {
  if (weatherToday(now) !== 'rainy') return 0;
  let n = 0;
  for (const slot of G.state.patio.slots) {
    if (!slot || !slot.seed || slot.watered || growth(slot, now) >= 1) continue;
    const g = growth(slot, now);
    slot.watered = true; slot.rainWatered = true;
    slot.planted = now - g * growMs(slot);
    n += 1;
  }
  if (n) { G.state.garden.rainWaters = (G.state.garden.rainWaters || 0) + n; save(); changed('patio'); }
  return n;
}

// Tap a growing plant: it jumps ahead a little, then needs a rest before the next tend.
export function tend(i) {
  const s = G.state; const slot = s.patio.slots[i];
  if (!canTend(s, slot)) return false;
  const g = growth(slot);
  slot.planted = Date.now() - Math.min(1, g + tendBoost(s)) * growMs(slot);
  slot.tended = Date.now();
  s.garden.tends += 1;
  play('tap'); save(); changed('patio');
  return true;
}

export function buyPacket(id) {
  const p = PACKETS.find((x) => x.id === id);
  if (!p || !spend(p.price)) return false;
  G.state.garden.packets[id] = (G.state.garden.packets[id] || 0) + 1;
  play('coin'); save(); changed('patio'); changed('money');
  return true;
}
// A mystery packet becomes a free seed of a rare or legendary flower you can grow.
export function openMystery() {
  const s = G.state; const pk = s.garden.packets;
  if (!(pk.mystery > 0)) return null;
  // A tiny 3% chance of a mythic seed (once mythics are unlocked); otherwise any rare or legendary seed you could grow.
  const mythic = SEEDS.filter((x) => x.rarity === 'mythic' && seedUnlocked(s, x));
  const pool = SEEDS.filter((x) => !x.mutant && (x.rarity === 'rare' || x.rarity === 'legendary') && seedUnlocked(s, x));
  const sd = mythic.length && Math.random() < 0.03 ? mythic[Math.floor(Math.random() * mythic.length)] : pool[Math.floor(Math.random() * pool.length)];
  pk.mystery -= 1; s.garden.opened += 1;
  s.garden.seeds[sd.id] = (s.garden.seeds[sd.id] || 0) + 1;
  play('yay'); save(); changed('patio');
  return sd;
}
export function dustPlant(i) {
  const s = G.state; const slot = s.patio.slots[i]; const pk = s.garden.packets;
  if (!slot || !slot.seed || slot.fertDust || growth(slot) >= 1 || !(pk.dust > 0)) return false;
  pk.dust -= 1; slot.fertDust = true;
  play('pat'); save(); changed('patio');
  return true;
}
// Garden critters: a visit gives +1% cross-pollination for 10 minutes; tapping one gives a small treat.
export function critterArrives() { G.state.garden.critterUntil = Date.now() + 10 * 60000; save(); }
export function critterTap() {
  const s = G.state;
  s.garden.critters += 1;
  const coins = Math.max(15, Math.round(E.activeMoneyPerMinute(s)));
  earn(coins); s.hearts += 2;
  play('yay'); save(); changed('money'); changed('hearts');
  return coins;
}
// Collection Book: finishing a section gives hearts and a mystery packet; the whole book gives the golden pot.
export function checkBook(s) {
  const b = s.garden.book; const out = [];
  for (const [r, name] of BOOK_SECTIONS) {
    if (b[r]) continue;
    const list = SEEDS.filter((x) => x.rarity === r);
    if (list.length && list.every((x) => bookSeen(s, x.id))) { b[r] = Date.now(); s.hearts += 20; s.garden.packets.mystery = (s.garden.packets.mystery || 0) + 1; out.push(`${name} page complete! +20 hearts and a Mystery seed packet`); }
  }
  if (!b.all && BOOK_CORE.every((r) => b[r])) { b.all = Date.now(); s.hearts += 100; s.garden.packets.dust = (s.garden.packets.dust || 0) + 3; out.push("The whole book is complete! +100 hearts, 3 Pollen-dusted packets and the Golden collector's pot"); }
  return out;
}

export function buyGardenUp(id) {
  const s = G.state;
  const u = GARDEN_UPS.find((x) => x.id === id);
  const l = gardenLvl(s, id);
  if (!u || l >= u.max || !spend(upCost(u, l))) return false;
  s.garden.up[id] = l + 1;
  ensureGhSlots(s);
  play('yay');
  save(); changed('patio'); changed('money');
  return true;
}

export function digUp(i) {
  const slot = G.state.patio.slots[i];
  if (!slot || !slot.seed) return false;
  Object.assign(slot, { seed: null, planted: 0, watered: false, rewarded: false, fertSpeed: false, fertBoost: false });
  save(); changed('patio');
  return true;
}
