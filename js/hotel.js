// The Seaview hotel, run by you. A tall drawn hotel by the sea: a rooftop with the big sign (and a
// pool deck), up to 10 floors of 3 rooms each with a glass lift running up the side, an amenities
// floor, the lobby with its front desk, and the front garden down to the beach where the shuttle
// bus drops off new guests. The first 5 floors come from the hotel's level on the bay map; after
// that you build up from inside.
//  - Guest cows arrive in the lobby during the day (even while you are away), each wishing for a kind
//    of room and with a favourite decor theme. Tap a guest, then a free room, to check her in. Some
//    guests are special: VIPs, families with a calf, honeymooners, celebrities and the hotel inspector.
//  - She stays for real time, reading in the day and asleep at night, rings once for room service
//    (pick the right thing off the trolley for a tip), then pays into the front desk till and writes
//    a review. Reviews make the rating, and a better rating brings guests sooner and VIPs.
//  - Rooms have 10 themes and 3 comfort levels. Seven amenities and three staff each do a job.
//  - Official hotel stars: meet a checklist, then the inspector comes to stay. A good stay earns the
//    next star, and every star makes each stay pay more.
//  - A daily hotel diary (3 small goals for hearts) and a lost & found to fill from tidying rooms.
//  - Check-in rush (a 60-second front desk game) is still there for busy days.
//  - Seasons (js/hotelseason.js): the hotel dresses for the real season, with seasonal guests, a seasonal
//    decor and treat, 5 small jobs a day and a season postcard with a rooftop trophy to keep.
//  - It is drawn in 3D: every room is a little dollhouse box seen from the street (rooms up high show
//    their ceilings, low rooms their floors), the tower has a side and the roof is a deck. Tap a room
//    and drag over the picture to peek inside from any angle.
import { G, save, changed, earn, dayKey } from './game.js?v=202612192154';
import { COWS, RARE_COWS } from './data.js?v=202612192154';
import { cowSVG } from './art.js?v=202612192154';
import { esc, money, ico, openModal, closeModal, toast, confetti } from './ui.js?v=202612192154';
import { play } from './audio.js?v=202612192154';
import { lvlOf, bs } from './bay.js?v=202612192154';
import { openBayGame, playsLeft } from './baygames.js?v=202612192154';
import { dayPart } from './sky.js?v=202612192154';
import { roomArt, amenArt, roofArt, lobbyArt, gardenArt, busArt, inner, KIND_BADGE, trophyArt, ballroomArt, staffRoomArt } from './hotelart.js?v=202612192154';
import { sim, addXP, levelOf, hotelLevel, levelPay, ledgerAdd, priceOf, work, onDuty, hasRole, tickTeam, wageShare, regularGuest, regularStay, regOf, tickEvents, ballroomOpen, openBallroom, openOffice, openTurnDown, awardsReady, levelUpCard, simNews, setBallArt, eventPicks } from './hotelsim.js?v=202612192154';
import { plus, restOpen, RECIPES, knownRecipes, recipeOf, openCook, newWish, wishOpen, wishOf, openWish, deskOpen, onTrip, tickTrips, openTrips, openSouvenirs, openCalendar, calToday, tonight, openDesign, itemPay, petFriendly, petSpaOpen, GUEST_PETS, patCat, tickCat, openPetSpa, openRestaurant, buildPlace, openPaper, autoDinner } from './hotelplus.js?v=202612192154';
import { restaurantArt, petSpaArt, catArt } from './hotelart.js?v=202612192154';
import { HS, SEASONS, SEASON_THEMES, SEASON_TREATS, hotelSeason, hotelSeasonKey, SEASON_GUEST_CHANCE, SEASON_GUEST_MULT, TREAT_TIP, JOBS_PER_DAY, JOB_BONUS, POSTCARD, GARDEN_SPOTS, BEACH_SPOTS } from './hotelseason.js?v=202612192154';

const MIN = 60000;
const PER_FLOOR = 3;
const BASE_FLOORS = 5;
const MAX_FLOORS = 10;

// pay: what a stay pays. mins: how long the stay is (a random length between the two).
export const ROOM_TYPES = [
  { id: 'single', name: 'Cosy single', short: 'Single', cost: 200000, pay: 25000, mins: [20, 40], wish: 'a cosy single' },
  { id: 'twin', name: 'Twin room', short: 'Twin', cost: 500000, pay: 50000, mins: [30, 60], wish: 'a twin room for two' },
  { id: 'family', name: 'Family room', short: 'Family', cost: 1200000, pay: 100000, mins: [40, 80], wish: 'a family room (the calves are coming too!)' },
  { id: 'suite', name: 'Sea-view suite', short: 'Suite', cost: 2500000, pay: 180000, mins: [60, 120], wish: 'a sea-view suite', sea: true },
  { id: 'honey', name: 'Honeymoon suite', short: 'Honeymoon', cost: 4000000, pay: 260000, mins: [60, 150], wish: 'the honeymoon suite' },
  { id: 'pent', name: 'Penthouse', short: 'Penthouse', cost: 8000000, pay: 500000, mins: [90, 180], wish: 'the penthouse, nothing less', top: true },
];
export const THEMES = [
  { id: 'plain', name: 'Fresh linen', cost: 0, wall: '#fffaf3', wall2: '#f3ebe0', bed: '#ffffff', icon: '🤍' },
  { id: 'beach', name: 'Beach hut', cost: 150000, wall: '#dff4ff', wall2: '#bfe6fa', bed: '#ffe9a8', icon: '🐚' },
  { id: 'rose', name: 'Rose garden', cost: 150000, wall: '#ffe3ec', wall2: '#ffc9dc', bed: '#ff9fbf', icon: '🌹' },
  { id: 'starry', name: 'Starry night', cost: 250000, wall: '#4a4a8a', wall2: '#3a3a72', bed: '#c6a8f0', icon: '⭐' },
  { id: 'cottage', name: 'Country cottage', cost: 250000, wall: '#f4ecd8', wall2: '#e6d8b8', bed: '#9fdcc4', icon: '🌼' },
  { id: 'candy', name: 'Candy stripe', cost: 400000, wall: '#fff0f6', wall2: '#ffd6e8', bed: '#a9dcf5', icon: '🍬' },
  { id: 'mermaid', name: 'Mermaid lagoon', cost: 500000, wall: '#d8f5ef', wall2: '#a8e2d6', bed: '#ff9fbf', icon: '🧜' },
  { id: 'jungle', name: 'Jungle hideaway', cost: 600000, wall: '#e4f3d0', wall2: '#bfdca0', bed: '#ffd36e', icon: '🌴' },
  { id: 'ginger', name: 'Gingerbread', cost: 700000, wall: '#f6dcc0', wall2: '#e7c09a', bed: '#ff8fa3', icon: '🍪' },
  { id: 'galaxy', name: 'Galaxy', cost: 900000, wall: '#2e2a5c', wall2: '#221f48', bed: '#8fd0f0', icon: '🪐' },
];
export const SERVICE = [
  { id: 'breakfast', name: 'Breakfast tray', icon: '🥞' }, { id: 'towels', name: 'Fresh towels', icon: '🧺' },
  { id: 'pillow', name: 'Extra pillow', icon: '🛏️' }, { id: 'cocoa', name: 'Hot cocoa', icon: '☕' },
  { id: 'flowers', name: 'Flowers', icon: '💐' }, { id: 'paper', name: 'Morning paper', icon: '📰' },
  { id: 'sundae', name: 'Ice cream sundae', icon: '🍨' }, { id: 'book', name: 'A good book', icon: '📚' },
];
// Comfy extras for each room: the price is part of the room's build cost.
export const COMFORT = [
  { name: 'Fluffy rug', icon: '🧶', part: 0.15 },
  { name: 'Reading lamp & books', icon: '💡', part: 0.3 },
  { name: 'Minibar & fresh flowers', icon: '💐', part: 0.5 },
];
export const STAFF = [
  { id: 'maid', name: 'Housekeeper Bubbles', icon: '🧹', cost: 3000000, what: 'Tidies every room by herself a couple of minutes after a guest leaves.' },
  { id: 'bellhop', name: 'Bellhop calf Pip', icon: '🧳', cost: 5000000, what: 'Checks guests in by himself after they have waited a minute, into the best room free.' },
  { id: 'concierge', name: 'Concierge Clover', icon: '🎩', cost: 7000000, what: 'Answers room-service bells that ring for more than 2 minutes (for a slightly smaller tip).' },
];
// Amenities: the pool goes on the roof, the rest fill the amenities floor above the lobby.
export const AMEN = [
  { id: 'reading', name: 'Reading room', icon: '📚', cost: 1000000, what: 'Guests curl up with a book: room-service bells ring twice as long before they give up.' },
  { id: 'gift', name: 'Gift shop', icon: '🎁', cost: 1500000, what: 'Guests buy souvenirs on the way out: every bill is 10% bigger.' },
  { id: 'kids', name: 'Kids\' club', icon: '🎈', cost: 2000000, what: 'Families visit more often and pay 50% more.' },
  { id: 'brunch', name: 'Breakfast room', icon: '🥞', cost: 2500000, what: 'Room-service tips are doubled.' },
  { id: 'lounge', name: 'Games lounge', icon: '🎮', cost: 3500000, what: 'The lobby fits 2 more guests, and guests arrive 20% sooner.' },
  { id: 'pool', name: 'Rooftop pool', icon: '🏊', cost: 4000000, what: 'Every guest loves a swim: reviews get half a star more.', roof: true },
  { id: 'spa', name: 'Hotel spa', icon: '🧖', cost: 6000000, what: 'Guests stay relaxed: they wait twice as long in the lobby and pay 15% more.' },
];
export const BUILD_UP = [10000000, 15000000, 22000000, 30000000, 40000000]; // floors 6 to 10
export const LOST = [
  { id: 'teddy', name: 'Teddy bear', icon: '🧸' }, { id: 'shades', name: 'Sunglasses', icon: '🕶️' },
  { id: 'shell', name: 'Pink seashell', icon: '🐚' }, { id: 'brolly', name: 'Umbrella', icon: '☂️' },
  { id: 'locket', name: 'Heart locket', icon: '💝' }, { id: 'novel', name: 'Half-read novel', icon: '📕' },
  { id: 'hat', name: 'Sun hat', icon: '👒' }, { id: 'duck', name: 'Rubber duck', icon: '🦆' },
  { id: 'card', name: 'Postcard home', icon: '💌' }, { id: 'globe', name: 'Snow globe', icon: '🔮' },
  { id: 'harmonica', name: 'Harmonica', icon: '🎵' }, { id: 'pearl', name: 'Pearl earring', icon: '🦪' },
];
const DIARY = [
  { id: 'checkin', text: 'Check in 5 guests', n: 5 },
  { id: 'service', text: 'Bring room service 3 times', n: 3 },
  { id: 'tidy', text: 'Tidy 3 rooms', n: 3 },
  { id: 'five', text: 'Get a 5-star review', n: 1 },
  { id: 'match', text: 'Give 3 guests the room they wished for', n: 3 },
  { id: 'collect', text: 'Collect the front desk till twice', n: 2 },
  { id: 'special', text: 'Host a special guest (VIP, family, honeymooners or a celebrity)', n: 1 },
];
DIARY.push({ id: 'seasonal', text: 'Host a seasonal guest', n: 1 }, { id: 'job', text: 'Do 3 seasonal jobs', n: 3 });
const DIARY_HEARTS = 8; const DIARY_BONUS = 20;
export const THANKS_PER_DAY = 10;

// ---------- state ----------
export function hs(s = G.state) {
  const b = bs(s); const h = b.hotel || (b.hotel = {});
  h.rooms = h.rooms || []; h.lobby = h.lobby || []; h.reviews = h.reviews || []; h.extras = h.extras || {}; h.vips = h.vips || {};
  h.till = h.till || 0; h.earned = h.earned || 0; h.stays = h.stays || 0; h.nextAt = h.nextAt || 0; h.t = h.t || 0;
  h.grade = h.grade || 1; h.up = h.up || 0; h.lost = h.lost || {}; h.arrived = h.arrived || 0;
  h.trophies = h.trophies || [];
  sim(h); plus(h);
  if (!h.started) { h.started = Date.now(); h.rooms.push({ slot: 0, type: 'single', theme: 'plain', guest: null, dirty: false }); h.nextAt = Date.now() + 15000; }
  return h;
}
export const floorsOpen = (s = G.state) => { const l = Math.max(1, lvlOf(s, 'hotel')); return l + (l >= BASE_FLOORS ? Math.min(MAX_FLOORS - BASE_FLOORS, hs(s).up) : 0); };
const roomAt = (h, slot) => h.rooms.find((r) => r.slot === slot);
const ALL_THEMES = [...THEMES, ...SEASON_THEMES];
const ALL_SERVICE = [...SERVICE, ...SEASON_TREATS];
const svcOf = (id) => ALL_SERVICE.find((x) => x.id === id) || SERVICE[0];
const SI = () => HS[hotelSeason()];
// This season at the hotel: postcard points, milestones reached, and the stay boost from the postcard.
export function hseason(s = G.state) {
  const h = hs(s); const key = hotelSeasonKey();
  if (!h.season || h.season.key !== key) h.season = { key, pts: 0, got: 0, boost: 0, seen: false };
  return h.season;
}
const typeOf = (id) => ROOM_TYPES.find((t) => t.id === id) || ROOM_TYPES[0];
const themeOf = (id) => ALL_THEMES.find((t) => t.id === id) || THEMES[0];
// What other modules need to know about a room, and a way to draw it.
export function roomInfo(r) {
  const s = G.state; const t = typeOf(r.type); const F = floorsOpen(s);
  return { pay: t.pay, typeName: t.name, floor: floorOf(r.slot), seaView: isSea(r.slot), top: floorOf(r.slot) === F - 1,
    art: (o = {}) => roomArt({ type: r.type, sea: isSea(r.slot), night: night(), comfort: r.comfort || 0, season: hotelSeason(), items: r.items, light: r.light, ...o }, themeOf(r.theme)) };
}
const isSea = (slot) => slot % PER_FLOOR === PER_FLOOR - 1; // the right-hand room on each floor looks over the sea
const floorOf = (slot) => Math.floor(slot / PER_FLOOR);
const has = (h, id) => !!h.extras[id];
const lostDone = (h) => LOST.every((x) => h.lost[x.id]);
export function hotelStars(s = G.state) {
  const r = hs(s).reviews.slice(0, 20);
  if (!r.length) return 3;
  return Math.round((r.reduce((t, x) => t + x.stars, 0) / r.length) * 2) / 2;
}
const arriveEvery = (s) => Math.max(70, 330 - 45 * hotelStars(s)) * 1000 * (has(hs(s), 'lounge') ? 0.8 : 1) * priceOf(hs(s)).arrive;
const patience = (s) => (has(hs(s), 'spa') ? 30 : 15) * MIN * (onDuty(hs(s), 'fun') ? 2 : 1);
const svcWait = (h) => (has(h, 'reading') ? 24 : 12) * MIN;
const lobbyCap = (h) => (has(h, 'lounge') ? 6 : 4);
const vipChance = (s) => Math.max(0, (hotelStars(s) - 3) * 0.06);
const gradeMult = (h) => 1 + 0.15 * (h.grade - 1);

// ---------- official hotel stars ----------
const comfyRooms = (h, lv) => h.rooms.filter((r) => (r.comfort || 0) >= lv).length;
export const GRADES = [
  { n: 1, name: 'Seaside guesthouse', reqs: [] },
  { n: 2, name: 'Cosy hotel', reqs: [
    { text: 'Build 4 rooms', ok: (s, h) => h.rooms.length >= 4, have: (s, h) => `${Math.min(4, h.rooms.length)}/4` },
    { text: 'Host 10 stays', ok: (s, h) => h.stays >= 10, have: (s, h) => `${Math.min(10, h.stays)}/10` },
    { text: 'A rating of 3½ stars or more', ok: (s) => hotelStars(s) >= 3.5, have: (s) => `${hotelStars(s)}★` },
  ] },
  { n: 3, name: 'Fine hotel', reqs: [
    { text: 'Build 7 rooms', ok: (s, h) => h.rooms.length >= 7, have: (s, h) => `${Math.min(7, h.rooms.length)}/7` },
    { text: 'Open the breakfast room', ok: (s, h) => has(h, 'brunch') },
    { text: '2 rooms with a reading lamp (comfort 2)', ok: (s, h) => comfyRooms(h, 2) >= 2, have: (s, h) => `${Math.min(2, comfyRooms(h, 2))}/2` },
    { text: 'A rating of 4 stars or more', ok: (s) => hotelStars(s) >= 4, have: (s) => `${hotelStars(s)}★` },
  ] },
  { n: 4, name: 'Grand hotel', reqs: [
    { text: 'Build 11 rooms', ok: (s, h) => h.rooms.length >= 11, have: (s, h) => `${Math.min(11, h.rooms.length)}/11` },
    { text: 'A sea-view suite', ok: (s, h) => h.rooms.some((r) => r.type === 'suite') },
    { text: 'Open the rooftop pool and the spa', ok: (s, h) => has(h, 'pool') && has(h, 'spa') },
    { text: 'A rating of 4 stars or more', ok: (s) => hotelStars(s) >= 4, have: (s) => `${hotelStars(s)}★` },
  ] },
  { n: 5, name: 'Five-star palace', reqs: [
    { text: 'Build 15 rooms', ok: (s, h) => h.rooms.length >= 15, have: (s, h) => `${Math.min(15, h.rooms.length)}/15` },
    { text: 'A penthouse', ok: (s, h) => h.rooms.some((r) => r.type === 'pent') },
    { text: 'Every amenity open', ok: (s, h) => AMEN.every((a) => has(h, a.id)), have: (s, h) => `${AMEN.filter((a) => has(h, a.id)).length}/${AMEN.length}` },
    { text: '5 rooms with a minibar (comfort 3)', ok: (s, h) => comfyRooms(h, 3) >= 5, have: (s, h) => `${Math.min(5, comfyRooms(h, 3))}/5` },
    { text: 'A rating of 4½ stars or more', ok: (s) => hotelStars(s) >= 4.5, have: (s) => `${hotelStars(s)}★` },
  ] },
];
const nextGrade = (h) => GRADES[h.grade] || null;
export const readyForInspector = (s, h = hs(s)) => { const g = nextGrade(h); return !!g && g.reqs.every((r) => r.ok(s, h)); };
const inspectorAround = (h) => h.lobby.some((g) => g.kind === 'inspector') || h.rooms.some((r) => r.guest && r.guest.kind === 'inspector');

// ---------- the daily diary ----------
function seeded(str) { let x = 2166136261; for (let i = 0; i < str.length; i++) x = Math.imul(x ^ str.charCodeAt(i), 16777619); return () => { x = Math.imul(x ^ (x >>> 15), 2246822507); x = Math.imul(x ^ (x >>> 13), 3266489909); x ^= x >>> 16; return (x >>> 0) / 4294967296; }; }
export function diary(s = G.state) {
  const h = hs(s); const day = dayKey();
  if (!h.diary || h.diary.day !== day) {
    const rnd = seeded('hotel-' + day); const pool = DIARY.slice(); const goals = [];
    while (goals.length < 3) goals.push(pool.splice(Math.floor(rnd() * pool.length), 1)[0].id);
    h.diary = { day, goals, n: {}, done: [], bonus: false };
  }
  return h.diary;
}
function bump(s, id, n = 1, quiet = false) {
  const d = diary(s); if (!d.goals.includes(id) || d.done.includes(id)) return;
  d.n[id] = (d.n[id] || 0) + n;
  const goal = DIARY.find((x) => x.id === id);
  if (d.n[id] >= goal.n) {
    d.done.push(id); s.hearts += DIARY_HEARTS; changed('hearts');
    let msg = `📋 Hotel diary: <b>${esc(goal.text)}</b> done! +${DIARY_HEARTS} ${ico('heart')}`;
    if (d.done.length === d.goals.length && !d.bonus) { d.bonus = true; s.hearts += DIARY_BONUS; msg += ` and a +${DIARY_BONUS} ${ico('heart')} bonus for the whole page!`; }
    if (!quiet) toast(msg, 3200);
  }
}

// ---------- guests ----------
const rnd = (n) => Math.floor(Math.random() * n);
const pick = (a) => a[rnd(a.length)];
const ALL_COWS = [...COWS, ...RARE_COWS];
const cowOf = (id) => ALL_COWS.find((c) => c.id === id) || COWS[0];
const cowSvgOf = (id, mood = 'happy') => cowSVG(cowOf(id), mood);
const cowArt = (id, mood = 'happy') => `<svg viewBox="0 0 100 112">${inner(cowSvgOf(id, mood))}</svg>`;
const builtTypes = (h) => [...new Set(h.rooms.map((r) => r.type))];
const bestType = (h) => builtTypes(h).sort((a, b) => typeOf(b).pay - typeOf(a).pay)[0] || 'single';
const KIND_MULT = { vip: 3, celeb: 4, honey: 1.3, family: 1, inspector: 1, season: SEASON_GUEST_MULT, regular: 1.5 };
const KIND_NAME = { vip: 'VIP guest', celeb: 'Celebrity', honey: 'Honeymooners', family: 'Family', inspector: 'Hotel inspector', regular: 'Regular guest' };
KIND_BADGE.regular = '💌';
// A guest's name: regulars go by their own names.
const guestName = (g) => (g.reg ? regOf(g.reg).name : cowOf(g.cow).name);
function syncSeason() { const I = SI(); KIND_NAME.season = I.guest; KIND_BADGE.season = I.gIcon; }
syncSeason();
setBallArt((c) => ballroomArt({ open: true, picks: eventPicks(c), dancers: c ? [cowSvgOf(c.cow)] : [], night: night() }));
function newGuest(s, now) {
  const h = hs(s); const built = builtTypes(h);
  const R = regularGuest(s, now, [...h.lobby, ...h.rooms.map((r) => r.guest).filter(Boolean)].map((g) => g.reg).filter(Boolean));
  if (R) {
    const type = R.wish === 'twin' ? 'twin' : R.wish === 'grand' ? (['pent', 'honey', 'suite'].find((t) => built.includes(t)) || 'suite') : pick(built);
    return { cow: R.cow, reg: R.id, kind: 'regular', vip: false, type, fav: R.wish === 'season' ? SI().theme.id : pick(THEMES.slice(1)).id, at: now };
  }
  const roll = Math.random();
  let kind = null; let type;
  if (roll < vipChance(s)) kind = 'vip';
  else if (h.grade >= 3 && roll < vipChance(s) + 0.06) kind = 'celeb';
  else if (built.includes('family') && Math.random() < (has(h, 'kids') ? 0.3 : 0.15)) kind = 'family';
  else if ((built.includes('honey') || built.includes('suite')) && Math.random() < 0.15) kind = 'honey';
  else if (Math.random() < SEASON_GUEST_CHANCE) kind = 'season';
  if (kind === 'family') type = 'family';
  else if (kind === 'honey') type = built.includes('honey') ? 'honey' : 'suite';
  else if (kind === 'celeb') type = pick(built.filter((t) => ['suite', 'honey', 'pent'].includes(t)).concat(bestType(h)));
  else {
    // Wishes lean towards rooms you have, with now and then a wish for one you could build.
    const pool = ROOM_TYPES.filter((t) => built.includes(t.id) || Math.random() < 0.15);
    type = pick(pool.length ? pool : ROOM_TYPES.slice(0, 1)).id;
  }
  const cow = kind === 'vip' || kind === 'celeb' ? pick(RARE_COWS).id : pick(COWS).id;
  // Seasonal guests love the season's decor; everyone else might like it too while it is in season.
  const fav = kind === 'season' ? SI().theme.id : pick([...THEMES.slice(1), SI().theme]).id;
  const g = { cow, kind, vip: kind === 'vip' || kind === 'celeb', type, fav, at: now };
  if (kind === 'family' || kind === 'honey') g.cow2 = pick(COWS.filter((c) => c.id !== cow)).id;
  if (hotelLevel(h) >= 5 && Math.random() < 0.15) g.pet = pick(GUEST_PETS);
  return g;
}
function newInspector(s, now) {
  const h = hs(s); const type = bestType(h);
  // She loves a theme one of those rooms already has, so a perfect stay is always possible.
  const themes = [...new Set(h.rooms.filter((r) => r.type === type).map((r) => r.theme))];
  return { cow: 'matcha', kind: 'inspector', vip: false, type, fav: pick(themes.length ? themes : ['plain']), at: now, forGrade: h.grade + 1 };
}

export function checkIn(gi, slot, s = G.state, now = Date.now()) {
  const h = hs(s); const g = h.lobby[gi]; const r = roomAt(h, slot);
  if (!g || !r || r.guest || r.dirty) return false;
  const t = typeOf(r.type);
  const mins = g.kind === 'inspector' ? 8 + Math.random() * 4 : t.mins[0] + Math.random() * (t.mins[1] - t.mins[0]);
  const until = now + mins * MIN;
  const item = g.kind === 'season' || Math.random() < 0.15 ? SI().treat.id : pick(SERVICE).id;
  r.guest = { ...g, in: now, until, svc: { item, at: now + (0.2 + Math.random() * 0.5) * mins * MIN, done: false }, tips: 0, waited: now - g.at };
  h.lobby.splice(gi, 1);
  if (work(h, 'chef')) r.guest.chef = true;
  if (restOpen(h) && Math.random() < 0.6) r.guest.din = { dish: pick(knownRecipes(h)).id, at: now + (0.25 + Math.random() * 0.4) * mins * MIN, done: false };
  newWish(h, roomInfo(r), r.guest, now, mins);
  if (r.fresh) { r.guest.fresh = true; r.fresh = false; }
  addXP(s, work(h, 'fun') ? 4 : 2);
  bump(s, 'checkin', 1, true);
  if (r.type === g.type) bump(s, 'match', 1, true);
  if (g.kind && g.kind !== 'inspector' && g.kind !== 'season') bump(s, 'special', 1, true);
  if (g.kind === 'season') bump(s, 'seasonal', 1, true);
  return true;
}
// The best free room for a guest: her wish first, then the room that pays most.
function bestRoom(h, g) {
  const free = h.rooms.filter((r) => !r.guest && !r.dirty);
  if (!free.length) return null;
  return free.find((r) => r.type === g.type && r.theme === g.fav) || free.find((r) => r.type === g.type) || free.sort((a, b) => typeOf(b.type).pay - typeOf(a.type).pay)[0];
}
export function stayStars(s, r) {
  const h = hs(s); const g = r.guest;
  const stars = 3 + (r.type === g.type ? 1 : -1) + (r.theme === g.fav ? 1 : 0) + (g.svc.done ? 1 : 0) - (g.waited > 10 * MIN ? 1 : 0) + (has(h, 'pool') ? 0.5 : 0) + ((r.comfort || 0) >= 3 ? 0.5 : 0) + (g.pampered ? 0.5 : 0)
    + (g.chef ? 0.5 : 0) + (g.fresh ? 0.5 : 0) + (g.wish && g.wish.done ? 0.5 : 0) + (g.din && g.din.q >= 2 ? 0.5 : 0) - (g.din && g.din.missed ? 0.5 : 0)
    + (g.trip && g.trip.done ? 0.5 : 0) + (g.party ? 0.5 : 0) + (g.pet ? (petSpaOpen(h) ? 0.5 : 0) - (petFriendly(r) ? 0 : 1) : 0) - (priceOf(h).id === 'luxury' && hotelStars(s) < 4.5 ? 0.5 : 0);
  return Math.max(1, Math.min(5, Math.round(stars * 2) / 2));
}
export function stayPay(s, r, stars) {
  const h = hs(s); const g = r.guest; const t = typeOf(r.type);
  const kind = (KIND_MULT[g.kind] || (g.vip ? 3 : 1)) * (g.kind === 'family' && has(h, 'kids') ? 1.5 : 1);
  return Math.round(t.pay * (0.6 + 0.1 * stars) * kind * (r.theme === g.fav ? 1.2 : 1) * (has(h, 'spa') ? 1.15 : 1) * (has(h, 'gift') ? 1.1 : 1)
    * (1 + 0.12 * (r.comfort || 0)) * gradeMult(h) * (lostDone(h) ? 1.05 : 1) * (1 + (hseason(s).boost || 0)) * priceOf(h).pay * levelPay(h) * itemPay(r) * (g.pet && petSpaOpen(h) ? 1.2 : 1) / 100) * 100;
}
const REVIEW_LINES = {
  5: ['Perfect in every way. I am telling the whole herd!', 'Best night\'s sleep of my life. Five hooves up!', 'The room was exactly what I wished for. Dreamy!'],
  4: ['Lovely stay, friendly staff, comfy bed.', 'Such a pretty room. I would come back!', 'Very cosy. The sea air was wonderful.'],
  3: ['A nice enough stay.', 'Clean and comfy. Nothing to moo about.', 'Pleasant. Room was fine.'],
  2: ['Not quite the room I asked for.', 'I waited a long time in the lobby.', 'It was all right, I suppose.'],
  1: ['Not the room I wanted at all. Hmph.', 'I rang and rang and nobody came.', 'I expected more from a seaside hotel.'],
};
let news = []; // things to celebrate on screen: a new hotel star, a postcard milestone
// Season postcard points: each milestone gives hearts, then a boost, then the rooftop trophy.
function addPts(s, n) {
  const h = hs(s); const S = hseason(s); S.pts += n;
  while (S.got < POSTCARD.length && S.pts >= POSTCARD[S.got].pts) {
    const m = POSTCARD[S.got]; S.got += 1; s.hearts += m.hearts; changed('hearts');
    if (m.boost) S.boost = m.boost;
    if (m.trophy && !h.trophies.includes(hotelSeason())) h.trophies.push(hotelSeason());
    news.push({ postcard: S.got });
  }
}
// ---------- seasonal jobs ----------
// Five a day: on rooms (window boxes, snowy balconies) or out in the garden and on the beach.
export function seasonJobs(s = G.state) {
  const h = hs(s); const day = dayKey(); const sea = hotelSeason();
  if (!h.jobs || h.jobs.day !== day || h.jobs.sea !== sea) {
    const r = seeded(`hjobs-${day}-${sea}`); const J = HS[sea].job; const spots = [];
    if (J.where === 'rooms') {
      const slots = h.rooms.map((x) => x.slot);
      while (spots.length < JOBS_PER_DAY && slots.length) spots.push({ slot: slots.splice(Math.floor(r() * slots.length), 1)[0] });
    }
    const pool = (J.where === 'beach' ? BEACH_SPOTS : GARDEN_SPOTS).map((_, i) => i);
    while (spots.length < JOBS_PER_DAY) spots.push({ [J.where === 'beach' ? 'beach' : 'garden']: pool.splice(Math.floor(r() * pool.length), 1)[0] });
    h.jobs = { day, sea, spots, done: [] };
  }
  return h.jobs;
}
function doJob(i) {
  const s = G.state; const j = seasonJobs(s); if (j.done.includes(i) || !j.spots[i]) return;
  const J = SI().job; j.done.push(i); s.hearts += 1; bump(s, 'job');
  let msg = `${J.done} ${esc(J.say)} +1 ${ico('heart')}`;
  if (j.done.length === j.spots.length) { s.hearts += JOB_BONUS; msg += ` That's every job today: +${JOB_BONUS} more!`; confetti(40); }
  addPts(s, 1); addXP(s, 2); changed('hearts'); play('pat'); save(); toast(msg, 2600); draw();
}
function checkOut(s, r, now) {
  const h = hs(s); const stars = stayStars(s, r); const pay = stayPay(s, r, stars);
  const g = r.guest;
  const wages = Math.round((pay + g.tips) * wageShare(h) / 100) * 100;
  h.till += pay + g.tips - wages; h.stays += 1;
  ledgerAdd(h, 'stays', pay); ledgerAdd(h, 'count', 1); ledgerAdd(h, 'wages', wages);
  addXP(s, stars * 2 + (g.kind ? 5 : 0));
  let reg = null;
  if (g.reg) {
    const top = floorOf(r.slot) === floorsOpen(s) - 1; const R = regOf(g.reg);
    const met = { top, sea: isSea(r.slot), lamp: (r.comfort || 0) >= 2, grand: ['suite', 'honey', 'pent'].includes(r.type), twin: r.type === 'twin', season: r.theme === SI().theme.id }[R.wish];
    reg = regularStay(s, g, met) || { R, missed: !met };
  }
  if (g.vip || g.kind === 'celeb' || g.kind === 'honey' || g.reg) r.special = true;
  if (g.vip) h.vips[g.cow] = (h.vips[g.cow] || 0) + 1;
  let text = pick(REVIEW_LINES[Math.floor(stars)]);
  if (g.kind === 'inspector') {
    if (stars >= 4 && h.grade + 1 === g.forGrade) {
      h.grade += 1; const hearts = 20 * h.grade; s.hearts += hearts; changed('hearts');
      text = `Official report: the Seaview is now a ${h.grade}-star ${GRADES[h.grade - 1].name.toLowerCase()}.`;
      news.push({ grade: h.grade, hearts });
    } else { h.inspAt = now + 30 * MIN; text = 'Official report: not quite ready. I shall return.'; }
  }
  if (stars >= 5) bump(s, 'five', 1, true);
  if (g.kind === 'season') addPts(s, r.theme === SI().theme.id ? 2 : 1);
  // A really happy guest leaves a thank-you heart at the front desk (up to 10 a day).
  if (stars >= 4.5) { const day = dayKey(); if (!h.thanks || h.thanks.day !== day) h.thanks = { day, n: 0 }; if (h.thanks.n < THANKS_PER_DAY) { h.thanks.n += 1; s.hearts += 1; changed('hearts'); } }
  h.reviews.unshift({ cow: g.cow, vip: g.vip, kind: g.kind || null, stars, text, room: r.type, at: now, pay: pay + g.tips });
  h.reviews = h.reviews.slice(0, 30);
  r.guest = null; r.dirty = now;
  return { stars, pay: pay + g.tips, vip: g.vip, kind: g.kind, reg };
}
function findLost(s, chance) {
  const h = hs(s);
  if (Math.random() >= chance) return null;
  const item = pick(LOST);
  const first = !h.lost[item.id];
  h.lost[item.id] = (h.lost[item.id] || 0) + 1;
  if (first) { s.hearts += 2; changed('hearts'); if (lostDone(h)) { s.hearts += 50; } }
  return { item, first, all: first && lostDone(h) };
}

// Catch the hotel up to now: guests arrive, stays end, the staff do their jobs.
export function tickHotel(s = G.state, now = Date.now()) {
  if (!lvlOf(s, 'hotel')) return [];
  const h = hs(s); const out = [];
  const from = h.t || now; h.t = now;
  tickTeam(h, from, now);
  out.push(...tickEvents(s, h, now));
  out.push(...tickTrips(s, h, now));
  tickCat(h, now);
  for (const r of h.rooms) {
    const g = r.guest; if (!g) continue;
    if (g.din && !g.din.done && !g.din.missed && now > g.din.at + 3 * MIN && onDuty(h, 'chef') && work(h, 'chef')) autoDinner(s, h, r);
    if (g.din && !g.din.done && now > g.din.at + 25 * MIN) g.din.missed = true;
    if (g.wish && !g.wish.done && now > g.wish.at + 25 * MIN) g.wish.gone = true;
  }
  // Arrivals (the lobby holds a few, then the rest find another hotel).
  while (h.nextAt <= now) {
    if (h.lobby.length < lobbyCap(h)) { h.lobby.push(newGuest(s, h.nextAt)); h.arrived += 1; }
    h.nextAt += arriveEvery(s) * (0.7 + Math.random() * 0.6);
    if (now - h.nextAt > 6 * 60 * MIN) h.nextAt = now; // a long time away: just fill the lobby
  }
  // The inspector comes once the checklist for the next star is done.
  if (readyForInspector(s, h) && !inspectorAround(h) && now >= (h.inspAt || 0)) {
    if (h.lobby.length >= lobbyCap(h)) h.lobby.pop();
    h.lobby.unshift(newInspector(s, now)); h.arrived += 1; out.push({ inspector: true });
  }
  // Guests who waited too long leave (the inspector comes back later).
  h.lobby = h.lobby.filter((g) => {
    if (now - g.at < patience(s)) return true;
    if (g.kind === 'inspector') h.inspAt = now + 30 * MIN;
    out.push({ left: g.cow }); return false;
  });
  for (const r of h.rooms) {
    if (r.guest && now >= r.guest.until) out.push(checkOut(s, r, Math.min(now, r.guest.until)));
    if (r.dirty && now - r.dirty > 2 * MIN && work(h, 'maid')) { r.dirty = false; r.special = false; addXP(s, 1); bump(s, 'tidy', 1, true); const f = findLost(s, 0.08); if (f && f.first) out.push({ lost: f }); }
    const g = r.guest;
    if (g && !g.svc.done && !g.svc.missed && now > g.svc.at + 2 * MIN && onDuty(h, 'concierge') && work(h, 'concierge')) {
      const tip = Math.round(serviceTip(h, r) * 0.6 / 100) * 100; g.svc.done = true; g.tips += tip; ledgerAdd(h, 'tips', tip); addXP(s, 2); bump(s, 'service', 1, true);
    }
    if (g && !g.svc.done && now > g.svc.at + svcWait(h)) g.svc.missed = true;
  }
  if (onDuty(h, 'bellhop')) {
    for (let i = 0; i < h.lobby.length; i++) {
      const g = h.lobby[i]; if (now - g.at < MIN) continue;
      const r = bestRoom(h, g); if (!r) break;
      if (!work(h, 'bellhop')) break;
      checkIn(i, r.slot, s, Math.max(g.at + MIN, from)); i--;
    }
  }
  // The gardener does an outside seasonal job every half hour.
  if (hasRole(h, 'gardener') && now - (h.gardenAt || 0) > 30 * MIN) {
    const J = seasonJobs(s); const i = J.spots.findIndex((sp, k) => sp.slot == null && !J.done.includes(k));
    if (i >= 0 && work(h, 'gardener')) { J.done.push(i); addPts(s, 1); addXP(s, 1); h.gardenAt = now; out.push({ gardener: true }); }
    else h.gardenAt = now;
  }
  return out;
}
const serviceTip = (h, r) => Math.round(typeOf(r.type).pay * 0.12 * (has(h, 'brunch') ? 2 : 1) * (r.guest.vip ? 2 : 1) * (SEASON_TREATS.some((x) => x.id === r.guest.svc.item) ? TREAT_TIP : 1) / 100) * 100;
const svcRinging = (r, now = Date.now()) => r.guest && !r.guest.svc.done && !r.guest.svc.missed && now >= r.guest.svc.at;
export function hotelNeeds(s = G.state) {
  if (!lvlOf(s, 'hotel')) return 0;
  tickHotel(s); const h = hs(s);
  return h.lobby.length + h.rooms.filter((r) => svcRinging(r) || r.dirty || dinnerDue(r.guest) || wishOpen(r.guest)).length;
}

// ---------- the hotel screen ----------
let wrap = null; let timer = null; let sel = null; let lastSig = ''; let lastArrived = null; let lift = null;
const fmtLeft = (ms) => { const m = Math.max(1, Math.ceil(ms / MIN)); return m >= 60 ? `${Math.floor(m / 60)}h ${m % 60}m` : `${m}m`; };
const starStr = (n) => '★'.repeat(Math.floor(n)) + (n % 1 ? '½' : '') + '☆'.repeat(5 - Math.ceil(n));
const night = () => dayPart() === 'night';
const STAFF_COWS = { desk: 'peach', bellhop: 'banana', concierge: 'blueberry' };

// Where you stand looking at the tower: rooms to your left show their left wall, rooms up high their ceiling.
const viewOf = (slot, F) => ({ vx: [1, 0, -1][slot % PER_FLOOR], vy: F > 1 ? (floorOf(slot) / (F - 1)) * 2 - 1 : 0 });
function roomTile(s, h, slot, now, nt, F, jobAt) {
  const r = roomAt(h, slot); const sea = isSea(slot);
  if (!r) return `<button class="sv-room empty" data-slot="${slot}"><span class="sv-scaffold"></span><b>＋</b><small>Build a room${sea ? '<br>🌊 sea view' : ''}</small></button>`;
  const T = themeOf(r.theme); const t = typeOf(r.type); const g = r.guest; const ring = svcRinging(r, now);
  const lg = sel != null ? h.lobby[sel] : null;
  const match = lg && !g && !r.dirty; const good = match && r.type === lg.type;
  const sleeping = !!g && nt && !ring;
  const job = jobAt ? (jobAt.done ? 2 : 1) : 0;
  const away = onTrip(g, now); const din = g && !away && dinnerDue(g, now); const wish = !din && wishOpen(g, now);
  const art = roomArt({ type: r.type, sea, night: nt, comfort: r.comfort || 0, dirty: !!r.dirty, season: hotelSeason(), ...viewOf(slot, F), job, items: r.items, light: r.light, cat: h.cat.room === slot,
    guest: g && !away ? cowSvgOf(g.cow, sleeping ? 'sleepy' : 'happy') : '', sleeping,
    guest2: g && g.cow2 && !away ? cowSvgOf(g.cow2, sleeping ? 'sleepy' : 'happy') : '', small: g && g.kind === 'family' }, T);
  let over = `<span class="sv-tag">${esc(t.short)}${'✦'.repeat(r.comfort || 0)}</span>`;
  if (g) over += `<span class="sv-left" data-until="${g.until}">${fmtLeft(g.until - now)}</span>${g.kind ? `<span class="sv-badge">${KIND_BADGE[g.kind] || '🌟'}</span>` : ''}${ring ? `<span class="sv-bell">${svcOf(g.svc.item).icon}</span>` : din ? `<span class="sv-bell sv-din">${recipeOf(g.din.dish).icon}</span>` : wish ? `<span class="sv-bell sv-wishb">💭</span>` : ''}${sleeping && !away ? '<span class="sv-zzz">z<i>z</i><b>z</b></span>' : ''}${away ? `<span class="sv-away">${g.trip ? '🗺️' : ''} On a trip</span>` : ''}${g.pet ? `<span class="sv-pet">${g.pet}</span>` : ''}`;
  else if (!r.dirty) over += '<span class="sv-free">Free</span>';
  if (r.dirty) over += '<span class="sv-dust">✨🧹</span>';
  if (job === 1) over += `<span class="sv-job" data-job="${jobAt.i}">${SI().job.icon}</span>`;
  return `<button class="sv-room ${g ? 'busy' : ''} ${r.dirty ? 'dirty' : ''} ${ring ? 'ring' : ''} ${match ? (good ? 'good' : 'ok') : ''}" data-slot="${slot}">${art}${over}</button>`;
}
const dinnerDue = (g, now = Date.now()) => !!(g && g.din && !g.din.done && !g.din.missed && now >= g.din.at);
function amenTile(h, a, i, guests, nt) {
  if (!has(h, a.id)) return `<button class="sv-amen empty" data-amen="${a.id}"><b>＋ ${a.icon}</b><small>${esc(a.name)}</small></button>`;
  const c = !nt && guests.length ? guests[(i * 3 + 1) % guests.length] : null;
  return `<button class="sv-amen" data-amen="${a.id}">${amenArt(a.id, c ? cowSvgOf(c) : '')}<span class="sv-tag">${a.icon} ${esc(a.name)}</span></button>`;
}
function sceneHTML(s) {
  const h = hs(s); const now = Date.now(); const nt = night(); const F = floorsOpen(s); const sea = hotelSeason(); const S = hseason(s);
  const J = seasonJobs(s); const jobAt = {};
  J.spots.forEach((sp, i) => { if (sp.slot != null) jobAt[sp.slot] = { i, done: J.done.includes(i) }; });
  const outside = J.spots.map((sp, i) => {
    if (sp.slot != null) return '';
    const [x, y] = sp.beach != null ? BEACH_SPOTS[sp.beach] : GARDEN_SPOTS[sp.garden];
    const done = J.done.includes(i);
    return `<span class="sv-gjob ${done ? 'done' : ''}" ${done ? '' : `data-job="${i}"`} style="left:${x}%;top:${y}%">${done ? SI().job.done : SI().job.icon}</span>`;
  }).join('');
  const next = POSTCARD[S.got];
  const guests = h.rooms.filter((r) => r.guest).map((r) => r.guest.cow);
  const swimmers = !nt ? guests.slice(0, 2).map((c) => cowSvgOf(c)) : [];
  let html = `<div class="sv-roof ${nt ? 'night' : ''}" data-amen="pool">${roofArt({ grade: h.grade, pool: has(h, 'pool'), swimmers, night: nt, season: sea, trophies: h.trophies })}<button class="sv-lvlpill" data-lvl="1">Lv ${hotelLevel(h)}<i><span style="width:${(() => { const L = levelOf(h.xp || 0); return L.need ? (L.into / L.need) * 100 : 100; })()}%"></span></i></button><button class="sv-seapill" data-season="1">${SI().icon} ${esc(SI().name)} <small>${next ? `${S.pts}/${next.pts}` : '✓'}</small></button></div>`;
  html += `<div class="sv-tower ${nt ? 'night' : ''}"><div class="sv-side"></div><div class="sv-car" id="svCar"><span></span></div>`;
  if (F < MAX_FLOORS) {
    const canUp = lvlOf(s, 'hotel') >= BASE_FLOORS;
    html += `<button class="sv-floor sv-up" data-up="1"><span class="sv-fnum">${F + 1}</span><span class="sv-upbox">${canUp ? `🏗️ Build floor ${F + 1} for ${ico('coin')} ${money(BUILD_UP[F - BASE_FLOORS])}` : `🔒 Floor ${F + 1}: expand the hotel on the bay map to build up`}</span></button>`;
  }
  for (let f = F - 1; f >= 0; f--) {
    html += `<div class="sv-floor" data-f="${f}"><span class="sv-fnum">${f + 1}</span>${[0, 1, 2].map((c) => roomTile(s, h, f * PER_FLOOR + c, now, nt, F, jobAt[f * PER_FLOOR + c])).join('')}</div>`;
  }
  const c = h.ev.cur; const resting = h.team.filter((m) => m.rest).map((m) => cowSvgOf(m.cow, 'sleepy'));
  const ballTile = ballroomOpen(h)
    ? `<button class="sv-amen sv-ballt" data-ball="1">${ballroomArt({ open: true, picks: eventPicks(c), dancers: c ? [c.cow, ...guests.slice(0, 3)].map((x) => cowSvgOf(x)) : [], night: nt })}<span class="sv-tag">💃 ${c ? 'Party on!' : `Ballroom${h.ev.inbox.length ? ` · ${h.ev.inbox.length} 📨` : ''}`}</span></button>`
    : `<button class="sv-amen empty sv-ballt" data-ball="1"><b>＋ 💃</b><small>Ballroom${hotelLevel(h) < 4 ? ' (hotel level 4)' : ''}</small></button>`;
  const chefM = h.team.find((m) => m.role === 'chef' && !m.rest);
  const restTile = restOpen(h) ? `<button class="sv-amen sv-ballt" data-rest="1">${restaurantArt({ night: nt, dishes: knownRecipes(h).slice(-4).map((x) => x.icon), chef: chefM ? cowSvgOf(chefM.cow) : '', diners: nt ? [] : guests.slice(1, 3).map((x) => cowSvgOf(x)) })}<span class="sv-tag">🍽️ Restaurant · ${h.rest.known} recipes</span></button>` : `<button class="sv-amen empty sv-ballt" data-rest="1"><b>＋ 🍽️</b><small>Restaurant${hotelLevel(h) < 3 ? ' (hotel level 3)' : ''}</small></button>`;
  const petTile = petSpaOpen(h) ? `<button class="sv-amen sv-sroomt" data-petspa="1">${petSpaArt({ night: nt, pets: h.rooms.filter((r) => r.guest && r.guest.pet).map((r) => r.guest.pet) })}<span class="sv-tag">🐾 Pet spa</span></button>` : `<button class="sv-amen empty sv-sroomt" data-petspa="1"><b>＋ 🐾</b><small>Pet spa${hotelLevel(h) < 5 ? ' (level 5)' : ''}</small></button>`;
  html += `<div class="sv-floor sv-amens" data-f="-3"><span class="sv-fnum">🍽️</span><div class="sv-ballgrid">${restTile}${petTile}</div></div>`;
  html += `<div class="sv-floor sv-amens" data-f="-2"><span class="sv-fnum">💃</span><div class="sv-ballgrid">${ballTile}<button class="sv-amen sv-sroomt" data-staffroom="1">${staffRoomArt({ resting, sofa: !!h.sroom.sofa, coffee: !!h.sroom.coffee, radio: !!h.sroom.radio, night: nt })}<span class="sv-tag">☕ Staff room${resting.length ? ` · ${resting.length} 💤` : ''}</span></button></div></div>`;
  html += `<div class="sv-floor sv-amens" data-f="-1"><span class="sv-fnum">✦</span><div class="sv-amengrid">${AMEN.filter((a) => !a.roof).map((a, i) => amenTile(h, a, i, guests, nt)).join('')}</div></div>`;
  const lobby = h.lobby.map((g, i) => {
    const t = typeOf(g.type); const T = themeOf(g.fav); const wait = Math.max(0, 1 - (now - g.at) / patience(s));
    return `<button class="sv-lguest ${sel === i ? 'sel' : ''} ${g.kind || ''}" data-g="${i}"><span class="sv-wish"><b>${esc(t.short)}</b> ${T.icon}</span>${g.kind ? `<span class="sv-badge">${KIND_BADGE[g.kind]}</span>` : ''}<span class="sv-lcow">${cowArt(g.cow, wait < 0.3 ? 'normal' : 'happy')}${g.cow2 ? `<span class="sv-lcow2 ${g.kind === 'family' ? 'calf' : ''}">${cowArt(g.cow2)}</span>` : ''}</span><i class="sv-pat"><span data-at="${g.at}" style="width:${wait * 100}%"></span></i></button>`;
  }).join('') || '<p class="sv-quiet">The lobby is quiet. The next guest is on the shuttle!</p>';
  html += `<div class="sv-lobby">${lobbyArt({ night: nt, season: sea, keys: h.rooms.length, receptionist: cowSvgOf(STAFF_COWS.desk), bellhop: onDuty(h, 'bellhop') ? cowSvgOf(STAFF_COWS.bellhop) : '', concierge: onDuty(h, 'concierge') ? cowSvgOf(STAFF_COWS.concierge) : '' })}<div class="sv-lsign">🛎️ Lobby <small>${h.lobby.length}/${lobbyCap(h)}</small></div><div class="sv-lbtns"><button data-paper="1" title="The Seaview Gazette">📰</button><button data-cal="1" class="${calToday(h).done ? '' : 'sv-dot'}" title="Tonight">${tonight().icon}</button><button data-tours="1" title="Excursions desk">🗺️</button></div>${h.cat.room == null ? `<button class="sv-cat" data-cat="1"><svg viewBox="-16 -24 32 26">${catArt(0, 0, 1)}</svg></button>` : ''}<div class="sv-lguests">${lobby}</div>${onDuty(h, 'maid') ? '<span class="sv-maid" title="Housekeeping">🧹</span>' : ''}${onDuty(h, 'fun') ? '<span class="sv-fiddle" title="Entertainer">🎻</span>' : ''}</div>`;
  html += '</div>';
  html += `<div class="sv-garden">${gardenArt({ night: nt, season: sea, sunbather: !nt ? cowSvgOf(COWS[new Date().getDate() % COWS.length].id) : '' })}<div class="sv-bus" id="svBus">${busArt()}</div>${outside}</div>`;
  return html;
}
function signature(s) {
  const h = hs(s); const now = Date.now();
  const J = seasonJobs(s); const S = hseason(s);
  return JSON.stringify([floorsOpen(s), lvlOf(s, 'hotel'), h.grade, night(), sel, Object.keys(h.extras).sort(), hotelSeason(), J.done, J.spots.length, S.pts, h.trophies, hotelLevel(h), h.team.map((m) => [m.id, m.rest]), h.cat.room, calToday(h).done, h.rest.known, !!h.extras.restaurant, !!h.extras.petspa, !!h.extras.tourdesk,
    h.rooms.map((r) => [r.items ? r.items.length : 0, r.light || '', r.guest ? [onTrip(r.guest, now), dinnerDue(r.guest, now), wishOpen(r.guest, now), !!r.guest.pet] : 0]), h.ev.cur && h.ev.cur.id, h.ev.inbox.length, !!h.extras.ballroom, h.sroom,
    h.rooms.map((r) => [r.slot, r.type, r.theme, r.comfort || 0, !!r.dirty, r.guest ? [r.guest.cow, svcRinging(r, now)] : 0]),
    h.lobby.map((g) => [g.cow, g.type, g.fav, g.kind, Math.max(0, 1 - (now - g.at) / patience(s)) < 0.3])]);
}
function hint(s) {
  const h = hs(s);
  if (sel != null && h.lobby[sel]) { const g = h.lobby[sel]; return `Now tap a free room for <b>${esc(guestName(g))}</b>${g.kind === 'inspector' ? ' (the hotel inspector!)' : g.kind === 'season' ? `, ${esc(SI().why)}` : g.reg ? `, a regular who wishes for ${esc(regOf(g.reg).wishText)}` : ''}. She wished for ${esc(typeOf(g.type).wish)} and loves ${themeOf(g.fav).icon} ${esc(themeOf(g.fav).name)}. Glowing rooms are a match.`; }
  if (h.lobby.some((g) => g.kind === 'inspector')) return '📋 The <b>hotel inspector</b> is in the lobby! Give her the room she wishes for, in the decor she loves, and bring her room service.';
  if (h.lobby.length) return 'Tap a guest in the lobby, then a free room, to check her in.';
  if (h.rooms.some((r) => svcRinging(r))) return 'A room is ringing! Tap it to bring room service.';
  if (h.rooms.some((r) => dinnerDue(r.guest) && !onTrip(r.guest))) return '🍽️ A guest has ordered dinner! Tap the room with the dish to cook it.';
  if (h.rooms.some((r) => wishOpen(r.guest))) return '💭 A guest has a wish! Tap the room with the thought bubble.';
  if (h.rooms.some((r) => r.dirty)) return 'Tap a room with sparkles to tidy it for the next guest.';
  const J = seasonJobs(s); if (J.done.length < J.spots.length) return `${SI().icon} Seasonal job: <b>${esc(SI().job.name.toLowerCase())}</b>. Tap the ${SI().job.icon} around the hotel (${J.done.length}/${J.spots.length} today).`;
  return 'Tap a room to decorate it and add comfy extras, or an empty spot to build a new room.';
}
function scrollToLobby() {
  const sc = wrap && wrap.querySelector('#hoScroll'); const lob = sc && sc.querySelector('.sv-lobby');
  if (lob) sc.scrollTop = Math.max(0, sc.scrollTop + lob.getBoundingClientRect().bottom - sc.getBoundingClientRect().bottom + 70);
}
function placeCar(f, animate) {
  const sc = wrap.querySelector('#hoScroll'); const car = sc.querySelector('#svCar'); if (!car) return;
  const row = sc.querySelector(`.sv-floor[data-f="${f}"]`) || sc.querySelector('.sv-floor[data-f="-1"]');
  if (!row) return;
  if (!animate) car.style.transition = 'none';
  car.style.top = `${row.offsetTop}px`; car.style.height = `${row.offsetHeight}px`;
  if (!animate) { void car.offsetHeight; car.style.transition = ''; }
}
function runLift(f) {
  if (!wrap) return;
  lift = { f, at: Date.now() };
  requestAnimationFrame(() => { if (!wrap) return; placeCar(f, true); wrap.querySelector('#svCar')?.classList.add('busy'); });
  setTimeout(() => { if (!wrap || !lift || lift.f !== f) return; lift = null; placeCar(-1, true); wrap.querySelector('#svCar')?.classList.remove('busy'); }, 2600);
}
function draw(force = false) {
  if (!wrap) return; const s = G.state;
  const out = tickHotel(s);
  for (const o of out) {
    if (o.stars && o.kind !== 'inspector') toast(`${o.kind ? `${KIND_BADGE[o.kind]} ${KIND_NAME[o.kind]}` : '🧳 A guest'} checked out: ${starStr(o.stars)} and ${money(o.pay)} in the till.`, 3000);
    if (o.inspector) toast('📋 The <b>hotel inspector</b> just stepped off the shuttle!', 3600);
    if (o.trip) toast(`${o.trip.icon} ${esc(o.cow)} is back from the ${esc(o.trip.name.toLowerCase())}! ${esc(o.trip.story)} She brought back a <b>${o.souvenir.icon} ${esc(o.souvenir.name)}</b>${o.first ? ` (new! +3 ${ico('heart')})` : ''}.`, 5000);
    if (o.reg && o.reg.story) toast(`💌 <b>${esc(o.reg.R.name)}</b> ${'♥'.repeat(o.reg.f)}: ${esc(o.reg.story)}`, 5200);
    else if (o.reg && o.reg.f) toast(`💌 <b>${esc(o.reg.R.name)}</b> loved her room: ${'♥'.repeat(o.reg.f)}`, 3200);
    else if (o.reg && o.reg.missed) toast(`💌 ${esc(o.reg.R.name)} hoped for ${esc(o.reg.R.wishText)}. Maybe next time!`, 3600);
    if (o.lost) toast(`🧳 Bubbles found something in a room: <b>${o.lost.item.icon} ${esc(o.lost.item.name)}</b> for the lost & found.`, 3200);
  }
  const h = hs(s);
  if (sel != null && !h.lobby[sel]) sel = null;
  const sc = wrap.querySelector('#hoScroll');
  const sig = signature(s);
  if (force || sig !== lastSig) {
    lastSig = sig; const top = sc.scrollTop;
    sc.innerHTML = sceneHTML(s); sc.scrollTop = top;
    placeCar(lift ? lift.f : -1, false);
    if (lift) wrap.querySelector('#svCar').classList.add('busy');
  } else {
    const now = Date.now();
    sc.querySelectorAll('[data-until]').forEach((el) => { el.textContent = fmtLeft(+el.dataset.until - now); });
    sc.querySelectorAll('[data-at]').forEach((el) => { el.style.width = `${Math.max(0, 1 - (now - +el.dataset.at) / patience(s)) * 100}%`; });
  }
  if (lastArrived != null && h.arrived > lastArrived) { const bus = sc.querySelector('#svBus'); if (bus) { bus.classList.remove('drive'); void bus.offsetWidth; bus.classList.add('drive'); } play('tap'); }
  lastArrived = h.arrived;
  wrap.querySelector('#hoHint').innerHTML = hint(s);
  const t = wrap.querySelector('#hoTill'); t.innerHTML = `${ico('coin')} <b>${money(h.till)}</b><small>Collect</small>`; t.disabled = h.till < 1;
  wrap.querySelector('#hoRush').innerHTML = `🛎️ Rush<small>${playsLeft('hotel') ? `${playsLeft('hotel')} left` : 'for fun'}</small>`;
  const d = diary(s);
  wrap.querySelector('#hoStars').innerHTML = `⭐ Stars<small>${d.done.length}/3 diary</small>`;
  wrap.querySelector('#hoStars').classList.toggle('sv-dot', readyForInspector(s) && !inspectorAround(h));
  wrap.querySelector('#hoStaff').classList.toggle('sv-dot', awardsReady(h) > 0);
  if (news.length) { const n = news.shift(); if (n.postcard) postcardToast(n.postcard); else celebrate(n); }
  else if (simNews.length && !document.querySelector('#modalWrap:not(.hidden)')) {
    const n = simNews.shift();
    if (n.level) { if (n.level > (h.lvlSeen || 0)) { h.lvlSeen = n.level; levelUpCard(n.level); } }
    else if (n.event) toast(`💃 The ${esc(n.event.name.toLowerCase())} is over: ${'★'.repeat(n.n)}${'☆'.repeat(3 - n.n)}! ${n.n === 3 ? 'A perfect event! ' : ''}${money(n.pay)} in the till.`, 4200);
  }
  syncSeason();
  const sea = hotelSeason();
  if (!wrap.classList.contains(`sv-${sea}`)) { SEASONS.forEach((k) => wrap.classList.remove(`sv-${k}`)); wrap.classList.add(`sv-${sea}`); wrap.querySelector('#hoFx').innerHTML = fxHTML(sea); }
}
export function closeHotel() { if (!wrap) return; clearInterval(timer); timer = null; wrap.remove(); wrap = null; sel = null; lastSig = ''; lastArrived = null; lift = null; save(); changed('money'); }
export function openHotel() {
  const s = G.state; hs(s);
  if (wrap) { draw(true); return; }
  wrap = document.createElement('div'); wrap.className = 'ho-wrap sv-wrap';
  wrap.innerHTML = `<div class="bay-top"><button class="pill small" id="hoBack">‹ Bay</button><div class="bay-title ho-title">Seaview hotel</div><button class="bay-till" id="hoTill"></button></div>
    <p class="sv-hint" id="hoHint"></p><div class="sv-stage"><div class="sv-scroll" id="hoScroll"></div><div class="sv-fx" id="hoFx" aria-hidden="true"></div></div>
    <div class="sv-bar"><button class="pill small" id="hoRush"></button><button class="pill small" id="hoBook">📖 Guests<small>book & finds</small></button><button class="pill small" id="hoStars"></button><button class="pill small" id="hoStaff">🗂️ Office<small>team & more</small></button></div>`;
  document.body.appendChild(wrap);
  wrap.querySelector('#hoBack').onclick = closeHotel;
  wrap.querySelector('#hoTill').onclick = () => { const h = hs(); const n = Math.floor(h.till); if (n < 1) return; earn(n); h.earned += n; h.till -= n; play('coin'); bump(G.state, 'collect'); save(); changed('money'); toast(`💰 Collected <b>${money(n)}</b> from the front desk.`); draw(); };
  wrap.querySelector('#hoRush').onclick = () => openBayGame('hotel');
  wrap.querySelector('#hoBook').onclick = () => openBook('reviews');
  wrap.querySelector('#hoStars').onclick = () => openStars();
  wrap.querySelector('#hoStaff').onclick = () => openOffice();
  wrap.querySelector('#hoScroll').addEventListener('click', onTap);
  draw(true);
  scrollToLobby();
  timer = setInterval(() => draw(), 1000);
  if (!hs(s).welcomed2) { hs(s).welcomed2 = 1; save(); welcome(); } else if (!hseason(s).seen) { hseason(s).seen = true; save(); openSeason(true); }
}
// Falling petals, summer sparkles, leaves or snow drifting over the hotel.
function fxHTML(sea) {
  return Array.from({ length: 16 }, (_, i) => {
    const left = (i * 61) % 100; const dur = 7 + ((i * 37) % 60) / 10; const delay = -((i * 53) % 90) / 10; const size = 6 + ((i * 7) % 6);
    return `<i class="sv-p sv-p-${sea}" style="left:${left}%;width:${size}px;height:${size}px;animation-duration:${dur}s;animation-delay:${delay}s;--hue:${i % 3}"></i>`;
  }).join('');
}
function postcardToast(n) {
  const m = POSTCARD[n - 1]; play('yay'); confetti(70);
  toast(`💌 Season postcard: <b>${m.pts} points!</b> You get ${esc(m.text)}.${m.trophy ? ` The ${esc(SI().trophy.name.toLowerCase())} is on the roof now.` : ''}`, 4200);
}
// The season card: what this season brings to the hotel, today's jobs and the postcard.
export function openSeason(fresh = false) {
  const s = G.state; const h = hs(s); const S = hseason(s); const I = SI(); const sea = hotelSeason(); const J = seasonJobs(s);
  const card = POSTCARD.map((m, i) => `<li class="${S.got > i ? 'ok' : ''}"><span>${S.got > i ? '✅' : '💌'}</span>${esc(m.text[0].toUpperCase() + m.text.slice(1))} <small>${Math.min(S.pts, m.pts)}/${m.pts}</small></li>`).join('');
  const shelf = SEASONS.map((k) => `<div class="sv-trophy ${h.trophies.includes(k) ? '' : 'unknown'}">${h.trophies.includes(k) ? trophyArt(k) : '<span>❔</span>'}<small>${h.trophies.includes(k) ? esc(HS[k].trophy.name) : `${HS[k].icon} ${HS[k].name}`}</small></div>`).join('');
  const m = openModal(`<div class="sea-hero sea-${sea}">${I.icon}</div><h2>${fresh ? `${esc(I.name)} at the Seaview!` : `${esc(I.name)} at the Seaview`}</h2>
    <p class="hint" style="text-align:center">${esc(I.look)}</p>
    <ul class="kn-pitch sea-list">
      <li>${I.gIcon} <b>${esc(I.guest)}s</b> come to stay, ${esc(I.why)}. They love <b>${I.theme.icon} ${esc(I.theme.name)}</b> rooms and pay ${Math.round((SEASON_GUEST_MULT - 1) * 100)}% more.</li>
      <li>${I.theme.icon} <b>${esc(I.theme.name)}</b> decor is in the decor list for ${esc(I.name.toLowerCase())} only. Rooms keep it after the season ends.</li>
      <li>${I.treat.icon} <b>${esc(I.treat.name)}</b> is on the room-service trolley, and tips ${Math.round((TREAT_TIP - 1) * 100)}% more.</li>
      <li>${I.job.icon} Today's jobs: <b>${esc(I.job.name.toLowerCase())}</b> (${J.done.length}/${J.spots.length}). Each one gives a heart, and all ${J.spots.length} give ${JOB_BONUS} more.</li>
    </ul>
    <div class="swatch-head">💌 ${esc(I.name)} postcard: <b>${S.pts}</b> points</div>
    <p class="hint" style="text-align:center">Points come from seasonal guests (2 if they stay in ${esc(I.theme.name)} decor) and seasonal jobs (1 each).</p>
    <ul class="sv-reqs">${card}</ul>
    <div class="swatch-head">🏆 Rooftop trophies</div>
    <div class="sv-trophies">${shelf}</div>
    <p class="hint" style="text-align:center">The hotel follows the real seasons: spring from March, summer from June, fall from September and winter from December.</p>
    <div class="btns"><button class="pill go" id="seOk">${fresh ? 'Lovely!' : 'Close'}</button></div>`);
  m.querySelector('#seOk').onclick = closeModal;
}
function welcome() {
  const back = !!hs().welcomed;
  const m = openModal(`<h2>🏨 ${back ? 'The Seaview has grown!' : 'Welcome to the Seaview!'}</h2><div class="bay-hero">${cowArt('peach')}</div>
    <p style="text-align:center">${back ? 'Your hotel has had a grand makeover. Here is what\'s new:' : 'You run the hotel now! Your first room, a cosy single, is ready on the first floor.'}</p>
    <ul class="kn-pitch"><li>🛎️ Guests ride the shuttle to the lobby. Tap a guest, then a free room, to check her in. The room she wished for (and her favourite decor) makes her happiest. Watch for VIPs, families, honeymooners and celebrities.</li><li>🔔 Once in her stay she rings for room service. Tap the room and pick the right thing off the trolley.</li><li>✦ Tap a room to decorate it (10 themes) and add comfy extras for better pay.</li><li>⭐ Meet the checklist for the next hotel star, and the <b>hotel inspector</b> comes to stay. Every star makes each stay pay more.</li><li>🏊 Build a pool on the roof and 6 amenities above the lobby, hire staff, and build up to 10 floors.</li><li>📋 Three diary goals a day for hearts, and a lost & found to fill when you tidy rooms.</li></ul>
    <div class="btns"><button class="pill go" id="hwOk">Let's go!</button></div>`);
  m.querySelector('#hwOk').onclick = closeModal;
  hs().welcomed = 1;
}
function celebrate(n) {
  play('yay'); confetti(120);
  const g = GRADES[n.grade - 1];
  const m = openModal(`<h2>⭐ A ${n.grade}-star hotel!</h2><div class="sv-cert"><div class="sv-cert-stars">${'★'.repeat(n.grade)}</div><b>The Seaview Hotel</b><span>is officially a</span><b>${esc(g.name)}</b><small>Signed, the Bay hotel inspector</small></div>
    <p style="text-align:center">Every stay now pays <b>${Math.round((gradeMult(hs()) - 1) * 100)}%</b> more, and the inspector left you <b>${n.hearts}</b> ${ico('heart')}.${n.grade === 3 ? ' Celebrities have started asking about the Seaview!' : ''}</p>
    <div class="btns"><button class="pill go" id="ceOk">Hooray!</button></div>`);
  m.querySelector('#ceOk').onclick = closeModal;
}
function onTap(e) {
  const s = G.state; const h = hs(s); const now = Date.now();
  if (e.target.closest('[data-season]')) { play('tap'); openSeason(); return; }
  if (e.target.closest('[data-lvl]')) { play('tap'); openOffice('hotel'); return; }
  if (e.target.closest('[data-ball]')) { play('tap'); openBallroom(); return; }
  if (e.target.closest('[data-rest]')) { play('tap'); openRestaurant(); return; }
  if (e.target.closest('[data-petspa]')) { play('tap'); openPetSpa(); return; }
  if (e.target.closest('[data-paper]')) { play('tap'); openPaper(); return; }
  if (e.target.closest('[data-cal]')) { play('tap'); openCalendar(); return; }
  if (e.target.closest('[data-tours]')) { play('tap'); if (deskOpen(h)) openSouvenirs(); else buildPlace('tourdesk'); return; }
  if (e.target.closest('[data-cat]')) { patCat(); return; }
  if (e.target.closest('[data-staffroom]')) { play('tap'); openOffice('team'); return; }
  const jEl = e.target.closest('[data-job]');
  if (jEl && sel == null) { doJob(+jEl.dataset.job); return; }
  const gEl = e.target.closest('[data-g]');
  if (gEl) { const i = +gEl.dataset.g; sel = sel === i ? null : i; play('tap'); draw(); return; }
  if (e.target.closest('[data-up]')) { openBuildUp(); return; }
  const aEl = e.target.closest('[data-amen]');
  if (aEl) { openAmen(aEl.dataset.amen); return; }
  const rEl = e.target.closest('[data-slot]'); if (!rEl) return;
  const slot = +rEl.dataset.slot; const r = roomAt(h, slot);
  if (!r) { openBuild(slot); return; }
  if (sel != null && h.lobby[sel] && !r.guest && !r.dirty) {
    const g = h.lobby[sel]; const name = cowOf(g.cow).name;
    if (checkIn(sel, slot, s, now)) {
      sel = null; play('coin'); save();
      toast(r.type === g.type ? `🗝️ <b>${esc(name)}</b> checked in. Just what she wished for!${r.theme === g.fav ? ' And she loves the decor!' : ''}` : `🗝️ <b>${esc(name)}</b> checked in, though it isn't quite the room she wanted.`, 2800);
      draw(); runLift(floorOf(slot));
    }
    return;
  }
  if (r.dirty && r.special) {
    openTurnDown((ok) => {
      const r2 = roomAt(hs(), slot); if (!r2 || !r2.dirty) return;
      r2.dirty = false; r2.special = false; bump(G.state, 'tidy'); addXP(G.state, ok ? 6 : 1);
      if (ok) { r2.fresh = true; G.state.hearts += 3; changed('hearts'); play('yay'); confetti(30); toast(`✨ Perfect turn-down! +3 ${ico('heart')}, and the next guest here reviews half a star higher.`, 3200); }
      else { play('pat'); toast('🧹 Tidied and ready for the next guest.'); }
      save(); draw();
    });
    return;
  }
  if (r.dirty) {
    r.dirty = false; play('pat'); bump(s, 'tidy'); addXP(s, 1);
    const f = findLost(s, 0.25);
    if (f) toast(f.first ? `🧳 Under the bed: a <b>${f.item.icon} ${esc(f.item.name)}</b>! It goes in the lost & found (+2 ${ico('heart')}).${f.all ? ' That\'s all 12! Stays pay 5% more for good, and +50 hearts.' : ''}` : `🧳 Another ${f.item.icon} ${esc(f.item.name)} for the lost & found.`, 3200);
    else if (Math.random() < 0.3) { s.hearts += 1; changed('hearts'); toast('🧹 Spotless! You found a heart under the bed.'); }
    save(); draw(); return;
  }
  if (svcRinging(r, now)) { openService(slot); return; }
  if (r.guest && !onTrip(r.guest, now) && dinnerDue(r.guest, now)) { openCook(slot); return; }
  if (wishOpen(r.guest, now)) { openWish(slot); return; }
  openRoom(slot);
}
function openService(slot) {
  const s = G.state; const h = hs(s); const r = roomAt(h, slot); const g = r.guest;
  const want = svcOf(g.svc.item);
  const say = want.id === 'flowers' ? 'some flowers' : want.id === 'book' ? 'a good book' : want.id === 'socks' ? 'some woolly socks' : `a ${want.name.toLowerCase()}`;
  const trolley = [...SERVICE, SI().treat];
  if (!trolley.includes(want)) trolley.push(want);
  const m = openModal(`<h2>🔔 Room service</h2><div class="ho-svc-cow">${cowArt(g.cow)}<span class="bg-intro-say">${esc(cowOf(g.cow).name)}: "Could I have ${say}, please?"</span></div>
    <p style="text-align:center">Pick it off the trolley:</p>
    <div class="ho-trolley sv-trolley">${trolley.map((x) => `<button class="ho-titem" data-it="${x.id}"><span>${x.icon}</span><small>${esc(x.name)}</small></button>`).join('')}</div>
    <div class="btns"><button class="pill" id="svClose">Later</button></div>`);
  m.querySelector('#svClose').onclick = closeModal;
  m.querySelectorAll('[data-it]').forEach((b) => { b.onclick = () => {
    const h2 = hs(); const r2 = roomAt(h2, slot); const g2 = r2 && r2.guest; if (!g2 || g2.svc.done) { closeModal(); return; }
    if (b.dataset.it !== g2.svc.item) { b.classList.add('bg-shake'); play('tap'); setTimeout(() => b.classList.remove('bg-shake'), 400); return; }
    const tip = serviceTip(h2, r2);
    g2.svc.done = true; g2.tips += tip; ledgerAdd(h2, 'tips', tip); addXP(G.state, 3); play('yay'); bump(G.state, 'service'); save();
    closeModal(); toast(`💝 ${esc(cowOf(g2.cow).name)} loved it! A ${money(tip)} tip goes on her bill.`); draw();
  }; });
}
function openRoom(slot) {
  const s = G.state; const h = hs(s); const r = roomAt(h, slot); const t = typeOf(r.type); const g = r.guest; const now = Date.now();
  r.owned = r.owned || [r.theme]; const lv = r.comfort || 0;
  const info = g ? `<div class="ho-svc-cow">${cowArt(g.cow)}<span class="bg-intro-say"><b>${esc(guestName(g))}</b>${g.kind ? ` ${KIND_BADGE[g.kind]} ${KIND_NAME[g.kind]}` : ''} is staying here for ${fmtLeft(g.until - now)} more.<br>Wished for: ${esc(typeOf(g.type).name)} ${r.type === g.type ? '✓' : '✗'} · Loves: ${themeOf(g.fav).icon} ${r.theme === g.fav ? '✓' : ''}<br>Room service: ${g.svc.done ? 'done ✓' : g.svc.missed ? 'missed' : 'not yet'} · Spa: ${g.pampered ? 'pampered ✓' : 'not yet'}</span></div>` : '<p style="text-align:center">This room is ready for a guest.</p>';
  const next = COMFORT[lv]; const ncost = next ? Math.round(t.cost * next.part / 1000) * 1000 : 0;
  const m = openModal(`<h2>${esc(t.name)}${isSea(slot) ? ' 🌊' : ''}</h2>
    <div class="sv-room-big" id="rmPeek"></div><p class="sv-peekhint">👆 Drag over the room to peek inside</p>
    <div class="btns sv-rbtns"><button class="pill small" id="rmDesign">🎨 Design this room</button>${g && !g.trip ? `<button class="pill small" id="rmTrip">🗺️ Send on an excursion</button>` : ''}</div>
    ${info}
    <p class="hint" style="text-align:center">A stay pays about ${money(Math.round(t.pay * (1 + 0.12 * lv) * gradeMult(h)))} (more with good reviews, the guest's favourite decor and special guests) and lasts ${t.mins[0]} to ${t.mins[1]} minutes.</p>
    <div class="swatch-head">Comfy extras ${'✦'.repeat(lv)}</div>
    <div class="sv-comfort">${COMFORT.map((c, i) => `<span class="${i < lv ? 'on' : ''}">${c.icon}<small>${esc(c.name)}</small></span>`).join('')}</div>
    ${next ? `<div class="row"><div class="grow"><div class="name">Add a ${esc(next.name.toLowerCase())}</div><div class="sub">Stays here pay 12% more${lv === 2 ? ', and reviews get half a star more' : ''}.</div></div><button class="buy" id="rmComfy" ${s.money < ncost ? 'disabled' : ''}>${ico('coin')} ${money(ncost)}</button></div>` : '<p class="hint" style="text-align:center">This room has every comfy extra. ✦✦✦</p>'}
    <div class="swatch-head">Decor</div>
    <div class="ho-themes">${ALL_THEMES.map((T) => { const own = r.owned.includes(T.id); const on = r.theme === T.id; const away = T.season && T.season !== hotelSeason() && !own; return `<button class="ho-theme ${on ? 'on' : ''} ${T.season ? 'seasonal' : ''}" data-th="${T.id}" style="--wall:${T.wall};--wall2:${T.wall2}" ${(g && !on) || away ? 'disabled' : ''}><span>${T.icon}</span><b>${esc(T.name)}</b><small>${on ? 'In use' : own ? 'Use' : away ? `${HS[T.season].icon} In ${HS[T.season].name.toLowerCase()}` : T.cost ? money(T.cost) : 'Free'}</small></button>`; }).join('')}</div>
    ${g ? '<p class="hint" style="text-align:center">You can change the decor once the guest has checked out.</p>' : ''}
    <div class="btns"><button class="pill" id="rmClose">Close</button></div>`);
  m.querySelector('#rmClose').onclick = closeModal;
  m.querySelector('#rmDesign').onclick = () => openDesign(slot);
  const tb = m.querySelector('#rmTrip'); if (tb) tb.onclick = () => (deskOpen(hs()) ? openTrips(slot) : buildPlace('tourdesk'));
  peek(m.querySelector('#rmPeek'), (v) => roomArt({ type: r.type, sea: isSea(slot), night: night(), comfort: lv, season: hotelSeason(), items: r.items, light: r.light, cat: hs().cat.room === slot, ...v, guest: g ? cowSvgOf(g.cow) : '', guest2: g && g.cow2 ? cowSvgOf(g.cow2) : '', small: g && g.kind === 'family' }, themeOf(r.theme)));
  const cb = m.querySelector('#rmComfy');
  if (cb) cb.onclick = () => {
    const s2 = G.state; const r2 = roomAt(hs(s2), slot); if ((r2.comfort || 0) !== lv || s2.money < ncost) return;
    s2.money -= ncost; r2.comfort = lv + 1; changed('money'); play('yay'); confetti(30); save(); draw(); openRoom(slot);
    toast(`✦ ${next.icon} A ${esc(next.name.toLowerCase())} for the ${esc(t.name.toLowerCase())}!`);
  };
  m.querySelectorAll('[data-th]').forEach((b) => { b.onclick = () => {
    const s2 = G.state; const r2 = roomAt(hs(s2), slot); if (r2.guest) return;
    const T = themeOf(b.dataset.th); r2.owned = r2.owned || [r2.theme];
    if (!r2.owned.includes(T.id) && T.season && T.season !== hotelSeason()) return;
    if (!r2.owned.includes(T.id)) { if (s2.money < T.cost) { toast('Not quite enough coins yet.'); return; } s2.money -= T.cost; r2.owned.push(T.id); changed('money'); play('yay'); }
    r2.theme = T.id; save(); draw(); openRoom(slot);
  }; });
}
// Peek inside a room in 3D: drag (or move the mouse) over it and the room turns to follow, as if you
// were leaning in from the side, above or below. Let go and it settles back.
function peek(el, art) {
  if (!el) return;
  let v = { vx: 0, vy: 0 }; let raf = 0; let target = { vx: 0, vy: 0 };
  const paint = () => { el.innerHTML = art(v); el.style.setProperty('--rx', `${(v.vy * 5).toFixed(2)}deg`); el.style.setProperty('--ry', `${(-v.vx * 7).toFixed(2)}deg`); };
  const step = () => { raf = 0; v = { vx: v.vx + (target.vx - v.vx) * 0.35, vy: v.vy + (target.vy - v.vy) * 0.35 }; paint(); if (Math.abs(target.vx - v.vx) + Math.abs(target.vy - v.vy) > 0.02) raf = requestAnimationFrame(step); };
  const aim = (e) => { const b = el.getBoundingClientRect(); const cl = (n) => Math.max(-1, Math.min(1, n));
    // Lean to the left of the room and you see more of its right-hand wall, and the other way round.
    target = { vx: cl(((e.clientX - b.left) / b.width * 2 - 1) * 1.3), vy: cl(((e.clientY - b.top) / b.height * 2 - 1) * 1.3) };
    if (!raf) raf = requestAnimationFrame(step); };
  el.addEventListener('pointerdown', (e) => { el.setPointerCapture?.(e.pointerId); aim(e); });
  el.addEventListener('pointermove', (e) => { if (e.pointerType === 'mouse' || e.buttons) aim(e); });
  const rest = () => { target = { vx: 0, vy: 0 }; if (!raf) raf = requestAnimationFrame(step); };
  el.addEventListener('pointerup', rest); el.addEventListener('pointerleave', rest); el.addEventListener('pointercancel', rest);
  paint();
}
function openBuild(slot) {
  const s = G.state; const top = floorOf(slot) === floorsOpen(s) - 1 && floorsOpen(s) >= 3; const sea = isSea(slot);
  const ok = (t) => (!t.sea || sea) && (!t.top || top);
  const m = openModal(`<h2>🏗️ Build a room</h2><p style="text-align:center">Floor ${floorOf(slot) + 1}${sea ? ', with a 🌊 sea view' : ''}. Pick a kind of room:</p>
    ${ROOM_TYPES.map((t) => `<div class="row ${ok(t) ? '' : 'dim'}"><div class="sv-mini">${roomArt({ type: t.id, sea, comfort: 0, season: hotelSeason() }, THEMES[0])}</div><div class="grow"><div class="name">${esc(t.name)}</div><div class="sub">${ok(t) ? `Stays pay about ${money(t.pay)}, ${t.mins[0]} to ${t.mins[1]} min` : t.sea ? 'Needs a sea-view spot (the right-hand rooms)' : 'Only on the top floor of a hotel with 3+ floors'}</div></div>${ok(t) ? `<button class="buy" data-bt="${t.id}" ${s.money < t.cost ? 'disabled' : ''}>${ico('coin')} ${money(t.cost)}</button>` : ''}</div>`).join('')}
    <div class="btns"><button class="pill" id="buClose">Close</button></div>`);
  m.querySelector('#buClose').onclick = closeModal;
  m.querySelectorAll('[data-bt]').forEach((b) => { b.onclick = () => {
    const s2 = G.state; const t = typeOf(b.dataset.bt); const h = hs(s2);
    if (roomAt(h, slot) || s2.money < t.cost) return;
    s2.money -= t.cost; h.rooms.push({ slot, type: t.id, theme: 'plain', owned: ['plain'], comfort: 0, guest: null, dirty: false });
    play('yay'); confetti(50); save(); changed('money'); closeModal(); draw();
    toast(`🎉 A new <b>${esc(t.name)}</b> is ready for guests!`);
  }; });
}
function openBuildUp() {
  const s = G.state; const h = hs(s); const F = floorsOpen(s);
  if (F >= MAX_FLOORS) return;
  if (lvlOf(s, 'hotel') < BASE_FLOORS) {
    const m = openModal(`<h2>🔒 Floor ${F + 1}</h2><p style="text-align:center">Expand the Seaview on the bay map to add floors 2 to 5. Once it is <b>Famous</b> (level 5), you can keep building up from here, all the way to 10 floors.</p><div class="btns"><button class="pill" id="upClose">OK</button></div>`);
    m.querySelector('#upClose').onclick = closeModal; return;
  }
  const cost = BUILD_UP[F - BASE_FLOORS];
  const m = openModal(`<h2>🏗️ Build floor ${F + 1}</h2><p style="text-align:center">Up goes the Seaview! A new floor adds space for 3 more rooms, and the penthouse can go on the very top.</p>
    <div class="van-haul"><span>Floors <b>${F}</b> → <b>${F + 1}</b></span><span>Up to <b>${MAX_FLOORS}</b></span></div>
    <div class="btns sv-stack"><button class="pill go" id="upGo" ${s.money < cost ? 'disabled' : ''}>Build it: ${ico('coin')} ${money(cost)}</button><button class="pill" id="upClose">Not yet</button></div>`);
  m.querySelector('#upClose').onclick = closeModal;
  m.querySelector('#upGo').onclick = () => {
    const s2 = G.state; const h2 = hs(s2); if (floorsOpen(s2) !== F || s2.money < cost) return;
    s2.money -= cost; h2.up += 1; play('yay'); confetti(80); save(); changed('money'); closeModal(); draw(true);
    toast(`🏗️ Floor ${F + 1} is built! Tap its empty spots to add rooms.`);
  };
  void h;
}
function openAmen(id) {
  const s = G.state; const h = hs(s); const a = AMEN.find((x) => x.id === id); if (!a) return;
  const built = has(h, id);
  const m = openModal(`<h2>${a.icon} ${esc(a.name)}</h2>${a.roof ? '' : `<div class="sv-amen-big">${amenArt(id, '')}</div>`}
    <p style="text-align:center">${esc(a.what)}${id === 'pool' ? ' In winter it freezes into an ice rink, and guests skate instead.' : ''}</p>
    <div class="btns sv-stack">${built ? '<span class="secret-tag">Open ✓</span>' : `<button class="pill go" id="amGo" ${s.money < a.cost ? 'disabled' : ''}>Build it: ${ico('coin')} ${money(a.cost)}</button>`}<button class="pill" id="amClose">Close</button></div>`);
  m.querySelector('#amClose').onclick = closeModal;
  const go = m.querySelector('#amGo');
  if (go) go.onclick = () => buyExtra(id, true);
}
export const redrawHotel = (force = false) => { if (wrap) draw(force); };
export function buyExtra(id, close) {
  const s = G.state; const h = hs(s); const x = [...STAFF, ...AMEN].find((y) => y.id === id);
  if (!x || has(h, id) || s.money < x.cost) return;
  s.money -= x.cost; h.extras[id] = Date.now(); play('yay'); confetti(60); save(); changed('money');
  toast(`🎉 <b>${esc(x.name)}</b> ${STAFF.includes(x) ? 'joined the team' : 'is open'}!`);
  if (close) closeModal(); else openOffice('build');
  draw(true);
}
function openBook(tab = 'reviews') {
  const s = G.state; const h = hs(s);
  const vipN = Object.keys(h.vips).length; const lostN = LOST.filter((x) => h.lost[x.id]).length;
  const body = tab === 'reviews'
    ? `<p class="hint" style="text-align:center">The rating is the average of the last 20 reviews. Better stars bring guests sooner${hotelStars(s) > 3 ? ', and VIP rare cows (they pay 3x)' : ', and above 3 stars, VIP rare cows'}. Guests who give 4½ stars or more leave a thank-you heart at the desk (${Math.min(THANKS_PER_DAY, h.thanks && h.thanks.day === dayKey() ? h.thanks.n : 0)}/${THANKS_PER_DAY} today).</p>
      ${h.reviews.length ? h.reviews.slice(0, 15).map((r) => `<div class="row"><svg class="mall-cow" viewBox="0 0 100 112">${inner(cowSvgOf(r.cow))}</svg><div class="grow"><div class="name">${esc(cowOf(r.cow).name)} <small class="ho-rstars">${starStr(r.stars)}</small>${r.kind ? ` ${KIND_BADGE[r.kind]}` : r.vip ? ' 🌟' : ''}</div><div class="sub">"${esc(r.text)}" · ${esc(typeOf(r.room).name)}, paid ${money(r.pay)}</div></div></div>`).join('') : '<p style="text-align:center">No reviews yet. Check in your first guest!</p>'}`
    : `<p class="hint" style="text-align:center">Guests leave things behind! Tidy rooms to find them (Bubbles finds some too). Each new find gives 2 ${ico('heart')}, and all 12 make every stay pay 5% more, for good.</p>
      <div class="sv-lost">${LOST.map((x) => `<div class="${h.lost[x.id] ? '' : 'unknown'}"><span>${h.lost[x.id] ? x.icon : '❔'}</span><small>${h.lost[x.id] ? esc(x.name) : '???'}</small>${h.lost[x.id] > 1 ? `<em>×${h.lost[x.id]}</em>` : ''}</div>`).join('')}</div>`;
  const m = openModal(`<h2>📖 Guest book</h2>
    <div class="van-haul"><span>Rating <b>${starStr(hotelStars(s))}</b></span><span><b>${h.stays}</b> stays</span><span><b>${vipN}</b> VIPs</span></div>
    <div class="sv-tabs"><button class="pill small ${tab === 'reviews' ? 'pink' : ''}" data-tab="reviews">Reviews</button><button class="pill small ${tab === 'lost' ? 'pink' : ''}" data-tab="lost">🧳 Lost & found ${lostN}/${LOST.length}</button></div>
    ${body}
    <div class="btns"><button class="pill" id="gbClose">Close</button></div>`);
  m.querySelector('#gbClose').onclick = closeModal;
  m.querySelectorAll('[data-tab]').forEach((b) => { b.onclick = () => openBook(b.dataset.tab); });
}
function openStars() {
  const s = G.state; const h = hs(s); const d = diary(s); const ng = nextGrade(h);
  const reqs = ng ? ng.reqs.map((r) => { const ok = r.ok(s, h); return `<li class="${ok ? 'ok' : ''}"><span>${ok ? '✅' : '⬜'}</span>${esc(r.text)}${r.have ? ` <small>${r.have(s, h)}</small>` : ''}</li>`; }).join('') : '';
  const insp = !ng ? '' : inspectorAround(h) ? '<p class="sv-insp">📋 The inspector is here now! Give her a perfect stay.</p>' : readyForInspector(s, h) ? `<p class="sv-insp">📋 Everything is ready. The inspector is on her way${h.inspAt > Date.now() ? ` (back in about ${fmtLeft(h.inspAt - Date.now())})` : ''}!</p>` : '<p class="hint" style="text-align:center">Tick everything off and the hotel inspector will come to stay. Give her a stay of 4 stars or more to earn the star.</p>';
  const m = openModal(`<h2>⭐ Hotel stars</h2>
    <div class="sv-grade"><b>${'★'.repeat(h.grade)}<span>${'★'.repeat(5 - h.grade)}</span></b><small>${esc(GRADES[h.grade - 1].name)}${h.grade > 1 ? ` · stays pay +${Math.round((gradeMult(h) - 1) * 100)}%` : ''}</small></div>
    ${ng ? `<div class="swatch-head">Next: ${'★'.repeat(ng.n)} ${esc(ng.name)} (stays pay +${Math.round(15 * (ng.n - 1))}%)</div><ul class="sv-reqs">${reqs}</ul>${insp}` : '<p style="text-align:center">The Seaview is a <b>five-star palace</b>. The finest hotel on the coast!</p>'}
    <div class="swatch-head">📋 Today's hotel diary</div>
    <ul class="sv-reqs">${d.goals.map((id) => { const g = DIARY.find((x) => x.id === id); const ok = d.done.includes(id); return `<li class="${ok ? 'ok' : ''}"><span>${ok ? '✅' : '⬜'}</span>${esc(g.text)} <small>${ok ? `+${DIARY_HEARTS} ♥` : `${Math.min(g.n, d.n[id] || 0)}/${g.n}`}</small></li>`; }).join('')}</ul>
    <p class="hint" style="text-align:center">Each goal gives ${DIARY_HEARTS} ${ico('heart')}, and the whole page ${DIARY_BONUS} more. A new page every morning.</p>
    <div class="btns"><button class="pill" id="stClose">Close</button></div>`);
  m.querySelector('#stClose').onclick = closeModal;
}
