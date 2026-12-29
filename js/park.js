// The Park: a little green just past the apartment. Any pet you have adopted can come here for a
// change of scenery, from the apartment or the Pet Shop, and go back again whenever you like, so
// neither place gets too crowded. Pet beds from your Storage can go out on the grass, and there are
// cosy things to do together: fetch, bubbles, a daily picnic, feeding the ducks, and a toy basket
// that slowly fills with hearts while your pets play. Nothing here can go wrong: no timers to beat,
// no unhappy pets, and every pet can always go home.
import { G, save, changed, dayKey } from './game.js?v=202612290234';
import { FURNITURE, COWS } from './data.js?v=202612290234';
import { furnitureSVG, ICONS } from './art.js?v=202612290234';
import { PETS, PET_FALLBACK, petSVG, PET_BEDS } from './pets.js?v=202612290234';
import { petSlots, openKinds, myPets } from './petlife.js?v=202612290234';
import { TRAITS, TOYS, fullUp, capacity } from './petshop.js?v=202612290234';
import { $, $$, esc, ico, toast, openModal, closeModal, confetti, money, fillIcons } from './ui.js?v=202612290234';
import { castsLeft, openFishing } from './fish.js?v=202612290234';
import { weatherToday } from './garden.js?v=202612290234';
import { play } from './audio.js?v=202612290234';

const OUT = '#6b4a3f';
const sk = (w = 2.2) => `stroke="${OUT}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`;
ICONS.tree = `<svg viewBox="0 0 24 24"><rect x="10.5" y="14" width="3" height="8" rx="1" fill="#c48b55" stroke="#6b4a3f" stroke-width="1.4"/><circle cx="12" cy="9.5" r="7" fill="#8fd07a" stroke="#6b4a3f" stroke-width="1.6"/><circle cx="9.5" cy="8" r="1.2" fill="#ff8fb1"/><circle cx="14.5" cy="11" r="1.2" fill="#ff8fb1"/></svg>`;

// ---------- state ----------
const BED_IDS = new Set(PET_BEDS.map((b) => b.id).concat(['katrina-catbed', 'katrina-catbed-blue']));
const findPet = (id) => PETS.find((p) => p.id === id) || PETS.find((p) => p.id === (PET_FALLBACK[id] || '')) || PETS.find((p) => p.kind === 'cat');
const rand = (a) => a[Math.floor(Math.random() * a.length)];
export function park(s = G.state) {
  const k = s.park || (s.park = {});
  for (const [key, v] of Object.entries({ pets: [], nextUid: 1, beds: [], up: {}, feat: {}, basket: 0, basketT: Date.now(), day: '', fetch: 0, pops: 0, picnicDay: '', duckDay: '', wxDay: '', picnics: 0, plays: 0, rainbowDay: '', holDay: '', eggs: {}, met: {}, vDay: '', vHearts: 0, album: [], snapDay: '', snaps: 0 })) if (k[key] === undefined || k[key] === null) k[key] = Array.isArray(v) ? [] : typeof v === 'object' ? {} : v;
  if (k.day !== dayKey()) { k.day = dayKey(); k.fetch = 0; k.pops = 0; }
  return k;
}

// ---------- upgrades and features ----------
export const PARK_UPS = [
  { id: 'meadow', name: 'Bigger meadow', what: (l) => `Room for ${capAt(l)} pets`, max: 3, base: 800, mult: 1.8 },
  { id: 'basket', name: 'Toy basket', what: (l) => `Holds ${basketCapAt(l)} hearts, a heart every ${Math.round(basketMinsAt(l))} min per pet`, max: 3, base: 600, mult: 1.7 },
];
const capAt = (l) => 6 + 2 * l;
export const parkCap = (s = G.state) => capAt(park(s).up.meadow || 0);
const basketCapAt = (l) => 10 + 5 * l;
const basketMinsAt = (l) => 120 * (1 - 0.15 * l);
const upCost = (u, l) => Math.round(u.base * Math.pow(u.mult, l) / 50) * 50;
// Features are bought once with hearts. Each one adds something new to see and do.
export const FEATURES = [
  { id: 'bubbles', name: 'Bubble machine', hearts: 40, what: 'Blow bubbles for your pets to chase. Pop them for hearts.' },
  { id: 'pond', name: 'Duck pond', hearts: 60, what: 'A little pond with ducks to feed once a day.' },
  { id: 'tunnel', name: 'Rainbow tunnel', hearts: 30, what: 'Pets love zooming through it.' },
  { id: 'lights', name: 'Fairy lights', hearts: 50, what: 'Twinkly lights in the trees. Extra pretty in the evening.' },
];
const has = (id) => !!park().feat[id];

const FETCH_HEARTS = 8;   // fetch: a heart per throw, up to 8 a day
const POP_HEARTS = 10;    // bubbles: a heart per pop, up to 10 a day
const PICNIC_HEARTS = 2;  // per pet, once a day
const DUCK_HEARTS = 3;
const PALS_MS = 6 * 3600 * 1000; // two pets in the park together this long become park pals

// ---------- the toy basket ----------
// Each pet in the park adds hearts to the toy basket over time, up to the basket's size.
function fillBasket(now = Date.now()) {
  const k = park(); const l = k.up.basket || 0;
  const dt = Math.max(0, now - (k.basketT || now));
  k.basketT = now;
  if (k.pets.length) k.basket = Math.min(basketCapAt(l), (k.basket || 0) + (k.pets.length * dt) / (basketMinsAt(l) * (G.state.town && G.state.town.built && G.state.town.built.bandstand ? 0.75 : 1) * 60000));
}
export const basketHearts = () => { fillBasket(); return Math.floor(park().basket); };
// Picnic scones from the bakery: a few hearts straight into the basket.
export function addBasket(n) { fillBasket(); const k = park(); k.basket = (k.basket || 0) + n; save(); changed('park'); }
// Empty the basket quietly (the welcome-back letter's Collect all). Returns the hearts.
export function takeBasket() {
  fillBasket();
  const k = park(); const n = Math.floor(k.basket || 0);
  if (!n) return 0;
  k.basket -= n; G.state.hearts += n;
  save(); changed('hearts'); changed('park');
  return n;
}
function emptyBasket() {
  fillBasket();
  const k = park(); const n = Math.floor(k.basket);
  if (!n) { toast(k.pets.length ? 'The toy basket is filling up. Your pets add hearts to it while they play!' : 'Bring some pets to the park and they will fill the toy basket with hearts while they play.'); return; }
  k.basket -= n;
  G.state.hearts += n;
  play('yay'); confetti(20);
  save(); changed('hearts'); changed('park');
  toast(`Your pets filled the toy basket with love! +${n} ${ico('heart')}`);
}

// ---------- moving pets around ----------
const blankSlot = () => ({ id: null, name: '', fedDay: '', fed: 0, adopted: 0, fedTotal: 0 });
const strip = (o) => { const c = JSON.parse(JSON.stringify(o)); delete c._x; delete c._y; return c; };
export const roomLeft = () => parkCap() - park().pets.length;

// From the apartment: the pet's whole record comes along, so it can go home exactly as it was.
export function fromApartment(kind) {
  const k = park(); const slot = petSlots()[kind];
  if (!slot || !slot.id) return false;
  if (roomLeft() <= 0) { toast('The park is full! Upgrade to a Bigger meadow, or send someone home first.'); return false; }
  fillBasket();
  k.pets.push({ uid: k.nextUid++, id: slot.id, name: slot.name || findPet(slot.id).name, from: 'apt', rec: strip(slot), since: Date.now() });
  Object.keys(slot).forEach((x) => delete slot[x]);
  Object.assign(slot, blankSlot());
  play('pat');
  save(); changed('park'); changed('apartment');
  return true;
}
// From the Pet Shop: only Residents (pets you've kept). Pets waiting for a family stay in the shop.
export function fromShop(uid) {
  const s = G.state; const k = park();
  const pet = s.pshop.pets.find((x) => x.uid === uid);
  if (!pet || !pet.res) return false;
  if (roomLeft() <= 0) { toast('The park is full! Upgrade to a Bigger meadow, or send someone home first.'); return false; }
  fillBasket();
  s.pshop.pets = s.pshop.pets.filter((x) => x.uid !== uid);
  k.pets.push({ uid: k.nextUid++, id: pet.id, name: pet.name, from: 'shop', rec: strip(pet), since: Date.now() });
  play('pat');
  save(); changed('park'); changed('pshop');
  return true;
}
// Pet Shop details (personality, bio, favourite) travel with a pet wherever it goes.
const shopInfo = (pp) => (pp.from === 'shop' ? pp.rec : pp.rec.shop && pp.rec.shop.id === pp.id ? pp.rec.shop : null);

// To the apartment. If a pet of that kind already lives there, they swap: that one comes to the park.
export function toApartment(uid) {
  const k = park(); const pp = k.pets.find((x) => x.uid === uid);
  if (!pp) return null;
  const kind = findPet(pp.id).kind;
  if (!openKinds().includes(kind)) { toast(`There's no ${kind} spot in your apartment yet.`); return null; }
  fillBasket();
  const slot = petSlots()[kind];
  let swapped = null;
  if (slot.id) {
    swapped = { uid: k.nextUid++, id: slot.id, name: slot.name || findPet(slot.id).name, from: 'apt', rec: strip(slot), since: Date.now() };
  }
  const info = shopInfo(pp);
  const base = pp.from === 'apt' ? pp.rec : { ...blankSlot(), adopted: (pp.rec.apt && pp.rec.apt.adopted) || Date.now(), fedTotal: (pp.rec.apt && pp.rec.apt.fedTotal) || 0 };
  Object.keys(slot).forEach((x) => delete slot[x]);
  Object.assign(slot, blankSlot(), strip(base), { id: pp.id, name: pp.name, lovedDay: dayKey(), _x: null, _y: null });
  if (info) slot.shop = { ...strip(info), id: pp.id };
  k.pets = k.pets.filter((x) => x.uid !== uid);
  if (swapped) k.pets.push(swapped);
  play('yay');
  save(); changed('park'); changed('apartment');
  return { pp, swapped };
}
// To the Pet Shop, as a Resident. Needs a free kennel.
export function toShop(uid) {
  const s = G.state; const k = park(); const pp = k.pets.find((x) => x.uid === uid);
  if (!pp || !s.pshop.opened) return false;
  if (fullUp(s)) { toast(`The Pet Shop kennels are full (${s.pshop.pets.length}/${capacity(s)}). Make room there first.`); return false; }
  fillBasket();
  const info = shopInfo(pp);
  const trait = (info && TRAITS[info.trait] && info.trait) || rand(Object.keys(TRAITS));
  const pet = {
    ...(info ? strip(info) : { bio: `Came over from the park, all grass-stained and happy. ${rand(TRAITS[trait].bio)}`, found: 'in the park' }),
    uid: s.pshop.nextUid++, id: pp.id, name: pp.name, trait, res: true,
    arrived: (info && info.arrived) || Date.now() - 4 * 40 * 60 * 1000,
  };
  delete pet.shop;
  if (pp.from === 'apt') pet.apt = { fedTotal: pp.rec.fedTotal || 0, adopted: pp.rec.adopted || Date.now() };
  if (findPet(pp.id).kind === 'rare') { pet.rare = true; s.pshop.rareMet[pp.id] = true; }
  s.pshop.pets.push(pet);
  k.pets = k.pets.filter((x) => x.uid !== uid);
  play('yay');
  save(); changed('park'); changed('pshop');
  return true;
}

// ---------- pals ----------
export function palsOf(pp, now = Date.now()) {
  return park().pets.filter((o) => o !== pp && now - Math.max(o.since, pp.since) >= PALS_MS);
}
const list = (names) => (names.length > 2 ? `${names.slice(0, -1).join(', ')} and ${names[names.length - 1]}` : names.join(' and '));

// ---------- the scene ----------
const season = (t = new Date()) => ['winter', 'winter', 'spring', 'spring', 'spring', 'summer', 'summer', 'summer', 'fall', 'fall', 'fall', 'winter'][t.getMonth()];
const daypart = (t = new Date()) => { const h = t.getHours(); return h >= 7 && h < 17 ? 'day' : h >= 17 && h < 20 ? 'dusk' : h >= 5 && h < 7 ? 'dawn' : 'night'; };
// ---------- the daily weather report ----------
// The park shares the patio garden's weather for the day (sunny, rainy or breezy, from the real date),
// dressed up for the US season: a rainy winter day is a snow day, a breezy fall day sends leaves flying.
// Seasons follow the US calendar on your device: spring Mar to May, summer Jun to Aug, fall Sep to Nov, winter Dec to Feb.
const DAY_MS = 864e5;
const hashDay = (t, salt) => { const d = new Date(t); let h = 7; for (const ch of salt + d.getFullYear() + '-' + d.getMonth() + '-' + d.getDate()) h = (h * 31 + ch.charCodeAt(0)) >>> 0; h ^= h >>> 16; h = Math.imul(h, 0x45d9f3b) >>> 0; h ^= h >>> 16; return h >>> 0; };
const WX = {
  sunny: {
    winter: { id: 'sunny', icon: '☀️', name: 'Crisp and sunny', line: 'Bright and chilly. Pets puff little clouds when they breathe.' },
    spring: { id: 'sunny', icon: '🌤️', name: 'Sunny and mild', line: 'Blossom weather. Bees are out and everybody wants to sunbathe.' },
    summer: { id: 'sunny', icon: '☀️', name: 'Hot and sunny', line: 'A real scorcher. Pets look for shade and the ducks love it.' },
    fall: { id: 'sunny', icon: '🌤️', name: 'Golden sunshine', line: 'Warm sun, cool air. Perfect sweater weather.' },
  },
  rainy: {
    winter: { id: 'snow', icon: '🌨️', name: 'Snow day', line: 'Fresh snow is falling. Time for snowballs!' },
    spring: { id: 'rain', icon: '🌦️', name: 'Spring showers', line: 'Soft rain on and off. Puddles everywhere, maybe a rainbow later.' },
    summer: { id: 'rain', icon: '⛈️', name: 'Warm summer rain', line: 'A big warm downpour. Splashy fun for brave pets.' },
    fall: { id: 'rain', icon: '🌧️', name: 'Drizzly', line: 'A cosy grey drizzle. Umbrellas out!' },
  },
  breezy: {
    winter: { id: 'wind', icon: '🌬️', name: 'Frosty breeze', line: 'A nippy wind. Scarves on, ears flapping.' },
    spring: { id: 'wind', icon: '🍃', name: 'Kite-flying breeze', line: 'Petals drift by on a lovely spring wind.' },
    summer: { id: 'wind', icon: '🍃', name: 'Gentle breeze', line: 'A cool breeze takes the edge off the heat.' },
    fall: { id: 'wind', icon: '🍂', name: 'Blustery', line: 'Leaves swirl everywhere. Pets chase every one.' },
  },
};
// Temperatures in °F, roughly a cosy middle-of-the-country day for each season.
const TEMPS = { winter: [24, 44], spring: [52, 72], summer: [78, 94], fall: [46, 68] };
export function parkWeather(t = Date.now()) {
  const sea = season(new Date(t)); const base = weatherToday(t);
  const w = WX[base][sea];
  const [lo, hi] = TEMPS[sea];
  let temp = lo + (hashDay(t, 'temp') % (hi - lo + 1));
  if (w.id === 'snow') temp = 20 + (hashDay(t, 'snow') % 12);
  if (w.id === 'rain') temp -= 4;
  return { ...w, sea, temp, high: temp + 6 };
}
// Each kind of weather has its own little activity, once a day, a heart per pet.
const WX_ACT = {
  sunny: { icon: '😎', name: 'Sunbathe', doing: 'stretch out in the sunshine' },
  rain: { icon: '☔', name: 'Puddle jump', doing: 'splash in the puddles' },
  snow: { icon: '⛄', name: 'Snowballs', doing: 'chase snowballs' },
  wind: { icon: '🪁', name: 'Fly a kite', doing: 'chase the kite' },
};

const LEAF = { spring: ['#ffc7dc', '#ffb0cb'], summer: ['#8fd07a', '#7cc46a'], fall: ['#f6a64e', '#e9873e'], winter: ['#9fcf8f', '#8cc27e'] };
function treeSVG(sea, flip) {
  const [a, b] = LEAF[sea];
  const snow = sea === 'winter' ? `<path d="M16 30 Q24 14 40 12 Q58 12 66 30 Q56 24 48 28 Q40 22 32 28 Q24 24 16 30Z" fill="#fff" ${sk(1.6)}/>` : '';
  const dots = sea === 'spring' ? '<circle cx="26" cy="40" r="2.4" fill="#fff"/><circle cx="52" cy="30" r="2.4" fill="#fff"/><circle cx="58" cy="52" r="2.4" fill="#fff"/>'
    : sea === 'summer' ? '<circle cx="28" cy="44" r="3" fill="#ff6f8a" stroke="#6b4a3f" stroke-width="1.2"/><circle cx="54" cy="34" r="3" fill="#ff6f8a" stroke="#6b4a3f" stroke-width="1.2"/>' : '';
  return `<svg viewBox="0 0 80 120" ${flip ? 'style="transform:scaleX(-1)"' : ''}><rect x="34" y="62" width="12" height="54" rx="4" fill="#c48b55" ${sk()}/><path d="M40 82 L50 72" ${sk(2)}/>
    <circle cx="22" cy="56" r="17" fill="${b}" ${sk()}/><circle cx="58" cy="56" r="17" fill="${b}" ${sk()}/><circle cx="40" cy="38" r="28" fill="${a}" ${sk()}/>${snow}${dots}</svg>`;
}
const BENCH = `<svg viewBox="0 0 90 50"><rect x="10" y="8" width="70" height="8" rx="3" fill="#e3b47c" ${sk()}/><rect x="10" y="18" width="70" height="8" rx="3" fill="#e3b47c" ${sk()}/><rect x="6" y="28" width="78" height="8" rx="3" fill="#d29c62" ${sk()}/><path d="M16 36 V48 M74 36 V48" ${sk(3)}/></svg>`;
const BLANKET = `<svg viewBox="0 0 120 50"><defs><pattern id="pkCheck" width="12" height="12" patternUnits="userSpaceOnUse"><rect width="12" height="12" fill="#fff"/><rect width="6" height="12" fill="#ffc2d6" opacity=".8"/><rect width="12" height="6" fill="#ffc2d6" opacity=".8"/></pattern></defs><path d="M14 8 L106 8 L118 44 L2 44Z" fill="url(#pkCheck)" ${sk()}/></svg>`;
const HAMPER = `<svg viewBox="0 0 60 50"><path d="M12 22 Q30 -4 48 22" fill="none" ${sk(3)}/><rect x="6" y="20" width="48" height="26" rx="6" fill="#e3b47c" ${sk()}/><path d="M6 30 H54 M6 38 H54" stroke="#c48b55" stroke-width="2"/><path d="M10 20 Q30 26 50 20" fill="#ff8fb1" ${sk(1.6)}/><circle cx="20" cy="16" r="5" fill="#ff5c7a" ${sk(1.4)}/><path d="M36 10 Q42 4 46 12" fill="#ffd86b" ${sk(1.4)}/></svg>`;
const BASKET = (n) => `<svg viewBox="0 0 70 56"><circle cx="20" cy="18" r="9" fill="#ff8f6b" ${sk(1.6)}/><path d="M14 14 Q20 20 26 14 M14 22 Q20 16 26 22" stroke="#d86a4a" stroke-width="1.2" fill="none"/><circle cx="48" cy="16" r="8" fill="#d8f06b" ${sk(1.6)}/><path d="M41 14 Q48 20 55 14" stroke="#fff" stroke-width="1.6" fill="none"/><path d="M30 6 L36 22" stroke="#7c5bd6" stroke-width="3" stroke-linecap="round"/><path d="M28 4 Q36 -2 40 6 Q34 4 30 8Z" fill="#ff8fb1" ${sk(1.2)}/>
  <path d="M6 22 H64 L58 52 H12Z" fill="#e8b878" ${sk()}/><path d="M9 32 H61 M11 42 H59 M22 22 L24 52 M35 22 V52 M48 22 L46 52" stroke="#c48b55" stroke-width="1.8"/>${n ? '' : ''}</svg>`;
const POND = `<svg viewBox="0 0 140 60"><ellipse cx="70" cy="32" rx="66" ry="25" fill="#8fd0ee" ${sk()}/><ellipse cx="70" cy="30" rx="56" ry="18" fill="#b8e6fa"/><path d="M40 30 Q50 26 60 30 M84 38 Q94 34 104 38" stroke="#fff" stroke-width="2" fill="none" stroke-linecap="round"/>
  <ellipse cx="26" cy="38" rx="9" ry="4" fill="#7cc46a" ${sk(1.4)}/><circle cx="28" cy="36" r="2.4" fill="#ff8fb1"/><ellipse cx="112" cy="26" rx="8" ry="3.6" fill="#7cc46a" ${sk(1.4)}/>
  <path d="M6 30 Q4 18 10 14 M12 32 Q12 20 16 16 M128 34 Q132 22 136 20" stroke="#6cbf5c" stroke-width="2.4" fill="none" stroke-linecap="round"/></svg>`;
const DUCK = `<svg viewBox="0 0 40 30"><path d="M6 18 Q6 28 20 28 Q34 28 34 18 Q28 20 20 18 Q12 14 6 18Z" fill="#ffe27a" ${sk(1.6)}/><circle cx="28" cy="10" r="7" fill="#ffe27a" ${sk(1.6)}/><path d="M34 10 L40 12 L34 14Z" fill="#ff9f4a" ${sk(1.2)}/><circle cx="29.5" cy="8.6" r="1.4" fill="#3a2a26"/><path d="M12 20 Q18 24 24 20" stroke="#e8c45a" stroke-width="1.6" fill="none"/></svg>`;
const MACHINE = `<svg viewBox="0 0 60 70"><rect x="12" y="34" width="36" height="30" rx="8" fill="#b9e3ff" ${sk()}/><circle cx="30" cy="49" r="8" fill="#fff" ${sk(1.6)}/><path d="M30 34 V18" ${sk(2.4)}/><circle cx="30" cy="12" r="8" fill="none" stroke="#ff8fb1" stroke-width="3"/><circle cx="46" cy="6" r="4" fill="#fff" fill-opacity=".6" stroke="#8fd0ee" stroke-width="1.4"/><circle cx="52" cy="16" r="2.6" fill="#fff" fill-opacity=".6" stroke="#8fd0ee" stroke-width="1.2"/></svg>`;
const TUNNEL = `<svg viewBox="0 0 120 60"><path d="M6 56 V30 Q6 6 60 6 Q114 6 114 30 V56Z" fill="#ff9fbd" ${sk()}/><path d="M22 56 V30 Q22 14 60 14 Q98 14 98 30 V56" fill="#ffd86b" ${sk(1.6)}/><path d="M38 56 V32 Q38 22 60 22 Q82 22 82 32 V56" fill="#9fd8c4" ${sk(1.6)}/><path d="M48 56 V36 Q48 30 60 30 Q72 30 72 36 V56Z" fill="#6b4a3f" opacity=".75"/></svg>`;
const SNOWMAN = `<svg viewBox="0 0 50 70"><circle cx="25" cy="50" r="17" fill="#fff" ${sk()}/><circle cx="25" cy="24" r="12" fill="#fff" ${sk()}/><circle cx="21" cy="22" r="1.6" fill="#3a2a26"/><circle cx="29" cy="22" r="1.6" fill="#3a2a26"/><path d="M25 25 L33 27 L25 28Z" fill="#ff9f4a"/><path d="M14 33 Q25 38 36 33 L38 38 Q25 42 12 38Z" fill="#ff6f8a" ${sk(1.4)}/><rect x="15" y="6" width="20" height="8" rx="2" fill="#5a4a6a" ${sk(1.4)}/><rect x="11" y="13" width="28" height="3" rx="1.5" fill="#5a4a6a" ${sk(1.4)}/><circle cx="25" cy="46" r="1.8" fill="#3a2a26"/><circle cx="25" cy="54" r="1.8" fill="#3a2a26"/></svg>`;
const LEAVES = `<svg viewBox="0 0 70 40"><path d="M4 38 Q10 12 35 10 Q60 12 66 38Z" fill="#f2a04a" ${sk()}/>${[[18, 24, '#e9873e'], [34, 18, '#ffd06b'], [50, 26, '#d86a4a'], [28, 32, '#ffd06b'], [44, 34, '#e9873e']].map(([x, y, c]) => `<ellipse cx="${x}" cy="${y}" rx="6" ry="3.4" fill="${c}" transform="rotate(${x} ${x} ${y})" ${sk(1)}/>`).join('')}</svg>`;
const FLOWERS = (sea) => `<svg viewBox="0 0 70 40">${[10, 26, 42, 58].map((x, i) => `<path d="M${x} 40 V${sea === 'summer' ? 12 : 22}" stroke="#6cbf5c" stroke-width="2.4"/>${sea === 'summer' ? `<circle cx="${x}" cy="12" r="8" fill="#ffd34a" ${sk(1.4)}/><circle cx="${x}" cy="12" r="3.4" fill="#9a6a3a"/>` : `<path d="M${x - 5} 22 Q${x - 6} 12 ${x - 2} 14 L${x} 10 L${x + 2} 14 Q${x + 6} 12 ${x + 5} 22 Q${x} 26 ${x - 5} 22Z" fill="${['#ff8fb1', '#ffd86b', '#c9a7ff', '#ff9f6b'][i]}" ${sk(1.3)}/>`}`).join('')}</svg>`;
const LIGHTS = () => { const c = ['#ffd86b', '#ff8fb1', '#9fd8c4', '#c9a7ff', '#ff9f6b']; return `<svg viewBox="0 0 300 40" preserveAspectRatio="none"><path d="M0 6 Q75 34 150 10 Q225 34 300 6" fill="none" stroke="${OUT}" stroke-width="1.6"/>${Array.from({ length: 13 }, (_, i) => { const x = 12 + i * 23; const t = (x % 150) / 150; const y = 6 + Math.sin(t * Math.PI) * 20 + 3; return `<circle class="pk-bulb" style="animation-delay:${(i % 5) * 0.3}s" cx="${x}" cy="${y.toFixed(1)}" r="4" fill="${c[i % 5]}" stroke="${OUT}" stroke-width="1"/>`; }).join('')}</svg>`; };
const BALL = `<svg viewBox="0 0 20 20"><circle cx="10" cy="10" r="8" fill="#d8f06b" ${sk(1.6)}/><path d="M3 8 Q10 13 17 8" stroke="#fff" stroke-width="1.6" fill="none"/></svg>`;

// Spots in the park (percent of the scene) where things live.
const SPOT = { pond: [20, 72], bubbles: [70, 64], tunnel: [74, 93], blanket: [50, 80], bench: [52, 50], seasonal: [90, 56], basket: [9, 92] };
const NAP_Y = [88, 94, 90, 96, 86];

let walkers = [];
let timer = null;
let selectedBed = null;
let drag = null;
let picnicUntil = 0;

export function renderPark() {
  const k = park(); const now = new Date();
  fillBasket();
  const sea = season(now); const dp = daypart(now);
  const sc = $('#parkScene'); if (!sc) return;
  const wx = parkWeather();
  sc.className = `park-scene sea-${sea} dp-${dp} wx-${wx.id}${has('lights') ? ' lit' : ''}`;
  const stars = dp === 'night' || dp === 'dusk' ? Array.from({ length: 14 }, (_, i) => `<i style="left:${(i * 37) % 100}%;top:${(i * 23) % 36 + 3}%;animation-delay:${(i % 4) * 0.5}s"></i>`).join('') : '';
  const snow = wx.id === 'snow' ? `<div class="pk-snow" aria-hidden="true">${Array.from({ length: 26 }, (_, i) => `<i style="left:${(i * 53) % 100}%;animation-delay:${(i * 0.7) % 6}s;animation-duration:${5 + (i % 4)}s"></i>`).join('')}</div>` : '';
  const seasonal = sea === 'winter' ? SNOWMAN : sea === 'fall' ? LEAVES : FLOWERS(sea);
  // Flat ground things (the blanket) sit under everyone, so pets never vanish beneath them.
  const place = (cls, [x, y], art, w, extra = '') => `<div class="pk-thing ${cls}" style="left:${x}%;top:${y}%;width:${w}%;z-index:${cls === 'pk-blanket' ? 20 : 20 + Math.round(y * 2)}" ${extra}>${art}</div>`;
  const n = Math.floor(k.basket);
  $('#parkBack').innerHTML = `<div class="pk-sky"><span class="pk-sun"></span>${stars}</div><div class="pk-hills"></div><div class="pk-fence"></div><div class="pk-grass"></div><div class="pk-path"></div>
    <div class="pk-tree t1">${treeSVG(sea)}</div><div class="pk-tree t2">${treeSVG(sea, true)}</div>${has('lights') ? `<div class="pk-lights">${LIGHTS()}</div>` : ''}${snow}${weatherFX(wx)}${skyExtras(wx, sea, dp)}`;
  $('#parkWx').innerHTML = `<span>${wx.icon}</span><b>${wx.temp}°F</b>`;
  $('#parkWx').setAttribute('aria-label', `Today's weather: ${wx.name}, ${wx.temp} degrees. Tap for the weather report.`);
  $('#parkThings').innerHTML = place('pk-bench', SPOT.bench, BENCH, 22)
    + place('pk-blanket', SPOT.blanket, BLANKET + (picnicUntil > Date.now() ? `<div class="pk-hamper">${HAMPER}</div>` : ''), 34)
    + place('pk-seasonal', SPOT.seasonal, seasonal, sea === 'winter' ? 12 : 17, `role="img" aria-label="${sea === 'winter' ? 'A snowman' : sea === 'fall' ? 'A pile of leaves' : 'Flowers'}"`)
    + (has('pond') ? place('pk-pond', SPOT.pond, POND + `<span class="pk-duck d1">${DUCK}</span><span class="pk-duck d2">${DUCK}</span>`, 36) : '')
    + (has('bubbles') ? place('pk-machine', SPOT.bubbles, MACHINE, 12) : '')
    + (has('tunnel') ? place('pk-tunnel', SPOT.tunnel, TUNNEL, 24) : '')
    + holidayHTML(dp)
    + `<button class="pk-thing pk-basket ${n ? 'ready' : ''}" id="pkBasket" style="left:${SPOT.basket[0]}%;top:${SPOT.basket[1]}%;z-index:${20 + SPOT.basket[1] * 2}" aria-label="Toy basket, ${n} hearts">${BASKET(n)}<b>${n ? `${ico('heart')}${n}` : ''}</b></button>`;
  renderBeds();
  renderWalkers();
  if (!visitT) scheduleVisitor(6000);
  $('#parkCount').innerHTML = `${ico('paw')}<b>${k.pets.length}/${parkCap()}</b>`;
  fillIcons($('#parkScene'));
  renderParkActions();
}

function renderBeds() {
  const box = $('#parkBeds'); const k = park();
  box.innerHTML = k.beds.map((b) => { const f = FURNITURE.find((x) => x.id === b.id) || { w: 15 };
    return `<div class="pk-bed ${b.flip ? 'flip' : ''} ${selectedBed === b.uid ? 'selected' : ''}" data-bed="${b.uid}" style="left:${b.x}%;top:${b.y}%;width:${f.w}%;z-index:${20 + Math.round(b.y * 2)}">${furnitureSVG(b.id, COWS)}</div>`; }).join('');
  $('#parkBedTools').classList.toggle('hidden', !k.beds.some((b) => b.uid === selectedBed));
}

// Snow days: every pet gets a cosy knitted bobble hat, in one of a few pastel yarns.
const HAT_YARN = [['#ff9fbd', '#ffd6e3'], ['#9fd8c4', '#dff5ec'], ['#c9a7ff', '#ece4fb'], ['#ffc36b', '#ffe9c2'], ['#8fc8ee', '#dcefff']];
const hatOK = (pp) => !['ambulance', 'flower'].includes(findPet(pp.id).kind);
function hatSVG(uid) {
  const [c, l] = HAT_YARN[uid % HAT_YARN.length];
  return `<svg viewBox="0 0 60 46"><path d="M9 36 Q8 13 30 12 Q52 13 51 36Z" fill="${c}" ${sk(2.2)}/>
    <path d="M20 15 Q18 25 19 35 M30 13 V35 M40 15 Q42 25 41 35" stroke="${l}" stroke-width="2.4" fill="none" stroke-linecap="round" opacity=".9"/>
    <rect x="5" y="32" width="50" height="11" rx="5.5" fill="${l}" ${sk(2.2)}/><path d="M12 34 V41 M18 34 V41 M24 34 V41 M30 34 V41 M36 34 V41 M42 34 V41 M48 34 V41" stroke="${c}" stroke-width="1.6" stroke-linecap="round"/>
    <circle cx="30" cy="9" r="7" fill="#fff" ${sk(2)}/><path d="M26 7 l2 2 M31 5 l1 2 M33 10 l2 1" stroke="${l}" stroke-width="1.4" stroke-linecap="round"/></svg>`;
}
function bobHTML(pp, mood) {
  const hat = parkWeather().id === 'snow' && hatOK(pp) ? `<span class="pk-hat">${hatSVG(pp.uid)}</span>` : '';
  return petSVG(findPet(pp.id), mood ? { mood } : undefined) + hat;
}

function renderWalkers() {
  const box = $('#parkPets'); const k = park();
  box.innerHTML = '';
  walkers = [];
  k.pets.forEach((pp, i) => {
    const el = document.createElement('div');
    el.className = 'pet-walker park-walker';
    el.dataset.uid = pp.uid;
    if (pp._x == null) { pp._x = [50, 30, 70, 40, 60, 24, 78, 46, 56, 34, 66, 16][i % 12]; pp._y = [86, 80, 90, 94, 78, 96, 84, 70, 98, 74, 72, 88][i % 12]; }
    el.style.left = pp._x + '%'; el.style.top = pp._y + '%'; el.style.zIndex = String(21 + Math.round(pp._y * 2));
    const wear = parkWeather().id === 'rain' ? '<span class="pk-wear umbrella">☂️</span>' : '';
    if (parkWeather().id === 'snow' && hatOK(pp)) el.classList.add('has-hat');
    el.innerHTML = `<span class="pet-name">${esc(pp.name)}</span>${wear}<div class="pet-bob">${bobHTML(pp)}</div>`;
    el.addEventListener('click', (e) => { e.stopPropagation(); openParkPet(pp.uid); });
    box.appendChild(el);
    walkers.push({ el, pp, nap: 0, bed: null, busy: 0 });
  });
  if (!timer) timer = setInterval(() => walkers.forEach(wander), 3000);
}

const visible = () => { const v = $('#parkView'); return v && !v.classList.contains('hidden') && !document.hidden; };
function moveTo(w, x, y) {
  const { el, pp } = w;
  el.classList.toggle('face-left', x < pp._x);
  el.classList.add('walking');
  clearTimeout(w.walkT); w.walkT = setTimeout(() => el.classList.remove('walking'), 2300);
  pp._x = x; pp._y = y;
  el.style.left = x + '%'; el.style.top = y + '%';
  el.style.zIndex = String(21 + Math.round(y * 2));
}
function wake(w) { if (w.nap) { w.nap = 0; w.bed = null; w.el.classList.remove('napping'); w.el.querySelector('.pet-bob').innerHTML = bobHTML(w.pp); } }
function wander(w) {
  if (!visible() || !w.el.isConnected) return;
  if (w.busy > Date.now()) return;
  const { pp, el } = w;
  if (w.nap > 0) { w.nap--; if (!w.nap) wake(w); return; }
  const r = Math.random();
  const beds = park().beds.filter((b) => !walkers.some((o) => o !== w && o.bed === b));
  const pals = palsOf(pp);
  if (beds.length && r < 0.2) {
    const b = rand(beds);
    w.nap = 4; w.bed = b;
    moveTo(w, b.x, b.y - 2.5);
    setTimeout(() => { if (w.nap) { el.querySelector('.pet-bob').innerHTML = bobHTML(pp, 'sleepy'); el.classList.add('napping'); } }, 2300);
    return;
  }
  if (r < 0.45) return; // sit and sniff the flowers
  // Park pals like to play near each other.
  if (pals.length && r < 0.6) { const o = rand(pals); moveTo(w, Math.max(8, Math.min(92, o._x + (Math.random() < 0.5 ? -9 : 9))), Math.max(66, Math.min(98, o._y + (Math.random() * 6 - 3)))); return; }
  // Now and then, somebody visits a favourite spot.
  if (r < 0.7) {
    const spots = [SPOT.bench.map((v, i) => (i ? v + 12 : v)), SPOT.seasonal.map((v, i) => (i ? v + 10 : v - 8))];
    if (has('pond')) spots.push([SPOT.pond[0] + 14, SPOT.pond[1] + 6]);
    if (has('tunnel')) spots.push([SPOT.tunnel[0], SPOT.tunnel[1] + 4]); // just in front of the tunnel, not hidden behind it
    const [x, y] = rand(spots); moveTo(w, x, y); return;
  }
  moveTo(w, Math.max(8, Math.min(92, pp._x + (Math.random() * 50 - 25))), Math.max(66, Math.min(98, pp._y + (Math.random() * 16 - 8))));
}

function hearts(el, n) {
  for (let i = 0; i < Math.min(Math.max(n, 3), 6); i++) {
    const h = document.createElement('div');
    h.className = 'pet-heart'; h.style.left = (30 + Math.random() * 40) + '%'; h.style.animationDelay = (i * 0.12) + 's';
    h.innerHTML = ico('heart');
    el.appendChild(h); setTimeout(() => h.remove(), 1600);
  }
}
function joy(w, n = 0) {
  if (!w || !w.el.isConnected) return;
  w.el.classList.remove('happy'); void w.el.offsetWidth; w.el.classList.add('happy');
  hearts(w.el, n);
}
function floatText(x, y, html) {
  const box = $('#parkFx'); if (!box) return;
  const el = document.createElement('div');
  el.className = 'floater'; el.style.left = x + '%'; el.style.top = y + '%'; el.innerHTML = html;
  box.appendChild(el); setTimeout(() => el.remove(), 1400);
}
const gain = (n) => { if (n > 0) { G.state.hearts += n; changed('hearts'); } };

// ---------- activities ----------
function renderParkActions() {
  const k = park(); const t = dayKey(); const wa = WX_ACT[parkWeather().id];
  const btn = (id, icon, label, sub, on = true) => `<button class="pill pk-act ${on ? '' : 'done'}" data-pk="${id}"><span class="pk-act-ico">${icon}</span><span>${label}<small>${sub}</small></span></button>`;
  $('#parkActions').innerHTML = [
    btn('snap', '📷', 'Snapshot', k.snapDay === t ? `${k.album.length} in the album` : '+2 ♥ first today', k.snapDay !== t),
    btn('weather', wa.icon, wa.name, k.wxDay === t ? 'Done today' : '+1 ♥ a pet', k.wxDay !== t),
    btn('fetch', '🎾', 'Fetch', k.fetch < FETCH_HEARTS ? `${FETCH_HEARTS - k.fetch} ♥ left today` : 'Just for fun', k.fetch < FETCH_HEARTS),
    btn('picnic', '🧺', 'Picnic', k.picnicDay === t ? 'Tomorrow again' : `+${PICNIC_HEARTS} ♥ a pet`, k.picnicDay !== t),
    has('bubbles') ? btn('bubbles', '🫧', 'Bubbles', k.pops < POP_HEARTS ? `${POP_HEARTS - k.pops} ♥ left today` : 'Just for fun', k.pops < POP_HEARTS) : '',
    has('pond') ? btn('ducks', '🦆', 'Ducks', k.duckDay === t ? 'Fed today' : `+${DUCK_HEARTS} ♥`, k.duckDay !== t) : '',
    btn('fish', '🎣', 'Fishing', has('pond') ? (castsLeft() ? `${castsLeft()} casts left` : 'Back tomorrow') : 'Needs the duck pond', has('pond') && castsLeft() > 0),
  ].join('');
}

function needPets() {
  if (park().pets.length) return false;
  toast('Bring a pet to the park first! Tap <b>Bring to park</b> on a pet below.');
  return true;
}

// Fetch: the ball bounces off across the grass, a pet races after it and trots back proudly.
let fetching = false;
function throwBall() {
  if (needPets() || fetching) return;
  mark('playing fetch');
  const k = park();
  const w = rand(walkers); if (!w) return;
  fetching = true; wake(w);
  const x = 14 + Math.random() * 72; const y = 66 + Math.random() * 28;
  const ball = document.createElement('div');
  ball.className = 'pk-ball'; ball.innerHTML = BALL;
  ball.style.left = '50%'; ball.style.top = '99%';
  $('#parkFx').appendChild(ball);
  play('tap');
  requestAnimationFrame(() => requestAnimationFrame(() => { ball.classList.add('fly'); ball.style.left = x + '%'; ball.style.top = y + '%'; }));
  w.busy = Date.now() + 6000;
  setTimeout(() => moveTo(w, x, y + 1), 500);
  setTimeout(() => { ball.remove(); w.el.classList.add('has-ball'); moveTo(w, 50, 92); }, 2900);
  setTimeout(() => {
    w.el.classList.remove('has-ball'); fetching = false;
    const n = k.fetch < FETCH_HEARTS ? 1 : 0;
    k.fetch += 1; k.plays = (k.plays || 0) + 1; gain(n);
    joy(w, n); play('pat');
    floatText(50, 70, n ? `+1 ${ico('heart')}` : `Good ${esc(w.pp.name)}!`);
    save(); renderParkActions();
  }, 5300);
}

// Bubbles: a stream of bubbles drifts up. Pets hop after them, and each one you pop is a heart.
let bubbling = 0;
function blowBubbles() {
  if (bubbling > Date.now()) return;
  mark('chasing bubbles');
  bubbling = Date.now() + 7000;
  const fx = $('#parkFx'); const k = park();
  play('tap');
  for (let i = 0; i < 9; i++) {
    setTimeout(() => {
      if (!fx.isConnected) return;
      const b = document.createElement('button');
      b.className = 'pk-bubble'; b.setAttribute('aria-label', 'Pop the bubble');
      b.style.left = Math.max(4, Math.min(88, SPOT.bubbles[0] - 40 + Math.random() * 56)) + '%';
      b.style.setProperty('--dx', `${Math.round(Math.random() * 60 - 30)}px`);
      b.style.animationDuration = `${4 + Math.random() * 2}s`;
      const sz = 26 + Math.random() * 18; b.style.width = sz + 'px'; b.style.height = sz + 'px';
      b.onclick = (e) => {
        e.stopPropagation();
        const r = b.getBoundingClientRect(); const pr = $('#parkScene').getBoundingClientRect();
        const n = k.pops < POP_HEARTS ? 1 : 0; k.pops += 1; gain(n);
        floatText(((r.left + r.width / 2 - pr.left) / pr.width) * 100, ((r.top - pr.top) / pr.height) * 100, n ? `+1 ${ico('heart')}` : 'pop!');
        b.classList.add('popped'); play('pat');
        setTimeout(() => b.remove(), 250);
        save(); renderParkActions();
      };
      b.addEventListener('animationend', () => b.remove());
      fx.appendChild(b);
    }, i * 450);
  }
  // Everybody bounces after the bubbles.
  walkers.forEach((w, i) => setTimeout(() => { wake(w); w.busy = Date.now() + 2600; moveTo(w, 20 + Math.random() * 60, 64 + Math.random() * 20); setTimeout(() => joy(w), 2400); }, 600 + i * 250));
}

// Picnic: once a day, everyone gathers round the blanket for a snack and a cuddle.
function picnic() {
  if (needPets()) return;
  const k = park(); const t = dayKey();
  const first = k.picnicDay !== t;
  picnicUntil = Date.now() + 15000;
  mark('at the picnic');
  renderPark();
  const n = walkers.length;
  walkers.forEach((w, i) => {
    wake(w); w.busy = Date.now() + 9000;
    const a = Math.PI * (0.15 + (0.7 * i) / Math.max(1, n - 1));
    setTimeout(() => moveTo(w, SPOT.blanket[0] - Math.cos(a) * 20, SPOT.blanket[1] + 2 + Math.sin(a) * 9), i * 150);
    setTimeout(() => joy(w, first ? PICNIC_HEARTS : 0), 2700);
  });
  play('yay');
  if (first) {
    const sunny = parkWeather().id === 'sunny';
    const got = (PICNIC_HEARTS + (sunny ? 1 : 0)) * n;
    k.picnicDay = t; k.picnics = (k.picnics || 0) + 1; gain(got);
    confetti(25);
    setTimeout(() => toast(`Picnic time! ${n > 1 ? `${list(k.pets.map((p) => esc(p.name)))} share` : `${esc(k.pets[0].name)} enjoys`} a basket of snacks on the blanket.${sunny ? ' Perfect picnic weather!' : ''} +${got} ${ico('heart')}`, 4200), 600);
    save();
  } else toast('Another little picnic, just because. The big daily picnic is back tomorrow!');
  setTimeout(() => { if (visible()) renderPark(); }, 15200);
  renderParkActions();
}

// Ducks: toss them some seeds once a day. They paddle over and quack a thank-you.
function feedDucks() {
  mark('feeding the ducks');
  const k = park(); const t = dayKey();
  const sc = $('#parkScene');
  sc.classList.remove('quack'); void sc.offsetWidth; sc.classList.add('quack');
  setTimeout(() => sc.classList.remove('quack'), 3000);
  play('pat');
  walkers.slice(0, 3).forEach((w) => { wake(w); w.busy = Date.now() + 4000; moveTo(w, SPOT.pond[0] + 12 + Math.random() * 14, SPOT.pond[1] + 8 + Math.random() * 6); });
  floatText(SPOT.pond[0], SPOT.pond[1] - 14, 'Quack quack!');
  if (k.duckDay !== t) {
    k.duckDay = t; gain(DUCK_HEARTS);
    setTimeout(() => floatText(SPOT.pond[0], SPOT.pond[1] - 6, `+${DUCK_HEARTS} ${ico('heart')}`), 700);
    save();
  }
  renderParkActions();
}

// ---------- weather in the scene ----------
function weatherFX(wx) {
  if (wx.id === 'rain') return `<div class="pk-cloud c1"></div><div class="pk-cloud c2"></div><div class="pk-rain">${Array.from({ length: 30 }, (_, i) => `<i style="left:${(i * 37) % 100}%;animation-delay:${((i * 0.13) % 1).toFixed(2)}s"></i>`).join('')}</div>
    <div class="pk-puddle" style="left:30%;top:86%"></div><div class="pk-puddle" style="left:66%;top:78%"></div><div class="pk-puddle sm" style="left:82%;top:95%"></div>`;
  if (wx.id === 'snow') return '<div class="pk-cloud c1 snowy"></div><div class="pk-cloud c2 snowy"></div>';
  if (wx.id === 'wind') {
    const bits = { fall: ['🍂', '🍁'], spring: ['🌸', '🍃'], summer: ['🍃', '🌿'], winter: ['❄️', '🍃'] }[wx.sea];
    return `<div class="pk-wind">${Array.from({ length: 10 }, (_, i) => `<i style="top:${10 + ((i * 41) % 80)}%;animation-delay:${(i * 0.7) % 5}s;animation-duration:${4 + (i % 3)}s">${bits[i % 2]}</i>`).join('')}</div><div class="pk-cloud c1 fast"></div>`;
  }
  return wx.sea === 'summer' ? '<div class="pk-haze"></div>' : '<div class="pk-cloud c2 wisp"></div>';
}

// The weather report: today in detail, and a peek at the next few days.
function openWeather() {
  const now = Date.now(); const wx = parkWeather(now); const a = WX_ACT[wx.id];
  const SEA = { winter: 'Winter', spring: 'Spring', summer: 'Summer', fall: 'Fall' };
  const perks = [`<b>${a.icon} ${a.name}:</b> your pets ${a.doing} (once a day, +1 ${ico('heart')} each).`];
  if (wx.id === 'sunny') perks.push(`<b>🧺 Perfect picnic weather:</b> picnics give +1 extra ${ico('heart')} a pet.`);
  if (wx.id === 'rain') perks.push('<b>☂️ Umbrellas out:</b> everyone has a little umbrella today.');
  if (wx.id === 'snow') perks.push('<b>🧣 Bundled up:</b> everyone is wearing a cosy scarf.');
  if (rainbowToday()) perks.push(`<b>🌈 Rainbow:</b> yesterday's rain left a rainbow. Tap it for +${RAINBOW_HEARTS} ${ico('heart')}.`);
  const hol = holiday();
  if (hol) perks.push(`<b>${hol.deco[0]} ${esc(hol.name)}:</b> ${esc(hol.line)}`);
  const days = [1, 2, 3].map((d) => { const t = now + d * DAY_MS; const f = parkWeather(t);
    return `<div class="pk-fc"><small>${new Date(t).toLocaleDateString(undefined, { weekday: 'short' })}</small><span>${f.icon}</span><b>${f.temp}°F</b><small>${esc(f.name)}</small></div>`; }).join('');
  const m = openModal(`<div class="pk-report"><div class="pk-report-top"><span class="pk-report-ico">${wx.icon}</span><div><div class="pk-report-day">${new Date(now).toLocaleDateString(undefined, { weekday: 'long', month: 'long', day: 'numeric' })} · ${SEA[wx.sea]}</div><h2>${esc(wx.name)}</h2><div class="pk-report-temp">${wx.temp}°F <small>high of ${wx.high}°F</small></div></div></div>
    <p style="text-align:center">${esc(wx.line)}</p>
    <div class="swatch-head">In the park today</div><div class="pk-perks">${perks.map((x) => `<p>${x}</p>`).join('')}</div>
    <p class="hint" style="text-align:center">The patio garden has the same weather: ${{ sunny: 'sun-loving flowers may give an extra bloom', rain: 'flowers planted today grow faster', snow: 'flowers planted today grow faster', wind: 'cross-pollination is a little more likely' }[wx.id]}.</p>
    <div class="swatch-head">Coming up</div><div class="pk-forecast">${days}</div>
    <p class="hint" style="text-align:center">The park follows the real seasons: spring from March, summer from June, fall from September and winter from December.</p>
    <div class="btns"><button class="pill go" id="wxOk">Lovely!</button></div></div>`);
  m.querySelector('#wxOk').onclick = closeModal;
}

// Today's weather activity, once a day.
function weatherPlay() {
  if (needPets()) return;
  const k = park(); const t = dayKey(); const wx = parkWeather(); const a = WX_ACT[wx.id];
  const first = k.wxDay !== t;
  mark({ sunny: 'sunbathing', rain: 'jumping in puddles', snow: 'having a snowball fight', wind: 'flying a kite' }[wx.id]);
  const fx = $('#parkFx');
  if (wx.id === 'wind') { const kite = document.createElement('div'); kite.className = 'pk-kite'; kite.textContent = '🪁'; fx.appendChild(kite); setTimeout(() => kite.remove(), 6000); }
  if (wx.id === 'snow') for (let i = 0; i < 6; i++) { const b = document.createElement('div'); b.className = 'pk-snowball'; b.style.left = (15 + Math.random() * 70) + '%'; b.style.top = (68 + Math.random() * 24) + '%'; b.style.animationDelay = (i * 0.25) + 's'; fx.appendChild(b); setTimeout(() => b.remove(), 3200); }
  walkers.forEach((w, i) => {
    wake(w); w.busy = Date.now() + 5000;
    const [x, y] = wx.id === 'rain' ? rand([[30, 86], [66, 78], [82, 95]]) : wx.id === 'sunny' ? [16 + ((i * 17) % 70), 90 + (i % 3) * 3] : [15 + Math.random() * 70, 68 + Math.random() * 26];
    setTimeout(() => moveTo(w, x + (Math.random() * 6 - 3), Math.min(98, y)), i * 200);
    setTimeout(() => { joy(w, first ? 1 : 0); if (wx.id === 'rain') splash(x, y); }, 2500 + i * 200);
  });
  play('yay');
  if (first) {
    k.wxDay = t; gain(walkers.length);
    setTimeout(() => toast(`${a.icon} Your pets ${a.doing}! +${walkers.length} ${ico('heart')}`, 3600), 800);
    save();
  }
  renderParkActions();
}
function splash(x, y) {
  const fx = $('#parkFx'); if (!fx) return;
  const s = document.createElement('div'); s.className = 'pk-splash'; s.style.left = x + '%'; s.style.top = y + '%'; s.textContent = '💦';
  fx.appendChild(s); setTimeout(() => s.remove(), 900);
}

// ---------- a pet's card ----------
export const PAT_HEARTS = 1; // the first pat each day
// Pats every pet out at the park, for the apartment's Pet all button. Returns the hearts earned; the
// caller adds them and saves.
export function patParkPets() {
  const t = dayKey();
  const fresh = park().pets.filter((pp) => pp.patDay !== t);
  fresh.forEach((pp) => { pp.patDay = t; });
  return fresh.length * PAT_HEARTS;
}
export function openParkPet(uid, note = '') {
  const s = G.state; const k = park(); const pp = k.pets.find((x) => x.uid === uid);
  if (!pp) return;
  const sp = findPet(pp.id); const t = dayKey();
  const info = shopInfo(pp);
  const pals = palsOf(pp).map((o) => esc(o.name));
  const kind = sp.kind;
  const aptSlot = petSlots()[kind];
  const aptOk = openKinds().includes(kind);
  const where = pp.from === 'apt' ? 'your apartment' : 'the Pet Shop';
  const m = openModal(`<div class="hero pet-hero pk-hero">${petSVG(sp)}</div><h2>${esc(pp.name)}</h2>
    <p style="text-align:center"><small>${esc(sp.name)}${info && TRAITS[info.trait] ? ` · ${esc(TRAITS[info.trait].name)}` : ''} · came from ${where}</small></p>
    <p class="pet-love ok">${pals.length ? `Park pals with ${list(pals)} ♥` : 'Having a lovely time in the park.'}</p>
    ${note ? `<p class="ps-note">${note}</p>` : ''}
    <div class="pet-care"><button class="pill ${pp.patDay === t ? 'done' : 'go'}" id="pkPat">${pp.patDay === t ? '✋ Patted today' : '✋ Pat'}</button></div>
    <div class="swatch-head">Play together</div>
    <p class="hint" style="text-align:center">${pp.playDay === t ? `${esc(pp.name)} has had a big play today. Toys are still fun!` : 'Pick a toy. The first play each day gives a heart.'}${info && info.favFound ? ` <b>Loves: ${esc((TOYS.find((x) => x.id === info.fav) || { name: 'treats' }).name)}.</b>` : ''}</p>
    <div class="ps-toys">${TOYS.map((x) => `<button class="ps-toy" data-toy="${x.id}"><span>${x.icon}</span>${esc(x.name)}</button>`).join('')}</div>
    <div class="swatch-head">Send home</div>
    <div class="pk-home">
      <button class="pill pink" id="pkToApt" ${aptOk ? '' : 'disabled'}>${ico('stairs')} Apartment${aptOk && aptSlot.id ? `<small>swaps with ${esc(aptSlot.name)}</small>` : aptOk ? '' : `<small>no ${esc(kind)} spot yet</small>`}</button>
      ${s.pshop.opened ? `<button class="pill pink" id="pkToShop" ${fullUp(s) ? 'disabled' : ''}>${ico('paw')} Pet Shop<small>${fullUp(s) ? 'kennels full' : 'as a Resident'}</small></button>` : ''}
    </div>
    <div class="btns"><button class="pill" id="pkClose">Close</button></div>`);
  m.querySelector('#pkClose').onclick = closeModal;
  const w = () => walkers.find((x) => x.pp.uid === uid);
  m.querySelector('#pkPat').onclick = () => {
    if (pp.patDay === t) return;
    pp.patDay = t; gain(PAT_HEARTS); play('pat'); save();
    const x = w(); if (x) { x.el.classList.remove('patted'); void x.el.offsetWidth; x.el.classList.add('patted'); joy(x, PAT_HEARTS); }
    openParkPet(uid, `${esc(pp.name)} rolls over for a belly rub. +${PAT_HEARTS} ${ico('heart')}`);
  };
  m.querySelectorAll('[data-toy]').forEach((b) => { b.onclick = () => {
    const toy = TOYS.find((x) => x.id === b.dataset.toy);
    const first = pp.playDay !== t;
    pp.playDay = t; k.plays = (k.plays || 0) + 1;
    let msg = `${esc(pp.name)} ${rand(['bounces after', 'pounces on', 'happily chases', 'proudly carries'])} the ${esc(toy.name.toLowerCase())}!`;
    let n = first ? 1 : 0;
    // A Pet Shop pet's favourite toy still makes their day, and now you know what it is.
    if (info && info.fav === toy.id) {
      if (!info.favFound) { info.favFound = true; n += 2; msg = `${esc(pp.name)} goes wild for the ${esc(toy.name.toLowerCase())}. You found their favourite!`; } else msg = `${esc(pp.name)} adores the ${esc(toy.name.toLowerCase())}!`;
    }
    gain(n); play(n > 1 ? 'yay' : 'pat'); save();
    const x = w(); if (x) { wake(x); x.busy = Date.now() + 3000; moveTo(x, Math.max(10, Math.min(90, x.pp._x + (Math.random() < 0.5 ? -18 : 18))), x.pp._y); setTimeout(() => joy(x, n), 2300); }
    openParkPet(uid, `${toy.icon} ${msg}${n ? ` +${n} ${ico('heart')}` : ''}`);
  }; });
  const ta = m.querySelector('#pkToApt');
  if (ta) ta.onclick = () => { const r = toApartment(uid); if (!r) return; closeModal(); toast(`${esc(pp.name)} went home to your apartment!${r.swapped ? ` ${esc(r.swapped.name)} came out to play in the park.` : ''}`, 3600); };
  const ts = m.querySelector('#pkToShop');
  if (ts) ts.onclick = () => { if (!toShop(uid)) return; closeModal(); toast(`${esc(pp.name)} trotted back to the Pet Shop as a Resident. ⌂`); };
}

// ---------- beds ----------
function placeBed(id) {
  const s = G.state; const k = park();
  const free = (s.apartment.owned[id] || 0) - s.apartment.placed.filter((p) => p.id === id).length - k.beds.filter((b) => b.id === id).length - Object.values(s.apartment.layouts || {}).flat().filter((p) => p.id === id).length;
  if (free <= 0) return;
  let x = 50, best = -1;
  for (const cx of [30, 70, 50, 18, 82, 40, 60]) {
    const gap = Math.min(100, ...k.beds.map((b) => Math.abs(b.x - cx)));
    if (gap > best + 4) { best = gap; x = cx; }
  }
  const b = { uid: k.nextUid++, id, x, y: NAP_Y[k.beds.length % NAP_Y.length], flip: false };
  k.beds.push(b);
  selectedBed = b.uid;
  play('tap');
  save(); changed('park'); changed('apartment');
}
function storeBed(uid) {
  const k = park();
  k.beds = k.beds.filter((b) => b.uid !== uid);
  walkers.forEach((w) => { if (w.bed && w.bed.uid === uid) wake(w); });
  selectedBed = null;
  save(); changed('park'); changed('apartment');
}
function bedDown(e) {
  const el = e.target.closest('.pk-bed'); if (!el) return;
  e.preventDefault(); e.stopPropagation();
  const b = park().beds.find((x) => x.uid === +el.dataset.bed); if (!b) return;
  selectedBed = b.uid;
  $$('.pk-bed').forEach((x) => x.classList.toggle('selected', x === el));
  $('#parkBedTools').classList.remove('hidden');
  drag = { b, el, rect: $('#parkScene').getBoundingClientRect(), sx: e.clientX, sy: e.clientY, ox: b.x, oy: b.y };
  el.setPointerCapture?.(e.pointerId);
}
function bedMove(e) {
  if (!drag) return;
  const { b, el, rect } = drag;
  b.x = Math.round(Math.max(6, Math.min(94, drag.ox + ((e.clientX - drag.sx) / rect.width) * 100)) * 2) / 2;
  b.y = Math.round(Math.max(64, Math.min(99, drag.oy + ((e.clientY - drag.sy) / rect.height) * 100)) * 2) / 2;
  el.style.left = b.x + '%'; el.style.top = b.y + '%'; el.style.zIndex = String(20 + Math.round(b.y * 2));
}
function bedUp() { if (!drag) return; drag = null; save(); }

// ---------- rainbows ----------
// The day after a rainy day, a rainbow hangs over the park. Tap it once for a little bonus.
const RAINBOW_HEARTS = 5;
export const rainbowToday = (t = Date.now()) => parkWeather(t - DAY_MS).id === 'rain' && parkWeather(t).id !== 'rain';
const RAINBOW = `<svg viewBox="0 0 200 100">${['#ff8fa3', '#ffc36b', '#ffe97a', '#9fe0a0', '#8fd0ee', '#c9a7ff'].map((c, i) => `<path d="M${10 + i * 8} 100 A${90 - i * 8} ${90 - i * 8} 0 0 1 ${190 - i * 8} 100" fill="none" stroke="${c}" stroke-width="8" opacity=".85"/>`).join('')}</svg>`;
function skyExtras(wx, sea, dp) {
  let h = '';
  if (rainbowToday()) h += `<button class="pk-rainbow ${park().rainbowDay === dayKey() ? 'done' : ''}" aria-label="A rainbow! Tap it">${RAINBOW}</button>`;
  // Summer evenings: fireflies drift over the grass.
  if (sea === 'summer' && (dp === 'dusk' || dp === 'night')) h += `<div class="pk-fireflies">${Array.from({ length: 12 }, (_, i) => `<i style="left:${(i * 29) % 94 + 3}%;top:${50 + (i * 17) % 44}%;animation-delay:${(i * 0.45) % 4}s"></i>`).join('')}</div>`;
  const hol = holiday();
  if (hol && hol.id === 'july4' && (dp === 'dusk' || dp === 'night')) h += `<div class="pk-fireworks">${['#ff6f8a', '#8fd0ee', '#fff3b0'].map((c, i) => `<i style="left:${25 + i * 25}%;top:${10 + (i % 2) * 12}%;--c:${c};animation-delay:${i * 0.8}s"></i>`).join('')}</div>`;
  if (hol) h += `<div class="pk-bunting">${Array.from({ length: 9 }, (_, i) => `<span>${hol.flags[i % hol.flags.length]}</span>`).join('')}</div>`;
  return h;
}
function tapRainbow() {
  const k = park(); const t = dayKey();
  if (k.rainbowDay === t) { toast('🌈 Still shining. Rainbows always make the pets happy.'); return; }
  k.rainbowDay = t; gain(RAINBOW_HEARTS);
  play('yay'); confetti(30);
  walkers.forEach((w) => joy(w));
  toast(`🌈 A rainbow after the rain! Everyone stops to look. +${RAINBOW_HEARTS} ${ico('heart')}`);
  save(); renderPark();
}

// ---------- holidays ----------
// US holidays decorate the park by the real date. Tap the decorations once a day for some holiday cheer.
const HOLIDAYS = [
  { id: 'newyear', name: 'New Year', from: [1, 1], to: [1, 3], deco: ['🎉', '🥳', '🎊'], flags: ['🎊', '✨'], line: 'Happy New Year! Party hats for everyone.' },
  { id: 'valentine', name: "Valentine's Day", from: [2, 7], to: [2, 14], deco: ['💝', '🌹', '💌'], flags: ['💗', '💕'], line: 'Love is in the air. The pets are extra cuddly.' },
  { id: 'stpat', name: "St. Patrick's Day", from: [3, 14], to: [3, 17], deco: ['🍀', '☘️', '🪙'], flags: ['☘️', '🍀'], line: 'Lucky clovers all over the grass.' },
  { id: 'egghunt', name: 'Spring egg hunt', from: [4, 1], to: [4, 21], deco: ['🐰', '🧺', '🌷'], flags: ['🌷', '🐣'], line: 'Eggs are hidden around the park. Find them all for a heart each!', eggs: true },
  { id: 'july4', name: 'Fourth of July', from: [6, 28], to: [7, 4], deco: ['🇺🇸', '🍉', '🌭'], flags: ['🇺🇸', '⭐'], line: 'Picnics, watermelon and fireworks in the evening.' },
  { id: 'halloween', name: 'Halloween', from: [10, 15], to: [10, 31], deco: ['🎃', '👻', '🍬'], flags: ['🦇', '🎃'], line: 'Pumpkins glow and the bats come out. Spooky but cosy!' },
  { id: 'thanks', name: 'Thanksgiving', from: [11, 20], to: [11, 30], deco: ['🦃', '🥧', '🌽'], flags: ['🍂', '🍁'], line: 'A harvest feast. Everybody is thankful for snacks.' },
  { id: 'winterhol', name: 'Winter holidays', from: [12, 1], to: [12, 31], deco: ['🎄', '🎁', '🕯️'], flags: ['🎄', '❄️'], line: 'A tree with presents underneath. Tap the presents once a day!' },
];
export function holiday(t = Date.now()) {
  const d = new Date(t); const md = (d.getMonth() + 1) * 100 + d.getDate();
  return HOLIDAYS.find((h) => md >= h.from[0] * 100 + h.from[1] && md <= h.to[0] * 100 + h.to[1]) || null;
}
const HOL_HEARTS = 3;
const EGG_SPOTS = [[14, 70], [30, 97], [46, 68], [62, 90], [84, 76], [24, 84], [72, 70], [90, 95]];
function holidayHTML(dp) {
  const hol = holiday(); if (!hol) return '';
  const k = park();
  let h = `<button class="pk-thing pk-hol pk-hol-${hol.id} ${k.holDay === dayKey() ? '' : 'ready'} ${dp === 'night' || dp === 'dusk' ? 'glow' : ''}" style="left:36%;top:54%;z-index:130" aria-label="${esc(hol.name)} decorations"><span class="h1">${hol.deco[0]}</span><span class="h2">${hol.deco[1]}</span><span class="h3">${hol.deco[2]}</span></button>`;
  if (hol.eggs) {
    const found = k.eggs.day === dayKey() ? k.eggs.found || [] : [];
    const start = hashDay(Date.now(), 'eggs') % EGG_SPOTS.length;
    for (let i = 0; i < 5; i++) if (!found.includes(i)) { const [x, y] = EGG_SPOTS[(start + i * 3) % EGG_SPOTS.length]; h += `<button class="pk-thing pk-egg" data-egg="${i}" style="left:${x}%;top:${y}%;z-index:${20 + y * 2}" aria-label="A hidden egg">🥚</button>`; }
  }
  return h;
}
function holidayCheer() {
  const hol = holiday(); if (!hol) return;
  const k = park(); const t = dayKey();
  const xmas = hol.id === 'winterhol' && new Date().getDate() === 25;
  walkers.forEach((w, i) => { wake(w); w.busy = Date.now() + 3500; setTimeout(() => moveTo(w, 26 + ((i * 9) % 22), 62 + (i % 3) * 4), i * 150); setTimeout(() => joy(w), 2500); });
  if (k.holDay === t) { toast(`${hol.deco[0]} ${esc(hol.line)}`); return; }
  const n = xmas ? 10 : HOL_HEARTS;
  k.holDay = t; gain(n); mark(`celebrating ${hol.name}`);
  play('yay'); confetti(30);
  toast(`${hol.deco[1]} ${xmas ? 'Merry Christmas! A special present for you.' : `Happy ${esc(hol.name)}!`} +${n} ${ico('heart')}`, 3600);
  save(); renderPark();
}
function findEgg(i) {
  const k = park(); const t = dayKey();
  if (k.eggs.day !== t) k.eggs = { day: t, found: [] };
  if (k.eggs.found.includes(i)) return;
  k.eggs.found.push(i); gain(1); play('pat');
  const el = $(`.pk-egg[data-egg="${i}"]`);
  if (el) floatText(parseFloat(el.style.left), parseFloat(el.style.top) - 6, `+1 ${ico('heart')}`);
  toast(k.eggs.found.length >= 5 ? '🐣 You found every egg! Come back tomorrow for a new hunt.' : `🥚 Found an egg! ${5 - k.eggs.found.length} more hidden around the park.`);
  save(); setTimeout(() => { if (visible()) renderPark(); }, 400);
}

// ---------- seasonal visitors ----------
// Little wild visitors wander through now and then. Tap one to say hello (hearts for the first 3 a day).
const VISITORS = {
  spring: [{ id: 'ducklings', icon: '🐥🐥🐥', name: 'a line of ducklings', say: 'waddle past in a wobbly line' }, { id: 'bunny', icon: '🐇', name: 'a wild bunny', say: 'hops by and twitches its nose' }, { id: 'butterfly', icon: '🦋', name: 'a butterfly', say: 'flutters over the flowers' }],
  summer: [{ id: 'butterfly', icon: '🦋', name: 'a butterfly', say: 'flutters over the flowers' }, { id: 'ladybug', icon: '🐞', name: 'a ladybug', say: 'lands on a blade of grass' }, { id: 'frog', icon: '🐸', name: 'a little frog', say: 'hops by going ribbit' }],
  fall: [{ id: 'hedgehog', icon: '🦔', name: 'a hedgehog', say: 'snuffles through the leaves' }, { id: 'squirrel', icon: '🐿️', name: 'a squirrel', say: 'scampers past with an acorn' }, { id: 'goose', icon: '🪿', name: 'a goose', say: 'honks hello on its way south' }],
  winter: [{ id: 'cardinal', icon: '🐦', name: 'a cardinal', say: 'hops along the fence', red: true }, { id: 'snowbunny', icon: '🐇', name: 'a snowshoe bunny', say: 'bounds through the snow' }, { id: 'deer', icon: '🦌', name: 'a deer', say: 'tiptoes by the trees' }],
  night: [{ id: 'owl', icon: '🦉', name: 'an owl', say: 'hoots softly from the trees' }, { id: 'firefly', icon: '✨', name: 'a firefly', say: 'blinks hello', summer: true }],
};
const ALL_VISITORS = [...new Map(Object.values(VISITORS).flat().map((v) => [v.id, v])).values()];
const VISIT_HEARTS = 3;
let visitor = null; let visitT = 0;
function scheduleVisitor(ms = 40000 + Math.random() * 50000) { clearTimeout(visitT); visitT = setTimeout(spawnVisitor, ms); }
function spawnVisitor() {
  if (!visible() || visitor || !$('#parkFx')) { scheduleVisitor(); return; }
  const now = new Date(); const sea = season(now); const dp = daypart(now);
  let pool = VISITORS[sea];
  if (dp === 'night' || dp === 'dusk') pool = [...pool.slice(0, 1), ...VISITORS.night.filter((v) => !v.summer || sea === 'summer')];
  const v = rand(pool);
  const ltr = Math.random() < 0.5; const y = 64 + Math.random() * 30;
  const el = document.createElement('button');
  el.className = `pk-visitor ${ltr ? '' : 'rtl'} ${v.red ? 'red' : ''} ${v.id}`;
  el.setAttribute('aria-label', `${v.name}! Tap to say hello`);
  el.textContent = v.icon;
  el.style.left = ltr ? '-12%' : '108%'; el.style.top = y + '%'; el.style.zIndex = String(20 + Math.round(y * 2));
  $('#parkFx').appendChild(el);
  visitor = { v, el };
  requestAnimationFrame(() => requestAnimationFrame(() => { el.style.left = ltr ? '108%' : '-12%'; }));
  setTimeout(() => { el.remove(); if (visitor && visitor.el === el) visitor = null; scheduleVisitor(); }, 16500);
}
function greetVisitor() {
  if (!visitor || visitor.greeted) return;
  const { v, el } = visitor; visitor.greeted = true;
  const k = park(); const t = dayKey();
  if (k.vDay !== t) { k.vDay = t; k.vHearts = 0; }
  const n = k.vHearts < VISIT_HEARTS ? 1 : 0; k.vHearts += n;
  const fresh = !k.met[v.id];
  k.met[v.id] = (k.met[v.id] || 0) + 1;
  gain(n + (fresh ? 2 : 0)); play('pat');
  el.classList.add('hi');
  const w = walkers.length ? rand(walkers) : null;
  if (w) { wake(w); w.busy = Date.now() + 3000; moveTo(w, Math.max(8, Math.min(92, parseFloat(getComputedStyle(el).left) / $('#parkScene').clientWidth * 100)), parseFloat(el.style.top)); setTimeout(() => joy(w), 2300); }
  const total = n + (fresh ? 2 : 0);
  toast(`${v.icon} ${fresh ? 'New visitor! ' : ''}${v.name[0].toUpperCase() + v.name.slice(1)} ${v.say}.${w ? ` ${esc(w.pp.name)} says hello.` : ''}${total ? ` +${total} ${ico('heart')}` : ''}`, 3600);
  save();
}

// ---------- the photo album ----------
// Snap a photo of the park. The album keeps your favourite moments: who was there, the weather,
// the season, any holiday and what everyone was up to.
const ALBUM_MAX = 30;
const SNAP_HEARTS = 2;
let lastAct = { label: '', until: 0 };
function mark(label) { lastAct = { label, until: Date.now() + 20000 }; }
function snapshot() {
  const k = park(); const t = dayKey(); const now = new Date();
  if (!k.pets.length) { needPets(); return; }
  const sc = $('#parkScene');
  sc.classList.remove('flash'); void sc.offsetWidth; sc.classList.add('flash');
  play('tap');
  const wx = parkWeather(); const hol = holiday();
  const photo = { t: Date.now(), pets: k.pets.slice(0, 6).map((p) => ({ id: p.id, name: p.name })), wx: wx.id, wxName: wx.name, wxIcon: wx.icon, sea: season(now), dp: daypart(now), hol: hol ? hol.id : '', act: lastAct.until > Date.now() ? lastAct.label : '', visitor: visitor ? visitor.v.id : '', rainbow: rainbowToday() };
  k.album.push(photo);
  if (k.album.length > ALBUM_MAX) k.album.splice(0, k.album.length - ALBUM_MAX);
  k.snaps = (k.snaps || 0) + 1;
  const first = k.snapDay !== t; k.snapDay = t;
  if (first) gain(SNAP_HEARTS);
  walkers.forEach((w) => joy(w));
  save(); renderParkActions();
  toast(`📷 Say cheese! ${esc(caption(photo))}${first ? ` +${SNAP_HEARTS} ${ico('heart')}` : ''}`, 3600);
  if (tab === 'album') renderParkPanel();
}
function caption(ph) {
  const names = ph.pets.map((p) => p.name);
  const who = names.length > 3 ? `${names.slice(0, 3).join(', ')} and friends` : list(names);
  const hol = HOLIDAYS.find((h) => h.id === ph.hol);
  const what = ph.act ? ` ${ph.act}` : ph.wx === 'snow' ? ' on a snow day' : ph.wx === 'rain' ? ' in the rain' : ph.wx === 'wind' ? ' on a windy day' : ' in the sunshine';
  const v = ph.visitor ? ALL_VISITORS.find((x) => x.id === ph.visitor) : null;
  return `${who}${what}${hol ? ` for ${hol.name}` : ''}${v ? `, with ${v.name}` : ''}${ph.rainbow ? ' under a rainbow' : ''}.`;
}
function photoHTML(ph, big = false) {
  const hol = HOLIDAYS.find((h) => h.id === ph.hol);
  const v = ph.visitor ? ALL_VISITORS.find((x) => x.id === ph.visitor) : null;
  const fx = ph.wx === 'rain' ? '<div class="pk-rain">' + Array.from({ length: 10 }, (_, i) => `<i style="left:${i * 10}%;animation-delay:${(i * 0.17) % 1}s"></i>`).join('') + '</div>' : ph.wx === 'snow' ? '<div class="pk-snow">' + Array.from({ length: 10 }, (_, i) => `<i style="left:${i * 10}%;animation-delay:${i * 0.5}s"></i>`).join('') + '</div>' : '';
  return `<div class="pk-photo ${big ? 'big' : ''} sea-${ph.sea} dp-${ph.dp} wx-${ph.wx}"><div class="pk-sky"><span class="pk-sun"></span></div><div class="pk-grass"></div>${ph.rainbow ? `<div class="ph-rainbow">${RAINBOW}</div>` : ''}${fx}
    ${hol ? `<span class="ph-hol">${hol.deco[0]}</span>` : ''}${v ? `<span class="ph-visitor ${v.red ? 'red' : ''}">${v.icon}</span>` : ''}<span class="ph-wx">${ph.wxIcon}</span>
    <div class="ph-pets">${ph.pets.map((p) => `<span>${petSVG(findPet(p.id))}</span>`).join('')}</div></div>`;
}
const photoDate = (t) => new Date(t).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' });
function albumHTML() {
  const k = park();
  let html = `<p class="hint">Tap <b>Snapshot</b> to take a photo of the park. Photos remember who was there, the weather, the season, any holiday and what everyone was up to. The first photo each day gives ${SNAP_HEARTS} hearts. The album keeps your newest ${ALBUM_MAX} photos.</p>`;
  html += k.album.length ? `<div class="pk-album">${k.album.slice().reverse().map((ph) => `<button class="pk-polaroid" data-pkphoto="${ph.t}">${photoHTML(ph)}<small>${photoDate(ph.t)}</small></button>`).join('')}</div>`
    : `<div class="fs-emptybox"><div class="fs-empty-emoji">📷</div><b>No photos yet.</b><p>Take a snapshot while your pets play. Try one at a picnic, on a snow day or with a visitor!</p></div>`;
  const met = ALL_VISITORS.filter((v) => k.met[v.id]);
  html += `<div class="swatch-head">Visitors spotted <small>${met.length}/${ALL_VISITORS.length}</small></div><p class="hint">Wild visitors pass through the park, and they change with the seasons and the time of day. Tap one to say hello. Each new kind gives 2 bonus hearts.</p>
    <div class="pk-visitors">${ALL_VISITORS.map((v) => `<div class="pk-vcard ${k.met[v.id] ? '' : 'unmet'}"><span class="${v.red ? 'red' : ''}">${k.met[v.id] ? v.icon : '?'}</span><small>${k.met[v.id] ? `${esc(v.name.replace(/^an? /, ''))} ×${k.met[v.id]}` : '???'}</small></div>`).join('')}</div>`;
  return html;
}
function openPhoto(t) {
  const k = park(); const ph = k.album.find((x) => x.t === t); if (!ph) return;
  const m = openModal(`<div class="pk-polaroid big">${photoHTML(ph, true)}<p class="ph-cap">${esc(caption(ph))}</p><small>${photoDate(ph.t)} · ${esc(ph.wxName)}</small></div>
    <div class="btns"><button class="pill" id="phDel">Remove photo</button><button class="pill go" id="phOk">Close</button></div>`);
  m.querySelector('#phOk').onclick = closeModal;
  m.querySelector('#phDel').onclick = () => { k.album = k.album.filter((x) => x !== ph); save(); closeModal(); renderParkPanel(); toast('Photo removed from the album.'); };
}

// ---------- panel ----------
let tab = 'pets';
const rowArt = (id) => `<div class="thumb">${petSVG(findPet(id))}</div>`;
export function renderParkPanel() {
  const s = G.state; const k = park(); const now = Date.now();
  $$('#parkTabs .tab').forEach((t) => t.classList.toggle('active', t.dataset.pktab === tab));
  let html = '';
  if (tab === 'pets') {
    const full = roomLeft() <= 0;
    html += `<div class="fs-today"><span>In the park: <b>${k.pets.length}/${parkCap()}</b></span><span>Toy basket: <b>${Math.floor(k.basket)}/${basketCapAt(k.up.basket || 0)}</b> ${ico('heart')}</span></div>`;
    html += `<p class="hint">Bring any pet you've adopted out to the park, and send them home whenever you like. It's a handy way to make room in your apartment or the Pet Shop. Pets in the park fill the toy basket with hearts while they play.</p>`;
    html += `<div class="swatch-head">Playing in the park</div>`;
    html += k.pets.length ? k.pets.map((pp) => { const pals = palsOf(pp, now);
      return `<div class="row ps-row">${rowArt(pp.id)}<div class="grow"><div class="name">${esc(pp.name)} <small>${esc(findPet(pp.id).name)}</small></div><div class="sub">From ${pp.from === 'apt' ? 'your apartment' : 'the Pet Shop'}${pals.length ? ` · pals with ${list(pals.map((o) => esc(o.name)))}` : ''}</div></div>
        <div class="ps-btns"><button class="buy" data-pkvisit="${pp.uid}">Play</button><button class="buy pink" data-pkapt="${pp.uid}" ${openKinds().includes(findPet(pp.id).kind) ? '' : 'disabled'}>To apartment</button>${s.pshop.opened ? `<button class="buy" data-pkshop="${pp.uid}" ${fullUp(s) ? 'disabled' : ''}>${fullUp(s) ? 'Shop full' : 'To Pet Shop'}</button>` : ''}</div></div>`; }).join('')
      : `<div class="fs-emptybox"><div class="fs-empty-emoji">🌳</div><b>The park is quiet.</b><p>Bring a pet out to play from the lists below.</p></div>`;
    const apt = myPets();
    html += `<div class="swatch-head">In your apartment</div>`;
    html += apt.length ? apt.map(({ kind, p, st }) => `<div class="row ps-row"><div class="thumb">${petSVG(p)}</div><div class="grow"><div class="name">${esc(st.name)} <small>${esc(p.name)}</small></div><div class="sub">Lives upstairs</div></div>
      <div class="ps-btns"><button class="buy pink" data-pkfromapt="${kind}" ${full ? 'disabled' : ''}>${full ? 'Park full' : 'Bring to park'}</button></div></div>`).join('')
      : `<p class="hint">No pets upstairs right now.</p>`;
    if (s.pshop.opened) {
      const res = s.pshop.pets.filter((x) => x.res);
      const waiting = s.pshop.pets.length - res.length;
      html += `<div class="swatch-head">Pet Shop residents</div>`;
      html += res.length ? res.map((x) => `<div class="row ps-row">${rowArt(x.id)}<div class="grow"><div class="name">${esc(x.name)} <small>${esc(findPet(x.id).name)}${TRAITS[x.trait] ? ` · ${esc(TRAITS[x.trait].name)}` : ''}</small></div><div class="sub">Lives at the Pet Shop</div></div>
        <div class="ps-btns"><button class="buy pink" data-pkfromshop="${x.uid}" ${full ? 'disabled' : ''}>${full ? 'Park full' : 'Bring to park'}</button></div></div>`).join('')
        : `<p class="hint">No residents at the Pet Shop right now.</p>`;
      if (waiting) html += `<p class="hint">${waiting} pet${waiting === 1 ? ' is' : 's are'} waiting for a family at the Pet Shop. Tap <b>Keep</b> on one there to make it a Resident, then it can visit the park too.</p>`;
    }
  } else if (tab === 'album') {
    html += albumHTML();
  } else if (tab === 'beds') {
    const ids = [...BED_IDS].filter((id) => FURNITURE.find((f) => f.id === id));
    const inStore = ids.filter((id) => (s.apartment.owned[id] || 0) - s.apartment.placed.filter((p) => p.id === id).length - k.beds.filter((b) => b.id === id).length - Object.values(s.apartment.layouts || {}).flat().filter((p) => p.id === id).length > 0);
    html += `<p class="hint">Put pet beds out on the grass and your pets will curl up in them for naps. Beds come from your apartment Storage. Drag a bed to move it, and tap it to flip it or put it away. To use a bed that's upstairs, put it away there first.</p>`;
    html += inStore.length ? `<div class="cat-grid tray">${inStore.map((id) => { const f = FURNITURE.find((x) => x.id === id); const n = (s.apartment.owned[id] || 0) - s.apartment.placed.filter((p) => p.id === id).length - k.beds.filter((b) => b.id === id).length - Object.values(s.apartment.layouts || {}).flat().filter((p) => p.id === id).length;
      return `<button class="cat" data-pkbed="${id}"><div class="tthumb">${furnitureSVG(id, COWS)}</div>${esc(f.name)}${n > 1 ? ` <b>x${n}</b>` : ''}</button>`; }).join('')}</div>`
      : `<div class="fs-emptybox"><div class="fs-empty-emoji">🛏️</div><b>No pet beds in Storage.</b><p>Buy pet beds upstairs in the furniture <b>Shop</b> under <b>Pets</b>, or put one away in the apartment to bring it here.</p></div>`;
    if (k.beds.length) html += `<div class="swatch-head">In the park</div><div class="cat-grid tray">${k.beds.map((b) => { const f = FURNITURE.find((x) => x.id === b.id) || { name: b.id };
      return `<button class="cat" data-pkstore="${b.uid}"><div class="tthumb">${furnitureSVG(b.id, COWS)}</div>${esc(f.name)}<br><small>Put away</small></button>`; }).join('')}</div>`;
  } else {
    html += `<div class="swatch-head">Park features</div><p class="hint">Bought once with hearts. Each one adds something new to do.</p>`;
    html += FEATURES.map((f) => `<div class="row"><div class="grow"><div class="name">${esc(f.name)}</div><div class="sub">${esc(f.what)}</div></div>${has(f.id) ? '<button class="buy" disabled>Built</button>' : `<button class="buy pink" data-pkfeat="${f.id}" ${s.hearts < f.hearts ? 'disabled' : ''}>${ico('heart')} ${f.hearts}</button>`}</div>`).join('');
    html += `<div class="swatch-head">Upgrades</div>`;
    html += PARK_UPS.map((u) => { const l = k.up[u.id] || 0; const c = upCost(u, l);
      return `<div class="row"><div class="grow"><div class="name">${esc(u.name)} <small>Lv ${l}/${u.max}</small></div><div class="sub">${esc(u.what(l))}${l < u.max ? ` &rarr; ${esc(u.what(l + 1))}` : ''}</div></div>
        ${l >= u.max ? '<button class="buy" disabled>Max</button>' : `<button class="buy pink" data-pkup="${u.id}" data-cost="${c}" ${s.money < c ? 'disabled' : ''}>${money(c)}</button>`}</div>`; }).join('');
    html += `<p class="hint">The park changes with the seasons and the time of day. ${{ winter: 'Right now it is winter: look out for the snowman!', spring: 'Right now it is spring: the trees are in blossom.', summer: 'Right now it is summer: sunflowers everywhere.', fall: 'Right now it is fall: there is a big pile of leaves.' }[season()]}</p>`;
  }
  $('#parkPanel').innerHTML = html;
  fillIcons($('#parkPanel'));
}

function buyFeature(id) {
  const s = G.state; const f = FEATURES.find((x) => x.id === id);
  if (!f || has(id) || s.hearts < f.hearts) return;
  s.hearts -= f.hearts; park().feat[id] = true;
  play('yay'); confetti(40);
  save(); changed('hearts'); changed('park');
  toast(`The ${esc(f.name.toLowerCase())} is ready in the park!`);
}
function buyUp(id) {
  const s = G.state; const k = park(); const u = PARK_UPS.find((x) => x.id === id); const l = k.up[id] || 0;
  if (!u || l >= u.max || s.money < upCost(u, l)) return;
  fillBasket();
  s.money -= upCost(u, l); k.up[id] = l + 1;
  play('yay');
  save(); changed('money'); changed('park');
}

// The seasonal corner: tap the snowman, the leaf pile or the flowers.
function pokeSeasonal() {
  const sea = season();
  const w = walkers.length ? rand(walkers) : null;
  if (w) { wake(w); w.busy = Date.now() + 3500; moveTo(w, SPOT.seasonal[0] - 6, SPOT.seasonal[1] + 4); setTimeout(() => joy(w), 2400); }
  const name = w ? esc(w.pp.name) : 'Somebody';
  toast({ winter: `${name} gives the snowman a sniff and gets a snowy nose!`, fall: `${name} leaps into the leaf pile. Crunch crunch!`, spring: `${name} sniffs the tulips and sneezes. Bless you!`, summer: `${name} naps in the shade of the sunflowers.` }[sea]);
  const el = $('.pk-seasonal'); if (el) { el.classList.remove('boing'); void el.offsetWidth; el.classList.add('boing'); }
  play('tap');
}

export function bindPark() {
  $('#parkPanel').addEventListener('click', (e) => {
    const b = e.target.closest('button'); if (!b || b.disabled) return;
    const d = b.dataset;
    if (d.pkvisit) openParkPet(+d.pkvisit);
    else if (d.pkapt) { const pp = park().pets.find((x) => x.uid === +d.pkapt); const r = toApartment(+d.pkapt); if (r) toast(`${esc(pp.name)} went home to your apartment!${r.swapped ? ` ${esc(r.swapped.name)} came out to play in the park.` : ''}`, 3600); }
    else if (d.pkshop) { const pp = park().pets.find((x) => x.uid === +d.pkshop); if (toShop(+d.pkshop)) toast(`${esc(pp.name)} trotted back to the Pet Shop. ⌂`); }
    else if (d.pkfromapt) { const n = petSlots()[d.pkfromapt].name; if (fromApartment(d.pkfromapt)) toast(`${esc(n)} bounded out to the park!`); }
    else if (d.pkfromshop) { const x = G.state.pshop.pets.find((q) => q.uid === +d.pkfromshop); if (x && fromShop(x.uid)) toast(`${esc(x.name)} came to play in the park!`); }
    else if (d.pkbed) placeBed(d.pkbed);
    else if (d.pkstore) storeBed(+d.pkstore);
    else if (d.pkfeat) buyFeature(d.pkfeat);
    else if (d.pkup) buyUp(d.pkup);
    else if (d.pkphoto) openPhoto(+d.pkphoto);
  });
  $$('#parkTabs .tab').forEach((t) => t.addEventListener('click', () => { tab = t.dataset.pktab; renderParkPanel(); $('#parkPanel').scrollTop = 0; }));
  $('#parkActions').addEventListener('click', (e) => {
    const b = e.target.closest('[data-pk]'); if (!b) return;
    ({ snap: snapshot, weather: weatherPlay, fetch: throwBall, picnic, bubbles: blowBubbles, ducks: feedDucks, fish: () => openFishing(renderParkActions) })[b.dataset.pk]();
  });
  const sc = $('#parkScene');
  sc.addEventListener('pointerdown', (e) => {
    if (e.target.closest('.pk-bed')) { bedDown(e); return; }
    if (e.target.closest('.park-walker, .pk-tools, button')) return;
    if (selectedBed) { selectedBed = null; renderBeds(); }
  });
  sc.addEventListener('click', (e) => {
    if (e.target.closest('#parkWx')) { openWeather(); return; }
    if (e.target.closest('.pk-rainbow')) { tapRainbow(); return; }
    if (e.target.closest('.pk-egg')) { findEgg(+e.target.closest('.pk-egg').dataset.egg); return; }
    if (e.target.closest('.pk-hol')) { holidayCheer(); return; }
    if (e.target.closest('.pk-visitor')) { greetVisitor(); return; }
    if (e.target.closest('#pkBasket')) { emptyBasket(); return; }
    if (e.target.closest('.pk-seasonal')) { pokeSeasonal(); return; }
    if (e.target.closest('.pk-pond') && has('pond')) { feedDucks(); return; }
    if (e.target.closest('.pk-machine')) blowBubbles();
  });
  window.addEventListener('pointermove', bedMove);
  window.addEventListener('pointerup', bedUp);
  window.addEventListener('pointercancel', bedUp);
  $('#pkFlip').addEventListener('click', () => { const b = park().beds.find((x) => x.uid === selectedBed); if (b) { b.flip = !b.flip; save(); renderBeds(); } });
  $('#pkStore').addEventListener('click', () => { if (selectedBed) storeBed(selectedBed); });
  $('#pkDone').addEventListener('click', () => { selectedBed = null; renderBeds(); });
  // Keep the toy basket count fresh while you watch.
  setInterval(() => {
    if (!visible()) return;
    const before = park().basket; fillBasket();
    if (Math.floor(before) !== Math.floor(park().basket)) renderPark();
  }, 15000);
}
