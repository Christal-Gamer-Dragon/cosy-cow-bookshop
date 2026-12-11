// The mini toy store: the Toy Shelf in the bookshop, run by Tinker the calf.
// Tinker makes toys at a little workbench and puts them in the shelf's cubbies. Bookshop cows buy
// toys from the cubbies all day (even while you are away), paying into the piggy bank.
// Cows also come to the counter wishing for a toy: tap that toy on the shelf to hand it over
// for a tip, a heart (up to 10 a day) and friendship. Grant 5 wishes in a day for a bonus.
import { G, save, changed, earn, E, dayKey } from './game.js?v=202612111600';
import { COWS } from './data.js?v=202612111600';
import { cowSVG } from './art.js?v=202612111600';
import { esc, money, ico, openModal, closeModal, toast, confetti } from './ui.js?v=202612111600';
import { play } from './audio.js?v=202612111600';
import { friendPat, isRegular } from './friends.js?v=202612111600';

export const TINKER = { id: 'tinker', name: 'Tinker', base: '#fffaf3', spot: '#c9b2f0', snout: '#ffd0dc', acc: '' };
const H = 3600000;
const O = '#6b4a3f';
const st = (w = 2) => `stroke="${O}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`;

// ---------- the toys ----------
// value: what one toy sells for before upgrades (it grows with the bookshop, like the other shops).
// With the starter toys, the shelf makes about as much an hour as a new tea house.
// sold: toys sold (to shelf cows and wishes) before Tinker learns to make it.
export const TOYS = [
  { id: 'ball', name: 'Bouncy ball', many: 'bouncy balls', value: 18, sold: 0, trick: 'bounce' },
  { id: 'duck', name: 'Rubber duck', many: 'rubber ducks', value: 20, sold: 0, trick: 'wobble' },
  { id: 'blocks', name: 'Alphabet blocks', many: 'alphabet blocks', value: 22, sold: 0, trick: 'hop' },
  { id: 'teddy', name: 'Teddy bear', many: 'teddy bears', value: 26, sold: 0, trick: 'hug' },
  { id: 'top', name: 'Spinning top', many: 'spinning tops', value: 28, sold: 15, trick: 'spin' },
  { id: 'kite', name: 'Rainbow kite', many: 'rainbow kites', value: 32, sold: 40, trick: 'float' },
  { id: 'train', name: 'Wooden train', many: 'wooden trains', value: 38, sold: 80, trick: 'zoom' },
  { id: 'jack', name: 'Jack-in-the-box', many: 'jack-in-the-boxes', value: 44, sold: 130, trick: 'boing' },
  { id: 'plush', name: 'Plush cow', many: 'plush cows', value: 50, sold: 200, trick: 'hug' },
  { id: 'rocket', name: 'Toy rocket', many: 'toy rockets', value: 58, sold: 300, trick: 'float' },
  { id: 'house', name: 'Dollhouse', many: 'dollhouses', value: 66, sold: 450, trick: 'hop' },
];
export const toyOf = (id) => TOYS.find((t) => t.id === id);
const STARTERS = ['ball', 'duck', 'blocks', 'teddy'];

const ART = {
  ball: () => `<circle cx="20" cy="22" r="13" fill="#ff8fa3" ${st()}/><path d="M8 19 Q20 26 32 19" fill="none" stroke="#fff3b0" stroke-width="4"/><path d="M8 19 Q20 26 32 19" fill="none" ${st(1.4)}/><circle cx="15" cy="15" r="3" fill="#fff" opacity=".7"/>`,
  duck: () => `<path d="M7 24 Q7 34 20 34 Q33 34 33 24 Q33 20 28 21 Q24 22 22 20Z" fill="#ffd86b" ${st()}/><circle cx="16" cy="14" r="8" fill="#ffd86b" ${st()}/><path d="M7 13 l-5 2 5 2Z" fill="#ff9f43" ${st(1.4)}/><circle cx="14" cy="12" r="1.4" fill="${O}"/><path d="M20 27 q5 3 9 -1" fill="none" ${st(1.4)}/>`,
  blocks: () => `<rect x="4" y="20" width="15" height="15" rx="2" fill="#8fc8f0" ${st()}/><rect x="21" y="20" width="15" height="15" rx="2" fill="#ff9eb8" ${st()}/><rect x="12" y="5" width="15" height="15" rx="2" fill="#ffd86b" ${st()}/><text x="11.5" y="31.5" font-family="Sour Gummy, sans-serif" font-weight="800" font-size="10" fill="#fff" text-anchor="middle">A</text><text x="28.5" y="31.5" font-family="Sour Gummy, sans-serif" font-weight="800" font-size="10" fill="#fff" text-anchor="middle">B</text><text x="19.5" y="16.5" font-family="Sour Gummy, sans-serif" font-weight="800" font-size="10" fill="#fff" text-anchor="middle">C</text>`,
  teddy: () => `<circle cx="11" cy="9" r="4.5" fill="#d9a06b" ${st(1.6)}/><circle cx="29" cy="9" r="4.5" fill="#d9a06b" ${st(1.6)}/><ellipse cx="20" cy="29" rx="10" ry="9" fill="#d9a06b" ${st()}/><circle cx="20" cy="15" r="9" fill="#d9a06b" ${st()}/><ellipse cx="20" cy="18" rx="4" ry="3" fill="#f6dcc0" ${st(1.2)}/><circle cx="16.5" cy="13" r="1.3" fill="${O}"/><circle cx="23.5" cy="13" r="1.3" fill="${O}"/><path d="M16 24 l4 3 4 -3 -4 -2Z" fill="#ff8fb1" ${st(1.2)}/>`,
  top: () => `<path d="M20 3 V9" ${st(2.4)}/><path d="M6 17 Q20 8 34 17 L20 37Z" fill="#c9b2f0" ${st()}/><path d="M9 20 Q20 14 31 20" fill="none" stroke="#ff8fb1" stroke-width="3"/><path d="M13 26 Q20 22 27 26" fill="none" stroke="#9fe3c4" stroke-width="3"/><path d="M6 17 Q20 8 34 17 L20 37Z" fill="none" ${st()}/>`,
  kite: () => `<path d="M20 3 L33 17 L20 30 L7 17Z" fill="#ff9eb8" ${st()}/><path d="M20 3 L33 17 L20 17Z" fill="#ffd86b"/><path d="M20 17 L20 30 L7 17Z" fill="#8fc8f0"/><path d="M20 3 L33 17 L20 30 L7 17Z M20 3 V30 M7 17 H33" fill="none" ${st(1.6)}/><path d="M20 30 q-4 3 0 5 q4 2 0 5" fill="none" ${st(1.4)}/>`,
  train: () => `<rect x="4" y="13" width="18" height="15" rx="2" fill="#ff8fa3" ${st()}/><rect x="7" y="16" width="8" height="6" rx="1" fill="#e6f6ff" ${st(1.2)}/><rect x="22" y="18" width="14" height="10" rx="2" fill="#8fc8f0" ${st()}/><rect x="27" y="10" width="5" height="8" fill="#6b4a3f"/><circle cx="10" cy="31" r="4" fill="#ffd86b" ${st(1.6)}/><circle cx="20" cy="31" r="4" fill="#ffd86b" ${st(1.6)}/><circle cx="30" cy="31" r="4" fill="#ffd86b" ${st(1.6)}/><circle cx="31" cy="6" r="2.4" fill="#fff" opacity=".85"/>`,
  jack: () => `<rect x="7" y="20" width="26" height="16" rx="2" fill="#8fc8f0" ${st()}/><path d="M7 20 L3 14 L27 14 L33 20" fill="#ffd86b" ${st(1.6)}/><path d="M20 20 q-5 -2 0 -4 q5 -2 0 -4" fill="none" ${st(1.6)}/><circle cx="20" cy="8" r="5" fill="#fff3d6" ${st(1.6)}/><path d="M15 5 l-2 -4 4 2 3 -3 3 3 4 -2 -2 4" fill="#ff8fb1" ${st(1.2)}/><circle cx="18.5" cy="8" r=".9" fill="${O}"/><circle cx="21.5" cy="8" r=".9" fill="${O}"/><path d="M17 27 h6 M20 24 v6" stroke="#fff" stroke-width="2"/>`,
  plush: () => `<ellipse cx="20" cy="29" rx="12" ry="8" fill="#fff" ${st()}/><circle cx="25" cy="30" r="3" fill="#8fc8f0"/><path d="M9 12 l-4 -3 M31 12 l4 -3" ${st(1.6)}/><ellipse cx="20" cy="15" rx="11" ry="9" fill="#fff" ${st()}/><circle cx="13" cy="11" r="3" fill="#8fc8f0"/><ellipse cx="20" cy="20" rx="6" ry="4" fill="#ffd0dc" ${st(1.2)}/><circle cx="16" cy="14" r="1.3" fill="${O}"/><circle cx="24" cy="14" r="1.3" fill="${O}"/><path d="M16 5 q4 -4 8 0" fill="none" stroke="#ff8fb1" stroke-width="2.4"/>`,
  rocket: () => `<path d="M20 3 Q30 12 28 27 H12 Q10 12 20 3Z" fill="#fff" ${st()}/><circle cx="20" cy="15" r="4" fill="#8fc8f0" ${st(1.4)}/><path d="M12 22 L6 31 H12Z M28 22 L34 31 H28Z" fill="#ff8fa3" ${st(1.6)}/><path d="M14 27 Q20 39 26 27" fill="#ffd86b" ${st(1.4)}/><path d="M14 9 Q20 5 26 9" fill="none" stroke="#ff8fa3" stroke-width="2.4"/>`,
  house: () => `<path d="M4 18 L20 5 L36 18Z" fill="#ff9eb8" ${st()}/><rect x="7" y="18" width="26" height="18" fill="#fff3d6" ${st()}/><rect x="11" y="22" width="7" height="6" fill="#8fc8f0" ${st(1.2)}/><path d="M14.5 22 V28 M11 25 H18" ${st(1)}/><rect x="22" y="24" width="7" height="12" rx="1" fill="#c9b2f0" ${st(1.2)}/><circle cx="20" cy="12" r="2.4" fill="#ffd86b" ${st(1.2)}/>`,
};
export const toySVG = (id, cls = 'toy-art') => `<svg viewBox="0 0 40 40" class="${cls}" aria-hidden="true">${(ART[id] || ART.ball)()}</svg>`;
const toyInner = (id) => (ART[id] || ART.ball)();

// ---------- state ----------
export const TOY_UPS = [
  { id: 'tools', name: "Tinker's tools", what: (l) => `Tinker makes ${makeRateAt(l)} toys an hour`, max: 3, base: 8000, mult: 1.8 },
  { id: 'window', name: 'Window display', what: (l) => `Cows buy ${buyRateAt(l)} toys an hour from the shelf`, max: 3, base: 9000, mult: 1.8 },
  { id: 'cubbies', name: 'More cubbies', what: (l) => `${4 + l} cubbies on the shelf, ${CUBBY_CAP} toys in each`, max: 2, base: 7000, mult: 1.7 },
  { id: 'paint', name: 'Shiny paint', what: (l) => (l ? `Toys sell for ${15 * l}% more` : 'Plain wooden toys'), max: 3, base: 12000, mult: 1.9 },
  { id: 'bell', name: 'Wish bell', what: (l) => `Room for ${3 + l} wishes, a new one every ${wishMinsAt(l)} minutes`, max: 2, base: 10000, mult: 2 },
];
export const CUBBY_CAP = 6;
export const WISH_HEARTS = 10;   // one heart per granted wish, up to 10 a day
export const DAILY_GOAL = 5;     // grant 5 wishes in a day for a bonus
const GOAL_HEARTS = 3;
const JAR_HOURS = 10;            // the piggy bank holds about 10 hours of shelf sales
const makeRateAt = (l) => 16 + 8 * l;
const buyRateAt = (l) => 10 + 5 * l;
const wishMinsAt = (l) => 12 - 3 * l;

export const toyStoreOpen = (s = G.state) => !!(s && s.toyShelf);
function ts(s = G.state) {
  if (!s.toys || typeof s.toys !== 'object') s.toys = {};
  const t = s.toys; t.up = t.up || {}; t.box = t.box || {}; t.cubbies = t.cubbies || []; t.wishes = t.wishes || [];
  // The first time the toy shelf runs (or an older save that already had the Toy Shelf), Tinker
  // starts with a few of each starter toy, and one cow is already wishing.
  if (!t.started && s.toyShelf) {
    const now = Date.now();
    t.started = now; t.t = now; t.wishAt = now + wishMinsAt(0) * 60000;
    t.cubbies = STARTERS.map((id) => ({ id, n: 3 }));
    t.wishes = [newWish(s)];
  }
  return t;
}
const lvl = (s, id) => ts(s).up[id] || 0;
export const toyUpCost = (u, l) => Math.round(u.base * Math.pow(u.mult, l) / 100) * 100;
export const cubbyCount = (s = G.state) => 4 + lvl(s, 'cubbies');
const maxWishes = (s) => 3 + lvl(s, 'bell');
export const makeRate = (s = G.state) => makeRateAt(lvl(s, 'tools'));
export const buyRate = (s = G.state) => buyRateAt(lvl(s, 'window'));
export const toysSold = (s = G.state) => (s.toys && s.toys.sold) || 0;
export const toyUnlocked = (s, t) => toysSold(s) >= t.sold;
// Toy prices grow with the bookshop, like the tea house and the market, so the shelf stays worth running.
const shopScale = (s) => Math.max(1, (E.activeMoneyPerMinute(s) * 60 * 0.2) / 200);
export function toyPrice(s, id) {
  const t = toyOf(id); if (!t) return 0;
  return t.value * shopScale(s) * (1 + 0.15 * lvl(s, 'paint')) * E.townSales(s, 'toys');
}
const avgPrice = (s) => {
  const kinds = ts(s).cubbies.filter(Boolean).map((c) => c.id);
  const list = kinds.length ? kinds : STARTERS;
  return list.reduce((a, id) => a + toyPrice(s, id), 0) / list.length;
};
export const jarCap = (s = G.state) => buyRate(s) * avgPrice(s) * JAR_HOURS;
export const shelfCount = (s = G.state) => ts(s).cubbies.reduce((a, c) => a + (c ? c.n : 0), 0);
const have = (s, id) => (ts(s).box[id] || 0) + ts(s).cubbies.reduce((a, c) => a + (c && c.id === id ? c.n : 0), 0);

// Tinker makes toys and cows buy them, in small steps for the time since the last tick (works for time away too).
export function tickToys(now = Date.now()) {
  const s = G.state; if (!toyStoreOpen(s)) return 0;
  const t = ts(s);
  const from = Math.max(t.t || now, now - 7 * 24 * H); // a week away is plenty
  t.t = now;
  let got = 0;
  const cap = jarCap(s);
  const n = t.cubbies.length;
  for (let at = from; at < now;) {
    const dt = Math.min(5 * 60000, now - at) / H; at += dt * H;
    t.makeAcc = (t.makeAcc || 0) + makeRate(s) * dt;
    while (t.makeAcc >= 1) {
      // Top up whichever cubby is emptiest.
      let best = -1;
      for (let i = 0; i < n; i++) { const c = t.cubbies[i]; if (c && c.n < CUBBY_CAP && (best < 0 || c.n < t.cubbies[best].n)) best = i; }
      if (best < 0) { t.makeAcc = 0; break; }
      t.cubbies[best].n += 1; t.makeAcc -= 1; t.made = (t.made || 0) + 1;
    }
    if ((t.jar || 0) >= cap) { t.buyAcc = 0; continue; }
    t.buyAcc = (t.buyAcc || 0) + buyRate(s) * dt;
    while (t.buyAcc >= 1) {
      const full = t.cubbies.filter((c) => c && c.n > 0);
      if (!full.length) { t.buyAcc = 0; break; }
      const c = full[(t.rr = ((t.rr || 0) + 1) % full.length)];
      const p = toyPrice(s, c.id);
      c.n -= 1; t.jar = (t.jar || 0) + p; got += p; t.sold = (t.sold || 0) + 1; t.buyAcc -= 1;
      if (t.jar >= cap) { t.jar = cap; t.buyAcc = 0; break; }
    }
  }
  // A new wish every 12 minutes (less with the Wish bell), up to the counter's room.
  const gap = wishMinsAt(lvl(s, 'bell')) * 60000;
  if (!t.wishAt) t.wishAt = now + gap;
  while (t.wishes.length < maxWishes(s) && t.wishAt <= now) { t.wishes.push(newWish(s)); t.wishAt += gap; }
  if (t.wishes.length >= maxWishes(s) && t.wishAt < now) t.wishAt = now + gap;
  return got;
}
export const wishesWaiting = (s = G.state) => (toyStoreOpen(s) ? ts(s).wishes.length : 0);
export const jarCoins = (s = G.state) => (toyStoreOpen(s) ? ts(s).jar || 0 : 0);
export const jarFull = (s = G.state) => toyStoreOpen(s) && jarCoins(s) >= jarCap(s) - 0.5;
// Worth a visit: the piggy bank is full, or the wish counter is full.
export const toysWant = (s = G.state) => toyStoreOpen(s) && (jarFull(s) || wishesWaiting(s) >= maxWishes(s));

export function collectJar() {
  const s = G.state; if (!toyStoreOpen(s)) return 0;
  tickToys();
  const t = ts(s); const n = t.jar || 0;
  if (n < 1) return 0;
  earn(n); t.jar = 0; t.earned = (t.earned || 0) + n;
  play('coin'); save(); changed('money');
  return n;
}

// ---------- wishes ----------
const pick = (a) => a[Math.floor(Math.random() * a.length)];
let nextId = 1;
const SAYS = ['For my little sister.', 'A birthday surprise!', 'I have been so good all week.', 'To go with my new book.', 'For rainy days.', 'My old one got a bit too loved.', 'Squeak squeak, please!'];
function newWish(s) {
  const t = s.toys;
  const waiting = (t.wishes || []).map((w) => w.cow);
  const pool = COWS.filter((c) => !waiting.includes(c.id) && E.isUnlocked(s, c.shelf));
  // The Toybox Cow loves this shelf most, so she wishes more often than anyone.
  const cow = !waiting.includes('toybox') && Math.random() < 0.25 ? 'toybox' : (pick(pool.length ? pool : COWS)).id;
  // Mostly toys already on the shelf, so wishes can be granted straight away.
  const open = TOYS.filter((x) => toyUnlocked(s, x));
  const onShelf = (t.cubbies || []).filter(Boolean).map((c) => c.id);
  const toy = onShelf.length && Math.random() < 0.8 ? pick(onShelf) : pick(open).id;
  return { id: `${Date.now().toString(36)}${nextId++}`, cow, toy, say: pick(SAYS) };
}
const cowOf = (id) => COWS.find((c) => c.id === id) || COWS[0];
// A granted wish pays the toy's price twice over (the toy and a tip). The Toybox Cow tips 50% more.
export const wishPay = (s, w) => toyPrice(s, w.toy) * 2 * (w.cow === 'toybox' ? 1.5 : 1);
function dayOf(s) { const t = ts(s); const k = dayKey(); if (!t.day || t.day.key !== k) t.day = { key: k, n: 0, hearts: 0 }; return t.day; }

// Take one toy from the cubbies first, then from Tinker's toy box.
export const toyCount = (s, id) => (toyStoreOpen(s) ? have(s, id) : 0);
export function takeToy(s, id) {
  const t = ts(s);
  const c = t.cubbies.find((x) => x && x.id === id && x.n > 0);
  if (c) { c.n -= 1; return true; }
  if (t.box[id] > 0) { t.box[id] -= 1; return true; }
  return false;
}

// Hand a toy to the first cow wishing for it. Returns what happened, for the scene to show.
function grant(id) {
  const s = G.state; const t = ts(s);
  tickToys();
  const w = t.wishes.find((x) => x.toy === id);
  if (!w || !takeToy(s, id)) return null;
  t.wishes = t.wishes.filter((x) => x.id !== w.id);
  const gap = wishMinsAt(lvl(s, 'bell')) * 60000;
  if (t.wishes.length < maxWishes(s) && (!t.wishAt || t.wishAt > Date.now() + gap)) t.wishAt = Date.now() + gap;
  const pay = wishPay(s, w);
  earn(pay); t.earned = (t.earned || 0) + pay; t.granted = (t.granted || 0) + 1; t.sold = (t.sold || 0) + 1;
  const d = dayOf(s); d.n += 1;
  let heart = 0;
  if ((d.hearts || 0) < WISH_HEARTS) { heart = 1; d.hearts = (d.hearts || 0) + 1; s.hearts += 1; }
  const friend = isRegular(w.cow); if (friend) friendPat(w.cow);
  let bonus = 0;
  if (d.n === DAILY_GOAL) { bonus = Math.max(pay, buyRate(s) * avgPrice(s)); earn(bonus); t.earned += bonus; s.hearts += GOAL_HEARTS; }
  save(); changed('money'); changed('hearts');
  return { w, pay, heart, friend, bonus };
}

// ---------- the store ----------
let picking = null;  // a cubby being changed, or null
let live = null;
let liveSeen = 0;   // wishes shown, so a new wish redraws the store

const SPOTS = [[30, 1], [50, 2], [70, 3]]; // where waiting cows stand at the counter (left %, depth)
function sceneHTML(s) {
  const t = ts(s);
  const tinker = cowSVG(TINKER, 'happy').replace(/^<svg[^>]*>|<\/svg>$/g, '');
  const bunting = Array.from({ length: 12 }, (_, i) => `<path d="M${i * 30} 6 l15 16 l15 -16Z" fill="${['#ff9eb8', '#8fc8f0', '#ffd86b', '#9fe3c4'][i % 4]}" ${st(1.2)}/>`).join('');
  const wishes = t.wishes.slice(0, SPOTS.length);
  return `<div class="ty-scene" id="tyScene"><svg viewBox="0 0 360 190" aria-hidden="true" class="ty-bg">
    <rect width="360" height="190" fill="#fff3d6"/><g opacity=".35">${Array.from({ length: 13 }, (_, i) => `<rect x="${i * 28}" y="0" width="14" height="190" fill="#ffe0b2"/>`).join('')}</g>
    <path d="M0 6 H360" ${st(1.4)}/>${bunting}
    <rect y="140" width="360" height="50" fill="#e3b47c"/><path d="M0 140 H360" ${st(2)}/>${[60, 130, 200, 270].map((x) => `<path d="M${x} 140 V190" stroke="#c99a6b" stroke-width="2"/>`).join('')}
    <g transform="translate(14 62)"><rect width="84" height="70" rx="5" fill="#c98a5a" ${st()}/><rect x="6" y="6" width="72" height="16" rx="3" fill="#f3d0a0" ${st(1.4)}/><text x="42" y="18" font-family="Cherry Bomb One, Sour Gummy, sans-serif" font-size="10" fill="#c2577e" text-anchor="middle">Workbench</text>
      <g class="ty-hammer"><path d="M58 34 l14 -10" ${st(2.6)}/><rect x="66" y="17" width="12" height="7" rx="2" transform="rotate(-35 72 20)" fill="#8fc8f0" ${st(1.4)}/></g>
      <g transform="translate(8 28) scale(.5)">${toyInner('blocks')}</g><g transform="translate(26 32) scale(.42)">${toyInner('ball')}</g></g>
    <svg x="22" y="36" width="64" height="70" viewBox="0 0 100 112">${tinker}</svg>
    <rect x="130" y="112" width="226" height="34" rx="5" fill="#ff9eb8" ${st()}/><rect x="126" y="106" width="234" height="10" rx="4" fill="#ffd0dc" ${st(1.6)}/>
    ${[160, 220, 280, 340].map((x, i) => `<circle cx="${x}" cy="129" r="6" fill="${['#ffd86b', '#8fc8f0', '#9fe3c4', '#fff'][i]}" ${st(1.4)}/>`).join('')}
    <rect x="128" y="2" width="128" height="26" rx="9" fill="#fff" ${st()}/><text x="192" y="20" font-family="Cherry Bomb One, Sour Gummy, sans-serif" font-size="13" fill="#c2577e" text-anchor="middle">Tinker's Toys</text>
  </svg>
  ${wishes.map((w, i) => { const c = cowOf(w.cow); const [x, z] = SPOTS[i]; const ok = have(s, w.toy) > 0; return `<button class="ty-cow ${ok ? 'can' : ''}" data-wcow="${w.id}" style="left:${x}%;z-index:${z}" aria-label="${esc(c.name)} wishes for a ${esc(toyOf(w.toy).name)}"><span class="ty-body">${cowSVG(c, 'normal')}</span><span class="ty-wish">${toySVG(w.toy)}</span></button>`; }).join('')}
  ${t.wishes.length ? '' : '<div class="ty-empty">No wishes yet. Cows come by all day.</div>'}
  <button class="kn-basket ty-jar ${jarFull(s) ? 'full' : ''}" id="tyJar">🐷<b>${money(t.jar || 0)}</b><i class="reg-bar"><span style="width:${Math.min(100, Math.round((100 * (t.jar || 0)) / Math.max(1, jarCap(s))))}%"></span></i></button>
  <div class="tea-floaters" id="tyFloaters"></div></div>`;
}

function floatIn(html, x, cls = '') {
  const box = document.getElementById('tyFloaters'); if (!box) return;
  const f = document.createElement('div'); f.className = 'floater ' + cls; f.innerHTML = html;
  f.style.left = x + '%'; f.style.top = '38%';
  box.appendChild(f); setTimeout(() => f.remove(), 1300);
}

export function openToyStore({ keepScroll = false } = {}) {
  const s = G.state;
  const prevScroll = keepScroll ? document.getElementById('modal').scrollTop : 0;
  if (!toyStoreOpen(s)) { toast(`Open the Toy Shelf in the bookshop for ${money(E.TOY_SHELF_COST)} to start a little toy store.`); return; }
  tickToys();
  const t = ts(s); const d = dayOf(s);
  const n = cubbyCount(s);
  const cubbies = Array.from({ length: n }, (_, i) => t.cubbies[i] || null);
  const wanted = new Set(t.wishes.map((w) => w.toy));
  const nextIn = t.wishes.length < maxWishes(s) ? Math.max(1, Math.ceil(((t.wishAt || Date.now()) - Date.now()) / 60000)) : 0;
  const boxed = TOYS.filter((x) => (t.box[x.id] || 0) > 0);
  const next = TOYS.find((x) => !toyUnlocked(s, x));
  const mod = openModal(`<h2>🧸 The toy shelf</h2>${sceneHTML(s)}
    <p class="small" style="text-align:center">Tinker makes ${makeRate(s)} toys an hour · cows buy ${buyRate(s)} an hour · ${shelfCount(s)} on the shelf</p>
    <div class="kn-goal"><span>Wishes today</span><span class="kn-goal-row">${Array.from({ length: DAILY_GOAL }, (_, i) => `<i class="${i < d.n ? 'on' : ''}">${i < d.n ? '🧸' : ''}</i>`).join('')}</span><small>${d.n >= DAILY_GOAL ? 'Daily goal done!' : `${d.n}/${DAILY_GOAL} for a bonus`} · ${ico('heart')} ${Math.min(d.hearts || 0, WISH_HEARTS)}/${WISH_HEARTS}</small></div>
    <p class="hint" style="text-align:center" id="tyHint">${t.wishes.length ? 'Tap the toy a cow is wishing for to hand it over.' : 'Tap a toy to play with it.'}</p>
    <div class="swatch-head">🧸 The shelf <small>${cubbies.filter(Boolean).length}/${n} cubbies</small></div>
    <div class="ty-shelf">${cubbies.map((c, i) => c
      ? `<button class="ty-cubby ${wanted.has(c.id) && c.n > 0 ? 'wanted' : ''} ${c.n ? '' : 'out'}" data-cub="${i}"><span class="ty-toy">${toySVG(c.id)}</span><b>${esc(toyOf(c.id).name)}</b><small>${c.n}/${CUBBY_CAP} · ${money(toyPrice(s, c.id))}</small></button>`
      : `<button class="ty-cubby empty" data-cub="${i}"><span>＋</span><small>Pick a toy</small></button>`).join('')}</div>
    <div class="btns" style="margin-top:2px"><button class="pill" id="tySwap">✎ Change toys</button></div>
    ${boxed.length ? `<div class="mk-inv"><b>Toy box:</b> ${boxed.map((x) => `<button class="mk-chip ty-boxed ${wanted.has(x.id) ? 'wanted' : ''}" data-boxtoy="${x.id}">${toySVG(x.id)}x${t.box[x.id]}</button>`).join('')}</div>` : ''}
    <div class="swatch-head">💭 Wishes <small>${t.wishes.length}/${maxWishes(s)}</small></div>
    ${t.wishes.length ? t.wishes.map((w) => { const c = cowOf(w.cow); const ok = have(s, w.toy) > 0; return `<div class="kn-order ty-row ${ok ? 'mk-ready' : ''}"><div class="kn-cow">${cowSVG(c, 'normal')}</div><div class="grow"><b>${esc(c.name)}</b><span>Wishes for a ${esc(toyOf(w.toy).name.toLowerCase())}</span><small>${ok ? '✓ Tap it on the shelf' : `${esc(w.say)} Put ${esc(toyOf(w.toy).many)} in a cubby.`}</small></div><div class="kn-pay">${toySVG(w.toy, 'ty-mini')}<small>${money(wishPay(s, w))}</small>${ok ? '' : `<button class="ty-pass" data-pass="${w.id}">Pass</button>`}</div></div>`; }).join('') : '<p class="hint" style="text-align:center">No wishes right now. Cows bring new ones all day.</p>'}
    <p class="hint" style="text-align:center">${nextIn ? `Next wish in about ${nextIn} minute${nextIn === 1 ? '' : 's'}.` : 'The counter is full. Grant a wish to make room.'} ${t.sold ? `${t.sold} toys sold so far.` : ''}${next ? ` Sell ${next.sold - toysSold(s)} more for Tinker to make ${esc(next.many)}.` : ''}</p>
    <div class="swatch-head">Upgrades</div>
    ${TOY_UPS.map((u) => { const l = lvl(s, u.id); const c = l < u.max ? toyUpCost(u, l) : null; return `<div class="row"><div class="grow"><div class="name">${esc(u.name)} <small>${l}/${u.max}</small></div><div class="sub">${esc(u.what(l))}</div></div>${c ? `<button class="buy" data-tyup="${u.id}" data-cost="${c}" ${s.money < c ? 'disabled' : ''}>${ico('coin')} ${money(c)}</button>` : '<span class="secret-tag">Max</span>'}</div>`; }).join('')}
    <p class="hint" style="text-align:center">The piggy bank holds about ${JAR_HOURS} hours of shelf sales. The Toybox Cow tips extra.</p>
    <div class="btns"><button class="pill" id="tyClose">Close</button></div>`, { onClose: stopLive });
  if (prevScroll) mod.scrollTop = prevScroll;
  mod.querySelector('#tyClose').onclick = closeModal;
  mod.querySelector('#tyJar').onclick = () => { const c = collectJar(); if (c) { confetti(20); toast(`Collected <b>${money(c)}</b> from the piggy bank!`); } else toast('The piggy bank fills up as cows buy toys from the shelf, even while you are away.'); openToyStore(); };
  mod.querySelector('#tySwap').onclick = () => openPicker(cubbies.findIndex((c) => !c) >= 0 ? cubbies.findIndex((c) => !c) : 0);
  mod.querySelectorAll('[data-cub]').forEach((b) => { b.onclick = () => tapCubby(+b.dataset.cub, b); });
  mod.querySelectorAll('[data-boxtoy]').forEach((b) => { b.onclick = () => tapToy(b.dataset.boxtoy, b); });
  mod.querySelectorAll('[data-wcow]').forEach((b) => { b.onclick = () => {
    const w = t.wishes.find((x) => x.id === b.dataset.wcow); if (!w) return;
    const c = cowOf(w.cow);
    b.classList.remove('patted'); void b.offsetWidth; b.classList.add('patted'); play('pat');
    hint(have(s, w.toy) > 0 ? `${esc(c.name)} is wishing for a <b>${esc(toyOf(w.toy).name.toLowerCase())}</b>. Tap it on the shelf!` : `${esc(c.name)} is wishing for a <b>${esc(toyOf(w.toy).name.toLowerCase())}</b>. ${esc(w.say)}`);
  }; });
  mod.querySelectorAll('[data-pass]').forEach((b) => { b.onclick = () => {
    const w = t.wishes.find((x) => x.id === b.dataset.pass); if (!w) return;
    t.wishes = t.wishes.filter((x) => x.id !== w.id); t.wishAt = Math.min(t.wishAt || Date.now(), Date.now() + 5 * 60000);
    save(); toast(`${esc(cowOf(w.cow).name)} will wish again another day.`); openToyStore({ keepScroll: true });
  }; });
  mod.querySelectorAll('[data-tyup]').forEach((b) => { b.onclick = () => {
    const u = TOY_UPS.find((x) => x.id === b.dataset.tyup); const l = lvl(s, u.id); if (l >= u.max) return;
    const c = toyUpCost(u, l); if (s.money < c) return;
    tickToys(); s.money -= c; t.up[u.id] = l + 1;
    if (u.id === 'bell') t.wishAt = Math.min(t.wishAt || Date.now(), Date.now() + wishMinsAt(l + 1) * 60000);
    play('yay'); save(); changed('money'); openToyStore({ keepScroll: true });
  }; });
  startLive();
}
const hint = (html) => { const h = document.getElementById('tyHint'); if (h) h.innerHTML = html; };

function tapCubby(i, el) {
  const s = G.state; const t = ts(s); const c = t.cubbies[i];
  if (!c) { openPicker(i); return; }
  if (!c.n) { hint(`Tinker is making more ${esc(toyOf(c.id).many)}. Back soon!`); el.classList.remove('wobble'); void el.offsetWidth; el.classList.add('wobble'); return; }
  tapToy(c.id, el);
}

// Tap a toy: if a cow is wishing for it, it hops over to them. If not, it does a little trick.
function tapToy(id, el) {
  const s = G.state; const t = ts(s);
  const idx = t.wishes.slice(0, SPOTS.length).findIndex((w) => w.toy === id);
  const r = t.wishes.some((w) => w.toy === id) ? grant(id) : null;
  if (!r) {
    const toy = toyOf(id);
    const art = el.querySelector('svg');
    if (art) { art.classList.remove(`trick-${toy.trick}`); void art.getBoundingClientRect(); art.classList.add(`trick-${toy.trick}`); }
    play('tap');
    hint(t.wishes.length ? `No one is wishing for a ${esc(toy.name.toLowerCase())} right now. Look at the bubbles!` : `${esc(toy.name)}: ${rnd(['what fun!', 'so cute!', 'Tinker made it extra well.', 'a bookshop favourite.'])}`);
    return;
  }
  liveSeen = wishesWaiting();
  play('coin');
  const x = idx >= 0 ? SPOTS[idx][0] + 9 : 60;
  floatIn(`+${money(r.pay)}`, x);
  if (r.heart) setTimeout(() => floatIn(`+1 ${ico('heart')}`, x, 'heart'), 250);
  const cowEl = document.querySelector(`#tyScene [data-wcow="${r.w.id}"]`);
  if (cowEl) { cowEl.classList.add('granted'); cowEl.querySelector('.ty-body').innerHTML = cowSVG(cowOf(r.w.cow), 'happy'); }
  confetti(r.bonus ? 60 : 16);
  const c = cowOf(r.w.cow);
  const msg = `<b>${esc(c.name)}</b> loves the ${esc(toyOf(id).name.toLowerCase())}! +${money(r.pay)}${r.heart ? ` and 1 ${ico('heart')}` : ''}${r.friend ? '. Your friendship grows.' : '.'}${r.bonus ? `<br>🧸 Daily goal done! Tinker adds <b>${money(r.bonus)}</b> and ${GOAL_HEARTS} ${ico('heart')}.` : ''}`;
  if (r.bonus) play('yay');
  toast(msg, r.bonus ? 4200 : 2600);
  setTimeout(() => { if (document.getElementById('tyScene')) openToyStore({ keepScroll: true }); }, 900);
}
const rnd = (a) => a[Math.floor(Math.random() * a.length)];

// Pick which toy goes in a cubby. The toys already in it go back to Tinker's toy box, ready for later.
function openPicker(i) {
  const s = G.state; const t = ts(s); const c = t.cubbies[i];
  const used = new Set(t.cubbies.filter((x, k) => x && k !== i).map((x) => x.id));
  const n = cubbyCount(s);
  const mod = openModal(`<h2>🧸 Cubby ${i + 1}${c ? `: ${esc(toyOf(c.id).name)}` : ''}</h2>
    <div class="seg ty-cubtabs">${Array.from({ length: n }, (_, k) => `<button class="seg-btn ${k === i ? 'on' : ''}" data-cubtab="${k}">${t.cubbies[k] ? toySVG(t.cubbies[k].id, 'ty-mini') : '＋'}</button>`).join('')}</div>
    <p class="hint" style="text-align:center">Pick a toy for Tinker to make for this cubby. Toys already in it go back to the toy box.</p>
    <div class="cat-grid">${TOYS.map((x) => { const open = toyUnlocked(s, x); const on = c && c.id === x.id; const dup = used.has(x.id); return `<button class="cat ${on ? 'on' : ''}" data-putkind="${x.id}" ${!open || dup ? 'disabled' : ''}>${toySVG(x.id, 'toy-art cat-toy')}${esc(x.name)}<br><small>${open ? `${money(toyPrice(s, x.id))} each${dup ? ' · on the shelf' : ''}${t.box[x.id] ? ` · ${t.box[x.id]} in the box` : ''}` : `🔒 Sell ${x.sold} toys`}</small></button>`; }).join('')}</div>
    <div class="btns">${c ? '<button class="pill" id="tyEmpty">Empty this cubby</button>' : ''}<button class="pill go" id="tyBack">Done</button></div>`, { onClose: stopLive });
  mod.querySelector('#tyBack').onclick = () => openToyStore();
  mod.querySelectorAll('[data-cubtab]').forEach((b) => { b.onclick = () => openPicker(+b.dataset.cubtab); });
  const e = mod.querySelector('#tyEmpty');
  if (e) e.onclick = () => { setCubby(i, null); openPicker(i); };
  mod.querySelectorAll('[data-putkind]').forEach((b) => { b.onclick = () => { setCubby(i, b.dataset.putkind); play('pat'); openPicker(i); }; });
}
function setCubby(i, id) {
  const s = G.state; const t = ts(s);
  tickToys();
  const old = t.cubbies[i];
  if (old && old.id === id) return;
  if (old && old.n) t.box[old.id] = (t.box[old.id] || 0) + old.n;
  if (!id) { t.cubbies[i] = null; save(); return; }
  // Toys of this kind waiting in the toy box go straight back onto the shelf.
  const back = Math.min(CUBBY_CAP, t.box[id] || 0);
  t.box[id] = (t.box[id] || 0) - back; if (!t.box[id]) delete t.box[id];
  while (t.cubbies.length < i) t.cubbies.push(null);
  t.cubbies[i] = { id, n: back };
  save(); changed('toys');
}

// Keep the piggy bank and the wishes fresh while you watch.
function startLive() {
  stopLive();
  liveSeen = wishesWaiting();
  live = setInterval(() => {
    const sc = document.getElementById('tyScene');
    if (!sc) { stopLive(); return; }
    tickToys();
    const s = G.state; const jar = sc.querySelector('#tyJar');
    if (jar) { jar.querySelector('b').textContent = money(ts(s).jar || 0); jar.classList.toggle('full', jarFull(s)); const bar = jar.querySelector('.reg-bar span'); if (bar) bar.style.width = `${Math.min(100, Math.round((100 * (ts(s).jar || 0)) / Math.max(1, jarCap(s))))}%`; }
    if (wishesWaiting() !== liveSeen) { liveSeen = wishesWaiting(); openToyStore({ keepScroll: true }); }
  }, 1000);
}
function stopLive() { if (live) { clearInterval(live); live = null; } }

// The toy shelf in the bookcase: a few toys in little cubbies, with a wish bubble when cows are waiting.
export function toyCellHTML(s = G.state) {
  const t = ts(s);
  const shown = t.cubbies.filter((c) => c && c.n > 0).slice(0, 4);
  const spot = [[8, 6], [52, 6], [8, 46], [52, 46]];
  const n = wishesWaiting(s);
  return `<button class="cell toy-cell" data-toystore="1" aria-label="Toy shelf${n ? `, ${n} ${n === 1 ? 'cow' : 'cows'} wishing for a toy` : ''}" style="background:#fff3d6"><svg viewBox="0 0 100 92" preserveAspectRatio="none" aria-hidden="true">
    <rect x="3" y="3" width="94" height="86" rx="4" fill="#ffe7c2" ${st(1.6)}/><path d="M50 3 V89 M3 44 H97" stroke="#c98a5a" stroke-width="3"/>
    ${shown.map((c, i) => `<g transform="translate(${spot[i][0]} ${spot[i][1]}) scale(.95)">${toyInner(c.id)}</g>`).join('')}</svg>
    <span class="tag">Toys</span>${n ? `<span class="toy-badge" aria-hidden="true">${n}</span>` : ''}</button>`;
}
