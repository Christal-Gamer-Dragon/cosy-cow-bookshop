// The live game: current state plus the actions that change it.
import * as E from './economy.js';
import { SHELVES, UPGRADES, FURNITURE, WALLPAPERS, FLOORS, SETS } from './data.js';
import { saveNow, safetyBackup } from './save.js';
import { toast, confetti, money } from './ui.js';
import { play } from './audio.js';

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
    confetti(80);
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

export function earn(amount) {
  const s = G.state;
  s.money += amount;
  s.totals.earned += amount;
  const k = dayKey();
  s.daily[k] = (s.daily[k] || 0) + amount;
  const keys = Object.keys(s.daily).sort();
  while (keys.length > 60) delete s.daily[keys.shift()];
}

// A cow pays for its book(s). Returns { amount, heart }.
export function sale(shelfId) {
  const s = G.state;
  let amount = E.shelfPrice(s, shelfId) * E.tipMult(s) * E.decorMult(s);
  let books = 1;
  if (Math.random() < E.secondBookChance(s)) { amount *= 2; books = 2; }
  earn(amount);
  s.totals.sales += books;
  s.totals.cows += 1;
  s.totals.byShelf[shelfId] = (s.totals.byShelf[shelfId] || 0) + books;
  const heart = Math.random() < E.saleHeartChance(s);
  if (heart) s.hearts += 1;
  changed('money');
  return { amount, heart, books };
}

export function pat() {
  const s = G.state;
  s.hearts += 1;
  s.totals.pats += 1;
  if (s.patsToday.day !== today()) s.patsToday = { day: today(), count: 0 };
  s.patsToday.count += 1;
  if (s.patsToday.count <= 30) addReview(E.REVIEW.pat);
  changed('hearts');
}

export function unlockShelf(id) {
  const s = G.state;
  const sh = SHELVES.find((x) => x.id === id);
  if (!sh || E.isUnlocked(s, id) || s.money < sh.cost) return false;
  s.money -= sh.cost;
  s.shelves[id] = 0;
  play('yay');
  confetti(40);
  toast(`New shelf: <b>${sh.name}</b>!`);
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
  addReview(E.REVIEW.upgrade);
  save();
  changed('upgrades');
  return true;
}

// Catch the Milk Churn up after time away (or a long pause).
export function catchUp(seconds) {
  return E.fillChurn(G.state, seconds);
}

export function collectChurn() {
  const s = G.state;
  const c = s.churn;
  if (c.money < 0.5 && c.hearts < 1) return null;
  const got = { money: c.money, hearts: c.hearts, books: Math.floor(c.books), secs: c.secs };
  earn(c.money);
  s.hearts += c.hearts;
  s.totals.sales += Math.floor(c.books);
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

export function recommend(quality) {
  const s = G.state;
  const r = E.recommendationReward(s, quality);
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
  if (!f || s.hearts < f.hearts) return false;
  s.hearts -= f.hearts;
  s.apartment.owned[id] = (s.apartment.owned[id] || 0) + 1;
  play('coin');
  save();
  changed('apartment');
  return true;
}

export function storageCount(id) {
  const a = G.state.apartment;
  return (a.owned[id] || 0) - a.placed.filter((p) => p.id === id).length;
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

export function buySurface(kind, id, where = 'room') {
  const s = G.state;
  const list = kind === 'wall' ? WALLPAPERS : FLOORS;
  const ownedKey = kind === 'wall' ? 'ownedWalls' : 'ownedFloors';
  const item = list.find((x) => x.id === id);
  if (!item) return false;
  if (!s.apartment[ownedKey].includes(id)) {
    if (s.hearts < item.hearts) return false;
    s.hearts -= item.hearts;
    s.apartment[ownedKey].push(id);
    play('coin');
  }
  if (where === 'shop') s.shopLook[kind === 'wall' ? 'wall' : 'floor'] = id;
  else s.apartment[kind === 'wall' ? 'wallpaper' : 'floor'] = id;
  save();
  changed('apartment');
  return true;
}

export function replaceState(next, label) {
  if (G.state) safetyBackup(G.state, label || 'Before restore');
  next.lastSeen = Date.now();
  G.state = next;
  save();
  changed('all');
}

export { E, SHELVES, UPGRADES, SETS, money };
