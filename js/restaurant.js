// Your own restaurant, in the Bookshop wing. Walk into the kitchen, pick a recipe and cook it yourself in four
// quick steps (add, stir, bake, decorate) with fruit and veggies from your market basket. A better bake earns more
// stars, and each dish goes onto the pass. Out front, cows sit down and order: tap a dish, then the cow who ordered
// it, for coins, a tip and a heart.
// Extras: a recipe book (a new dish unlocks every few dishes you cook), a daily special that earns double tips,
// decor (tablecloths, lamps and your own name sign) and now and then a food critic who hands out gold stars.
// The restaurant took over from Butterbun's ovens and the pastry cart, which have closed (ovens.js).
// Diner games: a cow rings the bell when it sits, and you tap its order on your order pad before it can be served.
// Some cows want a latte too, poured at the coffee bar (a fuller, neater pour and a pretty design pay more).
// After a cow eats, its table has dirty plates: clear them for a little tip before the next cow can sit.
// Every tip fills the tip jar, and a full jar pays a 10% bonus when you empty it.
// Diner simulator: decor of every kind (walls, floor, booths, counter, lamps, art, plants, awning; see dinerdecor.js)
// adds cosiness, and each cosiness heart brings cows in a little faster and makes them tip a little more.
// Two extra tables can be bought with coins, and a daily goal pays hearts for serving enough cows.
import { dressupOf, tableDressup, befriend } from './dressup.js?v=202612290040';
import { G, save, changed, earn, meetCow, E, dayKey } from './game.js?v=202612290040';
import { COWS } from './data.js?v=202612290040';
import { cowSVG } from './art.js?v=202612290040';
import { esc, money, ico, openModal, closeModal, toast, confetti, burstAt } from './ui.js?v=202612290040';
import { play } from './audio.js?v=202612290040';
import { cropOf, produceSVG } from './crops.js?v=202612290040';
import { marketOpen } from './market.js?v=202612290040';
import { RECIPES, recipeOf, recipeOpen, pieSVG, pastryPrice, haveCrop, takeCrop } from './ovens.js?v=202612290040';
import { dinerFriend, pickDish } from './cowfriends.js?v=202612290040';
import { CLOTHS, LAMPS, DECOR_KINDS, decorList, decorItem, cosyPoints, cosyLevel, COSY_STEPS, COSY_MAX, seatSVG, tableSVG, swatchArt, SCENE, sceneLayout, sceneSVG } from './dinerdecor.js?v=202612290040';

export { CLOTHS, LAMPS };

const O = '#6b4a3f';
const st = (w = 2.5) => `stroke="${O}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`;
export const PASS_CAP = 12;          // plates waiting on the pass
export const TABLES = 4;             // tables a new diner starts with
export const MAX_TABLES = 6;
export const TABLE_PRICES = [250000, 750000]; // coins for the 5th and 6th tables
export const COSY_TIP = 0.06;        // each cosiness heart: 6% bigger tips
export const COSY_ARRIVE = 0.05;     // and cows come 5% sooner
export const GOAL_COWS = 10;         // today's goal: serve this many dishes
export const GOAL_HEARTS = 15;
export const START_DISHES = 3;       // dishes in the recipe book from the start
export const COOKS_PER_DISH = 3;     // one more dish unlocks every 3 dishes you cook
export const STAR_MULT = [0, 1, 1.15, 1.3];
export const DINE_IN = 1.5;          // a plate served at a table, before stars and tips
export const HEART_CAP = 15;         // hearts a day from serving (the critic's gold star is extra)
const PATIENCE = 150000;             // how long a cow waits for food, in ms
const CRITIC_PATIENCE = 200000;
const ARRIVE = [18000, 32000];       // a new cow sits down this often while a table is free
const ORDER_WAIT = 90000;            // how long a cow waits for you to take its order
const QUICK_ORDER = 15000;           // take the order this fast for a bigger tip later
const QUICK_TIP = 1.25;
const LATTE_CHANCE = 0.35;           // share of cows who want a latte with their meal
export const LATTE_MULT = [0, 1, 1.5, 2.2]; // a prettier latte pays more
export const POUR_MS = 2600;         // holding Pour this long fills the cup to the brim
export const POUR_TARGET = 0.75;     // the perfect amount of milk
export const JAR_FULL = 10;          // tips that fill the jar
export const JAR_BONUS = 1.1;        // a full jar pays 10% more when you empty it
const BUS_TIP = 0.08;                // clearing a table leaves this share of a plate in the jar
export const LATTE_ARTS = [['heart', 'Heart'], ['leaf', 'Leaf'], ['cow', 'Cow face'], ['star', 'Star']];

export const DEFAULT_NAME = 'The Book Nook Bistro';
const CRITIC = { id: 'critic', name: 'the food critic', base: '#ffffff', spot: '#5d5a6e', snout: '#ffd0c0', acc: '' };

// ---------- state ----------
export function rs(s = G.state) {
  const r = s.resto || (s.resto = {});
  if (!r.book) r.book = {};
  if (!Array.isArray(r.pass)) r.pass = [];
  if (!Array.isArray(r.guests)) r.guests = [];
  if (!Array.isArray(r.dirty)) r.dirty = [];
  if (!r.decor) r.decor = {};
  const d = r.decor;
  d.owned = d.owned || {};
  for (const [k, , list] of DECOR_KINDS) {
    if (!list.some((x) => x.id === d[k])) d[k] = list[0].id;
    if (!Array.isArray(d.owned[k])) d.owned[k] = [list[0].id];
    if (!d.owned[k].includes(list[0].id)) d.owned[k].unshift(list[0].id);
  }
  if (typeof d.name !== 'string' || !d.name) d.name = DEFAULT_NAME;
  for (const k of ['cooks', 'tips', 'served', 'earned', 'gold', 'seen', 'nextAt', 'jar', 'lattes']) r[k] = r[k] || 0;
  if (!r.hearts || r.hearts.day !== dayKey()) r.hearts = { day: dayKey(), n: 0 };
  if (!r.today || r.today.day !== dayKey()) r.today = { day: dayKey(), n: 0, done: false };
  r.tables = Math.min(MAX_TABLES, Math.max(TABLES, r.tables || TABLES));
  return r;
}
// The restaurant opens once the Bookshop wing is built and the Farmers Market is open, since the market
// is where fruit and veggies come from.
export const restoOpen = (s = G.state) => E.built(s, 'bookwing') && marketOpen(s);
export const tablesOf = (s = G.state) => rs(s).tables;
export const cosyOf = (s = G.state) => cosyLevel(rs(s).decor);
export const nextTablePrice = (s = G.state) => (rs(s).tables >= MAX_TABLES ? 0 : TABLE_PRICES[rs(s).tables - TABLES]);
// Buy one more table with coins (up to six).
export function buyTable() {
  const s = G.state; const r = rs(s); const price = nextTablePrice(s);
  if (!price || s.money < price) return false;
  s.money -= price; r.tables += 1;
  r.nextAt = Math.min(r.nextAt || Date.now(), Date.now() + 3000);
  save(); changed('money'); changed('resto');
  return true;
}
export const tipCoins = (s = G.state) => (restoOpen(s) ? rs(s).tips || 0 : 0);

// The recipe book: the first few dishes, then one more every few dishes you cook (in the book's order).
// Fish dishes are not in that order: each one is learned the first time you catch its fish at the park pond.
// Honey dishes work the same way: each one is in the book once you have a beehive by the garden.
const BOOK = RECIPES.filter((r) => !r.fish && !r.honey);
export const FISH_DISHES = RECIPES.filter((r) => r.fish);
export const HONEY_DISHES = RECIPES.filter((r) => r.honey);
export const dishesKnown = (s = G.state) => Math.min(BOOK.length, START_DISHES + Math.floor(rs(s).cooks / COOKS_PER_DISH));
export const dishKnown = (s, id) => { const rec = recipeOf(id); if (rec && (rec.fish || rec.honey)) return recipeOpen(s, rec); return BOOK.findIndex((r) => r.id === id) < dishesKnown(s); };
export const cooksToNext = (s = G.state) => (dishesKnown(s) >= BOOK.length ? 0 : COOKS_PER_DISH - (rs(s).cooks % COOKS_PER_DISH));
const cookable = (s, r) => dishKnown(s, r.id) && recipeOpen(s, r);
const haveAll = (s, r) => Object.entries(r.needs).every(([id, n]) => haveCrop(s, id) >= n);

// Today's special: one dish you know, the same all day. Serving it earns double tips.
export function specialToday(s = G.state) {
  const list = RECIPES.filter((r) => cookable(s, r));
  if (!list.length) return null;
  const k = dayKey(); let h = 0; for (const c of k) h = (h * 31 + c.charCodeAt(0)) % 9973;
  return list[h % list.length].id;
}

export const plateValue = (s, id, stars) => pastryPrice(s, id) * STAR_MULT[stars] * DINE_IN;
// A latte is worth half of your cheapest dish, more for a prettier cup.
export function latteValue(s, stars) {
  const known = RECIPES.filter((x) => cookable(s, x));
  const base = known.length ? Math.min(...known.map((x) => plateValue(s, x.id, 1))) : 40 * E.shopScale(s);
  return Math.max(1, Math.round(base * 0.5 * LATTE_MULT[stars]));
}
// How full the milk was when you let go: right on the line is 3 stars, too little or too much is fewer.
export const latteStars = (size) => (size > 1 ? 1 : Math.abs(size - POUR_TARGET) < 0.06 ? 3 : Math.abs(size - POUR_TARGET) < 0.15 ? 2 : 1);
const busTip = (s) => { const known = RECIPES.filter((x) => cookable(s, x)); return Math.max(1, Math.round((known.length ? Math.min(...known.map((x) => plateValue(s, x.id, 1))) : 40) * BUS_TIP)); };
// Still waiting for: the dish (until served), then the latte if it asked for one.
const wantsDish = (g) => !g.gotDish;
const wantsLatte = (g) => !!g.latte && !g.gotLatte;
export const ordered = (g) => g.ordered !== false;

// ---------- guests ----------
const pick = (a) => a[Math.floor(Math.random() * a.length)];
function seatGuest(s, now, critic = false) {
  const r = rs(s);
  const free = Array.from({ length: r.tables }, (_, i) => i).filter((i) => !r.guests.some((g) => g.t === i) && !r.dirty.includes(i));
  if (!free.length) return false;
  const menu = RECIPES.filter((x) => cookable(s, x));
  if (!menu.length) return false;
  // Cows like what is on the pass and today's special.
  const sp = specialToday(s); const onPass = new Set(r.pass.map((p) => p.id));
  const bag = []; for (const x of menu) { const w = 1 + (onPass.has(x.id) ? 3 : 0) + (x.id === sp ? 2 : 0); for (let k = 0; k < w; k++) bag.push(x.id); }
  const seated = new Set(r.guests.map((g) => g.cow));
  const cows = COWS.filter((c) => !c.draw && !seated.has(c.id)).slice(0, 14);
  const cow = critic ? 'critic' : (tableDressup([...seated]) || pick(cows.length ? cows : COWS)).id;
  if (dressupOf(cow)) meetCow(cow);
  const dish = critic ? pick(bag) : pickDish(cow, menu.map((x) => x.id), pick(bag));
  r.guests.push({ t: pick(free), cow, dish, at: now, wait: ORDER_WAIT, critic, ordered: false, latte: !critic && Math.random() < LATTE_CHANCE });
  return true;
}
// Runs every second while the restaurant is open on screen. Cows only come while you are there,
// so nobody waits for food while you are away.
export function tickResto(now = Date.now()) {
  const s = G.state; if (!restoOpen(s)) return false;
  const r = rs(s); let ch = false;
  const before = r.guests.length;
  r.guests = r.guests.filter((g) => now - g.at < g.wait);
  if (r.guests.length !== before) ch = true;
  if (r.guests.length + r.dirty.length < r.tables && now >= r.nextAt) {
    const critic = r.cooks >= 3 && r.criticDay !== dayKey() && !r.guests.some((g) => g.critic) && Math.random() < 0.15;
    if (seatGuest(s, now, critic)) { ch = true; if (critic) r.criticDay = dayKey(); }
    r.nextAt = now + (ARRIVE[0] + Math.random() * (ARRIVE[1] - ARRIVE[0])) * (1 - COSY_ARRIVE * cosyLevel(r.decor));
  }
  r.seen = now;
  return ch;
}
// Coming back after a while: the old tables are cleared and two cows sit straight down.
function arrive(now = Date.now()) {
  const s = G.state; const r = rs(s);
  if (now - r.seen > 120000) { r.guests = []; r.dirty = []; seatGuest(s, now); seatGuest(s, now); r.nextAt = now + ARRIVE[0]; }
  r.seen = now;
}
export const patienceOf = (g, now = Date.now()) => Math.max(0, Math.ceil(3 * (1 - (now - g.at) / g.wait)));

// The order pad: three dishes from your menu, one of them the dish the cow is pointing at.
export function orderChoices(s, g) {
  const menu = RECIPES.filter((x) => cookable(s, x)).map((x) => x.id).filter((id) => id !== g.dish);
  let h = Math.floor(g.at) % 9973; const rnd = () => { h = (h * 7919 + 13) % 9973; return h / 9973; };
  const others = []; while (others.length < 2 && menu.length) others.push(menu.splice(Math.floor(rnd() * menu.length), 1)[0]);
  const all = [g.dish, ...others]; for (let i = all.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [all[i], all[j]] = [all[j], all[i]]; }
  return all;
}
// Tap the dish the cow wants on your pad. The right one takes the order and starts the wait for food.
export function takeOrder(t, id, now = Date.now()) {
  const r = rs(); const g = r.guests.find((x) => x.t === t);
  if (!g || ordered(g)) return { err: 'none' };
  if (id !== g.dish) return { err: 'wrong' };
  const quick = now - g.at < QUICK_ORDER;
  g.ordered = true; g.quick = quick; g.at = now; g.wait = g.critic ? CRITIC_PATIENCE : PATIENCE;
  save(); changed('resto');
  return { ok: true, quick, latte: !!g.latte };
}
// Clear the dirty plates off a table: a small tip goes in the jar, and the table is free for the next cow.
export function clearTable(t, now = Date.now()) {
  const s = G.state; const r = rs(s);
  if (!r.dirty.includes(t)) return 0;
  r.dirty = r.dirty.filter((x) => x !== t);
  const tip = busTip(s); r.tips += tip; r.jar += 1;
  r.nextAt = Math.min(r.nextAt || now, now + 5000);
  save(); changed('resto');
  return tip;
}
// Pour a latte: size is how full the milk got (1 is the brim), art is the design on top.
export function makeLatte(size, art) {
  const r = rs(); if (r.pass.length >= PASS_CAP) return null;
  const stars = latteStars(size);
  r.pass.push({ id: 'latte', stars, top: LATTE_ARTS.some(([k]) => k === art) ? art : 'heart' });
  r.lattes += 1; save(); changed('resto');
  return { stars };
}

// Serve the plate at index pi to the guest at table t. Returns a result for the message, or a reason.
export function serve(pi, t, now = Date.now()) {
  const s = G.state; const r = rs(s);
  const p = r.pass[pi]; const g = r.guests.find((x) => x.t === t);
  if (!p || !g) return { err: 'none' };
  if (!ordered(g)) return { err: 'order' };
  const want = wantsDish(g) ? g.dish : 'latte';
  const isLatte = p.id === 'latte';
  if (isLatte ? !wantsLatte(g) : (!wantsDish(g) || p.id !== g.dish)) return { err: 'wrong', want, critic: g.critic };
  const pat = patienceOf(g, now);
  let pay; let tip; let special = false; let friend = null;
  if (isLatte) {
    pay = latteValue(s, p.stars);
    tip = Math.round(pay * (0.1 + 0.05 * pat) * (1 + COSY_TIP * cosyLevel(r.decor)));
    g.gotLatte = true;
  } else {
    special = p.id === specialToday(s);
    pay = plateValue(s, p.id, p.stars) * (g.critic && p.stars === 3 ? 2 : 1);
    tip = Math.round(plateValue(s, p.id, p.stars) * (0.1 + 0.1 * pat) * (special ? 2 : 1) * (g.quick ? QUICK_TIP : 1) * (1 + COSY_TIP * cosyLevel(r.decor)));
    g.gotDish = true; r.served += 1; r.today.n += 1;
    friend = g.critic ? null : dinerFriend(g.cow, p.id);
    befriend(g.cow);
  }
  r.pass.splice(pi, 1);
  const done = !wantsDish(g) && !wantsLatte(g);
  if (done) { r.guests = r.guests.filter((x) => x !== g); r.dirty.push(t); }
  earn(pay); r.earned += pay;
  if (tip) { r.tips += tip; r.jar += 1; }
  let hearts = 0; let gold = false;
  if (!isLatte) {
    if (r.hearts.n < HEART_CAP) { hearts = 1; r.hearts.n += 1; }
    if (g.critic) { if (p.stars === 3) { gold = true; r.gold += 1; hearts += 25; } else if (p.stars === 2) hearts += 5; }
  }
  let goal = false;
  if (!isLatte && !r.today.done && r.today.n >= GOAL_COWS) { r.today.done = true; goal = true; hearts += GOAL_HEARTS; }
  s.hearts += hearts;
  save(); changed('money'); if (hearts) changed('hearts');
  return { pay, tip, hearts, goal, special, critic: g.critic, gold, stars: p.stars, cow: g.cow, id: p.id, latte: isLatte, done, still: done ? null : (wantsDish(g) ? g.dish : 'latte'), quick: !!g.quick && !isLatte, friend };
}
export const jarFull = (r = rs()) => r.jar >= JAR_FULL;
export function collectTips() {
  const r = rs(); const n = Math.round(r.tips * (jarFull(r) ? JAR_BONUS : 1));
  if (!n) return 0;
  r.tips = 0; r.jar = 0; earn(n); r.earned += n; save(); changed('money');
  return n;
}

// ---------- cooking ----------
// Starting a dish takes its produce from the basket (or the market crates). The dish is kept
// mid-cook in r.cooking, so closing the game partway does not lose it.
export function startCook(id) {
  const s = G.state; const r = rs(s); const rec = recipeOf(id);
  if (!rec || r.cooking || !cookable(s, rec) || !haveAll(s, rec) || r.pass.length + rec.makes > PASS_CAP) return false;
  for (const [cid, n] of Object.entries(rec.needs)) if (!takeCrop(s, cid, n)) return false;
  r.cooking = { id, step: 'add', added: 0, stir: 0, stars: 0, topping: '' };
  save(); changed('market');
  return true;
}
export function finishCook(topping) {
  const s = G.state; const r = rs(s); const c = r.cooking; if (!c || !c.stars) return null;
  const rec = recipeOf(c.id);
  const knewBefore = dishesKnown(s);
  for (let k = 0; k < rec.makes && r.pass.length < PASS_CAP; k++) r.pass.push({ id: c.id, stars: c.stars, top: topping || '' });
  const b = r.book[c.id] || (r.book[c.id] = { n: 0, best: 0 });
  b.n += 1; b.best = Math.max(b.best, c.stars);
  r.cooks += 1;
  r.cooking = null;
  save(); changed('resto');
  const learned = dishesKnown(s) > knewBefore ? BOOK[dishesKnown(s) - 1] : null;
  return { id: rec.id, stars: c.stars, n: rec.makes, learned };
}
// Where the oven marker stops: the middle is perfect.
export const bakeStars = (pos) => (Math.abs(pos - 0.5) < 0.09 ? 3 : Math.abs(pos - 0.5) < 0.22 ? 2 : 1);

// ---------- decor ----------
export function buyDecor(kind, id) {
  const s = G.state; const d = rs(s).decor;
  const list = decorList(kind); const it = list && list.find((x) => x.id === id);
  if (!it) return false;
  if (!d.owned[kind].includes(id)) {
    if (s.hearts < it.price) return false;
    s.hearts -= it.price; d.owned[kind].push(id); changed('hearts');
  }
  d[kind] = id; save(); changed('resto');
  return true;
}
export function setSign(name) {
  const clean = String(name || '').replace(/<[^>]*>/g, '').replace(/[<>&"]/g, '').replace(/\s+/g, ' ').trim().slice(0, 24);
  rs().decor.name = clean || DEFAULT_NAME; save(); changed('resto');
  return rs().decor.name;
}

// ---------- art ----------
const put = (svg, cls = '') => svg.replace('<svg ', `<svg class="${cls}" `);
const cowOfId = (id) => (id === 'critic' ? CRITIC : COWS.find((c) => c.id === id) || dressupOf(id) || COWS[0]);
const cowArt = (id) => cowSVG(cowOfId(id));
const cowName = (id) => (id === 'critic' ? 'The food critic' : cowOfId(id).name);
const dishName = (id) => (id === 'latte' ? 'Latte' : (recipeOf(id) || {}).name || '');
const starRow = (n, max = 3) => `<span class="rs-stars">${'★'.repeat(n)}<i>${'★'.repeat(max - n)}</i></span>`;
const heartRow = (n) => `<span class="rs-pat">${[0, 1, 2].map((i) => `<i class="${i < n ? 'on' : ''}">♥</i>`).join('')}</span>`;
const TOP = { sprinkles: '#ff8fb1', icing: '#ffffff', berry: '#e8384f' };
const toppingSVG = (top) => (top === 'sprinkles'
  ? [[22, 22], [30, 18], [38, 23], [26, 28], [34, 27], [42, 19]].map(([x, y], i) => `<rect x="${x}" y="${y}" width="5" height="2" rx="1" fill="${['#ff8fb1', '#ffd36e', '#8fd16f', '#a9b8f5'][i % 4]}" transform="rotate(${i * 50} ${x + 2} ${y + 1})"/>`).join('')
  : top === 'icing' ? `<path d="M18 24 q4 -6 8 0 q4 -6 8 0 q4 -6 8 0" stroke="#fff" stroke-width="3.4" fill="none" stroke-linecap="round"/><path d="M18 24 q4 -6 8 0 q4 -6 8 0 q4 -6 8 0" stroke="${O}" stroke-width=".8" fill="none" opacity=".5"/>`
    : top === 'berry' ? `<circle cx="30" cy="16" r="4.5" fill="#e8384f" ${st(1.4)}/><path d="M30 12 q2 -4 5 -4" stroke="#6cbf5c" stroke-width="2" fill="none"/>` : '');
// Latte art, drawn in milk on the coffee (centre 30,28).
const MILK = '#fff4e2';
const ART = {
  heart: `<path d="M30 38 C18 30 18 21 24 20 C27 19.5 29 21 30 23 C31 21 33 19.5 36 20 C42 21 42 30 30 38Z" fill="${MILK}"/>`,
  leaf: `<path d="M30 16 V40" stroke="#b07a4e" stroke-width="1.4"/>${[0, 1, 2, 3].map((i) => `<path d="M${22 + i} ${20 + i * 5} Q30 ${16 + i * 5} ${38 - i} ${20 + i * 5}" stroke="${MILK}" stroke-width="3.2" fill="none" stroke-linecap="round"/>`).join('')}`,
  cow: `<ellipse cx="30" cy="29" rx="10" ry="9" fill="${MILK}"/><ellipse cx="20" cy="23" rx="3.4" ry="2.2" fill="${MILK}"/><ellipse cx="40" cy="23" rx="3.4" ry="2.2" fill="${MILK}"/><ellipse cx="26" cy="27" rx="3" ry="2.4" fill="#8a5a3a"/><ellipse cx="30" cy="33" rx="5.4" ry="3.4" fill="#ffd3c4"/><circle cx="28" cy="33" r=".9" fill="#8a5a3a"/><circle cx="32" cy="33" r=".9" fill="#8a5a3a"/><circle cx="26.5" cy="27" r="1" fill="#3a2a22"/><circle cx="33.5" cy="27" r="1" fill="#3a2a22"/>`,
  star: `<path d="M30 17 L33 25 L41 25.5 L35 30.5 L37 38.5 L30 34 L23 38.5 L25 30.5 L19 25.5 L27 25Z" fill="${MILK}"/>`,
};
// A latte cup seen from above, on its saucer. art is the design; milk (0 to 1) shows a plain milk circle instead.
export const cupSVG = (art, cls = 'rs-plate-art') => `<svg viewBox="0 0 60 60" class="${cls}"><ellipse cx="30" cy="31" rx="27" ry="25" fill="#fff" ${st(1.8)}/><ellipse cx="30" cy="31" rx="20" ry="18.5" fill="#f2e7dc" stroke="#e5d3c4" stroke-width="1.2"/>
  <path d="M51 22 q8 -2 8 6 q0 7 -8 6" fill="none" ${st(2.4)}/><circle cx="30" cy="28" r="17" fill="#fff" ${st(2)}/><circle cx="30" cy="28" r="14" fill="#a8693f"/><circle cx="30" cy="28" r="14" fill="none" stroke="#c88b5c" stroke-width="2.4" opacity=".7"/>${ART[art] || ''}</svg>`;
const BELL = `<svg viewBox="0 0 40 40" class="rs-bell"><path d="M20 6 v3" ${st(2.4)}/><path d="M9 29 Q11 26 11 20 Q11 10 20 10 Q29 10 29 20 Q29 26 31 29Z" fill="#ffd76a" ${st(2.2)}/><path d="M7 29 H33" ${st(2.6)}/><circle cx="20" cy="33" r="3" fill="#ffd76a" ${st(1.8)}/><path d="M14 16 q1 -3 4 -4" stroke="#fff" stroke-width="2" fill="none" stroke-linecap="round"/></svg>`;
const DIRTY = `<svg viewBox="0 0 70 34" class="rs-dirty-art"><ellipse cx="24" cy="22" rx="18" ry="6" fill="#fff" ${st(1.6)}/><ellipse cx="44" cy="20" rx="17" ry="5.5" fill="#fff" ${st(1.6)}/><path d="M16 21 q4 -3 9 -1 M38 19 q5 2 10 -1" stroke="#c98b5a" stroke-width="2.2" fill="none" stroke-linecap="round"/><circle cx="30" cy="21" r="2" fill="#e88a6a"/><circle cx="50" cy="18" r="1.6" fill="#9ac46a"/><path d="M56 6 l2 4 l4 1 l-4 1 l-2 4 l-2 -4 l-4 -1 l4 -1Z" fill="#9fd8ff" stroke="${O}" stroke-width=".8"/></svg>`;
// The tip jar: coins rise as tips go in, up to full.
const jarSVG = (fill) => { const h = Math.round(30 * Math.min(1, fill)); return `<svg viewBox="0 0 40 46" class="rs-jar"><rect x="11" y="3" width="18" height="6" rx="2" fill="#e3b47c" ${st(1.8)}/><path d="M9 10 H31 Q35 14 35 22 V38 Q35 43 30 43 H10 Q5 43 5 38 V22 Q5 14 9 10Z" fill="rgba(220,240,250,.7)" ${st(2)}/>
  ${h ? `<clipPath id="jarClip"><path d="M9 10 H31 Q35 14 35 22 V38 Q35 43 30 43 H10 Q5 43 5 38 V22 Q5 14 9 10Z"/></clipPath><g clip-path="url(#jarClip)"><rect x="4" y="${43 - h}" width="32" height="${h}" fill="#ffd76a"/>${Array.from({ length: Math.ceil(h / 6) }, (_, i) => `<ellipse cx="${12 + (i % 3) * 8}" cy="${41 - i * 6}" rx="5" ry="2" fill="#f5c040" stroke="#c99a2e" stroke-width=".8"/>`).join('')}</g>` : ''}
  <path d="M10 16 v18" stroke="#fff" stroke-width="2.4" stroke-linecap="round" opacity=".8"/>${fill >= 1 ? `<path d="M34 4 l1.6 3 l3 1 l-3 1 l-1.6 3 l-1.6 -3 l-3 -1 l3 -1Z" fill="#fff6a8" stroke="${O}" stroke-width=".8"/>` : ''}</svg>`; };
const plateSVG = (id, top) => id === 'latte' ? cupSVG(top) : `<svg viewBox="0 0 60 60" class="rs-plate-art"><ellipse cx="30" cy="50" rx="25" ry="6.5" fill="#fff" ${st(1.8)}/><ellipse cx="30" cy="50" rx="17" ry="3.6" fill="none" stroke="#f0e2d8" stroke-width="1.4"/>${pieSVG(id).replace(/^<svg[^>]*>/, '<g transform="translate(6 7) scale(.8)">').replace(/<\/svg>$/, '</g>')}${top ? `<g transform="translate(0 10)">${toppingSVG(top)}</g>` : ''}</svg>`;

const cosyHearts = (n) => `<span class="rs-cosy-h">${[0, 1, 2, 3, 4].map((i) => `<i class="${i < n ? 'on' : ''}">♥</i>`).join('')}</span>`;
// Cosiness and today's goal, under the sign.
function statusHTML(r) {
  const lv = cosyLevel(r.decor); const g = r.today;
  return `<div class="rs-status"><button class="rs-cosy" data-rs="decor" aria-label="Cosiness ${lv} of 5. Open decor">${cosyHearts(lv)}<small>Cosy${lv ? ` · tips +${Math.round(lv * COSY_TIP * 100)}%` : ''}</small></button>
    <div class="rs-goal ${g.done ? 'done' : ''}"><small>${g.done ? 'Today\'s goal done!' : `Today: serve ${GOAL_COWS} dishes`}</small><span class="rs-goal-bar"><i style="width:${Math.round(Math.min(1, g.n / GOAL_COWS) * 100)}%"></i></span><b>${g.done ? `✓ +${GOAL_HEARTS} ${ico('heart')}` : `${Math.min(g.n, GOAL_COWS)}/${GOAL_COWS} · ${ico('heart')} ${GOAL_HEARTS}`}</b></div></div>`;
}
// ---------- screens ----------
let pad = null; let brew = { phase: 'ready', size: 0, stars: 0, art: '' }; let pourT0 = 0; let pourRaf = 0;
let view = 'room'; let selPlate = null; let back = null; let tick = null; let lastSig = '';
let bakeT0 = 0; let bakeRaf = 0; let stirLast = null;

// ---------- the dining room scene ----------
// Little things that happen in the room: coins and hearts that float up, cows that skip out after eating,
// a combo when you serve quickly, and the jukebox making cows dance.
let pops = []; let combo = { n: 0, last: 0 }; let danceUntil = 0; let leaving = [];
const COMBO_MS = 20000;
const U = (x, y, w, h, H) => `left:${(x / 3.6).toFixed(2)}%;top:${(y / H * 100).toFixed(2)}%;width:${(w / 3.6).toFixed(2)}%;height:${(h / H * 100).toFixed(2)}%`;
const popAt = (x, y, html, cls = '') => { pops.push({ x, y, html, cls, until: Date.now() + 1600, id: Math.random() }); };
// Fun things to tap in the room (the corner piece and the plant). The first tap of each, each day, gives a heart.
const FUN = {
  jukebox: ['🎶 The jukebox plays a happy tune and everyone dances!', 'tune'],
  gumball: ['🍬 Clunk! A gumball rolls out for you.', 'pat'],
  shake: ['🥤 Whirr! A strawberry milkshake, just for you.', 'pat'],
  cakes: ['🍰 The cakes sparkle. The cows sigh happily.', 'pat'],
  cactus: ['🌵 The tiny cacti look very proud.', 'tap'],
  fern: ['🌿 The fern waves its leaves at you.', 'tap'],
  tulips: ['🌷 The tulips smell lovely.', 'tap'],
  lemon: ['🍋 A lemon drops into your hand. Zesty!', 'tap'],
};
export function tapFun(id, now = Date.now()) {
  const r = rs(); if (!FUN[id]) return null;
  if (!r.fun || r.fun.day !== dayKey()) r.fun = { day: dayKey(), keys: [] };
  let heart = 0; if (!r.fun.keys.includes(id)) { r.fun.keys.push(id); heart = 1; G.state.hearts += 1; changed('hearts'); }
  if (id === 'jukebox') danceUntil = now + 12000;
  save();
  return { heart, say: FUN[id][0], sound: FUN[id][1] };
}
const funNew = (r, id) => !(r.fun && r.fun.day === dayKey() && r.fun.keys.includes(id));

// One table: the seat, the cow (if any) and the table in front, with its bubble or dirty plates.
function slotHTML(s, r, t, now, box, show) {
  const g = r.guests.find((x) => x.t === t);
  const tag = show ? 'div' : 'button';
  const pos = `style="${box}"`;
  const seat = `<span class="dn-seat">${seatSVG(r.decor.seat)}</span>`;
  const table = `<span class="dn-tbl">${tableSVG(r.decor.cloth, r.decor.lamp === 'candles')}</span>`;
  const lv = leaving.find((x) => x.t === t && x.until > now);
  const leave = lv ? `<span class="dn-leave">${put(cowSVG(cowOfId(lv.cow), 'happy'))}<i>♥</i><i>♥</i></span>` : '';
  if (!g && r.dirty.includes(t)) return `<${tag} class="dn-slot dirty" data-clear="${t}" ${pos} aria-label="Clear the plates off this table">${seat}${leave}${table}<span class="dn-dirty">${DIRTY}</span><small class="dn-label">✨ Tap to clear</small></${tag}>`;
  if (!g) return `<div class="dn-slot empty" ${pos}>${seat}${table}${leave}<small class="dn-label quiet">Free</small></div>`;
  const pat = patienceOf(g, now); const sp = g.dish === specialToday(s);
  const fresh = !ordered(g) && now - g.at < 1600;
  const cls = ['dn-slot', g.critic ? 'critic' : '', selPlate !== null && ordered(g) ? 'aim' : '', ordered(g) ? '' : 'calling', fresh ? 'arrive' : '', pat <= 1 ? 'grumpy' : ''].join(' ');
  const bubble = ordered(g)
    ? `<span class="dn-bubble ${sp && wantsDish(g) ? 'special' : ''}">${wantsDish(g) ? plateSVG(g.dish) : ''}${wantsLatte(g) ? cupSVG('', 'rs-plate-art rs-cup-want') : ''}${heartRow(pat)}</span>`
    : `<span class="dn-bubble ring">${BELL}${heartRow(pat)}</span>`;
  return `<${tag} class="${cls}" data-table="${t}" ${pos} aria-label="${ordered(g) ? `${esc(cowName(g.cow))} wants ${esc(dishName(g.dish))}` : `${esc(cowName(g.cow))} is ringing for you to take an order`}">${seat}<span class="dn-cow">${put(cowArt(g.cow))}${g.critic ? '<i class="rs-beret"></i>' : ''}</span>${table}${bubble}${g.critic ? '<small class="dn-label critic">Food critic 📝</small>' : ''}</${tag}>`;
}

// The whole dining room in one picture, drawn from the same layout as the decor preview.
// show: a still picture for the decor screen, with nothing to tap.
function stageHTML(s, r, now, show = false) {
  const S = SCENE; const d = r.decor; const { H, slots } = sceneLayout(r.tables);
  const sp = specialToday(s); const menu = RECIPES.filter((x) => cookable(s, x)).slice(0, 4);
  const tag = show ? 'div' : 'button';
  // the pass: plates on the counter, grouped when they are the same
  const groups = [];
  r.pass.forEach((p, i) => { const k = `${p.id}|${p.stars}|${p.top || ''}`; const g = groups.find((x) => x.k === k); if (g) g.n += 1; else groups.push({ k, i, p, n: 1 }); });
  const per = Math.min(6, Math.max(1, groups.length)); const pw = Math.min(40, S.plates[1] / per);
  const plates = groups.map((g, j) => {
    const row = Math.floor(j / 6); const col = j % 6; const inRow = Math.min(6, groups.length - row * 6);
    const x = S.plates[0] + (S.plates[1] - inRow * pw) / 2 + col * pw; const y = 158 - pw - row * 15;
    return `<${tag} class="dn-plate ${selPlate === g.i ? 'sel' : ''} ${row ? 'back' : ''}" data-plate="${g.i}" style="${U(x, y, pw, pw, H)}" aria-label="${esc(dishName(g.p.id))}, ${g.p.stars} stars">${plateSVG(g.p.id, g.p.top)}${g.p.id !== 'latte' ? '<i class="dn-steam-s"></i>' : ''}${starRow(g.p.stars)}${g.n > 1 ? `<i class="rs-n">x${g.n}</i>` : ''}</${tag}>`;
  }).join('');
  const emptyPass = !r.pass.length ? `<div class="dn-passnote" style="${U(92, 128, 150, 22, H)}">Nothing ready yet. Cook in the kitchen!</div>` : '';
  const tables = slots.map((b, t) => slotHTML(s, r, t, now, U(b.x, b.y, b.w, b.h, H), show)).join('');
  const lattes = r.guests.some((g) => ordered(g) && wantsLatte(g));
  const hot = (key, box, label, extra = '') => show ? '' : `<button class="dn-hot ${extra}" ${key} style="${U(...box, H)}" aria-label="${label}"></button>`;
  const corner = d.corner !== 'none' && !show ? `<button class="dn-hot dn-fun" data-fun="${d.corner}" style="${U(...S.corner, H)}" aria-label="${esc(decorItem('corner', d.corner).name)}">${funNew(r, d.corner) ? '<i class="hot-spark">✦</i>' : ''}</button>` : '';
  const plant = d.plant !== 'none' && !show ? `<button class="dn-hot dn-fun" data-fun="${d.plant}" style="${U(...S.plant, H)}" aria-label="${esc(decorItem('plant', d.plant).name)}">${funNew(r, d.plant) ? '<i class="hot-spark">✦</i>' : ''}</button>` : '';
  const live = pops.filter((p) => p.until > now).map((p) => `<span class="dn-pop ${p.cls}" style="left:${(p.x / 3.6).toFixed(2)}%;top:${(p.y / H * 100).toFixed(2)}%">${p.html}</span>`).join('');
  const notes = now < danceUntil && d.corner === 'jukebox' ? '<span class="dn-notes" style="left:84%;top:' + (140 / H * 100).toFixed(1) + '%"><i>♪</i><i>♫</i><i>♪</i></span>' : '';
  return `<div class="dn-stage ${now < danceUntil ? 'dance' : ''} ${show ? 'still' : ''}" style="aspect-ratio:360/${H}">
    ${sceneSVG(d, r.tables, show ? 'pv' : 'dn')}
    <div class="dn-sign" style="${U(...S.sign, H)}"><b>${esc(d.name)}</b>${r.gold ? `<span class="rs-gold">${'★'.repeat(Math.min(5, r.gold))}</span>` : ''}</div>
    <${tag} class="dn-board" data-rs="book" style="${U(...S.board, H)}" aria-label="Today's menu. Open the recipe book"><b>Today's menu</b>${menu.length ? menu.map((x) => `<span class="${x.id === sp ? 'sp' : ''}">${esc(x.name)}<i>${money(plateValue(s, x.id, 1))}</i></span>`).join('') : '<span>Nothing yet</span>'}</${tag}>
    <${tag} class="dn-special" data-spec="1" style="${U(...S.special, H)}" aria-label="Today's special">${sp ? `${plateSVG(sp)}<span><b>Special</b>${esc(dishName(sp))}</span>` : '<span><b>Special</b>None today</span>'}</${tag}>
    ${hot('data-rs="kitchen"', S.door, 'Go into the kitchen', 'door')}
    ${show ? '' : `<button class="dn-jar ${jarFull(r) ? 'full' : ''}" data-rs="tips" style="${U(...S.jar, H)}" ${r.tips ? '' : 'disabled'} aria-label="Tip jar, ${money(r.tips)}">${jarSVG(r.jar / JAR_FULL)}</button>`}
    ${hot('data-rs="coffee"', S.machine, 'Go to the coffee bar', lattes ? 'want' : '')}
    ${corner}${plant}
    ${emptyPass}${plates}
    ${tables}
    ${notes}${live}
    ${combo.n >= 2 && now - combo.last < 2500 ? `<span class="dn-combo">Combo x${combo.n}!</span>` : ''}
  </div>`;
}

function roomHTML(s, now) {
  const r = rs(s);
  const menu = RECIPES.filter((x) => cookable(s, x));
  const noMenu = !menu.length ? '<p class="hint">Grow fruit and veggies for the Farmers Market to start cooking. Each dish needs produce from your market basket.</p>' : '';
  const line = selPlate !== null && r.pass[selPlate] ? `Now tap the cow who ordered the <b>${esc(dishName(r.pass[selPlate].id).toLowerCase())}</b>.`
    : r.guests.some((g) => !ordered(g)) ? 'A cow is ringing the bell! Tap it to take its order.'
      : r.dirty.length ? 'Clear the dirty plates so the next cow can sit.'
        : r.pass.length ? 'Tap a dish on the counter, then the cow who ordered it.'
          : r.guests.length ? 'Your cows are waiting. Go through the kitchen door to cook!' : 'Waiting for cows to come in.';
  return `${statusHTML(r)}${noMenu}
    ${stageHTML(s, r, now)}
    <p class="rs-tip-line">${line}${r.pass.length >= PASS_CAP ? ' <b>The counter is full.</b>' : ''}</p>
    <div class="rs-btns"><button class="pill" data-rs="kitchen">🍳 Kitchen</button><button class="pill" data-rs="coffee">☕ Coffee bar${r.guests.some((g) => ordered(g) && wantsLatte(g)) ? ' <i class="rs-dot"></i>' : ''}</button><button class="pill rs-jar-btn ${r.tips ? 'go' : ''} ${jarFull(r) ? 'full' : ''}" data-rs="tips" ${r.tips ? '' : 'disabled'}>${jarSVG(r.jar / JAR_FULL)}<span>Tip jar<b>${money(r.tips)}</b>${jarFull(r) ? '<small>Full! +10%</small>' : ''}</span></button><button class="pill" data-rs="book">📖 Recipes</button><button class="pill" data-rs="decor">🎀 Decor</button></div>
    ${padHTML(s)}
    <div class="btns"><button class="pill" data-rs="close">Close</button></div>`;
}

// The decor preview: the same room, with a couple of cows sat down so you can see the booths in use.
function previewRoom(s) {
  const r = rs(s); const known = RECIPES.filter((x) => cookable(s, x)).map((x) => x.id);
  const dish = known[0] || (RECIPES[0] || {}).id; const cows = COWS.filter((c) => !c.draw);
  const fake = { ...r, guests: [{ t: 0, cow: (cows[0] || COWS[0]).id, dish, at: Date.now(), wait: 1e9, ordered: true }, { t: Math.min(r.tables - 1, 3), cow: (cows[3] || COWS[0]).id, dish, at: Date.now(), wait: 1e9, ordered: false }], dirty: [], pass: dish ? [{ id: dish, stars: 3 }, { id: 'latte', stars: 2, top: 'heart' }] : [] };
  const keep = selPlate; selPlate = null; const html = stageHTML(s, fake, Date.now(), true); selPlate = keep;
  return html;
}

// The order pad: the cow points at the dish it wants, and you tap that dish's name.
function padHTML(s) {
  if (!pad) return '';
  const g = rs(s).guests.find((x) => x.t === pad.t && !ordered(x));
  if (!g) { pad = null; return ''; }
  const opts = orderChoices(s, g);
  return `<div class="rs-pad-wrap"><div class="rs-pad"><div class="rs-pad-top"><span class="rs-pad-cow">${put(cowArt(g.cow))}</span><span class="rs-say"><small>${esc(cowName(g.cow))}</small>Moo! This one, please${g.latte ? ', and a latte' : ''}.<span class="rs-say-art">${plateSVG(g.dish)}${g.latte ? cupSVG('heart') : ''}</span></span></div>
    <div class="rs-pad-paper"><b>🧾 Order pad</b><small>Tap the dish the cow wants</small>${opts.map((id) => `<button class="rs-opt" data-order="${id}">${esc(dishName(id))}</button>`).join('')}</div>
    <button class="pill" data-padclose="1">Later</button></div></div>`;
}
// Open orders, for the kitchen: what the seated cows still want.
function ordersLine(s) {
  const n = {}; for (const g of rs(s).guests) { if (!ordered(g)) continue; if (wantsDish(g)) n[g.dish] = (n[g.dish] || 0) + 1; if (wantsLatte(g)) n.latte = (n.latte || 0) + 1; }
  const items = Object.entries(n); if (!items.length) return '';
  return `<div class="rs-orders"><b>🧾 Orders</b>${items.map(([id, k]) => `<span>${esc(dishName(id))}${k > 1 ? ` x${k}` : ''}</span>`).join('')}</div>`;
}

// The coffee bar: hold Pour to steam milk into the cup, let go on the line, then pick a design.
function coffeeHTML(s) {
  const r = rs(s);
  const want = r.guests.filter((g) => ordered(g) && wantsLatte(g)).length;
  const onPass = r.pass.filter((p) => p.id === 'latte').length;
  const full = r.pass.length >= PASS_CAP;
  const rad = (k) => (14 * Math.min(1.08, k)).toFixed(1);
  const cup = brew.phase === 'art' && brew.art ? cupSVG(brew.art, 'rs-big-cup')
    : `<svg viewBox="0 0 60 60" class="rs-big-cup"><ellipse cx="30" cy="31" rx="27" ry="25" fill="#fff" ${st(1.8)}/><ellipse cx="30" cy="31" rx="20" ry="18.5" fill="#f2e7dc" stroke="#e5d3c4" stroke-width="1.2"/><path d="M51 22 q8 -2 8 6 q0 7 -8 6" fill="none" ${st(2.4)}/><circle cx="30" cy="28" r="17" fill="#fff" ${st(2)}/><circle cx="30" cy="28" r="14" fill="#a8693f"/>
      <circle id="rsMilk" cx="30" cy="28" r="${brew.phase === 'art' ? rad(brew.size) : 0}" fill="${MILK}" opacity=".95"/><circle cx="30" cy="28" r="${rad(POUR_TARGET)}" fill="none" stroke="#e0709a" stroke-width="1" stroke-dasharray="2 1.6"/></svg>`;
  const top = `<h2>☕ Coffee bar</h2><p class="small rs-center">${want ? `<b>${want} cow${want === 1 ? '' : 's'}</b> would like a latte.` : 'No cow is waiting for a latte right now, but you can make some ahead.'}${onPass ? ` ${onPass} on the pass.` : ''}</p>`;
  let body;
  if (brew.phase === 'art') {
    body = `<p class="rs-center rs-pour-res">${starRow(brew.stars)} ${brew.size > 1 ? 'A little spilled over the top.' : brew.stars === 3 ? 'A perfect pour!' : brew.size < POUR_TARGET ? 'A bit short on milk.' : 'A touch too much milk.'}</p>
      <div class="rs-arts">${LATTE_ARTS.map(([k, label]) => `<button class="rs-art ${brew.art === k ? 'on' : ''}" data-art="${k}">${cupSVG(k, 'rs-art-cup')}<small>${label}</small></button>`).join('')}</div>
      <div class="btns"><button class="pill go" data-latte="1" ${brew.art && !full ? '' : 'disabled'}>${full ? 'The pass is full' : brew.art ? `Put it on the pass · ${money(latteValue(s, brew.stars))}` : 'Pick a design'}</button><button class="pill" data-repour="1">Pour again</button></div>`;
  } else {
    body = `<p class="small rs-center">Hold <b>Pour</b> and let go when the milk reaches the pink line. Prettier cups pay more: ${money(latteValue(s, 1))} up to ${money(latteValue(s, 3))}.</p>
      <div class="btns"><button class="pill go rs-pour" id="rsPour" ${full ? 'disabled' : ''}>${full ? 'The pass is full' : '🥛 Hold to pour'}</button></div>`;
  }
  return `${top}<div class="rs-bar-art">${cup}</div>${body}
    <div class="btns"><button class="pill" data-rs="room">🍽️ Restaurant</button><button class="pill" data-rs="kitchen">🍳 Kitchen</button></div>`;
}

const KITCHEN_ART = (s) => `<svg viewBox="0 0 360 170" class="rs-kitchen-art" aria-hidden="true">
  ${Array.from({ length: 5 }, (_, r) => Array.from({ length: 10 }, (_, c) => `<rect x="${c * 40 + (r % 2 ? 20 : 0) - 20}" y="${r * 24}" width="40" height="24" fill="${(r + c) % 2 ? '#fde7ee' : '#fff'}" stroke="#f2cfd9" stroke-width="1"/>`).join('')).join('')}
  <rect x="226" y="10" width="104" height="70" rx="9" fill="#cfeaff" ${st()}/><path d="M278 10 V80 M226 45 H330" ${st(2.2)}/><circle cx="306" cy="28" r="8" fill="#fff3b0"/><path d="M220 10 q29 26 58 0 q29 26 58 0" fill="#ff9fbd" ${st(1.8)}/>
  <rect x="18" y="58" width="168" height="8" rx="3" fill="#e3b47c" ${st(1.8)}/>${[['#ffd36e', 'FLOUR'], ['#fff', 'SUGAR'], ['#ffc9dc', 'JAM'], ['#c9f0b0', 'MINT']].map(([c, l], i) => `<rect x="${26 + i * 40}" y="26" width="30" height="32" rx="6" fill="${c}" ${st(1.8)}/><rect x="${29 + i * 40}" y="21" width="24" height="7" rx="3" fill="#e08a5a" ${st(1.4)}/><text x="${41 + i * 40}" y="46" font-size="6.5" font-weight="800" fill="${O}" text-anchor="middle" font-family="sans-serif">${l}</text>`).join('')}
  <rect x="0" y="120" width="360" height="50" fill="#e8c39a"/><rect x="0" y="112" width="360" height="14" fill="#fffaf0" ${st(2.2)}/>
  <rect x="14" y="78" width="70" height="38" rx="6" fill="#d9a066" ${st(2.2)}/><path d="M14 96 H84" stroke="#b47a44" stroke-width="2"/>
  <g transform="translate(18 58) scale(.75)">${produceSVG('carrot').replace(/^<svg[^>]*>|<\/svg>$/g, '')}</g><g transform="translate(46 60) scale(.7)">${produceSVG('apple').replace(/^<svg[^>]*>|<\/svg>$/g, '')}</g>
  <ellipse cx="150" cy="96" rx="36" ry="9" fill="#fff6e8" ${st(2.2)}/><path d="M114 96 Q117 122 150 122 Q183 122 186 96" fill="#a9d8f5" ${st(2.2)}/><path d="M160 92 L176 66" stroke="#c98a4a" stroke-width="5" stroke-linecap="round"/>
  <rect x="262" y="78" width="80" height="36" rx="8" fill="#fff0f5" ${st(2.2)}/><rect x="272" y="86" width="60" height="22" rx="5" fill="#ffcf8a" ${st(1.8)}/>
  <g transform="translate(196 52) scale(.62)">${cowArt(COWS[0].id).replace(/^<svg[^>]*>|<\/svg>$/g, '')}</g>
  <g transform="translate(227 58)"><path d="M-14 6 Q-21 -7 -10 -10 Q-7 -21 4 -16 Q14 -21 16 -9 Q25 -5 16 6Z" fill="#fff" ${st(1.8)}/><rect x="-13" y="4" width="28" height="8" rx="2" fill="#fff" ${st(1.8)}/></g></svg>`;

function needsHTML(s, rec) {
  return Object.entries(rec.needs).map(([id, n]) => { const have = haveCrop(s, id); return `<span class="rs-need ${have >= n ? 'ok' : 'short'}">${produceSVG(id)}<b>${Math.min(have, 99)}/${n}</b></span>`; }).join('');
}
function kitchenHTML(s) {
  const r = rs(s); const sp = specialToday(s);
  if (r.cooking) return cookHTML(s);
  const known = RECIPES.filter((x) => dishKnown(s, x.id));
  const rows = known.map((rec) => {
    const open = recipeOpen(s, rec); const have = open && haveAll(s, rec); const room = r.pass.length + rec.makes <= PASS_CAP;
    const main = cropOf(Object.keys(rec.needs)[0]);
    const why = !open ? (rec.honey ? 'Grow the other ingredients first' : `Grow ${esc(main.many || main.name)} first`) : !have ? (rec.fish ? `Catch more ${esc(main.many)} at the park pond` : rec.honey && haveCrop(s, 'honey') < rec.needs.honey ? 'Collect more honey from your beehives' : 'Not enough in your basket') : !room ? 'Serve some dishes first' : '';
    return `<div class="rs-recipe ${have && room ? '' : 'off'}">${pieSVG(rec.id)}<div class="rs-rtxt"><b>${esc(rec.name)}${rec.id === sp ? ' <em class="rs-sp-tag">Special</em>' : ''}</b><small>Makes ${rec.makes} · ${money(plateValue(s, rec.id, 1))} each</small><span class="rs-needs">${needsHTML(s, rec)}</span>${why ? `<small class="rs-why">${why}</small>` : ''}</div>
      <button class="pill ${have && room ? 'go' : ''}" data-cook="${rec.id}" ${have && room ? '' : 'disabled'}>Cook</button></div>`;
  }).join('');
  const next = cooksToNext(s);
  return `<h2>🍳 Your kitchen</h2>${KITCHEN_ART(s)}
    <p class="small rs-center">Pick a recipe and cook it yourself. A perfect bake gets 3 stars and sells for more.${next ? ` Cook ${next} more dish${next === 1 ? '' : 'es'} to learn a new recipe.` : ''}</p>
    ${ordersLine(s)}<div class="rs-recipes">${rows || '<p class="hint">No recipes yet.</p>'}</div>
    <div class="btns"><button class="pill" data-rs="room">🍽️ Restaurant</button><button class="pill" data-rs="coffee">☕ Coffee bar</button><button class="pill" data-rs="book">📖 Recipes</button></div>`;
}

const STEPS = [['add', 'Add'], ['stir', 'Stir'], ['bake', 'Bake'], ['decorate', 'Decorate']];
function cookHTML(s) {
  const r = rs(s); const c = r.cooking; const rec = recipeOf(c.id);
  const chips = `<div class="rs-steps">${STEPS.map(([id, n], i) => `<span class="${id === c.step ? 'on' : STEPS.findIndex((x) => x[0] === c.step) > i ? 'done' : ''}">${i + 1} ${n}</span>`).join('')}</div>`;
  const pieces = Object.entries(rec.needs).flatMap(([id, n]) => Array.from({ length: Math.min(n, 4) }, () => id)).slice(0, 6);
  let body = '';
  const bowl = (fill = '#ffe2b8', extra = '') => `<svg viewBox="0 0 200 120" class="rs-bowl" aria-hidden="true"><ellipse cx="100" cy="40" rx="78" ry="20" fill="#fff6e8" ${st()}/><path d="M22 40 Q26 112 100 112 Q174 112 178 40" fill="#a9d8f5" ${st()}/><ellipse cx="100" cy="40" rx="66" ry="14" fill="${fill}"/>${extra}</svg>`;
  if (c.step === 'add') {
    body = `<p class="rs-do">Tap each one to drop it in the bowl</p><div class="rs-pieces">${pieces.map((id, i) => `<button class="rs-piece ${i < c.added ? 'in' : ''}" data-piece="${i}" ${i < c.added ? 'disabled' : ''}>${produceSVG(id)}</button>`).join('')}</div>
      <div class="rs-bowl-wrap">${bowl(c.added ? '#ffc98a' : '#fff1dc')}</div><p class="small rs-center">${c.added} of ${pieces.length} added</p>`;
  } else if (c.step === 'stir') {
    body = `<p class="rs-do">Draw circles around the bowl to mix</p><div class="rs-bowl-wrap rs-stir" id="rsStir">${bowl('#ffc98a', `<path d="M70 38 a30 8 0 1 1 60 0" stroke="#fff" stroke-width="3" fill="none"/><path d="M128 34 L150 6" stroke="#c98a4a" stroke-width="7" stroke-linecap="round"/>`)}<svg viewBox="0 0 200 120" class="rs-swirl" aria-hidden="true"><path d="M40 70 a62 46 0 1 1 120 0" stroke="#ff8fb1" stroke-width="3.5" fill="none" stroke-dasharray="8 7"/><path d="M152 64 l10 10 l-14 4Z" fill="#ff8fb1"/></svg></div>
      <div class="rs-meter"><i id="rsStirBar" style="width:${Math.round(c.stir * 100)}%"></i></div><p class="small rs-center">Or tap the bowl to stir</p>`;
  } else if (c.step === 'bake') {
    body = `<p class="rs-do">Tap Take it out when the marker is in the gold</p><div class="rs-oven"><svg viewBox="0 0 120 110" aria-hidden="true"><rect x="6" y="4" width="108" height="102" rx="12" fill="#fff0f5" ${st()}/>${[30, 60, 90].map((x) => `<circle cx="${x}" cy="20" r="6" fill="#fff" ${st(1.6)}/>`).join('')}<rect x="18" y="36" width="84" height="58" rx="9" fill="#ffcf8a" ${st(2.2)}/><rect x="26" y="44" width="68" height="42" rx="6" fill="#ff9f43" opacity=".45"/><g transform="translate(36 40) scale(.8)">${pieSVG(c.id).replace(/^<svg[^>]*>|<\/svg>$/g, '')}</g></svg></div>
      <div class="rs-bake"><span class="z1"></span><span class="z2"></span><span class="z3"></span><span class="z2"></span><span class="z1"></span><i id="rsMark"></i></div>
      <div class="rs-bake-labels"><small>soft</small><small class="gold">perfect</small><small>burnt</small></div>
      <div class="btns"><button class="pill go" data-bake="1">🔥 Take it out!</button></div>`;
  } else if (c.step === 'decorate') {
    body = `<p class="rs-do">${starRow(c.stars)} ${['', 'A little uneven, still tasty!', 'Lovely bake!', 'Perfect bake!'][c.stars]} Now pick a topping</p><div class="rs-deco">${plateSVG(c.id, c.topping)}</div>
      <div class="rs-toppings">${[['sprinkles', 'Sprinkles'], ['icing', 'Icing'], ['berry', 'Berry']].map(([id, n]) => `<button class="pill ${c.topping === id ? 'on' : ''}" data-top="${id}">${n}</button>`).join('')}</div>
      <div class="btns"><button class="pill go" data-finish="1">🍽️ Send to the restaurant</button></div>`;
  }
  return `<h2>Making ${esc(rec.name.toLowerCase())}</h2>${chips}<div class="rs-cook">${body}</div>`;
}

function bookHTML(s) {
  const r = rs(s); const known = dishesKnown(s);
  const fishCells = FISH_DISHES.map((rec) => {
    const b = r.book[rec.id]; const f = cropOf(Object.keys(rec.needs)[0]);
    if (!recipeOpen(s, rec)) return `<div class="rs-page locked"><b class="rs-q">🎣</b><b>Pond recipe</b><small>Catch a ${esc(f.one)} at the park pond</small></div>`;
    return `<div class="rs-page">${pieSVG(rec.id)}<b>${esc(rec.name)}</b><small>${b ? `Cooked ${b.n} time${b.n === 1 ? '' : 's'}` : 'Not cooked yet'}</small>${b ? `<small>Best ${starRow(b.best)}</small>` : ''}<small class="rs-needs">${needsHTML(s, rec)}</small></div>`;
  }).join('');
  const honeyCells = HONEY_DISHES.map((rec) => {
    const b = r.book[rec.id];
    if (!recipeOpen(s, rec)) return `<div class="rs-page locked"><b class="rs-q">🍯</b><b>Honey recipe</b><small>${(s.bees && s.bees.hives) ? 'Grow its other ingredients in the garden' : 'Build a beehive by your garden'}</small></div>`;
    return `<div class="rs-page">${pieSVG(rec.id)}<b>${esc(rec.name)}</b><small>${b ? `Cooked ${b.n} time${b.n === 1 ? '' : 's'}` : 'Not cooked yet'}</small>${b ? `<small>Best ${starRow(b.best)}</small>` : ''}<small class="rs-needs">${needsHTML(s, rec)}</small></div>`;
  }).join('');
  const cells = BOOK.map((rec, i) => {
    const b = r.book[rec.id];
    if (i >= known) return `<div class="rs-page locked"><b class="rs-q">?</b><b>Secret recipe</b><small>Learn it by cooking ${COOKS_PER_DISH * (i - known) + cooksToNext(s)} more dish${COOKS_PER_DISH * (i - known) + cooksToNext(s) === 1 ? '' : 'es'}</small></div>`;
    return `<div class="rs-page">${pieSVG(rec.id)}<b>${esc(rec.name)}</b><small>${b ? `Cooked ${b.n} time${b.n === 1 ? '' : 's'}` : 'Not cooked yet'}</small>${b ? `<small>Best ${starRow(b.best)}</small>` : ''}<small class="rs-needs">${needsHTML(s, rec)}</small></div>`;
  }).join('');
  return `<h2>📖 Recipe book</h2><p class="small rs-center">${known} of ${BOOK.length} recipes learned. ${cooksToNext(s) ? `Cook ${cooksToNext(s)} more dish${cooksToNext(s) === 1 ? '' : 'es'} for the next one.` : 'You know every recipe!'}${r.gold ? ` Gold stars from the critic: ${r.gold}.` : ''}</p>
    <div class="rs-book">${cells}</div><div class="swatch-head">🎣 From the park pond</div><div class="rs-book">${fishCells}</div><div class="swatch-head">🍯 From your beehives</div><div class="rs-book">${honeyCells}</div><div class="btns"><button class="pill" data-rs="room">Back</button></div>`;
}

let decorTab = 'wall';
function decorHTML(s) {
  const r = rs(s); const d = r.decor;
  const kind = DECOR_KINDS.find((k) => k[0] === decorTab) || DECOR_KINDS[0];
  const sw = (k, it) => { const own = d.owned[k].includes(it.id); const on = d[k] === it.id;
    return `<button class="rs-sw ${on ? 'sel' : ''}" data-decor="${k}:${it.id}" ${!own && s.hearts < it.price ? 'disabled' : ''}>${swatchArt(k, it)}<b>${esc(it.name)}</b><small>${on ? 'Using' : own ? 'Owned' : `${ico('heart')} ${it.price}`}</small></button>`; };
  const lv = cosyLevel(d); const pts = cosyPoints(d); const next = COSY_STEPS[lv];
  const tp = nextTablePrice(s);
  return `<h2>🎀 Restaurant decor</h2>
    <div class="rs-preview-box">${previewRoom(s)}</div>
    <div class="rs-cosy-card">${cosyHearts(lv)}<span><b>Cosiness ${pts} of ${COSY_MAX}</b><small>${lv ? `Tips +${Math.round(lv * COSY_TIP * 100)}% and cows come ${Math.round(lv * COSY_ARRIVE * 100)}% sooner.` : 'Decorate to make cows tip more and come sooner.'}${next ? ` Next heart at ${next}.` : ' As cosy as it gets!'}</small></span></div>
    <div class="rs-dtabs">${DECOR_KINDS.map(([k, label]) => `<button class="rs-dtab ${k === kind[0] ? 'on' : ''}" data-dtab="${k}">${label}</button>`).join('')}<button class="rs-dtab ${decorTab === 'more' ? 'on' : ''}" data-dtab="more">Sign and tables</button></div>
    ${decorTab === 'more' ? `<div class="swatch-head">Name sign</div><div class="rs-name"><input id="rsName" maxlength="24" value="${esc(d.name)}" aria-label="Restaurant name"><button class="pill go" data-rs="name">Save</button></div>
      <div class="swatch-head">Tables</div><div class="rs-more-tables"><span>You have <b>${r.tables} of ${MAX_TABLES}</b> tables. More tables means more cows at once.</span>${tp ? `<button class="pill go" data-buytable="1" ${s.money >= tp ? '' : 'disabled'}>Add a table · ${money(tp)}</button>` : '<small>All tables bought!</small>'}</div>`
    : `<div class="swatch-head">${kind[1]}</div><div class="rs-swatches">${kind[2].map((it) => sw(kind[0], it)).join('')}</div>`}
    <div class="btns"><button class="pill" data-rs="room">Back</button></div>`;
}

function screenHTML(s, now = Date.now()) {
  return view === 'coffee' ? coffeeHTML(s) : view === 'kitchen' ? kitchenHTML(s) : view === 'book' ? bookHTML(s) : view === 'decor' ? decorHTML(s) : roomHTML(s, now);
}
const sigOf = (s, now) => { const r = rs(s); return view === 'room' ? JSON.stringify([r.guests.map((g) => [g.t, g.cow, g.dish, patienceOf(g, now), g.ordered, g.gotDish, g.gotLatte]), r.dirty, r.jar, r.pass.length, r.tips, selPlate, r.decor, pad, r.tables, r.today, now < danceUntil, pops.filter((p) => p.until > now).length, leaving.filter((x) => x.until > now).length, combo.n >= 2 && now - combo.last < 2500]) : view === 'coffee' && brew.phase !== 'pouring' ? JSON.stringify(r.guests.map((g) => [g.ordered, g.gotLatte, g.latte])) : ''; };

function draw() {
  const box = document.getElementById('resto'); if (!box) return;
  const s = G.state; const now = Date.now();
  box.className = `resto view-${view}`;
  box.innerHTML = screenHTML(s, now);
  lastSig = sigOf(s, now);
  bindLive(box);
}

// The stir and bake steps update on their own, without redrawing the screen.
function bindLive(box) {
  cancelAnimationFrame(bakeRaf); cancelAnimationFrame(pourRaf);
  if (view === 'coffee' && brew.phase === 'ready') {
    const btn = box.querySelector('#rsPour'); const milk = box.querySelector('#rsMilk');
    if (btn && milk) {
      const stop = () => {
        if (brew.phase !== 'pouring') return;
        cancelAnimationFrame(pourRaf);
        brew.size = Math.min(1.2, (performance.now() - pourT0) / POUR_MS); brew.stars = latteStars(brew.size); brew.phase = 'art'; brew.art = '';
        play(brew.stars === 3 ? 'yay' : 'pat'); draw();
      };
      btn.addEventListener('pointerdown', (e) => {
        if (btn.disabled) return; e.preventDefault(); btn.setPointerCapture && btn.setPointerCapture(e.pointerId);
        brew.phase = 'pouring'; pourT0 = performance.now(); btn.textContent = '🥛 Pouring…';
        const loop = (t) => { if (!milk.isConnected || brew.phase !== 'pouring') return; milk.setAttribute('r', (14 * Math.min(1.08, (t - pourT0) / POUR_MS)).toFixed(1)); if (t - pourT0 > POUR_MS * 1.2) { stop(); return; } pourRaf = requestAnimationFrame(loop); };
        pourRaf = requestAnimationFrame(loop);
      });
      ['pointerup', 'pointercancel', 'lostpointercapture'].forEach((ev) => btn.addEventListener(ev, stop));
    }
  }
  const c = rs().cooking;
  if (view === 'kitchen' && c && c.step === 'stir') {
    const el = box.querySelector('#rsStir'); if (!el) return;
    const add = (a) => { c.stir = Math.min(1, c.stir + a); const bar = box.querySelector('#rsStirBar'); if (bar) bar.style.width = `${Math.round(c.stir * 100)}%`; if (c.stir >= 0.999 && c.step === 'stir') { c.stir = 1; c.step = 'bake'; save(); play('yay'); setTimeout(draw, 250); } };
    el.addEventListener('pointerdown', (e) => { el.setPointerCapture && el.setPointerCapture(e.pointerId); stirLast = null; });
    el.addEventListener('pointermove', (e) => {
      if (!e.buttons && e.pointerType === 'mouse') return;
      const b = el.getBoundingClientRect(); const a = Math.atan2(e.clientY - (b.top + b.height / 2), e.clientX - (b.left + b.width / 2));
      if (stirLast !== null) { let d = a - stirLast; if (d > Math.PI) d -= 2 * Math.PI; if (d < -Math.PI) d += 2 * Math.PI; add(Math.abs(d) / (Math.PI * 2 * 2.5)); }
      stirLast = a;
    });
    el.addEventListener('pointerup', () => { stirLast = null; });
    el.addEventListener('click', () => add(0.1));
  }
  if (view === 'kitchen' && c && c.step === 'bake') {
    bakeT0 = performance.now();
    const mark = box.querySelector('#rsMark'); if (!mark) return;
    const loop = (t) => { const k = ((t - bakeT0) % 2400) / 2400; const pos = k < 0.5 ? k * 2 : 2 - k * 2; if (!mark.isConnected) return; mark.style.left = `${pos * 100}%`; mark.dataset.pos = pos; bakeRaf = requestAnimationFrame(loop); };
    bakeRaf = requestAnimationFrame(loop);
  }
}

function onClick(e) {
  const b = e.target.closest('button'); if (!b || b.disabled) return;
  const d = b.dataset; const s = G.state; const r = rs(s);
  if (d.rs === 'close') { closeModal(); return; }
  if (d.rs === 'room' || d.rs === 'kitchen' || d.rs === 'book' || d.rs === 'decor' || d.rs === 'coffee') { view = d.rs; selPlate = null; pad = null; if (d.rs === 'coffee' && brew.phase !== 'art') brew = { phase: 'ready', size: 0, stars: 0, art: '' }; play('tap'); draw(); const m = document.getElementById('modal'); if (m) m.scrollTop = 0; return; }
  if (d.rs === 'tips') { const full = jarFull(r); const n = collectTips(); if (n) { play('coin'); toast(`🫙 Emptied the tip jar: ${money(n)}${full ? ' (full jar, +10%!)' : ''}`); if (full) confetti(30); } draw(); return; }
  if (d.padclose) { pad = null; draw(); return; }
  if (d.order) {
    const res = takeOrder(pad ? pad.t : -1, d.order);
    if (res.err === 'wrong') { play('tap'); b.classList.add('nope'); toast('Hmm, that is not the one the cow is pointing at.'); return; }
    pad = null;
    if (res.ok) { play('yay'); toast(`🧾 Order taken${res.quick ? ', nice and quick! A bigger tip is coming' : ''}.${res.latte ? ' It wants a latte too, from the coffee bar.' : ''}`); }
    draw(); return;
  }
  if (d.clear !== undefined) { const tip = clearTable(+d.clear); if (tip) { play('pat'); toast(`✨ Table cleared. +${money(tip)} in the tip jar.`, 1800); } draw(); return; }
  if (d.art && view === 'coffee' && brew.phase === 'art') { brew.art = d.art; play('tap'); draw(); return; }
  if (d.repour) { brew = { phase: 'ready', size: 0, stars: 0, art: '' }; draw(); return; }
  if (d.latte && view === 'coffee' && brew.phase === 'art' && brew.art) {
    const res = makeLatte(brew.size, brew.art); if (!res) { toast('The pass is full. Serve some first.'); return; }
    toast(`${starRow(res.stars)} A latte is on the pass. Tap it, then the cow who wants one.`);
    brew = { phase: 'ready', size: 0, stars: 0, art: '' };
    const anyWant = r.guests.some((g) => ordered(g) && wantsLatte(g));
    if (anyWant) view = 'room';
    draw(); return;
  }
  if (d.rs === 'name') { const v = document.getElementById('rsName'); const n = setSign(v ? v.value : ''); toast(`Your sign now reads <b>${esc(n)}</b>.`); draw(); return; }
  if (d.decor) { const [kind, id] = d.decor.split(':'); const before = cosyLevel(r.decor); if (buyDecor(kind, id)) { play('yay'); if (cosyLevel(r.decor) > before) { confetti(30); toast(`${ico('heart')} Your diner feels cosier! Tips are now +${Math.round(cosyLevel(r.decor) * COSY_TIP * 100)}%.`); } } draw(); return; }
  if (d.dtab) { decorTab = d.dtab; play('tap'); draw(); return; }
  if (d.buytable) { if (buyTable()) { play('yay'); confetti(30); toast(`🍽️ A new table! You now have ${r.tables} tables.`); } else toast('You need more coins for that.'); draw(); return; }
  if (d.fun) { const res = tapFun(d.fun); if (res) { play(res.sound === 'tune' ? 'tune' : res.sound); toast(`${res.say}${res.heart ? ` · ${ico('heart')} +1` : ''}`, 2600); if (d.fun === 'jukebox') setTimeout(() => { if (view === 'room') draw(); }, 12100); } draw(); return; }
  if (d.spec) { const sp = specialToday(s); toast(sp ? `⭐ Today's special is <b>${esc(dishName(sp).toLowerCase())}</b>. Cows tip double for it all day.` : 'No special today.'); return; }
  if (d.plate !== undefined) { const i = +d.plate; selPlate = selPlate === i ? null : i; play('tap'); draw(); return; }
  if (d.table !== undefined && b.tagName === 'BUTTON') {
    const g0 = r.guests.find((x) => x.t === +d.table);
    if (g0 && !ordered(g0)) { pad = { t: g0.t }; selPlate = null; play('tap'); draw(); return; }
    if (selPlate === null) { if (g0) toast(`${esc(cowName(g0.cow))} would like <b>${esc([wantsDish(g0) ? dishName(g0.dish).toLowerCase() : '', wantsLatte(g0) ? 'a latte' : ''].filter(Boolean).join(' and '))}</b>.`); return; }
    const res = serve(selPlate, +d.table);
    if (res.err === 'wrong') { toast(`${res.critic ? 'The critic' : 'This cow'} ordered <b>${esc(res.want === 'latte' ? 'a latte' : dishName(res.want).toLowerCase())}</b>.`); return; }
    selPlate = null;
    if (!res.err) {
      play('coin');
      const now = Date.now(); const sl = sceneLayout(r.tables).slots[+d.table];
      if (sl) {
        popAt(sl.x + sl.w * 0.5, sl.y + 10, `+${money(res.pay + res.tip)}`, 'coin');
        if (res.hearts) popAt(sl.x + sl.w * 0.8, sl.y + 26, `${ico('heart')} +${res.hearts}`, 'heart');
        if (res.done) leaving.push({ t: +d.table, cow: res.cow, until: now + 1500 });
      }
      if (res.stars === 3) burstAt(document.querySelector(`.dn-slot[data-table="${+d.table}"]`), 'star', 12);
      combo = now - combo.last < COMBO_MS ? { n: combo.n + 1, last: now } : { n: 1, last: now };
      if (combo.n >= 3) play('yay');
      setTimeout(() => { if (view === 'room') draw(); }, 1700);
      if (res.critic) { if (res.gold) { confetti(80); toast(`⭐ The food critic loved it! A gold star for ${esc(r.decor.name)}, ${money(res.pay)} and ${res.hearts} hearts.`, 5000); } else toast(`📝 The critic says: "${res.stars === 2 ? 'Lovely, but not quite perfect.' : 'Hmm. Edible.'}" ${money(res.pay)}${res.hearts ? ` and ${res.hearts} hearts` : ''}.`, 4500); }
      else toast(`${res.latte ? `☕ ${starRow(res.stars)} ` : 'Served! '}${money(res.pay)} + ${money(res.tip)} tip${res.special ? ' (special: double tips!)' : ''}${res.quick ? ' (quick order bonus)' : ''}${res.hearts ? ` · ${ico('heart')} ${res.hearts}` : ''}${res.still === 'latte' ? '. It still wants its latte.' : res.still ? '. Its food is still to come.' : ''}${res.friend && res.friend.fav ? ` · 💞 ${esc(res.friend.name)}'s favourite!` : ''}`);
      if (res.goal) { confetti(60); setTimeout(() => toast(`🎯 Today's goal done! +${GOAL_HEARTS} ${ico('heart')}`, 3500), 900); }
    }
    draw(); return;
  }
  if (d.cook) { if (startCook(d.cook)) { play('pat'); draw(); } else toast('You need more produce or room on the pass for that.'); return; }
  const c = r.cooking;
  if (d.piece !== undefined && c && c.step === 'add') {
    c.added += 1; play('tap');
    const total = Object.entries(recipeOf(c.id).needs).flatMap(([id, n]) => Array.from({ length: Math.min(n, 4) }, () => id)).slice(0, 6).length;
    if (c.added >= total) { c.step = 'stir'; save(); setTimeout(draw, 300); }
    draw(); return;
  }
  if (d.bake && c && c.step === 'bake') {
    const mark = document.getElementById('rsMark'); const pos = mark ? +mark.dataset.pos || 0 : 0.5;
    cancelAnimationFrame(bakeRaf);
    c.stars = bakeStars(pos); c.step = 'decorate'; save(); play(c.stars === 3 ? 'yay' : 'pat'); if (c.stars === 3) confetti(40);
    draw(); return;
  }
  if (d.top && c && c.step === 'decorate') { c.topping = d.top; play('tap'); draw(); return; }
  if (d.finish && c && c.step === 'decorate') {
    const res = finishCook(c.topping); if (!res) return;
    view = 'room';
    toast(`${starRow(res.stars)} ${res.n} ${esc(recipeOf(res.id).many)} are on the pass!${res.learned ? ` New recipe learned: <b>${esc(res.learned.name)}</b>!` : ''}`, res.learned ? 5000 : 3200);
    if (res.learned) confetti(60);
    draw();
    if (res.stars === 3) burstAt(document.querySelector('.dn-plate:last-of-type'), 'star', 12);
    return;
  }
}

export function openRestaurant(goBack, start = 'room') {
  const s = G.state;
  if (!restoOpen(s)) {
    const wing = E.built(s, 'bookwing');
    openModal(`<h2>The Book Nook Bistro</h2><div class="hero">${cowSVG(COWS[0])}</div><p style="text-align:center">${wing ? 'Your restaurant opens once the <b>Farmers Market</b> is open, because that is where your fruit and veggies come from.' : 'Build the <b>Bookshop wing</b> in town, and open the <b>Farmers Market</b>, to start your own restaurant.'}</p><div class="btns"><button class="pill" id="rsLater">Okay</button></div>`);
    const b = document.getElementById('rsLater'); if (b) b.onclick = closeModal;
    return;
  }
  rs(s); back = goBack || null;
  view = rs(s).cooking ? 'kitchen' : start; selPlate = null;
  arrive();
  pad = null; brew = { phase: 'ready', size: 0, stars: 0, art: '' };
  const m = openModal('<div id="resto" class="resto"></div>', { onClose: () => { clearInterval(tick); tick = null; cancelAnimationFrame(bakeRaf); cancelAnimationFrame(pourRaf); save(); } });
  m.onclick = onClick;
  draw();
  clearInterval(tick);
  tick = setInterval(() => {
    if (!document.getElementById('resto')) { clearInterval(tick); tick = null; return; }
    const now = Date.now(); tickResto(now);
    if (view === 'room' || view === 'coffee') { const sig = sigOf(G.state, now); if (sig && sig !== lastSig) draw(); }
  }, 1000);
}
