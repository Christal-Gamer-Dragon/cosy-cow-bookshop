// The Flower Shop annex: a little room next to the bookshop. Put harvested flowers on display and
// flower-loving cows come in to buy them. Sales go into the main money balance.
import { giveTokens } from './festcal.js?v=202612290040';
import { G, save, changed, earn, addReview, dayKey, buyFert, buyPacket, E } from './game.js?v=202612290040';
import { SEEDS, flowerSVG, RARITY, seedUnlocked, unlockText, plantableNow, seasonNow, nextSeason, SEASONS, peakNow, SEASONAL_BONUS, gardenLvl, FERTILIZERS, PACKETS, seasonOK, seedPreviewSVG } from './garden.js?v=202612290040';
import { cowSVG } from './art.js?v=202612290040';
import { $, esc, money, moneyExact, toast, openModal, closeModal, confetti, ico } from './ui.js?v=202612290040';
import { play } from './audio.js?v=202612290040';

// ---------- data ----------
// Flower-shop customers. favs: flowers that make them tip extra.
export const FLOWER_COWS = [
  { id: 'fc-petunia', name: 'Petunia', base: '#ffffff', spot: '#f7a8c4', snout: '#ffc9d9', acc: 'petunia', favs: ['rose', 'strawberry'], blurb: 'Buys roses "for a friend". The friend is her.' },
  { id: 'fc-buttercup', name: 'Buttercup', base: '#fffbe8', spot: '#ffd36e', snout: '#ffe0b8', acc: 'buttercup', favs: ['sunflower'], blurb: 'Turns to face the sun. Also the snack table.' },
  { id: 'fc-clover', name: 'Clover', base: '#f4fff2', spot: '#8fd16f', snout: '#ffd6c9', acc: 'clover', favs: ['daisy'], blurb: 'Makes daisy chains for every calf in town.' },
  { id: 'fc-bluebell', name: 'Bluebell', base: '#f3f8ff', spot: '#a9c8f5', snout: '#ffd0dc', acc: 'bluebell', favs: ['tulip'], blurb: 'Can name every tulip. They all answer to "Tulip".' },
  { id: 'fc-peaches', name: 'Peaches', base: '#fff6ef', spot: '#ffb08a', snout: '#ffc9b5', acc: 'peachblossom', favs: ['peony'], blurb: 'Says peonies smell like a hug.' },
  { id: 'fc-thistle', name: 'Professor Thistle', base: '#f6f3fb', spot: '#9a8fb0', snout: '#f2cfd8', acc: 'thistle', favs: ['lavender'], blurb: 'Writing a 900-page book on lavender. Chapter one: purple.' },
  { id: 'fc-nightshade', name: 'Nightshade', base: '#3a3045', spot: '#1f1a26', snout: '#c9a7d8', acc: 'nightshade', favs: ['blackrose', 'blackrose-blue'], blurb: 'Only shops after dusk. Very polite about it.' },
  { id: 'fc-stella', name: 'Stella', base: '#fdfbff', spot: '#c6b3f0', snout: '#ffd6e4', acc: 'starclip', favs: ['starlily', 'moonbloom'], blurb: 'Wishes on every star. And every Starlily.' },
];

// Upgrades bought with money. cost(l) = base * mult^l, rounded.
export const FS_UPS = [
  { id: 'stands', name: 'Display stands', what: (l) => `${3 + l} display spots`, max: 5, base: 600, mult: 1.5 },
  { id: 'mat', name: 'Welcome mat', what: (l) => `Customers come ${l * 8}% sooner`, max: 5, base: 500, mult: 1.45 },
  { id: 'bench', name: 'Cosy bench', what: (l) => `${2 + l} customers at once`, max: 3, base: 900, mult: 1.6 },
  { id: 'ribbons', name: 'Pretty ribbons', what: (l) => `Flowers sell for ${l * 6}% more`, max: 5, base: 900, mult: 1.55 },
  { id: 'jar', name: 'Tip jar', what: (l) => `Every sale tips ${l * 5}%`, max: 5, base: 700, mult: 1.5 },
  { id: 'sign', name: 'Favourites sign', what: (l) => `Favourite flowers tip ${25 + l * 15}%`, max: 4, base: 1000, mult: 1.5 },
  { id: 'mister', name: 'Misting bottle', what: (l) => `Flowers sold within 30 min of display: +${l * 8}%`, max: 4, base: 800, mult: 1.5 },
  { id: 'fridge', name: 'Flower fridge', what: (l) => `Flowers wilt ${l * 25}% slower`, max: 3, base: 900, mult: 1.5 },
  { id: 'register', name: 'Bigger register', what: (l) => `Register holds ${money(tillCapAt(l))}`, max: 5, base: 800, mult: 1.5 },
  { id: 'cashier', name: 'Cashier calf', what: (l) => (l ? 'Collects the register for you, every sale' : 'You collect the register by tapping it'), max: 1, base: 12000, mult: 1, needs: ['register', 3], toggle: true },
  { id: 'helper', name: 'Helper calf', what: (l) => (l >= 2 ? 'Fills every empty spot with your best flowers' : l ? 'Refills a sold spot with the same flower' : 'No helper yet'), max: 2, base: 2500, mult: 1.6, toggle: true },
];
export const fsCost = (u, l) => Math.round(u.base * Math.pow(u.mult, l) / 50) * 50;
export const fsLvl = (s, id) => s.fshop.up[id] || 0;
// Helper upgrades (Cashier and Helper calf) can be switched off. Old saves have no 'off' list, so they stay on.
export const fsOn = (s, id) => fsLvl(s, id) > 0 && !(s.fshop.off && s.fshop.off[id]);

// Wallpapers and floors for the flower room. Unlocked with money or by a sticker.
export const FS_WALLS = [
  { id: 'petal', name: 'Petal dots', price: 0 },
  { id: 'sage', name: 'Sage stripes', price: 1500 },
  { id: 'lilac', name: 'Lilac gingham', price: 3000 },
  { id: 'buttercup', name: 'Buttercup meadow', sticker: 'fs100' },
  { id: 'midnight', name: 'Midnight Blue', price: 2500 },
  { id: 'clue-plaid', name: 'Detective plaid', clue: true },
];
export const FS_FLOORS = [
  { id: 'oak', name: 'Honey oak', price: 0 },
  { id: 'terracotta', name: 'Terracotta tiles', price: 1200 },
  { id: 'mint', name: 'Mint checker', price: 2500 },
  { id: 'mosaic', name: 'Petal mosaic', sticker: 'fe25k' },
  { id: 'midnight-tiles', name: 'Midnight Blue tiles', price: 2000 },
  { id: 'clue-parquet', name: 'Riddle parquet', clue: true },
];

// Shop themes: each changes the room, the display containers, and gives a small sale bonus.
// test(seed) says which flowers get the bonus. Unlock with money or a sticker (Clue Cow can also gift one).
const FARM = ['daisy', 'tulip', 'sunflower', 'strawberry'];
export const THEMES = [
  { id: 'classic', name: 'Classic', price: 0, bonus: 0, what: 'No bonus', deco: '', test: () => false },
  { id: 'cottage', name: 'Cottage Garden', price: 4000, bonus: 0.10, what: '+10% on common flowers', deco: '🌿 🐝', test: (sd) => sd.rarity === 'common' },
  { id: 'barn', name: 'Rustic Barn', price: 6000, bonus: 0.15, what: '+15% on farm flowers (daisy, tulip, sunflower, strawberry)', deco: '🌾 🐓', test: (sd) => FARM.includes(sd.id) },
  { id: 'zen', name: 'Japanese Zen', price: 8000, bonus: 0.10, what: '+10% on uncommon flowers', deco: '🎋 🪷', test: (sd) => sd.rarity === 'uncommon' },
  { id: 'greenhouse', name: 'Greenhouse', price: 12000, bonus: 0.05, what: '+5% on every flower', deco: '🪴 💧', test: () => true },
  { id: 'fairy', name: 'Fairy Grove', sticker: 'fcust', bonus: 0.12, what: '+12% on rare flowers', deco: '🍄 ✨', test: (sd) => sd.rarity === 'rare' },
  { id: 'starlit', name: 'Starlit Night', sticker: 'ffav100', bonus: 0.15, what: '+15% on legendary flowers and black roses', deco: '🌙 ⭐', test: (sd) => sd.rarity === 'legendary' || sd.id.startsWith('blackrose') },
];
export const themeOf = (s) => THEMES.find((t) => t.id === s.fshop.theme) || THEMES[0];
export function themeBonus(s, flowerId) { const t = themeOf(s); const sd = seed(flowerId); return sd && t.test(sd) ? t.bonus : 0; }
export function themeOpen(s, t) { return s.fshop.themes.includes(t.id) || (t.sticker && !!(s.stickers || {})[t.sticker]); }
export function setTheme(id) {
  const s = G.state; const f = s.fshop; const t = THEMES.find((x) => x.id === id);
  if (!t) return false;
  if (!f.themes.includes(id)) {
    if (t.sticker) { if (!themeOpen(s, t)) return false; }
    else { if (s.money < t.price) return false; s.money -= t.price; }
    f.themes.push(id);
  }
  f.theme = id;
  play('yay');
  save(); changed('fshop'); changed('money');
  return true;
}

const BASE_ARRIVAL = 40;          // seconds between flower customers, before the Welcome mat
const FRESH_MS = 30 * 60 * 1000;
export const OFFLINE_CAP = 8 * 3600; // like the churn, time away only counts up to a limit

const seed = (id) => SEEDS.find((x) => x.id === id);
// Seasonal flowers only sell in their season, unless Glass greenhouse level 2 keeps them fresh all year.
export const canSell = (s, id) => { const sd = seed(id); return !sd || !sd.season || sd.season === seasonNow() || gardenLvl(s, 'glass') >= 2; };
const slotSells = (s, sl) => !!sl && partsOf(sl).every((id) => canSell(s, id));
const backIn = (id) => { const sd = seed(id); return sd && sd.season ? `Sells in ${SEASONS[sd.season].name.toLowerCase()}` : ''; };
export const slotCount = (s) => 3 + fsLvl(s, 'stands');
const arrival = (s) => BASE_ARRIVAL * (1 - 0.08 * fsLvl(s, 'mat')) * (s.buffs && s.buffs.flowerFast > Date.now() ? 0.5 : 1);

function ensureSlots(s) {
  const f = s.fshop;
  while (f.slots.length < slotCount(s)) f.slots.push(null);
}

// ---------- register ----------
// Sales pile up in the register until you tap it. When it is full, customers wait for you to empty it.
export const tillCapAt = (l) => Math.round(2000 * Math.pow(1.6, l) / 50) * 50;
export const tillCap = (s) => tillCapAt(fsLvl(s, 'register'));
const tillFull = (s) => !fsOn(s, 'cashier') && s.fshop.till >= tillCap(s);
export function collectTill() {
  const f = G.state.fshop;
  if (f.till < 0.5) return 0;
  const amt = f.till;
  earn(amt); f.till = 0; f.collects += 1;
  play('coin'); save(); changed('fshop'); changed('money');
  return amt;
}

// ---------- bouquets, freshness, seasons, requests, friendship ----------
export const BQ_BONUS = { 2: 0.10, 3: 0.15 };
const BQ_MAX = 12;
export const isBq = (sl) => !!sl && sl.id === 'bouquet';
const partsOf = (sl) => (isBq(sl) ? sl.parts : [sl.id]);
// wrap: an id from WRAPS for occasion bouquets; plain bouquets keep the soft pink paper.
export function bouquetSVG(parts, wrap = null) {
  const w = WRAPS.find((x) => x.id === wrap) || { paper: '#fff3f6', stripe: '#ffc9d9', bow: '#ff8fb1' };
  const pos = parts.length === 1 ? [[30, 2, 0]] : parts.length === 2 ? [[22, 4, -10], [38, 4, 10]] : [[16, 4, -14], [30, 0, 0], [44, 4, 14]];
  const dots = w.dots ? w.dots.map((c, k) => `<circle cx="${[20, 33, 39, 26, 30][k]}" cy="${[40, 41, 47, 50, 58][k]}" r="1.6" fill="${c}"/>`).join('') : `<path d="M20 44 L40 44" stroke="${w.stripe}" stroke-width="2"/>`;
  const lace = w.lace ? `<path d="M14 36 q2 3 4 0 q2 3 4 0 q2 3 4 0 q2 3 4 0 q2 3 4 0 q2 3 4 0 q2 3 4 0 q2 3 4 0" fill="none" stroke="${w.stripe}" stroke-width="1.6"/>` : '';
  return `<svg viewBox="0 0 60 70">${parts.map((id, k) => `<svg x="${pos[k][0] - 16}" y="${pos[k][1]}" width="32" height="34" viewBox="0 6 60 62"><g transform="rotate(${pos[k][2]} 30 60)">${flowerSVG(id).replace(/^<svg[^>]*>|<\/svg>$/g, '')}</g></svg>`).join('')}
    <path d="M14 36 L46 36 L34 66 L26 66Z" fill="${w.paper}" stroke="${O}" stroke-width="2" stroke-linejoin="round"/>${dots}${lace}
    <path d="M30 52 q-8 -6 -10 2 q4 2 10 -2 q8 -6 10 2 q-4 2 -10 -2Z" fill="${w.bow}" stroke="${O}" stroke-width="1.3"/></svg>`;
}
export const slotArt = (sl) => (isBq(sl) ? bouquetSVG(sl.parts) : flowerSVG(sl.id));
const slotName = (sl) => (isBq(sl) ? 'Bouquet' : seed(sl.id).name);
function toInv(s, sl) { if (isBq(sl)) s.fshop.bqInv.push(sl.parts); else s.garden.inv[sl.id] = (s.garden.inv[sl.id] || 0) + 1; }

// Freshness: displayed flowers lose 4% an hour, but never below 85%. The Flower fridge slows it.
export function freshness(s, sl, now = Date.now()) {
  const hrs = Math.max(0, now - (sl.t || now)) / 3600000;
  return Math.max(0.85, 1 - 0.04 * hrs * (1 - 0.25 * fsLvl(s, 'fridge')));
}
// Daily demand: one flower is in season each day (same for everyone, picked from the real date).
export const SEASON_BONUS = 0.25;
export function inSeason(day = dayKey()) {
  const pool = SEEDS.filter((x) => !x.mutant && !x.season && x.id !== 'riddlebloom' && x.rarity !== 'mythic' && !x.id.endsWith('-blue'));
  let h = 7; for (const ch of day) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  return pool[h % pool.length].id;
}
export const FLOWER_COLORS = { daffodil: ['yellow'], cherry: ['pink', 'white'], marigold: ['yellow', 'red'], hibiscus: ['pink', 'red'], aster: ['purple'], mums: ['yellow'], snowdrop: ['white'], poinsettia: ['red'], 'tulip-purple': ['purple'], 'daisy-pink': ['pink'], 'lavender-white': ['white'], 'sunflower-red': ['red'], 'rose-gold': ['yellow'], 'peony-lilac': ['purple'], 'daffodil-pink': ['pink'], 'hibiscus-blue': ['blue'], 'mums-copper': ['red', 'yellow'], 'poinsettia-white': ['white'], daisy: ['white', 'yellow'], tulip: ['pink', 'yellow'], lavender: ['purple'], sunflower: ['yellow'], strawberry: ['red', 'white'], rose: ['pink'], peony: ['pink'], blackrose: ['black'], 'blackrose-blue': ['blue'], starlily: ['yellow'], moonbloom: ['white', 'blue'], riddlebloom: ['purple', 'pink'], aurora: ['blue', 'pink', 'purple'], lotus: ['white', 'purple', 'pink'], rainbow: ['pink', 'yellow', 'blue', 'purple', 'red', 'white'], ruby: ['red'] };
const REQ_CHANCE = 0.3;
const REQ_TIP = 0.3;
const reqMatch = (req, sl) => !!req && !!sl && partsOf(sl).some((id) => (req.kind === 'flower' ? id === req.v : (FLOWER_COLORS[id] || []).includes(req.v)));
const reqText = (req) => (req.kind === 'flower' ? seed(req.v).name : `something ${req.v}`);
// Some customers ask for a flower or a colour. Usually something you have, so it can be filled.
function rollRequest(s) {
  if (Math.random() >= REQ_CHANCE) return null;
  const have = [...s.fshop.slots.filter(Boolean).flatMap(partsOf), ...SEEDS.filter((x) => s.garden.inv[x.id] > 0).map((x) => x.id)].filter((id) => canSell(s, id));
  const id = have.length && Math.random() < 0.7 ? have[Math.floor(Math.random() * have.length)] : SEEDS.filter((x) => !x.mutant && seedUnlocked(s, x))[Math.floor(Math.random() * 8)].id;
  if (Math.random() < 0.5) return { kind: 'flower', v: id };
  const cs = FLOWER_COLORS[id] || ['pink'];
  return { kind: 'color', v: cs[Math.floor(Math.random() * cs.length)] };
}
// Friendship: regular visits raise a customer's level. Each level adds 4% tips and gives a little gift once.
export const FRIEND_AT = [5, 15, 30, 60, 100];
export const FRIEND_NAMES = ['New face', 'Friendly', 'Good friend', 'Close friend', 'Dear friend', 'Best friend'];
export const friendLvl = (s, id) => FRIEND_AT.filter((n) => (s.fshop.met[id] || 0) >= n).length;
export function friendGift(s, kind) {
  const l = friendLvl(s, kind.id); const got = s.fshop.friendGot[kind.id] || 0;
  if (l <= got) return;
  s.fshop.friendGot[kind.id] = l;
  let what;
  if (l === 3) { const id = kind.favs.find((x) => !seed(x).unlock || seedUnlocked(s, seed(x))) || kind.favs[0]; s.garden.seeds[id] = (s.garden.seeds[id] || 0) + 1; what = `a free packet of ${seed(id).name} seeds`; }
  else if (l === 5) { s.garden.supply.pollen = (s.garden.supply.pollen || 0) + 2; s.hearts += 30; what = '30 hearts and 2 Pollinator mix'; }
  else { const h = [0, 5, 10, 0, 20][l]; s.hearts += h; what = `${h} hearts`; }
  toast(`<b>${esc(kind.name)}</b> is now your ${FRIEND_NAMES[l]}! She gave you ${what}.`, 4200);
  changed('hearts');
}

// Pet Shop Residents make the neighbourhood a little friendlier: +1% tips each, up to +5%.
// Residents out playing in the park still count.
export const petTip = (s) => Math.min(0.05, 0.01 * (((s.pshop && s.pshop.pets) || []).filter((p) => p.res).length + ((s.park && s.park.pets) || []).filter((p) => p.from === 'shop').length));

export function salePrice(s, slot, kind, now = Date.now(), req = null) {
  const parts = partsOf(slot);
  let base = parts.reduce((a, id) => a + E.flowerValue(s, seed(id)) * (1 + themeBonus(s, id) + (id === inSeason() ? SEASON_BONUS : 0) + (peakNow(id) ? SEASONAL_BONUS : 0)), 0);
  if (isBq(slot)) base *= 1 + (BQ_BONUS[parts.length] || 0);
  const fresh = fsLvl(s, 'mister') && now - slot.t < FRESH_MS ? 0.08 * fsLvl(s, 'mister') : 0;
  let price = base * (1 + 0.06 * fsLvl(s, 'ribbons') + fresh) * freshness(s, slot, now);
  const fav = !!kind && !!kind.favs && parts.some((id) => kind.favs.includes(id));
  const asked = reqMatch(req, slot);
  const tip = price * (0.05 * fsLvl(s, 'jar') + (fav ? 0.25 + 0.15 * fsLvl(s, 'sign') : 0) + (asked ? REQ_TIP : 0) + (kind && kind.favs ? 0.04 * friendLvl(s, kind.id) : 0) + petTip(s));
  if (s.buffs && s.buffs.flowerPrice > now) price *= 1.2; // lavender shortbread from the bakery
  price *= E.townSales(s, 'flowers');
  return { price, tip, fav, asked };
}

// Which display spot a customer goes for: what she asked for, then a favourite, then anything.
function chooseSlot(s, kind, req, spots) {
  const sl = s.fshop.slots;
  spots = spots.filter((k) => slotSells(s, sl[k]));
  if (!spots.length) return null;
  return spots.find((k) => reqMatch(req, sl[k])) ?? spots.find((k) => partsOf(sl[k]).some((id) => kind.favs.includes(id))) ?? spots[Math.floor(Math.random() * spots.length)];
}

// ---------- actions ----------
export function placeFlower(id, at = null) {
  const s = G.state; const f = s.fshop;
  ensureSlots(s);
  const i = at != null && !f.slots[at] ? at : f.slots.findIndex((x) => !x);
  if (i < 0) return false;
  if (id === 'bouquet') return false;
  if (typeof id === 'number' ? !f.bqInv[id] || !f.bqInv[id].every((x) => canSell(s, x)) : !canSell(s, id)) return false;
  if (typeof id === 'number') { if (!f.bqInv[id]) return false; f.slots[i] = { id: 'bouquet', parts: f.bqInv.splice(id, 1)[0], t: Date.now() }; }
  else { if (!(s.garden.inv[id] > 0)) return false; s.garden.inv[id] -= 1; f.slots[i] = { id, t: Date.now() }; }
  play('pat');
  save(); changed('fshop');
  return true;
}

export function takeBack(i) {
  const s = G.state; const sl = s.fshop.slots[i];
  if (!sl || reserved.has(i)) return false;
  toInv(s, sl);
  s.fshop.slots[i] = null;
  save(); changed('fshop');
  return true;
}

// The Helper calf refills empty spots from the Flower Inventory.
function restock(s, i, lastId) {
  const lv = fsOn(s, 'helper') ? fsLvl(s, 'helper') : 0;
  if (!lv) return;
  const inv = s.garden.inv;
  const fill = (k, id) => { if (id && inv[id] > 0) { inv[id] -= 1; s.fshop.slots[k] = { id, t: Date.now() }; } };
  if (i != null && lastId && lastId !== 'bouquet' && canSell(s, lastId)) fill(i, lastId);
  if (lv >= 2) {
    s.fshop.slots.forEach((x, k) => {
      if (x) return;
      const best = SEEDS.filter((sd) => inv[sd.id] > 0 && !s.fshop.slots[k] && canSell(s, sd.id)).sort((a, b) => b.value - a.value)[0];
      if (best) fill(k, best.id);
    });
  }
}

// One sale: money, counters, achievements data. Returns the sale info.
// Make a bouquet from 2 or 3 flowers in the inventory.
export function makeBouquet(parts) {
  const s = G.state; const inv = s.garden.inv; const f = s.fshop;
  if (parts.length < 2 || parts.length > 3 || f.bqInv.length >= BQ_MAX) return false;
  const need = {}; parts.forEach((id) => { need[id] = (need[id] || 0) + 1; });
  if (Object.entries(need).some(([id, n]) => !(inv[id] >= n))) return false;
  Object.entries(need).forEach(([id, n]) => { inv[id] -= n; });
  f.bqInv.push([...parts]); f.bqMade += 1;
  play('yay'); save(); changed('fshop');
  return true;
}
export function untieBouquet(k) {
  const s = G.state; const parts = s.fshop.bqInv[k];
  if (!parts) return false;
  s.fshop.bqInv.splice(k, 1);
  parts.forEach((id) => { s.garden.inv[id] = (s.garden.inv[id] || 0) + 1; });
  save(); changed('fshop');
  return true;
}

function sell(i, kind, req = null) {
  const s = G.state; const f = s.fshop; const sl = f.slots[i];
  if (!sl || tillFull(s)) return null;
  const r = salePrice(s, sl, kind, Date.now(), req);
  const total = r.price + r.tip;
  if (fsOn(s, 'cashier')) earn(total); else f.till += total;
  f.sold += partsOf(sl).length; f.earned += total; f.served += 1;
  giveTokens(s, 1, 0.15);
  if (r.fav) f.favs += 1;
  if (r.asked) f.reqs += 1;
  f.met[kind.id] = (f.met[kind.id] || 0) + 1;
  friendGift(s, kind);
  f.slots[i] = null;
  restock(s, i, sl.id);
  addReview(1);
  return { ...r, total, id: sl.id };
}

export function buyFsUp(id) {
  const s = G.state;
  const u = FS_UPS.find((x) => x.id === id); const l = fsLvl(s, id);
  if (!u || l >= u.max || s.money < fsCost(u, l) || (u.needs && fsLvl(s, u.needs[0]) < u.needs[1])) return false;
  s.money -= fsCost(u, l);
  s.fshop.up[id] = l + 1;
  if (id === 'cashier' && fsOn(s, 'cashier') && s.fshop.till > 0) { earn(s.fshop.till); s.fshop.till = 0; }
  ensureSlots(s);
  if (id === 'helper') restock(s, null, null);
  play('yay');
  save(); changed('fshop'); changed('money');
  return true;
}

// Switch a bought helper upgrade off or back on. Returns the new state (true = on).
export function toggleFsUp(id) {
  const s = G.state; const u = FS_UPS.find((x) => x.id === id);
  if (!u || !u.toggle || !fsLvl(s, id)) return null;
  const off = (s.fshop.off = s.fshop.off || {});
  if (off[id]) delete off[id]; else off[id] = true;
  const on = !off[id];
  if (on && id === 'cashier' && s.fshop.till > 0) { earn(s.fshop.till); s.fshop.till = 0; changed('money'); }
  if (on && id === 'helper') restock(s, null, null);
  save(); changed('fshop');
  return on;
}

export const lookOpen = (s, it) => it.price === 0 || (it.sticker ? !!(s.stickers || {})[it.sticker] : false);
export function buyLook(kind, id) {
  const s = G.state; const f = s.fshop;
  const list = kind === 'wall' ? FS_WALLS : FS_FLOORS;
  const owned = kind === 'wall' ? f.walls : f.floors;
  const it = list.find((x) => x.id === id);
  if (!it) return false;
  if (!owned.includes(id)) {
    if (it.clue) return false;
    if (it.sticker) { if (!lookOpen(s, it)) return false; }
    else { if (s.money < it.price) return false; s.money -= it.price; }
    owned.push(id);
  }
  f[kind] = id;
  play('coin');
  save(); changed('fshop'); changed('money');
  return true;
}

// ---------- idle selling (room not open, or time away) ----------
// While you are elsewhere, customers still come, a little slower (every 1.5x the usual time).
export function fshopIdle(dt) {
  const s = G.state; const f = s.fshop;
  if (!f.slots.some(Boolean) || tillFull(s)) { f.acc = 0; return { n: 0, money: 0 }; }
  f.acc += dt;
  const every = arrival(s) * 1.5;
  let n = 0; let got = 0;
  while (f.acc >= every) {
    f.acc -= every;
    const filled = f.slots.map((x, k) => (slotSells(s, x) ? k : -1)).filter((k) => k >= 0);
    if (!filled.length || tillFull(s)) { f.acc = 0; break; }
    const kind = FLOWER_COWS[Math.floor(Math.random() * FLOWER_COWS.length)];
    const req = rollRequest(s);
    const r = sell(chooseSlot(s, kind, req, filled), kind, req);
    if (r) { n += 1; got += r.total; }
  }
  if (n) changed('money');
  return { n, money: got };
}

// ---------- the room ----------
const DOOR = { x: 90, y: 82 };
const COUNTER = { x: 22, y: 90 };
const slotX = (i, n) => 9 + (64 * (i + 0.5)) / n;
const SLOT_Y = 60;
const cows = [];
const reserved = new Set();
let next = 3;
let seq = 0;

// Each theme shows flowers in its own container.
const O = '#6b4a3f';
const CONTAINERS = {
  classic: `<path d="M10 2 H30 L27 26 Q20 30 13 26Z" fill="#dff3f7" stroke="${O}" stroke-width="2"/><path d="M12 10 H28" stroke="#ffc9d9" stroke-width="3"/>`,
  cottage: `<path d="M5 6 H35 L31 27 H9Z" fill="#e3b77a" stroke="${O}" stroke-width="2"/><path d="M8 12 H33 M9 18 H32 M10 23 H31 M14 6 L13 27 M20 6 V27 M26 6 L27 27" stroke="#b8844f" stroke-width="1.4"/><path d="M8 6 Q20 -6 32 6" stroke="${O}" stroke-width="2" fill="none"/>`,
  barn: `<rect x="5" y="6" width="30" height="21" fill="#c98a5a" stroke="${O}" stroke-width="2"/><path d="M5 13 H35 M5 20 H35" stroke="${O}" stroke-width="1.6"/><path d="M5 6 L35 27" stroke="#a96d43" stroke-width="2"/>`,
  zen: `<path d="M4 12 H36 Q34 26 20 26 Q6 26 4 12Z" fill="#a9d8c2" stroke="${O}" stroke-width="2"/><rect x="14" y="25" width="12" height="3" rx="1" fill="#7a5a4a"/><circle cx="20" cy="19" r="2.4" fill="#e05f6a"/>`,
  greenhouse: `<path d="M9 8 H31 L28 27 H12Z" fill="#e08a5a" stroke="${O}" stroke-width="2"/><rect x="7" y="4" width="26" height="6" rx="2" fill="#f0a070" stroke="${O}" stroke-width="2"/><path d="M15 16 q5 -4 10 0" stroke="#8fd16f" stroke-width="2" fill="none"/>`,
  fairy: `<path d="M3 14 Q20 -4 37 14Z" fill="#ff6f7f" stroke="${O}" stroke-width="2"/><circle cx="12" cy="9" r="2" fill="#fff"/><circle cx="22" cy="6" r="2.4" fill="#fff"/><circle cx="30" cy="11" r="1.7" fill="#fff"/><path d="M12 14 H28 L26 27 H14Z" fill="#fff6e6" stroke="${O}" stroke-width="2"/>`,
  starlit: `<path d="M8 0 L12 8 M32 0 L28 8" stroke="#c6b3f0" stroke-width="1.4"/><path d="M8 8 H32 Q32 26 20 26 Q8 26 8 8Z" fill="#3d3a6b" stroke="${O}" stroke-width="2"/><path d="M20 12 l1.6 3.2 3.4 .5 -2.5 2.4 .6 3.4 -3.1 -1.6 -3.1 1.6 .6 -3.4 -2.5 -2.4 3.4 -.5Z" fill="#ffd86b"/>`,
};
function vaseSVG(theme = 'classic') {
  return `<svg viewBox="0 0 40 30" class="fs-vase">${CONTAINERS[theme] || CONTAINERS.classic}</svg>`;
}

export function renderFlowerRoom() {
  const s = G.state; const f = s.fshop;
  ensureSlots(s);
  const th = themeOf(s);
  $('#fscene').className = `scene fscene fw-${f.wall} ff-${f.floor} th-${th.id}`;
  $('#fsDeco').textContent = th.deco;
  const n = f.slots.length;
  const now = Date.now();
  $('#fsSlots').innerHTML = f.slots.map((sl, i) => { const fr = sl ? freshness(s, sl, now) : 1;
    return `<button class="fs-slot ${sl ? 'full' : ''} ${fr < 0.9 ? 'wilt2' : fr < 0.96 ? 'wilt1' : ''}" data-fslot="${i}" style="left:${slotX(i, n)}%;top:${SLOT_Y}%" aria-label="${sl ? `${esc(slotName(sl))}, ${Math.round(fr * 100)}% fresh, tap to take back` : 'Empty display spot, tap to place a flower'}">
    ${sl ? `<span class="fs-flower">${slotArt(sl)}</span>${slotSells(s, sl) ? '' : '<span class="fs-oos">Out of season</span>'}` : '<span class="fs-empty" aria-hidden="true">+</span>'}${vaseSVG(th.id)}</button>`; }).join('') + clueDecoHTML(s);
  const sd = seed(inSeason()); const S = SEASONS[seasonNow()];
  $('#fsSeason').innerHTML = `${S.icon} ${S.name} &middot; Today's pick: <b>${esc(sd.name)}</b> +${Math.round(SEASON_BONUS * 100)}%`;
  const cap = tillCap(s);
  $('#fsReg').innerHTML = fsOn(s, 'cashier') ? `<span class="reg-art">🐮💰</span><small>Auto</small>` : `<span class="reg-art">💰</span><b>${money(f.till)}</b><i class="reg-bar"><span style="width:${Math.min(100, Math.round((100 * f.till) / cap))}%"></span></i>`;
  $('#fsReg').classList.toggle('full', tillFull(s));
  $('#fsReg').classList.toggle('has', f.till >= 0.5);
  const ot = document.querySelector('#fsTabs [data-fstab="orders"]');
  if (ot) { ensureOrders(s); const n = f.orders.length + (f.bqw.done ? 0 : 1); ot.innerHTML = `Orders${n ? ` <i class="tab-n">${n}</i>` : ''}`; }
}

function fFloat(x, y, html, cls = '') {
  const el = document.createElement('div');
  el.className = 'floater ' + cls; el.style.left = x + '%'; el.style.top = y + '%'; el.innerHTML = html;
  $('#ffloaters').appendChild(el);
  setTimeout(() => el.remove(), 1400);
}

function spawn() {
  const s = G.state;
  if (!cows.some((c) => c.clue) && Math.random() < CLUE_CHANCE && SEEDS.some((sd) => s.garden.inv[sd.id] > 0)) { spawnClue(); return; }
  const free = s.fshop.slots.map((x, k) => (x && !reserved.has(k) && slotSells(s, x) ? k : -1)).filter((k) => k >= 0);
  const kind = FLOWER_COWS[Math.floor(Math.random() * FLOWER_COWS.length)];
  // Nothing to buy (or the register is full): now and then a cow pops in, looks around and leaves politely.
  if (!free.length || tillFull(s)) { if (Math.random() < 0.5) spawnBrowser(kind, tillFull(s) && free.length ? 'full' : 'empty'); return; }
  const req = rollRequest(s);
  const target = chooseSlot(s, kind, req, free);
  reserved.add(target);
  const el = document.createElement('div');
  el.className = 'cow walking';
  el.innerHTML = `<div class="body">${cowSVG(kind)}</div>`;
  $('#fcows').appendChild(el);
  const n = s.fshop.slots.length;
  const cow = { id: ++seq, kind, el, slot: target, req, x: DOOR.x, y: DOOR.y, tx: slotX(target, n), ty: SLOT_Y + 22, state: 'toSlot', wait: 0, speed: 18 };
  cows.push(cow);
  if (req) { bubble(cow, req.kind === 'flower' ? flowerSVG(req.v) : `<span class="req-dot c-${req.v}"></span>`); cow.el.querySelector('.bubble').classList.add('req'); fFloat(DOOR.x - 6, DOOR.y - 40, `"Do you have ${esc(reqText(req))}?"`, 'req-say'); }
  if (!s.fshop.met[kind.id]) toast(`New flower friend! <b>${esc(kind.name)}</b> came to the Flower Shop.`);
  place(cow);
}

function spawnBrowser(kind, why) {
  const el = document.createElement('div');
  el.className = 'cow walking';
  el.innerHTML = `<div class="body">${cowSVG(kind)}</div>`;
  $('#fcows').appendChild(el);
  const c = { id: ++seq, kind, el, browser: why, x: DOOR.x, y: DOOR.y, tx: 40 + Math.random() * 20, ty: 86, state: 'toLook', wait: 0, speed: 18 };
  cows.push(c); place(c);
}

function place(c) { c.el.style.left = c.x + '%'; c.el.style.top = c.y + '%'; c.el.style.zIndex = String(Math.round(c.y * 2)); }

function step(c, dt) {
  const dx = c.tx - c.x; const dy = (c.ty - c.y) * 1.6; const d = Math.hypot(dx, dy); const st = c.speed * dt;
  if (d <= st) { c.x = c.tx; c.y = c.ty; return true; }
  c.x += (dx / d) * st; c.y += (dy / 1.6 / d) * st;
  c.el.classList.toggle('flip', dx > 0.5);
  return false;
}

function bubble(c, html) {
  let b = c.el.querySelector('.bubble');
  if (!html) { if (b) b.remove(); return; }
  if (!b) { b = document.createElement('div'); b.className = 'bubble fs-bubble'; c.el.appendChild(b); }
  b.innerHTML = html;
}

function remove(c) { c.el.remove(); const i = cows.indexOf(c); if (i >= 0) cows.splice(i, 1); }

// Called every frame while the Flower Shop is open.
export function tickFlowerShop(dt) {
  const s = G.state;
  next -= dt;
  if (next <= 0) {
    if (cows.filter((c) => c.state !== 'leaving').length < 2 + fsLvl(s, 'bench')) spawn();
    next = arrival(s) * (0.7 + Math.random() * 0.6);
  }
  for (const c of [...cows]) {
    if (c.clue) {
      if (c.state === 'toSpot' && step(c, dt)) { c.state = 'waiting'; c.wait = 90; c.el.classList.remove('walking'); c.el.classList.add('browsing'); bubble(c, '?'); c.el.querySelector('.bubble').classList.add('ask'); }
      else if (c.state === 'waiting') { c.wait -= dt; if (c.wait <= 0 && !clueOpen) clueLeave(c); }
      else if (c.state === 'leaving' && step(c, dt)) remove(c);
      place(c);
      continue;
    }
    if (c.browser) {
      if (c.state === 'toLook' && step(c, dt)) { c.state = 'look'; c.wait = 2.5; c.el.classList.remove('walking'); c.el.classList.add('browsing'); bubble(c, c.browser === 'full' ? '💰' : '🌷'); c.el.querySelector('.bubble').classList.add('ask'); }
      else if (c.state === 'look') { c.wait -= dt; if (c.wait <= 0) { bubble(c, null); fFloat(c.x, c.y - 30, c.browser === 'full' ? 'The register is full! Bye!' : 'Maybe next time! Moo!', 'req-say'); c.state = 'leaving'; c.tx = DOOR.x; c.ty = DOOR.y; c.el.classList.remove('browsing'); c.el.classList.add('walking'); setTimeout(() => c.el.classList.add('leaving'), 1400); } }
      else if (c.state === 'leaving' && step(c, dt)) remove(c);
      place(c);
      continue;
    }
    if (c.state === 'toSlot' && step(c, dt)) {
      if (!s.fshop.slots[c.slot]) { reserved.delete(c.slot); c.state = 'leaving'; c.tx = DOOR.x; c.ty = DOOR.y; bubble(c, null); }
      else { c.state = 'pick'; c.wait = 1.6; c.el.classList.remove('walking'); c.el.classList.add('browsing'); bubble(c, slotArt(s.fshop.slots[c.slot])); c.el.querySelector('.bubble').classList.remove('req'); }
    } else if (c.state === 'pick') {
      c.wait -= dt;
      if (c.wait <= 0) {
        c.flower = s.fshop.slots[c.slot];
        c.state = 'toCounter'; c.tx = COUNTER.x + 6; c.ty = COUNTER.y; c.el.classList.remove('browsing'); c.el.classList.add('walking');
        if (c.flower) c.el.querySelector('.bubble').classList.add('carry');
        renderFlowerRoomSlotsHeld(c.slot);
      }
    } else if (c.state === 'toCounter' && step(c, dt)) {
      reserved.delete(c.slot);
      const r = s.fshop.slots[c.slot] ? sell(c.slot, c.kind, c.req) : null;
      bubble(c, null);
      if (!r && s.fshop.slots[c.slot]) { fFloat(c.x, c.y - 30, 'The register is full! Bye!', 'req-say'); renderFlowerRoom(); }
      if (r) {
        play('coin');
        fFloat(c.x, c.y - 26, `+${moneyExact(Math.round(r.price * 100) / 100)}`);
        if (r.tip >= 0.01) setTimeout(() => fFloat(c.x + 8, c.y - 46, `${r.asked ? 'Just what I asked for! ' : r.fav ? 'My favourite! ' : 'Tip '}+${moneyExact(Math.round(r.tip * 100) / 100)}`, r.fav || r.asked ? 'rare-tip' : ''), 450);
        save(); changed('fshop'); changed('money');
      }
      c.state = 'leaving'; c.tx = DOOR.x; c.ty = DOOR.y;
      setTimeout(() => c.el.classList.add('leaving'), 1400);
    } else if (c.state === 'leaving' && step(c, dt)) remove(c);
    place(c);
  }
}

// While a cow carries a flower to the counter, its spot looks empty.
function renderFlowerRoomSlotsHeld(i) {
  const b = document.querySelector(`[data-fslot="${i}"] .fs-flower`);
  if (b) b.style.visibility = 'hidden';
}

export function clearFlowerCows() {
  for (const c of [...cows]) remove(c);
  reserved.clear();
  next = 2;
}

// ---------- panel ----------
let tab = 'display';
let bqPick = []; let bqN = 1; // the flowers picked, and how many of that bouquet to tie
// How many of the picked bouquet you can tie: enough of every flower, and room to hold them.
function bqMost(s) {
  if (bqPick.length < 2) return 0;
  const room = Math.max(0, BQ_MAX - s.fshop.bqInv.length);
  return Math.min(room, ...bqPick.map((id) => Math.floor((s.garden.inv[id] || 0) / bqPick.filter((x) => x === id).length)));
}
const patioBtn = '<button class="pill go" data-gopatio="1">🌱 Go to the garden</button>';
const emptyShopHTML = `<div class="fs-emptybox"><div class="fs-empty-emoji">🌷🐮🌼</div><b>The flower buckets are empty!</b><p>Grow flowers in the garden and harvest them. They will be waiting here for your customers.</p>${patioBtn}</div>`;

// Tapping an empty display spot: pick a flower or bouquet for it.
function openPicker(i) {
  const s = G.state; const inv = SEEDS.filter((sd) => s.garden.inv[sd.id] > 0); const bqs = s.fshop.bqInv;
  if (!inv.length && !bqs.length) {
    openModal(`<h2>Nothing to display yet</h2>${emptyShopHTML}<div class="btns"><button class="pill" id="pkClose">Close</button></div>`);
  } else {
    openModal(`<h2>Place a flower here</h2><div class="cat-grid">${bqs.map((p, k) => `<button class="cat fs-inv" data-pickbq="${k}" ${p.every((x) => canSell(s, x)) ? '' : 'disabled'}>${bouquetSVG(p)}Bouquet<br><b>${money(salePrice(s, { id: 'bouquet', parts: p, t: Date.now() }, null).price)}</b></button>`).join('')}${inv.map((sd) => `<button class="cat fs-inv" data-pick="${sd.id}" ${canSell(s, sd.id) ? '' : 'disabled'}>${flowerSVG(sd.id)}${esc(sd.name)}<br><b>x${s.garden.inv[sd.id]}</b> &middot; ${canSell(s, sd.id) ? money(salePrice(s, { id: sd.id, t: Date.now() }, null).price) : `<small>${backIn(sd.id)}</small>`}</button>`).join('')}</div><div class="btns"><button class="pill" id="pkClose">Close</button></div>`);
  }
  $('#pkClose').onclick = closeModal;
  $('#modal').onclick = (e) => {
    const b = e.target.closest('button'); if (!b) return;
    if (b.dataset.gopatio) { closeModal(); $('#toPatio').click(); return; }
    if (b.dataset.pick || b.dataset.pickbq) { placeFlower(b.dataset.pick || +b.dataset.pickbq, i); closeModal(); }
  };
}
export function renderFlowerPanel() {
  const s = G.state; const f = s.fshop;
  // Five tabs; Flowers and Shop each have two pages, picked with the pills at the top.
  const group = { bouquets: 'display', decor: 'upgrades', occasions: 'orders' }[tab] || tab;
  document.querySelectorAll('#fsTabs .tab').forEach((t) => t.classList.toggle('active', t.dataset.fstab === group));
  const ow = occWaiting(s);
  const SUBS = { display: [['display', '🌷 On display'], ['bouquets', '💐 Tie bouquets']], orders: [['orders', '💐 Bouquet orders'], ['occasions', `💌 Occasions${ow ? ` <i class="gh-ready">${ow}</i>` : ''}`]], upgrades: [['upgrades', '⭐ Upgrades'], ['decor', '🎨 Decor']] }[group];
  let html = SUBS ? `<div class="fs-subtabs">${SUBS.map(([id, label]) => `<button class="fs-sub ${tab === id ? 'on' : ''}" data-fssub="${id}">${label}</button>`).join('')}</div>` : '';
  if (tab === 'display') {
    const inv = SEEDS.filter((sd) => s.garden.inv[sd.id] > 0);
    const empty = f.slots.filter((x) => !x).length;
    const sea = seasonNow(); const S = SEASONS[sea];
    html += `<div class="fs-today"><span>${S.icon} <b>${S.name}</b> flowers +${Math.round(SEASONAL_BONUS * 100)}%: ${SEEDS.filter((x) => peakNow(x.id) && !x.mutant).map((x) => esc(x.name)).join(', ')}</span><span>Today's pick: <b>${esc(seed(inSeason()).name)}</b> +${Math.round(SEASON_BONUS * 100)}%</span><span>Register: <b>${fsOn(s, 'cashier') ? 'auto' : `${money(f.till)} / ${money(tillCap(s))}`}</b></span></div>`;
    html += `<p class="hint">Tap a flower to put it on display (${empty} empty spot${empty === 1 ? '' : 's'}). Tap a displayed flower in the room to take it back. Flowers sell best fresh! Cows tip extra for favourites and requests.</p>`;
    if (f.bqInv.length) html += `<div class="swatch-head">Bouquets</div><div class="cat-grid">${f.bqInv.map((p, k) => `<button class="cat fs-inv" data-placebq="${k}" ${empty && p.every((x) => canSell(s, x)) ? '' : 'disabled'}>${bouquetSVG(p)}Bouquet<br><b>${money(salePrice(s, { id: 'bouquet', parts: p, t: Date.now() }, null).price)}</b></button>`).join('')}</div>`;
    html += inv.length ? `<div class="cat-grid">${inv.map((sd) => { const ok = canSell(s, sd.id); return `<button class="cat fs-inv ${ok ? '' : 'oos'}" data-place="${sd.id}" ${empty && ok ? '' : 'disabled'}>${flowerSVG(sd.id)}<i class="rar-tag" style="background:${RARITY[sd.rarity]}">${sd.rarity === 'colour' ? 'rare colour' : sd.rarity}</i>${esc(sd.name)}<br><b>x${s.garden.inv[sd.id]}</b> &middot; ${ok ? money(salePrice(s, { id: sd.id, t: Date.now() }, null).price) : `<small>${backIn(sd.id)}</small>`}</button>`; }).join('')}</div>`
      : f.bqInv.length ? '' : emptyShopHTML;
    const cl = f.clue;
    html += `<div class="stats"><div>Clue Cow riddles: <b>${cl.right}</b></div><div>Clue points: <b>${cl.points}</b>${cl.points < 10 ? ' of 10 for Riddlebloom' : ''}</div><div>Flowers sold: <b>${f.sold.toLocaleString()}</b></div><div>Flower money: <b>${money(f.earned)}</b></div><div>Customers: <b>${f.served.toLocaleString()}</b></div><div>Favourites: <b>${f.favs.toLocaleString()}</b></div></div>`;
  } else if (tab === 'bouquets') {
    const inv = SEEDS.filter((sd) => s.garden.inv[sd.id] > 0);
    const most = bqMost(s); bqN = Math.max(1, Math.min(bqN, most));
    const left = (id) => s.garden.inv[id] - bqPick.filter((x) => x === id).length * bqN;
    const canAdd = (id) => bqPick.length < 3 && s.garden.inv[id] > bqPick.filter((x) => x === id).length;
    const preview = bqPick.length >= 2 ? salePrice(s, { id: 'bouquet', parts: bqPick, t: Date.now() }, null).price : 0;
    const parts = bqPick.reduce((a, id) => a + salePrice(s, { id, t: Date.now() }, null).price, 0);
    html += `<p class="hint">Tie 2 or 3 flowers into a bouquet. It takes one display spot and sells for a little more than the flowers alone (+${BQ_BONUS[2] * 100}% for 2, +${BQ_BONUS[3] * 100}% for 3). You can hold ${BQ_MAX} bouquets.</p>
      <div class="bq-make"><div class="bq-prev">${bqPick.length === 1 ? flowerSVG(bqPick[0]) : bqPick.length ? bouquetSVG(bqPick) : '<span>Pick flowers below</span>'}</div>
      <div class="grow"><b>${bqPick.length}/3 flowers</b><br><small>${bqPick.map((id) => esc(seed(id).name)).join(', ') || '&nbsp;'}</small>${preview ? `<br><small>Sells for about <b>${money(preview)}</b> (flowers alone ${money(parts)})</small>` : ''}</div>
      <div class="bq-btns"><button class="buy pink" data-tie="1" ${most ? '' : 'disabled'}>${bqN > 1 ? `Tie ${bqN}!` : 'Tie it!'}</button><button class="buy" data-clearbq="1" ${bqPick.length ? '' : 'disabled'}>Clear</button></div>
      ${bqPick.length < 2 ? '' : most ? `<div class="bq-qty"><b>How many?</b><button class="buy" data-bqn="${bqN - 1}" aria-label="One fewer" ${bqN > 1 ? '' : 'disabled'}>−</button><span aria-live="polite">${bqN}</span><button class="buy" data-bqn="${bqN + 1}" aria-label="One more" ${bqN < most ? '' : 'disabled'}>+</button><button class="buy" data-bqn="${most}" ${bqN < most ? '' : 'disabled'}>Max ${most}</button></div>` : `<div class="bq-qty"><small>You are holding ${BQ_MAX} bouquets. Put some on display to tie more.</small></div>`}</div>`;
    html += inv.length ? `<div class="cat-grid">${inv.map((sd) => `<button class="cat fs-inv" data-bqadd="${sd.id}" ${canAdd(sd.id) ? '' : 'disabled'}>${flowerSVG(sd.id)}${esc(sd.name)}<br><b>x${left(sd.id)}</b></button>`).join('')}</div>` : emptyShopHTML;
    if (f.bqInv.length) html += `<div class="swatch-head">Your bouquets (${f.bqInv.length}/${BQ_MAX})</div>${f.bqInv.map((p, k) => `<div class="row"><div class="thumb">${bouquetSVG(p)}</div><div class="grow"><div class="name">${p.map((id) => esc(seed(id).name)).join(' + ')}</div></div><button class="buy" data-untie="${k}">Untie</button></div>`).join('')}`;
  } else if (tab === 'seeds') {
    html += seedShopHTML(s);
  } else if (tab === 'orders') {
    html += ordersHTML(s);
  } else if (tab === 'occasions') {
    html += occasionsHTML(s);
  } else if (tab === 'regulars') {
    html += swapHTML(s);
    html += `<div class="swatch-head">Your regulars</div><p class="hint">Cows who keep coming back become friends. Each friendship level adds 4% to their tips, and they bring a small gift when they level up.</p>`;
    html += FLOWER_COWS.map((c) => { const n = f.met[c.id] || 0; const l = friendLvl(s, c.id); const nx = FRIEND_AT[l];
      return `<div class="row ${n ? '' : 'unmet'}"><div class="thumb">${cowSVG(c)}</div><div class="grow"><div class="name">${n ? esc(c.name) : '???'} <small>${FRIEND_NAMES[l]}</small></div>
        <div class="sub friend-hearts">${'♥'.repeat(l)}${'♡'.repeat(5 - l)} · ${n} visits${nx ? ` · ${nx - n} more to level ${l + 1}` : ' · Max!'}${l ? ` · +${l * 4}% tips` : ''}</div></div></div>`; }).join('');
  } else if (tab === 'upgrades') {
    html += FS_UPS.map((u) => { const l = fsLvl(s, u.id); const c = fsCost(u, l); const locked = u.needs && fsLvl(s, u.needs[0]) < u.needs[1];
      return `<div class="row"><div class="grow"><div class="name">${esc(u.name)} <small>Lv ${l}/${u.max}</small></div><div class="sub">${esc(u.what(l))}${l < u.max ? ` &rarr; ${esc(u.what(l + 1))}` : ''}${locked ? ` <b>(needs ${esc(FS_UPS.find((x) => x.id === u.needs[0]).name)} Lv ${u.needs[1]})</b>` : ''}</div></div>
        ${u.toggle && l ? `<button class="buy fs-tog ${fsOn(s, u.id) ? 'on' : 'off'}" data-fstog="${u.id}" aria-pressed="${fsOn(s, u.id)}">${fsOn(s, u.id) ? 'On' : 'Off'}</button>` : ''}
        ${l >= u.max ? (u.toggle ? '' : '<button class="buy" disabled>Max</button>') : locked ? '<button class="buy" disabled>Locked</button>' : `<button class="buy pink" data-fsup="${u.id}" data-cost="${c}" ${s.money < c ? 'disabled' : ''}>${money(c)}</button>`}</div>`; }).join('');
  } else {
    const grid = (kind, list, owned, cur) => `<div class="cat-grid">${list.map((it) => { const has = owned.includes(it.id);
      return `<button class="cat fs-look ${cur === it.id ? 'sel' : ''}" data-look="${kind}" data-id="${it.id}" ${!has && !it.sticker && !it.clue ? `data-cost="${it.price}"` : ''} ${(!has && it.price && s.money < it.price) || (!has && it.sticker && !lookOpen(s, it)) || (!has && it.clue) ? 'disabled' : ''}>
        <span class="fs-swatch ${kind === 'wall' ? 'fw-' : 'ff-'}${it.id}"></span>${esc(it.name)}<br><b>${cur === it.id ? 'In use' : has ? 'Use' : it.clue ? 'Clue Cow gift' : it.sticker ? (lookOpen(s, it) ? 'Free!' : 'Sticker prize') : money(it.price)}</b></button>`; }).join('')}</div>`;
    const cur = themeOf(s).id;
    html += `<div class="swatch-head">Shop theme</div><p class="hint">Themes change the room, the flower displays, and give a small bonus. Switch any time.</p><div class="cat-grid">${THEMES.map((t) => { const has = f.themes.includes(t.id); const open = themeOpen(s, t);
      return `<button class="cat fs-look ${cur === t.id ? 'sel' : ''}" data-theme="${t.id}" ${!has && !t.sticker ? `data-cost="${t.price}"` : ''} ${(!has && !t.sticker && s.money < t.price) || (!has && t.sticker && !open) ? 'disabled' : ''}>
        <span class="fs-swatch th-sw th-${t.id}"><svg viewBox="0 0 40 30">${CONTAINERS[t.id]}</svg></span>${esc(t.name)}<br><small>${esc(t.what)}</small><br><b>${cur === t.id ? 'In use' : has ? 'Use' : t.sticker ? (open ? 'Free!' : `Sticker: ${esc(t.sticker === 'fcust' ? 'Flower friends' : 'Meadow matchmaker')}`) : money(t.price)}</b></button>`; }).join('')}</div>`;
    html += `<p class="hint">With the Classic theme, your wallpaper and floor below are shown.</p><div class="swatch-head">Wallpaper</div>${grid('wall', FS_WALLS, f.walls, f.wall)}<div class="swatch-head">Floor</div>${grid('floor', FS_FLOORS, f.floors, f.floor)}
      <p class="hint">Sticker prizes unlock from the Sticker Book: Flower power (wallpaper) and Blooming business (floor).</p>`;
  }
  $('#fsPanel').innerHTML = html;
}

export function bindFlowerShop() {
  $('#fsSlots').addEventListener('click', (e) => {
    const b = e.target.closest('[data-fslot]');
    if (!b) return;
    if (!G.state.fshop.slots[+b.dataset.fslot]) { openPicker(+b.dataset.fslot); return; }
    if (takeBack(+b.dataset.fslot)) toast('Back in your Flower Inventory.');
  });
  $('#fsReg').addEventListener('click', () => {
    const amt = collectTill();
    if (!amt) { toast(fsOn(G.state, 'cashier') ? 'Your Cashier calf collects for you!' : 'The register is empty. Sell some flowers!'); return; }
    for (let k = 0; k < 6; k++) setTimeout(() => fFloat(14 + Math.random() * 16, 72 - Math.random() * 10, ico('coin'), 'coin-pop'), k * 70);
    fFloat(24, 62, `+${money(amt)}`);
  });
  $('#fsTabs').addEventListener('click', (e) => { const t = e.target.closest('[data-fstab]'); if (t) { tab = t.dataset.fstab; renderFlowerPanel(); } });
  $('#fsPanel').addEventListener('click', (e) => {
    const b = e.target.closest('button');
    if (!b || b.disabled) return;
    const d = b.dataset;
    if (d.gopatio) { $('#toPatio').click(); return; }
    if (d.fssub) { tab = d.fssub; renderFlowerPanel(); return; }
    if (d.place) placeFlower(d.place);
    else if (d.placebq) placeFlower(+d.placebq);
    else if (d.bqadd) { if (bqPick.length < 3) bqPick.push(d.bqadd); renderFlowerPanel(); }
    else if (d.bqn) { bqN = +d.bqn; renderFlowerPanel(); }
    else if (d.clearbq) { bqPick = []; bqN = 1; renderFlowerPanel(); }
    else if (d.tie) {
      const want = Math.min(bqN, bqMost(G.state)); const parts = bqPick; let n = 0;
      while (n < want && makeBouquet(parts)) n += 1;
      if (n) { bqPick = []; bqN = 1; toast(n === 1 ? 'Bouquet tied with a pink bow!' : `${n} bouquets tied with pink bows!`); renderFlowerPanel(); }
    }
    else if (d.untie) untieBouquet(+d.untie);
    else if (d.fsup) { if (buyFsUp(d.fsup)) toast('Upgraded!'); }
    else if (d.fstog) { const on = toggleFsUp(d.fstog); if (on != null) toast(`${esc(FS_UPS.find((x) => x.id === d.fstog).name)} is ${on ? 'back at work!' : 'taking a break. Switch it on any time.'}`); }
    else if (d.look) buyLook(d.look, d.id);
    else if (d.theme) setTheme(d.theme);
    else if (d.fillorder) { const r = fillOrder(+d.fillorder); if (r) orderDone(r); }
    else if (d.skiporder) { skipOrder(+d.skiporder); }
    else if (d.occ) { openOccasion(+d.occ); return; }
    else if (d.fillweek) { const r = fillWeekly(); if (r) orderDone(r); }
    else if (d.buyseed) { if (buySeeds(d.buyseed)) toast(`Bought a packet of <b>${esc(seed(d.buyseed).name)}</b> seeds! Plant it for free in the garden.`, 2600); }
    else if (d.fsfert) { if (buyFert(d.fsfert)) { toast('Added to your garden supplies!', 2000); renderFlowerPanel(); } }
    else if (d.fspk) { if (buyPacket(d.fspk)) { toast('Added to your garden supplies!', 2000); renderFlowerPanel(); } }
    else if (d.swapbuy) { const r = doSwap(+d.swapbuy, true); if (r) toast(`<b>${esc(r.cow)}</b> sold you ${r.n} packet${r.n === 1 ? '' : 's'} of ${esc(r.seed)} seeds. Plant them for free in the garden.`, 4200); }
    else if (d.swap) { const r = doSwap(+d.swap); if (r) toast(`Swapped! <b>${esc(r.cow)}</b> gave you ${r.n} packet${r.n === 1 ? '' : 's'} of ${esc(r.seed)} seeds. Plant them for free in the garden.`, 4200); }
  });
}

// ---------- Clue Cow ----------
// A special customer, about 1 in 40 flower-shop visitors. He asks a riddle; tap the right flower.
export const CLUE_CHANCE = 1 / 40;
export const CLUE_COW = { id: 'cluecow', name: 'Clue Cow', base: '#f3e6d6', spot: '#8a5a3a', snout: '#ffd6c9', acc: 'glasses' };
export const CLUES = [
  { a: 'daisy', q: 'White petals, a sunny middle. Pull my petals one by one: loves me, loves me not.' },
  { a: 'daisy', q: 'Calves make chains of me in the spring meadow.' },
  { a: 'tulip', q: 'My bloom is shaped like a little cup, and I am famous in windmill country.' },
  { a: 'tulip', q: 'Two of me grow side by side, one pink and one yellow, shaped like tiny teacups.' },
  { a: 'lavender', q: 'Tiny purple buds on tall stems. Grandmas tuck me in drawers so socks smell nice.' },
  { a: 'lavender', q: 'Put me under your pillow and I will help you fall asleep.' },
  { a: 'sunflower', q: 'I turn my big golden face to follow the sun all day.' },
  { a: 'sunflower', q: 'I grow taller than a calf, and my seeds make a crunchy snack.' },
  { a: 'strawberry', q: 'Plant me and you get little white flowers AND something sweet and red for jam.' },
  { a: 'rose', q: 'Pink, with thorns. I am the classic way to say "I love you".' },
  { a: 'peony', q: 'A big fluffy ball of pink petals. Folks say I smell like a hug.' },
  { a: 'blackrose', q: 'A rose as dark as a raven feather. Spooky, but lovely. Not blue, just dark.' },
  { a: 'blackrose-blue', q: 'A rose the deep blue of the midnight sky.' },
  { a: 'starlily', q: 'My petals have five sharp points, as if a star fell into the garden.' },
  { a: 'moonbloom', q: 'I want something that blooms when the sun goes down and glows like the moon.' },
  { a: 'daffodil', q: 'A yellow trumpet that toots the start of spring.' },
  { a: 'cherry', q: 'Pink blossoms on a brown branch. Everyone picnics under me in spring.' },
  { a: 'marigold', q: 'A little orange pom-pom of summer. Garden bugs stay away from me.' },
  { a: 'hibiscus', q: 'A big tropical flower with a long stamen poking out, like a summer holiday.' },
  { a: 'aster', q: 'Little purple stars that bloom as the evenings get cool in fall.' },
  { a: 'mums', q: 'Round and full of thin golden petals. Every porch has a pot of me in fall.' },
  { a: 'snowdrop', q: 'A tiny white bell that hangs its head and pokes up through the snow.' },
  { a: 'poinsettia', q: 'My red "petals" are really leaves, and I am the star of the holidays.' },
];
export const CLUE_GIFTS = [
  { id: 'clue-plaid', kind: 'wall', name: 'Detective plaid wallpaper' },
  { id: 'clue-parquet', kind: 'floor', name: 'Riddle parquet floor' },
  { id: 'magnifier', kind: 'deco', name: "Clue Cow's magnifying glass" },
  { id: 'qbunting', kind: 'deco', name: 'Question-mark bunting' },
];
const REWARDS = [['coins', 35], ['seed', 20], ['fert', 15], ['gift', 12], ['points', 14], ['theme', 4]];
let clueOpen = false;

function clueDecoHTML(s) {
  const got = s.fshop.clue.got;
  return (got.includes('magnifier') ? '<span class="fs-mag" aria-hidden="true">🔍</span>' : '') + (got.includes('qbunting') ? '<span class="fs-qbunt" aria-hidden="true">? ? ? ? ? ? ?</span>' : '');
}

function spawnClue() {
  const el = document.createElement('div');
  el.className = 'cow walking clue-cow';
  el.innerHTML = `<span class="tier-tag t-rare">Clue Cow</span><div class="body">${cowSVG(CLUE_COW)}</div>`;
  $('#fcows').appendChild(el);
  const c = { id: ++seq, kind: CLUE_COW, clue: true, el, x: DOOR.x, y: DOOR.y, tx: 56, ty: 90, state: 'toSpot', wait: 0, speed: 16 };
  el.addEventListener('pointerdown', (e) => { e.preventDefault(); if (c.state === 'waiting') openClue(c); });
  cows.push(c);
  place(c);
  play('moo');
  toast('<b>Clue Cow</b> is here with a riddle! Tap him.');
}

function clueLeave(c) {
  bubble(c, null);
  c.state = 'leaving'; c.tx = DOOR.x; c.ty = DOOR.y; c.speed = 18;
  c.el.classList.remove('browsing'); c.el.classList.add('walking');
  setTimeout(() => c.el.classList.add('leaving'), 1400);
}

function pickClue(s) {
  const inv = s.garden.inv;
  const have = CLUES.filter((c) => inv[c.a] > 0);
  const can = CLUES.filter((c) => plantableNow(s, seed(c.a)));
  const pool = have.length && (Math.random() < 0.75 || !can.length) ? have : can;
  return pool[Math.floor(Math.random() * pool.length)];
}

function roll(s) {
  const tot = REWARDS.reduce((a, r) => a + r[1], 0);
  let r = Math.random() * tot; let kind = 'coins';
  for (const [k, w] of REWARDS) { if (r < w) { kind = k; break; } r -= w; }
  const cl = s.fshop.clue;
  if (kind === 'gift') {
    const left = CLUE_GIFTS.filter((g) => !cl.got.includes(g.id));
    if (left.length) {
      const g = left[Math.floor(Math.random() * left.length)];
      cl.got.push(g.id);
      if (g.kind === 'wall') s.fshop.walls.push(g.id);
      if (g.kind === 'floor') s.fshop.floors.push(g.id);
      return `a gift only he gives: <b>${esc(g.name)}</b>!${g.kind === 'deco' ? ' It is on your display table now.' : ' Find it in Decor.'}`;
    }
    kind = 'coins';
  }
  if (kind === 'theme') {
    const left = THEMES.filter((t) => !s.fshop.themes.includes(t.id));
    if (left.length) { const t = left[Math.floor(Math.random() * left.length)]; s.fshop.themes.push(t.id); return `a whole shop theme: <b>${esc(t.name)}</b>! Switch to it in Decor.`; }
    kind = 'coins';
  }
  if (kind === 'seed' && Math.random() < 0.5) { s.garden.packets.mystery = (s.garden.packets.mystery || 0) + 1; return 'a <b>Mystery seed packet</b> for the patio!'; }
  if (kind === 'seed') {
    const pool = SEEDS.filter((sd) => (sd.rarity === 'rare' || sd.rarity === 'legendary') && seedUnlocked(s, sd));
    const sd = pool[Math.floor(Math.random() * pool.length)];
    s.garden.seeds[sd.id] = (s.garden.seeds[sd.id] || 0) + 1;
    return `a free packet of <b>${esc(sd.name)}</b> seeds for the patio!`;
  }
  if (kind === 'fert') {
    const id = Math.random() < 0.5 ? 'speed' : 'boost';
    s.garden.supply[id] = (s.garden.supply[id] || 0) + 2;
    return `<b>2 ${id === 'speed' ? 'Grow-fast' : 'Bloom-boost'} fertilizers</b> for the patio!`;
  }
  if (kind === 'points') { cl.points += 1; return `an extra <b>clue point</b> towards the Riddlebloom! (${Math.min(cl.points, 10)} of 10)`; }
  const amt = Math.max(150, Math.round(activeValue(s) * 1.5));
  earn(amt);
  return `a big tip of <b>${money(amt)}</b>!`;
}
// Coins scale with the flowers you grow: the value of your best unlocked flower.
const activeValue = (s) => Math.max(...SEEDS.filter((sd) => seedUnlocked(s, sd)).map((sd) => E.flowerValue(s, sd))) * 0.5;

function openClue(c) {
  const s = G.state;
  const clue = pickClue(s);
  const ans = seed(clue.a);
  let tries = 0;
  clueOpen = true;
  const done = (html) => {
    openModal(`<h2>Clue Cow</h2><div class="clue-cow-art">${cowSVG(CLUE_COW, 'happy')}</div>${html}<div class="btns"><button class="pill" id="clueClose">Thanks, Clue Cow!</button></div>`, { onClose: () => { clueOpen = false; clueLeave(c); } });
    $('#clueClose').onclick = closeModal;
    save(); changed('fshop'); changed('money');
  };
  const consolation = () => { const amt = Math.max(10, Math.round(E.flowerValue(s, ans) * 0.05)); earn(amt); return amt; };
  const ask = (msg = '') => {
    const inv = SEEDS.filter((sd) => s.garden.inv[sd.id] > 0);
    openModal(`<h2>Clue Cow's riddle</h2><div class="clue-cow-art">${cowSVG(CLUE_COW)}</div><p class="clue-q">"${esc(clue.q)}"</p>${msg}
      <div class="cat-grid">${inv.map((sd) => `<button class="cat fs-inv" data-ans="${sd.id}">${flowerSVG(sd.id)}${esc(sd.name)}<br><b>x${s.garden.inv[sd.id]}</b></button>`).join('')}</div>
      <div class="btns"><button class="pill" id="clueNone">I don't have it</button></div>`, { onClose: () => { if (clueOpen) { clueOpen = false; clueLeave(c); } }, dismissable: false });
    $('#clueNone').onclick = () => { const amt = consolation(); s.fshop.clue.streak = 0; s.fshop.clue.wrong += 1;
      done(`<p class="hint">"No worries! It was <b>${esc(ans.name)}</b>. Here's ${money(amt)} for your trouble."</p>`); };
    $('#modal .cat-grid').onclick = (e) => {
      const b = e.target.closest('[data-ans]'); if (!b) return;
      const cl = s.fshop.clue;
      if (b.dataset.ans === clue.a) {
        s.garden.inv[clue.a] -= 1;
        const pay = E.flowerValue(s, ans) * (1 + 0.06 * fsLvl(s, 'ribbons') + themeBonus(s, clue.a)) * 1.5;
        earn(pay);
        s.fshop.sold += 1; s.fshop.earned += pay;
        cl.right += 1; cl.points += 1;
        cl.streak = tries === 0 ? cl.streak + 1 : 0; cl.best = Math.max(cl.best, cl.streak);
        const prize = roll(s);
        play('yay'); confetti(60);
        done(`<p class="clue-q">"Elementary! ${esc(ans.name)}, of course."</p><p class="hint" style="text-align:center">He paid ${money(pay)} with a 50% tip, and gave you ${prize}</p>`);
      } else if (tries === 0) {
        tries = 1; cl.streak = 0;
        const amt = consolation();
        ask(`<p class="hint clue-hint">"Hmm, not quite! Here's ${money(amt)} anyway." <b>Hint:</b> it's ${ans.rarity} and starts with "${esc(ans.name[0])}".</p>`);
      } else {
        cl.wrong += 1;
        done(`<p class="hint">"So close! It was <b>${esc(ans.name)}</b>. Next time, detective!"</p>`);
      }
    };
  };
  ask();
}

// Flower customers for the Cowlection.
export function flowerCowlectionHTML(s) {
  const met = s.fshop.met;
  return `<div class="swatch-head">Flower Shop customers</div><p class="hint">Put a customer's favourite flower on display and she tips extra.</p><div class="cow-grid">${FLOWER_COWS.map((c) => { const n = met[c.id] || 0;
    const favs = c.favs.map((id) => esc(seed(id).name)).join(' or ');
    return `<div class="cow-card ${n ? '' : 'unmet'}">${cowSVG(c)}<div class="name">${n ? esc(c.name) : '???'}</div><div class="sub">${n ? `${n} visits · ${FRIEND_NAMES[friendLvl(s, c.id)]}. Loves ${favs}. ${esc(c.blurb)}` : `Loves ${favs}`}</div></div>`; }).join('')}</div>`;
}


// ---------- bouquet orders ----------
// Cows leave orders for a mix of flowers, like the bookshop's book requests: a flower, a colour or
// "something from this season". A new order arrives every 90 minutes (up to 3 waiting), even while you are away.
export const ORDER_EVERY = 90 * 60 * 1000;
export const ORDERS_MAX = 3;
const ORDER_PAY = 1.6;
const rnd = (a) => a[Math.floor(Math.random() * a.length)];
const COLOR_WORDS = ['pink', 'yellow', 'purple', 'white', 'red'];
export function itemText(it) {
  if (it.k === 'f') return seed(it.v).name;
  if (it.k === 'c') return `something ${it.v}`;
  return `a ${SEASONS[it.v].name.toLowerCase()} flower`;
}
const itemMatch = (it, id) => (it.k === 'f' ? id === it.v : it.k === 'c' ? (FLOWER_COLORS[id] || []).includes(it.v) : seed(id).season === it.v);
const COLOR_HEX = { pink: '#ff9fc4', yellow: '#ffd36e', purple: '#b79ad6', white: '#ffffff', red: '#ff5c7a', blue: '#7fb2ee' };
// "Something white": a plain little flower in that colour, with a ? so it reads as "any flower".
const colourBloom = (c) => `<svg viewBox="0 0 40 42"><path d="M20 40 V24" stroke="#6cbf5c" stroke-width="2.6" stroke-linecap="round"/><g transform="translate(20 17)">${[0, 72, 144, 216, 288].map((a) => `<ellipse rx="5.2" ry="7.6" transform="rotate(${a}) translate(0 -7)" fill="${COLOR_HEX[c] || '#ff9fc4'}" stroke="#6b4a3f" stroke-width="1.6"/>`).join('')}<circle r="5" fill="#fff8d6" stroke="#6b4a3f" stroke-width="1.4"/><text y="3.6" text-anchor="middle" font-size="9" font-weight="800" fill="#6b4a3f" font-family="sans-serif">?</text></g></svg>`;
function itemArt(it) {
  if (it.k === 'f') return flowerSVG(it.v);
  if (it.k === 'c') return colourBloom(it.v);
  return `<span class="ord-sea">${SEASONS[it.v].icon}</span>`;
}
// Which flowers from the inventory would fill this order: specific flowers first, then seasons, then colours,
// always using the least valuable flower that fits. Returns the ids, or null if it can't be filled yet.
export function planOrder(s, items) {
  const left = { ...s.garden.inv }; const out = [];
  const rank = { f: 0, s: 1, c: 2 };
  for (const it of [...items].sort((a, b) => rank[a.k] - rank[b.k])) {
    const pick = SEEDS.filter((sd) => left[sd.id] > 0 && itemMatch(it, sd.id)).sort((a, b) => a.value - b.value)[0];
    if (!pick) return null;
    left[pick.id] -= 1; out.push(pick.id);
  }
  return out;
}
function orderPool(s) {
  const grown = s.garden.grown || {};
  return SEEDS.filter((x) => plantableNow(s, x) && x.id !== 'riddlebloom' && x.rarity !== 'mythic' && (x.price <= 150 || grown[x.id] > 0));
}
function newOrder(s) {
  const met = FLOWER_COWS.filter((c) => s.fshop.met[c.id]);
  const cow = rnd(met.length ? met : FLOWER_COWS.slice(0, 4));
  const pool = orderPool(s);
  const n = Math.random() < 0.4 ? 3 : 2;
  const items = [];
  const fav = cow.favs.map(seed).find((x) => x && plantableNow(s, x));
  items.push(fav && Math.random() < 0.6 ? { k: 'f', v: fav.id } : { k: 'f', v: rnd(pool).id });
  while (items.length < n) {
    const r = Math.random();
    if (r < 0.5) items.push({ k: 'f', v: rnd(pool).id });
    else if (r < 0.8) items.push({ k: 'c', v: rnd(COLOR_WORDS) });
    else if (!items.some((x) => x.k === 's')) items.push({ k: 's', v: seasonNow() });
  }
  return { cow: cow.id, items, t: Date.now() };
}
export function ensureOrders(s, now = Date.now()) {
  const f = s.fshop;
  if (!f.orderAt) { f.orders.push(newOrder(s)); f.orderAt = now + ORDER_EVERY; }
  let k = 0;
  while (now >= f.orderAt && k++ < 10) {
    if (f.orders.length < ORDERS_MAX) f.orders.push(newOrder(s));
    f.orderAt += ORDER_EVERY;
    if (f.orders.length >= ORDERS_MAX && now >= f.orderAt) f.orderAt = now + ORDER_EVERY;
  }
}
// Pay for an order: what the flowers are worth, plus a little extra for the arranging.
function payFor(s, ids, mult) {
  return ids.reduce((a, id) => a + E.flowerValue(s, seed(id)) * (1 + themeBonus(s, id) + (peakNow(id) ? SEASONAL_BONUS : 0)), 0) * mult * (1 + 0.06 * fsLvl(s, 'ribbons'));
}
function useFlowers(s, ids) { ids.forEach((id) => { s.garden.inv[id] -= 1; }); }
export function fillOrder(k) {
  const s = G.state; const f = s.fshop; const o = f.orders[k];
  if (!o) return null;
  const ids = planOrder(s, o.items);
  if (!ids) return null;
  const kind = FLOWER_COWS.find((c) => c.id === o.cow) || FLOWER_COWS[0];
  useFlowers(s, ids);
  const pay = payFor(s, ids, ORDER_PAY) * (1 + 0.04 * friendLvl(s, kind.id) + petTip(s));
  const hearts = 2 + ids.length;
  earn(pay); s.hearts += hearts;
  f.orders.splice(k, 1); f.ordersDone += 1;
  f.sold += ids.length; f.earned += pay; f.served += 1;
  f.met[kind.id] = (f.met[kind.id] || 0) + 1;
  friendGift(s, kind);
  if (f.orders.length === ORDERS_MAX - 1 && f.orderAt < Date.now()) f.orderAt = Date.now() + ORDER_EVERY;
  addReview(2);
  play('yay'); save(); changed('fshop'); changed('money'); changed('hearts');
  return { who: kind.name, ids, pay, hearts };
}
export function skipOrder(k) {
  const f = G.state.fshop;
  if (!f.orders[k]) return;
  f.orders.splice(k, 1);
  save(); changed('fshop');
}

// ---------- special occasions ----------
// Two cows a day ask for a bouquet for a special day: a birthday, a date, a get-well wish and so on.
// You arrange it yourself: pick 3 flowers from your Flower Inventory and a wrapping paper. Each occasion
// has colours it loves and a paper that suits it best. Flowers in those colours and the right paper earn
// stars, and more stars pay more coins and hearts. Each occasion you fill also fills a sticker in the
// Sticker album (album.js reads f.occGot).
export const WRAPS = [
  { id: 'blush', name: 'Blush pink', paper: '#ffd6e5', stripe: '#ff9fbf', bow: '#ff5c8a' },
  { id: 'sunny', name: 'Sunny yellow', paper: '#fff1b8', stripe: '#ffd36e', bow: '#ffb02e' },
  { id: 'lilac', name: 'Lilac', paper: '#efe4ff', stripe: '#c6a8f0', bow: '#9a7cc4' },
  { id: 'lace', name: 'White lace', paper: '#ffffff', stripe: '#e8d8cc', bow: '#e86a8a', lace: true },
  { id: 'confetti', name: 'Party confetti', paper: '#ffffff', stripe: '#ffd36e', bow: '#6f8ff0', dots: ['#ff5c8a', '#6f8ff0', '#ffb02e', '#8fd16f', '#c6a8f0'] },
  { id: 'sky', name: 'Sky blue', paper: '#dff0ff', stripe: '#a9c8f5', bow: '#6f9fe0' },
  { id: 'kraft', name: 'Brown kraft', paper: '#ecd2ad', stripe: '#d2a878', bow: '#c25b4a' },
];
export const OCCASIONS = [
  { id: 'birthday', icon: '🎂', name: 'Birthday', colors: ['pink', 'yellow', 'red'], wrap: 'confetti', ask: (who) => `It's ${who}'s birthday! Something bright and happy, please.` },
  { id: 'date', icon: '💕', name: 'Date night', colors: ['red', 'pink'], wrap: 'blush', ask: (who) => `I'm taking ${who} to the tea house tonight. Something romantic?` },
  { id: 'getwell', icon: '🌼', name: 'Get well soon', colors: ['yellow', 'white'], wrap: 'sunny', ask: (who) => `${who[0].toUpperCase()}${who.slice(1)} has a cold. Something sunny to cheer them up?` },
  { id: 'thanks', icon: '💌', name: 'Thank you', colors: ['purple', 'pink', 'white'], wrap: 'lilac', ask: (who) => `I want to say thank you to ${who}. Something sweet and soft?` },
  { id: 'anniversary', icon: '💍', name: 'Anniversary', colors: ['white', 'red'], wrap: 'lace', ask: (who) => `It's ten years with ${who} today! Something classic and elegant.` },
  { id: 'newcalf', icon: '🍼', name: 'New calf', colors: ['blue', 'white', 'yellow'], wrap: 'sky', ask: (who) => `${who[0].toUpperCase()}${who.slice(1)} just had a baby calf! Something gentle, please.` },
  { id: 'housewarming', icon: '🏡', name: 'Housewarming', colors: ['yellow', 'red', 'purple'], wrap: 'kraft', ask: (who) => `${who[0].toUpperCase()}${who.slice(1)} moved into a new barn. Something cosy for the windowsill?` },
];
const OCC_WHO = { birthday: ['my sister', 'Grandma Moo', 'my best friend', 'my little cousin'], date: ['my sweetheart', 'someone very special', 'my crush'], getwell: ['my neighbour', 'Grandpa Hoof', 'my teacher'], thanks: ['my teacher', 'the town baker', 'my piano teacher', 'the mail cow'], anniversary: ['my husband', 'my wife', 'my partner'], newcalf: ['my sister', 'my best friend', 'my neighbour'], housewarming: ['my brother', 'my best friend', 'the new cow on my lane'] };
export const OCC_PER_DAY = 2;
const OCC_PAY = 1.8;      // the base pay on top of what the flowers are worth, before stars
const OCC_STAR_PAY = 0.4; // each star adds this much more
export const occOf = (id) => OCCASIONS.find((o) => o.id === id);
export function occState(s = G.state) {
  const f = s.fshop; const d = dayKey();
  f.occGot = f.occGot || {}; f.occDone = f.occDone || 0;
  if (!f.occ || f.occ.day !== d) {
    const cows = [...FLOWER_COWS].sort(() => Math.random() - 0.5);
    const occs = [...OCCASIONS].sort(() => Math.random() - 0.5);
    f.occ = { day: d, list: Array.from({ length: OCC_PER_DAY }, (_, k) => ({ cow: cows[k].id, occ: occs[k].id, who: rnd(OCC_WHO[occs[k].id]), done: false, stars: 0 })) };
  }
  return f.occ;
}
export const occWaiting = (s = G.state) => (s.fshop ? occState(s).list.filter((x) => !x.done).length : 0);
// Stars for an arrangement: one point for each flower in a colour the occasion loves, and one for the
// right paper. 4 points is 3 stars, 3 points is 2 stars, anything else is 1 star.
export function occScore(occId, ids, wrap) {
  const o = occOf(occId);
  const pts = ids.filter((id) => (FLOWER_COLORS[id] || []).some((c) => o.colors.includes(c))).length + (wrap === o.wrap ? 1 : 0);
  return { pts, stars: pts >= 4 ? 3 : pts === 3 ? 2 : 1 };
}
export const occPay = (s, ids, stars) => payFor(s, ids, OCC_PAY + OCC_STAR_PAY * stars);
export function fillOccasion(k, ids, wrap) {
  const s = G.state; const f = s.fshop; const x = occState(s).list[k];
  if (!x || x.done || ids.length !== 3) return null;
  const need = {}; ids.forEach((id) => { need[id] = (need[id] || 0) + 1; });
  if (Object.entries(need).some(([id, n]) => !(s.garden.inv[id] >= n))) return null;
  const kind = FLOWER_COWS.find((c) => c.id === x.cow) || FLOWER_COWS[0];
  const { stars } = occScore(x.occ, ids, wrap);
  useFlowers(s, ids);
  const pay = occPay(s, ids, stars) * (1 + 0.04 * friendLvl(s, kind.id));
  const hearts = 2 + 2 * stars;
  earn(pay); s.hearts += hearts;
  Object.assign(x, { done: true, stars, ids: [...ids], wrap });
  f.occGot[x.occ] = Math.max(f.occGot[x.occ] || 0, stars); f.occDone += 1;
  f.sold += ids.length; f.earned += pay; f.served += 1;
  f.met[kind.id] = (f.met[kind.id] || 0) + 1;
  friendGift(s, kind);
  addReview(stars);
  play('yay'); save(); changed('fshop'); changed('money'); changed('hearts');
  return { who: kind.name, pay, hearts, stars };
}
const COLOR_DOT = (c) => `<i class="occ-dot" style="background:${COLOR_HEX[c] || '#fff'}"></i>${c}`;
const starsHTML = (n) => `<span class="occ-stars">${[1, 2, 3].map((k) => `<b class="${k <= n ? 'on' : ''}">★</b>`).join('')}</span>`;
function occasionsHTML(s) {
  const oc = occState(s);
  let html = `<p class="hint">Two cows a day ask for a bouquet for a special day. Pick 3 flowers and a wrapping paper yourself. Flowers in the colours they love and the right paper earn stars, and every star pays more.</p>`;
  html += oc.list.map((x, k) => { const kind = FLOWER_COWS.find((c) => c.id === x.cow) || FLOWER_COWS[0]; const o = occOf(x.occ);
    return `<div class="occ-card ${x.done ? 'done' : ''}"><div class="occ-top"><span class="occ-badge">${o.icon} ${esc(o.name)}</span>${x.done ? starsHTML(x.stars) : ''}</div>
      <div class="occ-body"><span class="thumb">${cowSVG(kind)}</span><div class="grow"><b>${esc(kind.name)}</b><small>"${esc(o.ask(x.who))}"</small><span class="occ-colors">Loves ${o.colors.map(COLOR_DOT).join(' ')}</span></div>
      ${x.done ? `<div class="occ-made">${bouquetSVG(x.ids, x.wrap)}</div>` : `<button class="buy pink" data-occ="${k}">Arrange</button>`}</div></div>`; }).join('');
  html += `<p class="hint" style="text-align:center">New occasions every day. Occasions filled: <b>${s.fshop.occDone || 0}</b></p>`;
  return html;
}
let occPick = []; let occWrap = 'blush';
export function openOccasion(k) {
  const s = G.state; const x = occState(s).list[k];
  if (!x || x.done) return;
  const kind = FLOWER_COWS.find((c) => c.id === x.cow) || FLOWER_COWS[0]; const o = occOf(x.occ);
  const inv = SEEDS.filter((sd) => s.garden.inv[sd.id] > 0);
  const left = (id) => s.garden.inv[id] - occPick.filter((y) => y === id).length;
  const sc = occScore(x.occ, occPick, occWrap);
  const fits = (id) => (FLOWER_COLORS[id] || []).some((c) => o.colors.includes(c));
  const m = openModal(`<h2>${o.icon} ${esc(o.name)} bouquet</h2>
    <div class="occ-ask"><span class="thumb">${cowSVG(kind, 'happy')}</span><p><b>${esc(kind.name)}:</b> "${esc(o.ask(x.who))}"<br><span class="occ-colors">Loves ${o.colors.map(COLOR_DOT).join(' ')}</span></p></div>
    <div class="occ-stage"><div class="occ-prev">${occPick.length ? bouquetSVG(occPick, occWrap) : '<span>Pick 3 flowers</span>'}</div>
      <div class="grow"><b>${occPick.length}/3 flowers</b><small>${occPick.map((id) => esc(seed(id).name)).join(', ') || '&nbsp;'}</small>${occPick.length === 3 ? `<span>${starsHTML(sc.stars)} ${money(occPay(s, occPick, sc.stars) * (1 + 0.04 * friendLvl(s, kind.id)))} and ${2 + 2 * sc.stars} ${ico('heart')}</span>` : ''}</div></div>
    <div class="swatch-head">Wrapping paper</div>
    <div class="occ-wraps">${WRAPS.map((w) => `<button class="occ-wrap ${occWrap === w.id ? 'on' : ''}" data-wrap="${w.id}" aria-label="${esc(w.name)}"><span style="background:${w.paper};border-color:${w.bow}"></span><small>${esc(w.name)}</small></button>`).join('')}</div>
    <div class="swatch-head">Your flowers <small>tap to add, tap a picked one to take it out</small></div>
    ${inv.length ? `<div class="cat-grid occ-flowers">${inv.map((sd) => `<button class="cat fs-inv ${fits(sd.id) ? 'fits' : ''}" data-occadd="${sd.id}" ${left(sd.id) > 0 && occPick.length < 3 ? '' : 'disabled'}>${flowerSVG(sd.id)}${fits(sd.id) ? '<i class="occ-fit">♥</i>' : ''}${esc(sd.name)}<br><b>x${left(sd.id)}</b></button>`).join('')}</div>` : '<p class="hint" style="text-align:center">Your Flower Inventory is empty. Grow and harvest flowers in the garden first.</p>'}
    ${occPick.length ? `<div class="occ-picked">${occPick.map((id, i) => `<button class="pill" data-occdel="${i}">${esc(seed(id).name)} ✕</button>`).join('')}</div>` : ''}
    <div class="btns"><button class="pill go" id="occGive" ${occPick.length === 3 ? '' : 'disabled'}>💐 Hand it to ${esc(kind.name)}</button><button class="pill" id="occBack">Back</button></div>`);
  const re = () => openOccasion(k);
  m.querySelector('#occBack').onclick = () => { occPick = []; closeModal(); renderFlowerPanel(); };
  m.querySelectorAll('[data-wrap]').forEach((b) => { b.onclick = () => { occWrap = b.dataset.wrap; re(); }; });
  m.querySelectorAll('[data-occadd]').forEach((b) => { b.onclick = () => { if (occPick.length < 3) occPick.push(b.dataset.occadd); re(); }; });
  m.querySelectorAll('[data-occdel]').forEach((b) => { b.onclick = () => { occPick.splice(+b.dataset.occdel, 1); re(); }; });
  m.querySelector('#occGive').onclick = () => {
    const ids = [...occPick]; const wrap = occWrap;
    const r = fillOccasion(k, ids, wrap);
    if (!r) return;
    occPick = [];
    if (r.stars === 3) confetti(70); else confetti(30);
    const lines = ['It\'s a little uneven, but it\'s the thought that counts!', 'How lovely! They will be so happy.', 'It\'s perfect! Exactly what I imagined!'];
    const mm = openModal(`<div class="occ-thanks"><span class="thumb">${cowSVG(kind, 'happy')}</span><div class="occ-made big">${bouquetSVG(ids, wrap)}</div></div><h2>${starsHTML(r.stars)}</h2>
      <p style="text-align:center"><b>${esc(kind.name)}:</b> "${lines[r.stars - 1]}"<br>+${money(r.pay)} and +${r.hearts} ${ico('heart')}</p><div class="btns"><button class="pill go" id="occOk">Back to the shop</button></div>`);
    mm.querySelector('#occOk').onclick = () => { closeModal(); renderFlowerPanel(); };
  };
}

// ---------- bouquet of the week ----------
// One special recipe a week (Monday to Sunday), the same for everyone, with a flower from the season.
export function weekKey(t = Date.now()) { const d = new Date(t); d.setHours(12, 0, 0, 0); d.setDate(d.getDate() - ((d.getDay() + 6) % 7)); return dayKey(d.getTime()); }
const WEEK_NAMES = ['Sweetheart', 'Sunshine', 'Cosy cottage', 'Meadow', 'Moo-velous', 'Teatime', 'Daydream', 'Little treasure'];
export function weeklyRecipe(t = Date.now()) {
  const wk = weekKey(t);
  let h = 17; for (const ch of 'bqw' + wk) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  h ^= h >>> 16; h = Math.imul(h, 0x45d9f3b) >>> 0; h ^= h >>> 16;
  const sea = seasonNow(new Date(wk + 'T12:00:00').getTime());
  const seasonal = SEEDS.filter((x) => x.season === sea && !x.mutant);
  const basics = ['daisy', 'tulip', 'lavender', 'sunflower', 'strawberry', 'rose'];
  const items = [{ k: 'f', v: seasonal[h % seasonal.length].id }, { k: 'f', v: basics[(h >>> 3) % basics.length] }, { k: 'c', v: COLOR_WORDS[(h >>> 7) % COLOR_WORDS.length] }];
  return { week: wk, sea, items, name: `${SEASONS[sea].name} ${WEEK_NAMES[(h >>> 11) % WEEK_NAMES.length]} bouquet` };
}
function weekState(s) { const r = weeklyRecipe(); if (s.fshop.bqw.week !== r.week) s.fshop.bqw = { week: r.week, done: false }; return r; }
export function fillWeekly() {
  const s = G.state; const f = s.fshop; const r = weekState(s);
  if (f.bqw.done) return null;
  const ids = planOrder(s, r.items);
  if (!ids) return null;
  useFlowers(s, ids);
  const pay = payFor(s, ids, 3);
  earn(pay); s.hearts += 25;
  s.garden.packets.mystery = (s.garden.packets.mystery || 0) + 1;
  f.bqw.done = true; f.weeklies += 1;
  f.sold += ids.length; f.earned += pay;
  addReview(5);
  play('yay'); confetti(80); save(); changed('fshop'); changed('money'); changed('hearts');
  return { who: 'the whole town', ids, pay, hearts: 25, weekly: r.name };
}
function orderDone(r) {
  toast(r.weekly ? `🎀 The <b>${esc(r.weekly)}</b> is the talk of the town! +${money(r.pay)}, +${r.hearts} ${ico('heart')} and a Mystery seed packet.` : `💐 <b>${esc(r.who)}</b> loves her bouquet! +${money(r.pay)} and +${r.hearts} ${ico('heart')}.`, 4200);
  if (!r.weekly) confetti(30);
}

function orderCard(s, items, ids, head, btn, extra = '') {
  return `<div class="ord-card">${head}<div class="ord-items">${items.map((it) => `<span class="ord-item">${itemArt(it)}<small>${esc(itemText(it))}</small></span>`).join('<b class="ord-plus">+</b>')}</div>
    <div class="ord-foot"><div class="ord-prev">${ids ? bouquetSVG(ids.slice(0, 3)) : '<span class="ord-need">🌱</span>'}</div><div class="grow">${ids ? `<small>Uses ${ids.map((id) => esc(seed(id).name)).join(', ')}</small>` : `<small><b>Not enough flowers yet.</b> Grow what's missing in the garden.</small>`}${extra}</div>${btn}</div></div>`;
}
function ordersHTML(s) {
  const f = s.fshop; ensureOrders(s);
  const r = weekState(s);
  const wIds = planOrder(s, r.items);
  let html = `<p class="hint">Cows leave bouquet orders, like book requests. Fill one from your Flower Inventory and she pays ${Math.round((ORDER_PAY - 1) * 100)}% more than the flowers would sell for, plus hearts. A new order arrives every 90 minutes, up to ${ORDERS_MAX}.</p>`;
  html += orderCard(s, r.items, f.bqw.done ? null : wIds, `<div class="ord-head ord-week"><span class="ord-ribbon">🎀 Bouquet of the week</span><b>${esc(r.name)}</b><small>Everyone in town wants one. Pays 3x, plus 25 ${ico('heart')} and a Mystery seed packet. New recipe every Monday.</small></div>`,
    f.bqw.done ? '<button class="buy" disabled>Done this week!</button>' : `<button class="buy pink" data-fillweek="1" ${wIds ? '' : 'disabled'}>Tie it ${wIds ? money(payFor(s, wIds, 3)) : ''}</button>`);
  if (!f.orders.length) html += '<p class="hint" style="text-align:center">No orders waiting. The next one is on its way!</p>';
  f.orders.forEach((o, k) => {
    const kind = FLOWER_COWS.find((c) => c.id === o.cow) || FLOWER_COWS[0];
    const ids = planOrder(s, o.items);
    html += orderCard(s, o.items, ids, `<div class="ord-head"><span class="thumb">${cowSVG(kind)}</span><div><b>${esc(kind.name)}</b> <small>${FRIEND_NAMES[friendLvl(s, kind.id)]}</small><br><small>"Could you tie me a bouquet with ${o.items.map((it) => esc(itemText(it))).join(', ').replace(/, ([^,]*)$/, ' and $1')}?"</small></div></div>`,
      `<div class="ord-btns"><button class="buy pink" data-fillorder="${k}" ${ids ? '' : 'disabled'}>Fill ${ids ? money(payFor(s, ids, ORDER_PAY) * (1 + 0.04 * friendLvl(s, kind.id) + petTip(s))) : ''}</button><button class="buy" data-skiporder="${k}">Not today</button></div>`);
  });
  const wait = Math.max(0, f.orderAt - Date.now());
  if (f.orders.length < ORDERS_MAX) html += `<p class="hint" style="text-align:center">Next order in about ${Math.max(1, Math.round(wait / 60000))} min.</p>`;
  html += `<div class="stats"><div>Orders filled: <b>${f.ordersDone}</b></div><div>Bouquets of the week: <b>${f.weeklies}</b></div></div>`;
  return html;
}

// ---------- seed swap ----------
// Each day, up to three regulars you have met offer seed packets for a few of your flowers.
function makeOffers(s) {
  const met = FLOWER_COWS.filter((c) => s.fshop.met[c.id]).sort(() => Math.random() - 0.5).slice(0, 3);
  const giveable = SEEDS.filter((x) => !x.mutant && !x.season && seedUnlocked(s, x) && x.price <= 150);
  return met.map((cow) => {
    const r = Math.random(); let get; let n = 2;
    const seasonal = SEEDS.filter((x) => x.season && !x.mutant && (x.season === seasonNow() || gardenLvl(s, 'glass') >= 1));
    const fav = cow.favs.map(seed).find((x) => x && plantableNow(s, x) && x.price >= 60);
    const rare = SEEDS.filter((x) => (x.id === 'peony' || x.id === 'starlily') && plantableNow(s, x));
    if (r < 0.55 || (!fav && !rare.length)) get = rnd(seasonal);
    else if (r < 0.85 && fav) get = fav;
    else { get = rnd(rare.length ? rare : seasonal); }
    if (get.price >= 250) n = 1;
    // Ask for flowers worth a little more than the seeds, so a swap always feels fair.
    const fair = giveable.filter((x) => x.id !== get.id && x.value <= get.price * n * 1.4);
    const have = fair.filter((x) => s.garden.inv[x.id] > 0);
    const give = rnd(have.length ? have : fair.length ? fair : giveable.slice(0, 1));
    const gn = Math.max(1, Math.min(5, Math.round((get.price * n * 1.3) / give.value)));
    return { cow: cow.id, get: get.id, n, give: give.id, gn, done: false };
  });
}
function swapState(s) {
  const f = s.fshop; const d = dayKey();
  if (f.swap.day !== d) f.swap = { day: d, offers: makeOffers(s) };
  return f.swap;
}
// No flowers to swap? The regular will sell the seeds for coins instead.
export const swapPrice = (o) => E.seedCost(G.state, seed(o.get)) * o.n;
export function doSwap(k, pay = false) {
  const s = G.state; const o = swapState(s).offers[k];
  if (!o || o.done) return null;
  if (pay) { if (s.money < swapPrice(o)) return null; s.money -= swapPrice(o); changed('money'); }
  else { if (!(s.garden.inv[o.give] >= o.gn)) return null; s.garden.inv[o.give] -= o.gn; }
  s.garden.seeds[o.get] = (s.garden.seeds[o.get] || 0) + o.n;
  o.done = true; s.fshop.swaps += 1;
  const kind = FLOWER_COWS.find((c) => c.id === o.cow);
  s.fshop.met[kind.id] = (s.fshop.met[kind.id] || 0) + 1;
  friendGift(s, kind);
  play('yay'); save(); changed('fshop'); changed('patio');
  return { cow: kind.name, seed: seed(o.get).name, n: o.n };
}
function swapHTML(s) {
  const sw = swapState(s);
  if (!sw.offers.length) return '<div class="swatch-head">🌱 Seed swap</div><p class="hint">Once you have met some regulars, they will offer seed swaps here every day.</p>';
  return `<div class="swatch-head">🌱 Seed swap <small>new offers every day</small></div><p class="hint">Your regulars swap seed packets for a few of your flowers. No flowers to spare? Buy the seeds from them instead. Seeds you get plant for free, and every swap counts as a visit for friendship.</p>` +
    sw.offers.map((o, k) => { const kind = FLOWER_COWS.find((c) => c.id === o.cow); const g = seed(o.get); const have = s.garden.inv[o.give] || 0;
      return `<div class="row swap-row ${o.done ? 'done' : ''}"><div class="thumb">${cowSVG(kind)}</div><div class="grow"><div class="name">${esc(kind.name)} <small>${g.season ? `${SEASONS[g.season].icon} ${SEASONS[g.season].name.toLowerCase()} seeds` : ''}</small></div>
        <div class="sub swap-deal"><span class="swap-thing">${flowerSVG(o.give)}<b>${o.gn} ${esc(seed(o.give).name)}</b></span> &rarr; <span class="swap-thing">${flowerSVG(o.get)}<b>${o.n} packet${o.n === 1 ? '' : 's'} of ${esc(g.name)} seeds</b></span></div>
        <div class="sub">${o.done ? 'Swapped today. Thank you!' : have >= o.gn ? `You have ${have}` : `You have ${have}, so you can buy the seeds instead`}</div></div>
        ${o.done ? '<button class="buy" disabled>Done</button>' : have >= o.gn ? `<button class="buy pink" data-swap="${k}">Swap</button>` : `<button class="buy pink" data-swapbuy="${k}" data-cost="${swapPrice(o)}" ${s.money < swapPrice(o) ? 'disabled' : ''}>Buy ${money(swapPrice(o))}</button>`}</div>`; }).join('');
}

// ---------- seed shop ----------
// Buy seed packets and garden supplies here, even when every pot is full. Packets wait in your seed box
// and plant for free in the garden.
export function buySeeds(id) {
  const s = G.state; const sd = seed(id);
  if (!sd || !plantableNow(s, sd) || s.money < E.seedCost(s, sd)) return false;
  s.money -= E.seedCost(s, sd);
  s.garden.seeds[id] = (s.garden.seeds[id] || 0) + 1;
  play('coin'); save(); changed('money'); changed('fshop');
  return true;
}
function seedShopHTML(s) {
  const sea = seasonNow(); const S = SEASONS[sea];
  const cell = (sd) => { const open = plantableNow(s, sd); const have = s.garden.seeds[sd.id] || 0; const SS = sd.season && SEASONS[sd.season];
    return `<button class="cat ${open ? '' : 'seed-locked'}" data-buyseed="${sd.id}" ${open ? `data-cost="${E.seedCost(s, sd)}"` : ''} ${!open || s.money < E.seedCost(s, sd) ? 'disabled' : ''}>${seedPreviewSVG(sd.id)}${SS ? `<i class="rar-tag" style="background:${RARITY.seasonal}">${SS.icon} ${SS.name.toLowerCase()}</i>` : `<i class="rar-tag" style="background:${RARITY[sd.rarity]}">${sd.rarity}</i>`}${esc(sd.name)}<br>${open ? `<b>+1 ${money(E.seedCost(s, sd))}</b><br><small class="sells-for">Sells for ${money(E.flowerValue(s, sd))} &middot; ${sd.hours}h</small>${have ? `<br><small>In your seed box: ${have}</small>` : ''}` : `<small>${sd.unlock && !seedUnlocked(s, sd) ? `Unlock: ${esc(unlockText(s, sd))}` : `Back in ${SS.name.toLowerCase()} (from ${SS.from})`}</small>`}</button>`; };
  const regular = SEEDS.filter((sd) => !sd.mutant && !sd.season);
  const seasonal = SEEDS.filter((sd) => !sd.mutant && sd.season).sort((a, b) => (b.season === sea) - (a.season === sea));
  const box = SEEDS.filter((sd) => s.garden.seeds[sd.id] > 0).reduce((a, sd) => a + s.garden.seeds[sd.id], 0);
  return `<p class="hint">Stock up on seed packets, even when every pot is full. They wait in your seed box (${box} now) and plant for free in the garden.</p>
    <div class="swatch-head">${S.icon} Seasonal seeds <small>${S.name} now</small></div><div class="cat-grid">${seasonal.map(cell).join('')}</div>
    <div class="swatch-head">Seeds</div><div class="cat-grid">${regular.map(cell).join('')}</div>
    <div class="swatch-head">Garden supplies</div>
    ${FERTILIZERS.map((f) => `<div class="row"><div class="grow"><div class="name">${esc(f.name)} <small>x${s.garden.supply[f.id] || 0}</small></div><div class="sub">${esc(f.what)}</div></div><button class="buy pink" data-fsfert="${f.id}" data-cost="${f.price}" ${s.money < f.price ? 'disabled' : ''}>+1 ${money(f.price)}</button></div>`).join('')}
    ${PACKETS.map((p) => `<div class="row"><div class="grow"><div class="name">🎁 ${esc(p.name)} <small>x${s.garden.packets[p.id] || 0}</small></div><div class="sub">${esc(p.what)}</div></div><button class="buy pink" data-fspk="${p.id}" data-cost="${p.price}" ${s.money < p.price ? 'disabled' : ''}>+1 ${money(p.price)}</button></div>`).join('')}`;
}
