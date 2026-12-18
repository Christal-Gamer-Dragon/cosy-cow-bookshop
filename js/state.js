// The shape of a saved shop, and how old saves are upgraded to the current shape.
export const SAVE_VERSION = 6;

export function newState(now = Date.now()) {
  return {
    version: SAVE_VERSION,
    createdAt: now,
    lastSeen: now,
    money: 0,
    hearts: 0,
    reviewPoints: 0,
    shopName: 'The Dairy Tale',
    shelves: { picture: 0 },
    upgrades: {},
    upgradesV: 2,
    secrets: {},
    churn: { secs: 0, money: 0, books: 0, hearts: 0, lastCollect: now, lastRewardedCollect: 0 },
    curious: { nextIn: 120, waiting: false, mode: 'cosy', req: null, streak: 0, best: 0, tricky: 0, recent: [], seen: {} },
    storyNext: 600,
    patsToday: { day: '', count: 0 },
    cowsMet: {},
    totals: { sales: 0, cows: 0, pats: 0, perfect: 0, recs: 0, earned: 0, byShelf: {} },
    daily: {},
    dayStats: {},
    calendar: { claimed: 0, lastDay: '' },
    fairs: 0,
    // Links between places: flowers in the bookshop vase, today's shop pet pats.
    links: { vase: null, vases: 0, petDay: '', petPats: 0 },
    // Town festivals: tokens for the festival that is on now (key = festival and year).
    fest: { key: '', tokens: 0, earned: 0, dayGift: '', total: 0 },
    // Friendship with each regular cow kind: { [cowId]: { pts, lvl, unread } }.
    friends: {},
    // Bakery power-ups ({ key: until }), today's bakes, town projects and the tea house.
    buffs: {},
    bakery: { day: '', bought: [] , total: 0 },
    store: { bought: 0 },
    town: { active: 'fountain', paid: {}, built: {} },
    tea: { built: false, menu: [], pot: 0, t: 0, up: {}, served: 0, earned: 0 },
    // The Woolly Nook knitting shop: opens after the tea house is built.
    yarn: { open: false, openedAt: 0, t: 0, basket: 0, up: {}, orders: [], orderAt: 0, done: 0, earned: 0, knitted: 0, day: { key: '', n: 0 } },
    // The Farmers Market: opens after the Woolly Nook. inv is the produce basket from the patio.
    market: { open: false, openedAt: 0, t: 0, acc: 0, rr: 0, tin: 0, up: {}, inv: {}, grown: {}, crates: [], lists: [], listAt: 0, sold: 0, done: 0, earned: 0, day: { key: '', n: 0 } },
    // Butterbun's ovens and the pastry cart: closed now (the restaurant kitchen took over), kept for older saves.
    resto: { cooks: 0, book: {}, pass: [], guests: [], nextAt: 0, seen: 0, tips: 0, served: 0, earned: 0, gold: 0, criticDay: '', cooking: null, decor: { cloth: 'pink', lamp: 'none', owned: { cloth: ['pink'], lamp: ['none'] }, name: 'The Book Nook Bistro' } },
    ovens: { open: false, openedAt: 0, t: 0, acc: 0, rr: 0, tin: 0, up: {}, slots: [], case: {}, baked: {}, orders: [], orderAt: 0, last: '', trays: 0, sold: 0, done: 0, earned: 0, day: { key: '', n: 0 } },
    // The Cow book: stamps ('cow:stamp' -> time), milestones reached, and whether it is all filled in.
    cowbook: { stamps: {}, miles: {}, done: false },
    // The little library van: Dot's trip out (route, start, end, coins, riders), cows walking to the shop, upgrades.
    van: { open: false, openedAt: 0, trip: null, trips: 0, earned: 0, riders: [], up: {} },
    // Seasons: the season card you last saw (seasons.js).
    seasons: { seen: '', gifts: 0 },
    // Book club nights: started once a few regulars know the shop. rare holds the rare editions found.
    club: { open: false, openedAt: 0, first: false, last: '', meetings: 0, rare: {}, hearts: 0, read: {} },
    // The mini toy store on the Toy Shelf: Tinker's cubbies, the toy box, the piggy bank and cows' wishes.
    toys: { started: 0, t: 0, makeAcc: 0, buyAcc: 0, rr: 0, jar: 0, up: {}, cubbies: [], box: {}, wishes: [], wishAt: 0, sold: 0, made: 0, granted: 0, earned: 0, day: { key: '', n: 0, hearts: 0 } },
    // Outside looks for each shop and town building: owned looks and the one showing, per place (looks.js).
    looks: { owned: {}, cur: {}, classic1: 1 },
    // The Collection book: pages already claimed (collections.js).
    collections: { claimed: {} },
    stickers: {},
    // Buttercup Bay: the second branch in a seaside town (bay.js). bld = building levels, areas = districts cleared.
    bay: { open: false, openedAt: 0, t: 0, till: 0, earned: 0, bld: {}, areas: {}, decor: {}, journal: {}, finds: { day: '', got: [] }, mall: { day: '', bought: {} }, boost: { until: 0, mult: 1 } },
    patio: { slots: Array(20).fill(null), unlocked: 4 },
    garden: { inv: {}, up: {}, harvested: 0, seeds: {}, supply: {}, packets: {}, grown: {}, weathers: {}, book: {}, tends: 0, critters: 0, opened: 0, critterUntil: 0, colours: 0, rainWaters: 0 },
    fshop: { slots: [], up: {}, sold: 0, earned: 0, served: 0, favs: 0, met: {}, acc: 0, wall: 'petal', floor: 'oak', walls: ['petal'], floors: ['oak'], theme: 'classic', themes: ['classic'], till: 0, collects: 0, bqInv: [], bqMade: 0, reqs: 0, friendGot: {}, orders: [], orderAt: 0, ordersDone: 0, bqw: { week: '', done: false }, weeklies: 0, swap: { day: '', offers: [] }, swaps: 0, clue: { right: 0, wrong: 0, streak: 0, best: 0, points: 0, got: [] } },
    // The Pet Shop, two doors down: unlocks after 5 flowers are sold (fshop.sold), then opens for free.
    pshop: { unlocked: false, announced: false, opened: false, openedAt: 0, pets: [], nextUid: 1, stray: null, nextStray: 0, strayDay: '', strays: 0, nextAdopt: 0, adoptDay: '', adoptsToday: 0, kittenUid: 0, mail: [], cards: 0, potw: { week: '', uid: null }, rugGiven: false, rareMet: {}, news: [], up: {}, kennelStyles: {}, theme: 'cottage', themes: ['cottage'], wall: 'cottage', floor: 'cottage', sign: 'cottage', gallery: {}, log: [], adopted: 0, rescued: 0, neighbours: 0, earned: 0 },
    games: { stackBest: 0, stackDay: '', stackPlays: 0, giftBest: 0, giftDay: '', giftPlays: 0, matchBest: 0, matchDay: '', matchPlays: 0, matchLevel: 1, matchStars: {}, coffeeBest: 0, coffeeDay: '', coffeePlays: 0, designBest: 0, designDay: '', designPlays: 0, design: { up: {}, rooms: 0, stars: 0, fives: 0, dailyDay: '', dailies: 0, streak: 0, bestStreak: 0, clients: {}, vips: 0, bonuses: 0, portfolio: [], happy: {}, tossed: 0, minimal: 0, matchy: 0, golds: 0, coll: {} }, sortBest: 0, sortDay: '', sortPlays: 0, cafe: { day: 1, tips: 0, up: {}, regulars: {}, relaxed: false } },
    // The park past the apartment: pets visiting from upstairs or the Pet Shop, beds on the grass, features and upgrades.
    park: { pets: [], nextUid: 1, beds: [], up: {}, feat: {}, basket: 0, basketT: now, day: '', fetch: 0, pops: 0, picnicDay: '', duckDay: '', picnics: 0, plays: 0 },
    shopLook: { wall: 'mint-gingham', floor: 'honey', counter: 'cozy', churn: 'happy', ownedCounters: ['cozy', 'basic'], ownedChurns: ['happy'] },
    pet: { id: null, name: '', treats: {}, fedDay: '', fed: 0, adopted: 0, fedTotal: 0 },
    spirits: { owned: [], shown: null },
    pets: { dog: { id: null, name: '', fedDay: '', fed: 0, adopted: 0, fedTotal: 0 }, cat: { id: null, name: '', fedDay: '', fed: 0, adopted: 0, fedTotal: 0 } },
    apartment: {
      owned: { mattress: 1, crate: 1, 'window-arch': 1 },
      placed: [
        { uid: 1, id: 'mattress', x: 22, y: 82, flip: false },
        { uid: 2, id: 'crate', x: 70, y: 84, flip: false },
        { uid: 3, id: 'window-arch', x: 51, y: 46, flip: false },
      ],
      nextUid: 4,
      // Which home you live in (homes.js): the studio, then bigger and bigger places.
      home: 'studio', homes: {}, homeRefund: 1,
      wallpaper: 'cream',
      floor: 'honey',
      ownedWalls: ['cream', 'blush', 'mint', 'butter', 'lavender', 'sky'],
      ownedFloors: ['honey', 'oak', 'walnut', 'white-tiles', 'grey-carpet'],
      reviewed: {},
    },
    settings: {
      cowStyle: 'sweet',
      sound: false,
      music: false,
      musicVol: 0.5,
      musicTrack: 0,
      tourDone: false,
      guideSeen: false,
      homeTipShown: false,
      backupReminder: true,
      lastBackupReminder: now,
      cloudCode: null,
      lastCloudSave: 0,
      cloudPrompted: false,
    },
  };
}

// Each step upgrades a save from version N to N+1. Never remove a step.
const MIGRATIONS = {
  // 1 -> 2: the apartment window became a movable item you can swap for other styles.
  1: (s) => {
    const a = s.apartment;
    if (a && Array.isArray(a.placed) && !a.placed.some((p) => String(p.id).startsWith('window-'))) {
      a.owned = a.owned || {};
      a.owned['window-arch'] = Math.max(1, a.owned['window-arch'] || 0);
      a.nextUid = a.nextUid || a.placed.length + 1;
      a.placed.push({ uid: a.nextUid++, id: 'window-arch', x: 51, y: 46, flip: false });
    }
    return s;
  },
  // 2 -> 3: Sweetheart became the default cow look.
  2: (s) => {
    if (s.settings && (!s.settings.cowStyle || s.settings.cowStyle === 'mochiplush')) s.settings.cowStyle = 'sweet';
    return s;
  },
  // 3 -> 4: churn and counter styles became decor you buy. Keep whatever the player already picked.
  3: (s) => {
    const l = s.shopLook;
    if (l) {
      l.ownedCounters = [...new Set(['cozy', l.counter || 'cozy'])];
      l.ownedChurns = [...new Set(['happy', l.churn || 'happy'])];
    }
    return s;
  },
  // 4 -> 5: the classic wooden counter came back free next to the cosy one; counters are now bought with coins.
  4: (s) => {
    const l = s.shopLook;
    if (l) l.ownedCounters = [...new Set(['cozy', 'basic', ...(l.ownedCounters || []), l.counter || 'basic'])];
    return s;
  },
  // 5 -> 6: flowers are harvested into a Flower Inventory instead of sold. Blooms kept in pots move
  // into the inventory (bloom-boosted ones count double) and their pots are ready to plant again.
  5: (s) => {
    const g = s.garden || (s.garden = { inv: {}, up: {}, harvested: 0 });
    g.inv = g.inv || {}; g.up = g.up || {}; g.harvested = g.harvested || 0;
    for (const slot of (s.patio && s.patio.slots) || []) {
      if (!slot || !slot.seed || !slot.rewarded) continue;
      const n = slot.fertBoost ? 2 : 1;
      g.inv[slot.seed] = (g.inv[slot.seed] || 0) + n;
      g.harvested += n;
      Object.assign(slot, { seed: null, planted: 0, watered: false, rewarded: false, fertSpeed: false, fertBoost: false });
    }
    return s;
  },
};

// Fill in anything missing from an older or partial save, without touching what is there.
function fillDefaults(target, defaults) {
  for (const k of Object.keys(defaults)) {
    if (target[k] === undefined || target[k] === null && defaults[k] !== null) {
      target[k] = structuredCloneSafe(defaults[k]);
    } else if (isPlainObject(defaults[k]) && isPlainObject(target[k])) {
      fillDefaults(target[k], defaults[k]);
    }
  }
  return target;
}

function isPlainObject(v) { return v && typeof v === 'object' && !Array.isArray(v); }
function structuredCloneSafe(v) { return v === undefined ? v : JSON.parse(JSON.stringify(v)); }

export function migrate(s) {
  if (!s || typeof s !== 'object') throw new Error('Save is not an object');
  let v = s.version || 1;
  if (v > SAVE_VERSION) throw new Error('Save is from a newer version of the game');
  while (v < SAVE_VERSION) {
    const step = MIGRATIONS[v];
    if (step) s = step(s);
    v += 1;
    s.version = v;
  }
  upgradesV2(s);
  homePriceRefund(s); // before defaults fill in the flag
  looksBackToClassic(s);
  fillDefaults(s, newState(s.createdAt || Date.now()));
  if (!s.shelves || Object.keys(s.shelves).length === 0) s.shelves = { picture: 0 };
  // The bigger garden: room for 16 patio spots and 4 greenhouse pots. Empty spots are null.
  if (Array.isArray(s.patio.slots)) { for (let i = 0; i < 26; i++) if (s.patio.slots[i] === undefined) s.patio.slots[i] = null; }
  return s;
}

// The town map hid buildings for a while after looks came in. Everyone starts back on Classic,
// once; looks already bought stay owned and switch back on for free.
function looksBackToClassic(s) {
  const l = s.looks; if (!l || l.classic1) return;
  l.classic1 = 1; l.cur = {};
}

// Home prices came down to about a quarter (homes.js). Anyone who moved before that gets the
// difference back, once. apartment.refunded is shown as a toast on the next start.
const HOME_DROP = { flat: 1500000 - 400000, loft: 4000000 - 1000000, townhouse: 10000000 - 2500000, cottage: 20000000 - 5000000, manor: 40000000 - 10000000 };
function homePriceRefund(s) {
  const a = s.apartment; if (!a || a.homeRefund) return;
  a.homeRefund = 1;
  const back = Object.keys(a.homes || {}).reduce((t, id) => t + (HOME_DROP[id] || 0), 0);
  if (back > 0) { s.money += back; a.refunded = back; }
}

// The upgrades overhaul: fewer, bigger levels, and the Hot Cocoa Bar became the Cosy Fireplace.
// Old levels round up onto the new ones, so nobody loses anything they paid for. Runs once.
const UP_V2 = { bell: [5, 3], cushions: [8, 4], tip: [5, 3], churn: [5, 3], nook: [5, 3], storytime: [5, 3], glasses: [5, 3], cocoa: [10, 3, 'fireplace'] };
function upgradesV2(s) {
  if (s.upgradesV >= 2) return;
  const u = s.upgrades || {}; const out = {};
  for (const [id, [oldMax, max, to]] of Object.entries(UP_V2)) {
    const l = u[id] || 0;
    if (l > 0) out[to || id] = Math.min(max, Math.ceil(l * max / oldMax));
  }
  for (const k of Object.keys(u)) if (!(k in UP_V2) && !(k in out)) out[k] = u[k];
  s.upgrades = out;
  s.upgradesV = 2;
}
