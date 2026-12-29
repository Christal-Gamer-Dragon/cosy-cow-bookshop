// The Pet Shop: a little rescue and adoption centre two doors down, next to the Flower Shop.
// Strays turn up at the door (a few a day), you choose whether to take them in, and they grow
// happier the longer they stay. Now and then a cow falls in love with one and adopts it.
// Pets you want to keep become Residents, and a Resident can move up to the apartment.
// Nothing ever goes wrong here: no fail states, no timers to beat, and a capacity limit so it
// never gets busy.
import { giveTokens } from './festcal.js?v=202612290234';
import { G, save, changed, earn, dayKey, E } from './game.js?v=202612290234';
import { COWS } from './data.js?v=202612290234';
import { FLOWER_COWS, friendLvl } from './flowershop.js?v=202612290234';
import { PETS, petSVG, TREATS, treatSVG } from './pets.js?v=202612290234';
import { FURNITURE } from './data.js?v=202612290234';
import { F2 } from './furniture2.js?v=202612290234';
import { petSlots, CARE_KINDS, buyTreat } from './petlife.js?v=202612290234';
import { cowSVG } from './art.js?v=202612290234';
import { kennelSVG, ROOM_LAYOUTS, KENNEL_LOOKS, deskSVG, PAW, PAW_RUG, RARE_REWARDS, REWARD_FURNITURE, REWARD_ART } from './petshopart.js?v=202612290234';
import { $, esc, money, toast, openModal, closeModal, confetti, ico, modalOpen } from './ui.js?v=202612290234';
import { play } from './audio.js?v=202612290234';

// ---------- unlocking ----------
export const UNLOCK_AT = 5;        // flowers sold in the Flower Shop (all time, fshop.sold)
export const TEASE_AT = 3;
export const flowersSold = (s = G.state) => (s.fshop && s.fshop.sold) || 0;

// Called on load and every second. Existing saves that already sold 5+ flowers unlock right away.
export function checkPetUnlock() {
  const s = G.state; const p = s.pshop;
  if (!p.unlocked && flowersSold(s) >= UNLOCK_AT) { p.unlocked = true; save(); }
  renderPetArrow();
  // A gentle announcement, once, when nothing else is on screen.
  if (p.unlocked && !p.announced && s.settings.tourDone && !modalOpen() && !document.querySelector('.stack-wrap, .mg-wrap')) announce();
}

function announce() {
  const p = G.state.pshop;
  p.announced = true; save();
  play('bell'); confetti(50);
  const m = openModal(`<div class="hero ps-hero">${petSVG(PETS.find((x) => x.id === KITTEN.id))}<span class="ps-hero-paw">${PAW}</span></div>
    <h2>Someone new is next door!</h2>
    <p style="text-align:center">All those flower sales caught somebody's eye. A little stray kitten followed the smell of fresh flowers in... and the empty shop next to the Flower Shop is ready to become a <b>Pet Shop</b>.</p>
    <p class="hint" style="text-align:center">Find it with the <b>›</b> arrow in the Flower Shop.</p>
    <div class="btns"><button class="pill" id="psLater">Later</button><button class="pill go" id="psGo">Go and see</button></div>`);
  m.querySelector('#psLater').onclick = closeModal;
  m.querySelector('#psGo').onclick = () => { closeModal(); $('#toPets').click(); };
}

// The › arrow in the Flower Shop: greyed out with a hint, a paw print teaser at 3 to 4 sold, lit at 5.
export function renderPetArrow() {
  const s = G.state; const p = s.pshop; const n = flowersSold(s);
  const a = $('#toPets'); if (!a) return;
  a.classList.toggle('locked', !p.unlocked);
  a.classList.toggle('ready', p.unlocked && !p.opened);
  a.setAttribute('aria-label', p.unlocked ? 'Go to the Pet Shop' : `Pet Shop locked. Sell ${UNLOCK_AT} flowers to unlock (${Math.min(n, UNLOCK_AT)} of ${UNLOCK_AT})`);
  const hint = $('#toPetsHint');
  if (hint) hint.textContent = p.unlocked ? '' : `${Math.min(n, UNLOCK_AT)}/${UNLOCK_AT}`;
  const paw = $('#fsPaw');
  if (paw) paw.classList.toggle('hidden', p.unlocked || n < TEASE_AT);
}
export function lockedArrowTap() {
  const n = flowersSold();
  if (n >= TEASE_AT) toast(`A little paw print appeared by the door... Sell ${UNLOCK_AT - n} more flower${UNLOCK_AT - n === 1 ? '' : 's'} to find out who it belongs to.`, 3600);
  else toast(`Sell ${UNLOCK_AT} flowers to unlock (${n} of ${UNLOCK_AT}).`);
}

// ---------- pets and personalities ----------
// Every pet and every adopting cow has a personality. Matching ones make the sweetest adoptions.
export const TRAITS = {
  grumpy: { name: 'Grumpy', bio: ['Sighs loudly at sunbeams. Secretly loves chin scratches.', 'Has opinions about everything. Most of them are "no".', 'Pretends not to care. Waits by the door every morning.'] },
  sleepy: { name: 'Sleepy', bio: ['Has napped in every basket in the shop. Twice.', 'Yawns so big the whole kennel wobbles.', 'Dreams loudly. Mostly about snacks.'] },
  playful: { name: 'Playful', bio: ['Thinks every ribbon is a snake. Wins every fight.', 'Brings you a toy, then refuses to let go of it.', 'Zooms at 3pm sharp, every day.'] },
  shy: { name: 'Shy', bio: ['Peeks out to say hello, then hides again.', 'Very brave once the lights are low and the room is quiet.', 'Will sit next to you. Not on you. Yet.'] },
  snacky: { name: 'Snacky', bio: ['Can hear a biscuit tin open from two rooms away.', 'Sits extra nicely whenever anyone holds a cookie.', 'Has never once said no to a treat.'] },
  fancy: { name: 'Fancy', bio: ['Only naps on the softest cushion. Has checked them all.', 'Would like a bow, please. A pink one.', 'Walks like they are on a catwalk. Even to the water bowl.'] },
  sunny: { name: 'Sunny', bio: ['Greets every customer like an old friend.', 'Tail never stops wagging. Possibly runs on sunshine.', 'Finds the warmest spot in any room within seconds.'] },
  dreamy: { name: 'Dreamy', bio: ['Stares at the stars through the window for hours.', 'Chases things only they can see. Usually wins.', 'Hums a little when it is happy.'] },
  bookish: { name: 'Bookish', bio: ['Sits on whatever you are reading. On purpose.', 'Followed a book delivery all the way here.', 'Likes the sound of pages turning.'] },
};
const TRAIT_IDS = Object.keys(TRAITS);
const FOUND = ['under the flower cart', 'napping in the book returns box', 'by the milk churn', 'in a basket of daisies', 'outside the café window', 'in the rain by the bus stop', 'curled up in a welly boot', 'behind the patio fence', 'in an empty seed packet box', 'at the bottom of the garden'];
const NAMES = ['Pip', 'Button', 'Clementine', 'Toffee', 'Marshmallow', 'Nutmeg', 'Pickle', 'Biscuit', 'Waffle', 'Bramble', 'Juniper', 'Pudding', 'Sprout', 'Hazel', 'Noodle', 'Mochi', 'Pebble', 'Truffle', 'Fig', 'Bean', 'Crumpet', 'Dumpling', 'Maple', 'Olive', 'Pumpkin', 'Scone', 'Tansy', 'Wren', 'Clover', 'Basil', 'Poppy', 'Sesame'];
// Cows who come to adopt. Flower Shop Regulars come most often.
const COW_TRAITS = { 'fc-petunia': 'fancy', 'fc-buttercup': 'sunny', 'fc-clover': 'playful', 'fc-bluebell': 'shy', 'fc-peaches': 'snacky', 'fc-thistle': 'bookish', 'fc-nightshade': 'grumpy', 'fc-stella': 'dreamy',
  strawberry: 'sunny', cocoa: 'snacky', eevee: 'dreamy', banana: 'playful', peach: 'fancy', blueberry: 'dreamy', matcha: 'sleepy', katrina: 'grumpy', weewoo: 'playful', toybox: 'playful' };
const MATCH_LINES = {
  grumpy: 'Two grumpy souls, one very happy home.', sleepy: 'They fell asleep on the same cushion. It was decided.', playful: 'They zoomed out of the door together.',
  shy: 'Neither of them said a word. They didn\'t need to.', snacky: 'They shared a biscuit. Best friends forever.', fancy: 'Matching bows. Obviously.',
  sunny: 'The happiest pair in town.', dreamy: 'They\'re going stargazing tonight.', bookish: 'Reading buddies for life.' };

const KITTEN = { id: 'cat-orange', name: 'Petal', trait: 'shy', bio: 'Wandered in from the Flower Shop with a petal stuck to one ear. Smells faintly of roses.', found: 'in the Flower Shop' };
const PUPPY = { id: 'dog-corgi', name: 'Bun', trait: 'sunny', bio: 'Followed the kitten in. Has decided this is home now.', found: 'on the doorstep' };

const findPet = (id) => PETS.find((x) => x.id === id) || PETS.find((x) => x.kind === 'cat');
const KINDS_OK = ['dog', 'cat'];
const careLvl = (s) => s.pshop.up.care || 0;
const kindsOpen = (s) => [...KINDS_OK, ...Object.keys(CARE_KINDS).filter((k) => careLvl(s) >= CARE_KINDS[k])];
const rand = (a) => a[Math.floor(Math.random() * a.length)];
const SPECIES_HINT = { dog: 'a pup', cat: 'a kitty', rabbit: 'a bunny', hamster: 'a hamster', bird: 'a little bird' };

// ---------- favourite things ----------
// Every pet has one hidden favourite: a toy (free to offer) or a treat (uses one of your pet treats).
// Finding it makes them much happier, and their bio shows it from then on.
export const TOYS = [
  { id: 'yarn', name: 'Ball of yarn', icon: '🧶' }, { id: 'squeaky', name: 'Squeaky bone', icon: '🦴' }, { id: 'feather', name: 'Feather wand', icon: '🪶' },
  { id: 'crinkle', name: 'Crinkle ball', icon: '🎾' }, { id: 'carrot', name: 'Carrot chew', icon: '🥕' }, { id: 'seedbell', name: 'Seed bell', icon: '🌾' },
];
const favName = (id) => (TOYS.find((t) => t.id === id) || TREATS.find((t) => t.id === id) || { name: id }).name;
// Each kind of pet only likes things that suit it, so there are just a few to try, and every pet
// shows a clue from the start. A wrong guess from the same group ("something to play with",
// "something to nibble", "a snack") says you're getting warm.
const FAV_BY_KIND = {
  cat: ['yarn', 'feather', 'crinkle', 'fish-cracker', 'berry-milk'],
  dog: ['squeaky', 'crinkle', 'yarn', 'bone-biscuit', 'honey-cookie'],
  rabbit: ['carrot', 'crinkle', 'seedbell', 'berry-milk'],
  hamster: ['carrot', 'seedbell', 'crinkle', 'honey-cookie'],
  bird: ['seedbell', 'feather', 'crinkle', 'honey-cookie'],
  'rare-hedgehog': ['crinkle', 'yarn', 'honey-cookie', 'berry-milk'], 'rare-fox': ['squeaky', 'feather', 'yarn', 'fish-cracker'],
  'rare-duckling': ['seedbell', 'feather', 'crinkle', 'berry-milk'], 'rare-tortoise': ['carrot', 'crinkle', 'seedbell', 'berry-milk'],
  'rare-guinea': ['carrot', 'seedbell', 'crinkle', 'honey-cookie'], 'rare-lamb': ['yarn', 'squeaky', 'carrot', 'berry-milk'],
};
const FAV_CLUE = {
  yarn: 'Bats at anything soft that unravels.', feather: 'Chases anything that flutters and floats.', crinkle: 'Pounces whenever something crinkles.',
  squeaky: 'Ears perk up at every squeak.', carrot: 'Nibbles on anything crunchy and orange.', seedbell: 'Pecks hopefully at anything seedy.',
  'bone-biscuit': 'Dreams about crunchy bone-shaped biscuits.', 'fish-cracker': 'Follows the smell of anything fishy.',
  'berry-milk': 'Licks their lips at anything pink and milky.', 'honey-cookie': 'Goes wild for the smell of honey.',
};
const favGroup = (id) => (['yarn', 'feather', 'crinkle', 'squeaky'].includes(id) ? 'play' : ['carrot', 'seedbell'].includes(id) ? 'nibble' : 'snack');
const favPoolFor = (id) => { const sp = PETS.find((x) => x.id === id); return FAV_BY_KIND[id] || FAV_BY_KIND[sp && sp.kind] || FAV_BY_KIND.cat; };
const favPool = (id) => favPoolFor(id);
// Older pets may have a favourite that no longer suits them: give them one that does.
const ensureFav = (pet) => { if (!pet.fav || !favPoolFor(pet.id).includes(pet.fav)) { pet.fav = rand(favPoolFor(pet.id)); pet.favFound = false; } return pet.fav; };

// The paw-print rug: a Pet Gallery prize (sticker "Pet whisperer", 15 kinds adopted). Never sold in the shop.
if (!FURNITURE.find((f) => f.id === 'ps-pawrug')) FURNITURE.push({ id: 'ps-pawrug', name: 'Paw-print rug', set: 'calendar', kind: 'rug', hearts: 0, w: 28, exclusive: true });
F2['ps-pawrug'] = () => PAW_RUG;
// Thank-you gifts for rare adoptions (walls and floors live in data.js, flagged petPrize).
for (const f of REWARD_FURNITURE) {
  if (!FURNITURE.find((x) => x.id === f.id)) FURNITURE.push({ ...f, set: 'calendar', hearts: 0, exclusive: true });
  F2[f.id] = REWARD_ART[f.id];
}
const rewardOwned = (s, r) => (r.kind === 'wall' ? s.apartment.ownedWalls.includes(r.id) : r.kind === 'floor' ? s.apartment.ownedFloors.includes(r.id) : (s.apartment.owned[r.id] || 0) > 0);
function grantReward(s, petId, cowName) {
  const r = RARE_REWARDS[petId];
  if (!r || rewardOwned(s, r)) return null;
  if (r.kind === 'wall') s.apartment.ownedWalls.push(r.id);
  else if (r.kind === 'floor') s.apartment.ownedFloors.push(r.id);
  else s.apartment.owned[r.id] = (s.apartment.owned[r.id] || 0) + 1;
  s.pshop.news.push({ petId, cowName, reward: r.id });
  return r;
}
function showRewardNews() {
  const s = G.state; const p = s.pshop;
  if (!p.news.length || modalOpen() || !s.settings.tourDone || document.querySelector('.stack-wrap, .mg-wrap')) return;
  const n = p.news.shift(); save();
  const r = Object.values(RARE_REWARDS).find((x) => x.id === n.reward); if (!r) return;
  const sp = findPet(n.petId);
  const where = r.kind === 'furniture' ? 'in your apartment <b>Storage</b>' : `under <b>Walls &amp; floors</b> upstairs`;
  const art = r.kind === 'furniture' ? REWARD_ART[r.id]() : `<div class="ps-reward-sw ${r.kind === 'wall' ? 'wp-' : 'fl-'}${r.id}"></div>`;
  play('yay'); confetti(60);
  const m = openModal(`<div class="ps-reward"><div class="ps-reward-pet">${petSVG(sp)}</div><div class="ps-reward-art">${art}</div></div>
    <h2>A thank-you gift!</h2><p style="text-align:center"><b>${esc(n.cowName)}</b> loves their ${esc(sp.name.toLowerCase())} so much, they sent you the <b>${esc(r.name)}</b>! Find it ${where}.</p>
    <div class="btns"><button class="pill go" id="rwOk">Thank you!</button></div>`);
  m.querySelector('#rwOk').onclick = closeModal;
}

// ---------- upgrades ----------
// Functional upgrades, bought with coins. cost(l) = base * mult^l, rounded.
export const PS_UPS = [
  { id: 'kennels', name: 'Kennels & cat trees', what: (l) => `Room for ${capAt(l)} pets`, max: 4, base: 600, mult: 1.6 },
  { id: 'van', name: 'Rescue van', what: (l) => (l ? `Strays find you ${l * 15}% sooner${vanStrays(l) ? `, +${vanStrays(l)} stray${vanStrays(l) === 1 ? '' : 's'} a day` : ''}` : 'Strays find you about once an hour'), max: 4, base: 700, mult: 1.55 },
  { id: 'foster', name: 'Foster helpers', what: (l) => (l ? `+${l * FOSTER_STEP} strays a day, and cows adopt up to ${ADOPT_DAY + l * FOSTER_STEP} a day` : 'Just you looking after everyone'), max: 3, base: 1200, mult: 1.75 },
  { id: 'comfort', name: 'Comfy beds & play yard', what: (l) => (l ? `Pets get happy ${l * 25}% faster` : 'Plain blankets'), max: 4, base: 500, mult: 1.5 },
  { id: 'desk', name: 'Adoption desk', what: (l) => (l ? `Cows visit to adopt ${l * 15}% more often` : 'A clipboard on a crate'), max: 4, base: 800, mult: 1.5 },
  { id: 'appeal', name: 'Pet of the week board', what: (l) => (l ? `A Pet of the week spotlight (1.5x gift). Cows ${l * 10}% more likely to fall in love, gifts +${l * 10}%` : 'No board yet'), max: 3, base: 1000, mult: 1.6 },
  { id: 'care', name: 'Care corner', what: (l) => ['Cats and dogs only', 'Groomer: bunnies can come in', 'Vet corner: hamsters too', 'Bird perch: little birds too'][l], max: 3, base: 1500, mult: 2.2 },
];
export const psCost = (u, l) => Math.round(u.base * Math.pow(u.mult, l) / 50) * 50;
export const psLvl = (s, id) => s.pshop.up[id] || 0;
const capAt = (l) => 2 + l;
export const capacity = (s) => capAt(psLvl(s, 'kennels'));
// Daily stray limit: 5, plus 1 for every two Rescue van levels, plus 2 per Foster helpers level.
// Foster helpers also raise the daily adoption limit by the same amount, so the extra pets
// you take in can find homes the same day instead of piling up in the kennels.
const FOSTER_STEP = 2;
const vanStrays = (l) => Math.floor(l / 2);
export const strayLimit = (s) => 5 + vanStrays(psLvl(s, 'van')) + FOSTER_STEP * psLvl(s, 'foster');
const STRAY_MS = 60 * 60 * 1000;
// Cows adopt at most 5 pets a day, so the shop never empties too fast and there is always a reason to come back.
export const ADOPT_DAY = 5;
export const adoptLimit = (s) => ADOPT_DAY + FOSTER_STEP * psLvl(s, 'foster');
const adoptsOn = (p, t) => (p.adoptDay === dayKey(t) ? p.adoptsToday || 0 : 0);
const strayEvery = (s) => STRAY_MS * (1 - 0.15 * psLvl(s, 'van'));
const MOOD_MS = 40 * 60 * 1000;
const moodStep = (s) => MOOD_MS / (1 + 0.25 * psLvl(s, 'comfort'));
const ADOPT_MS = 25 * 60 * 1000;
const adoptEvery = (s) => ADOPT_MS * (1 - 0.15 * psLvl(s, 'desk'));
export const ADOPT_MOOD = 3;
const FIRST_ADOPT_MS = 30 * 60 * 1000;
const FIRST_READY_MS = 20 * 60 * 1000;
// Postcards from adopted pets arrive the next day.
const CARD_MS = 18 * 3600 * 1000;
export const OFFLINE_CAP = 8 * 3600 * 1000;

export function buyPsUp(id) {
  const s = G.state; const u = PS_UPS.find((x) => x.id === id); const l = psLvl(s, id);
  if (!u || l >= u.max || s.money < psCost(u, l)) return false;
  s.money -= psCost(u, l);
  s.pshop.up[id] = l + 1;
  play('yay');
  save(); changed('pshop'); changed('money');
  return true;
}

// ---------- mood ----------
export const MOOD_NAMES = ['', 'Nervous', 'Settling in', 'Content', 'Happy', 'Overjoyed'];
export function mood(s, pet, t = Date.now()) {
  return Math.max(1, Math.min(5, 1 + Math.floor(Math.max(0, t - pet.arrived) / moodStep(s))));
}
const moodHTML = (m) => `<span class="ps-mood">${'♥'.repeat(m)}${'♡'.repeat(5 - m)}</span> ${MOOD_NAMES[m]}`;

// ---------- the shop ----------
const usedNames = (s) => new Set([...s.pshop.pets.map((p) => p.name), s.pshop.stray && s.pshop.stray.name].filter(Boolean));
// About 1 stray in 15 is a rare arrival: a pet found nowhere else in the game.
export const RARE_CHANCE = 0.07;
const RARE_PETS = PETS.filter((x) => x.kind === 'rare');
function makeStray(s) {
  if (Math.random() < RARE_CHANCE) {
    // Rares you haven't met yet turn up first.
    const met = s.pshop.rareMet || {};
    const fresh = RARE_PETS.filter((x) => !met[x.id]);
    const sp = rand(fresh.length && Math.random() < 0.75 ? fresh : RARE_PETS);
    const used = usedNames(s); const trait = rand(TRAIT_IDS);
    return { id: sp.id, name: rand(NAMES.filter((n) => !used.has(n))) || rand(NAMES), trait, bio: `${sp.blurb} ${rand(TRAITS[trait].bio)}`, found: rand(FOUND), fav: rand(favPool(sp.id)), rare: true };
  }
  const kinds = kindsOpen(s);
  const weights = kinds.map((k) => (KINDS_OK.includes(k) ? 1 : 0.6));
  let r = Math.random() * weights.reduce((a, b) => a + b, 0); let kind = kinds[0];
  for (let i = 0; i < kinds.length; i++) { r -= weights[i]; if (r <= 0) { kind = kinds[i]; break; } }
  const sp = rand(PETS.filter((p) => p.kind === kind));
  const used = usedNames(s);
  const trait = rand(TRAIT_IDS);
  return { id: sp.id, name: rand(NAMES.filter((n) => !used.has(n))) || rand(NAMES), trait, bio: rand(TRAITS[trait].bio), found: rand(FOUND), fav: rand(favPool(sp.id)) };
}
function addPet(s, info, t = Date.now()) {
  const p = s.pshop;
  const pet = { uid: p.nextUid++, id: info.id, name: info.name, trait: info.trait, bio: info.bio, found: info.found || '', arrived: t, res: !!info.res, fav: info.fav || rand(favPool(info.id)) };
  if (findPet(info.id).kind === 'rare') { pet.rare = true; p.rareMet = p.rareMet || {}; p.rareMet[info.id] = true; }
  if (info.apt) pet.apt = info.apt;
  p.pets.push(pet);
  return pet;
}
export const fullUp = (s) => s.pshop.pets.length >= capacity(s);

export function openPetShop() {
  const s = G.state; const p = s.pshop;
  if (!p.unlocked || p.opened) return false;
  const now = Date.now();
  p.opened = true; p.openedAt = now;
  p.kittenUid = addPet(s, KITTEN, now).uid;
  p.rescued += 1;
  // A second little rescue is waiting at the door a moment later.
  p.stray = { ...PUPPY, at: now };
  p.nextStray = now + strayEvery(s);
  p.nextAdopt = now + FIRST_ADOPT_MS; // the first adoption comes quickly, so the loop shows itself
  play('yay'); confetti(70);
  save(); changed('pshop');
  return true;
}

export function takeIn() {
  const s = G.state; const p = s.pshop;
  if (!p.stray || fullUp(s)) return false;
  addPet(s, p.stray);
  p.rescued += 1;
  p.stray = null;
  play('pat');
  save(); changed('pshop');
  return true;
}
// Saying no is fine: the stray finds a loving home nearby. No guilt, no penalty.
export function sendToNeighbour() {
  const s = G.state; const p = s.pshop;
  if (!p.stray) return false;
  p.stray = null; p.neighbours += 1;
  s.hearts += 1; changed('hearts');
  save(); changed('pshop');
  return true;
}
export function keepPet(uid, res = true) {
  const pet = G.state.pshop.pets.find((x) => x.uid === uid);
  if (!pet) return false;
  pet.res = res;
  save(); changed('pshop');
  return true;
}

// A Resident moves upstairs. If that kind of pet already lives in the apartment, they swap places.
export function moveUpstairs(uid) {
  const s = G.state; const p = s.pshop;
  const pet = p.pets.find((x) => x.uid === uid);
  if (!pet) return null;
  const sp = findPet(pet.id);
  const slot = petSlots()[sp.kind];
  if (!slot) return null;
  let swapped = null;
  if (slot.id) {
    const old = PETS.find((x) => x.id === slot.id);
    const trait = rand(TRAIT_IDS);
    swapped = addPet(s, { id: slot.id, name: slot.name || (old ? old.name : 'Friend'), trait, bio: `Came down from your apartment for a change of scenery. ${rand(TRAITS[trait].bio)}`, found: 'upstairs', res: true, apt: { fedTotal: slot.fedTotal || 0, adopted: slot.adopted || Date.now() } }, Date.now() - 4 * moodStep(s));
  }
  const back = pet.apt || {};
  Object.assign(slot, { id: pet.id, name: pet.name, fedDay: '', fed: 0, adopted: back.adopted || Date.now(), fedTotal: back.fedTotal || 0, lovedDay: dayKey(), _x: null, _y: null });
  p.pets = p.pets.filter((x) => x.uid !== uid);
  play('yay');
  save(); changed('pshop'); changed('apartment');
  return { pet, swapped };
}

// ---------- daily pats and favourite things ----------
const patted = (pet) => pet.patDay === dayKey();
// One pat per pet per day: a heart for you and half a mood heart for them.
export function patPet(uid) {
  const s = G.state; const pet = s.pshop.pets.find((x) => x.uid === uid);
  if (!pet || patted(pet)) return false;
  pet.patDay = dayKey();
  pet.arrived -= moodStep(s) / 2;
  s.hearts += 1; changed('hearts');
  play('pat');
  save(); changed('pshop');
  return true;
}
// Offer a toy or a treat. Returns 'fav', 'meh' or null (no treat to give).
export function offerThing(uid, thing) {
  const s = G.state; const pet = s.pshop.pets.find((x) => x.uid === uid);
  if (!pet) return null;
  ensureFav(pet);
  const treat = TREATS.find((t) => t.id === thing);
  if (treat) { if (!(s.pet.treats[thing] > 0)) return null; s.pet.treats[thing] -= 1; }
  pet.tries = (pet.tries || 0) + 1;
  if (thing === pet.fav && !pet.favFound) {
    pet.favFound = true;
    pet.arrived -= moodStep(s);
    s.hearts += 2; changed('hearts');
    play('yay');
    save(); changed('pshop');
    return 'fav';
  }
  play('tap');
  save(); changed('pshop');
  return thing === pet.fav ? 'fav' : 'meh';
}
const GROUP_WORD = { play: 'something to play with', nibble: 'something to nibble', snack: 'a tasty snack' };

// ---------- pet of the week ----------
// With the Pet of the week board, one waiting pet each week gets a spotlight: cows notice them
// more, and their adoption gift is 1.5x. If they find a home, another pet gets the spotlight.
const weekKey = (t) => { const d = new Date(t); d.setHours(12, 0, 0, 0); d.setDate(d.getDate() - ((d.getDay() + 6) % 7)); return dayKey(d.getTime()); };
const potwUid = (s) => (psLvl(s, 'appeal') && s.pshop.potw && s.pshop.potw.uid) || null;
function ensurePotw(s, now) {
  const p = s.pshop;
  if (!psLvl(s, 'appeal')) return false;
  const wk = weekKey(now);
  const ok = p.potw.week === wk && p.pets.some((x) => x.uid === p.potw.uid && !x.res);
  if (ok) return false;
  const waiting = p.pets.filter((x) => !x.res);
  if (p.potw.week === wk && !p.potw.uid && !waiting.length) return false;
  const pick = waiting.length ? rand(waiting).uid : null;
  if (p.potw.week === wk && p.potw.uid === pick) return false;
  p.potw = { week: wk, uid: pick };
  return true;
}

// ---------- postcards ----------
// The day after an adoption, the new family sends a postcard, sometimes with a little gift.
const CARD_LINES = {
  grumpy: 'has claimed the best armchair and glares at it lovingly.', sleepy: 'has napped in every room. Some of them twice.', playful: 'has a toy box now. It is already empty, the toys are everywhere.',
  shy: 'came out from under the bed today and sat on my hoof!', snacky: 'knows exactly which cupboard the biscuits live in.', fancy: 'has a velvet cushion and a matching bow.',
  sunny: 'greets the postman every morning. He loves it.', dreamy: 'watches the stars with me every night.', bookish: 'sits on my book every time I read. We are on chapter two.',
};
export const mailDue = (s, now = Date.now()) => s.pshop.mail.filter((m) => m.due <= now);
function readPostcard() {
  const s = G.state; const p = s.pshop; const now = Date.now();
  const card = mailDue(s, now)[0];
  if (!card) return;
  p.mail = p.mail.filter((m) => m !== card);
  p.cards = (p.cards || 0) + 1;
  // A little gift with most postcards: hearts, a pet treat, or a few coins.
  const r = Math.random(); let gift = '';
  if (r < 0.45) { s.hearts += 5; gift = `+5 ${ico('heart')}`; }
  else if (r < 0.75) { const t = rand(TREATS.slice(0, 4)); s.pet.treats[t.id] = (s.pet.treats[t.id] || 0) + 1; gift = `a ${esc(t.name)} for your pets`; }
  else if (r < 0.9) { const c = 100 + Math.round(Math.random() * 4) * 25; earn(c); gift = `+${money(c)}`; }
  play('yay');
  save(); changed('pshop'); changed('hearts'); changed('money');
  const c = cowById(card.cow);
  const m = openModal(`<div class="ps-postcard"><div class="ps-pc-art">${c ? cowSVG(c) : ''}${petSVG(findPet(card.id))}</div>
    <div class="ps-pc-text"><b>Dear Pet Shop,</b><p>${esc(card.name)} ${esc(CARD_LINES[card.trait] || 'is settling in beautifully.')} Thank you for finding us each other!</p><p class="ps-pc-sign">Love, ${esc(card.cowName)} ♥</p></div></div>
    ${gift ? `<p style="text-align:center">Tucked inside: <b>${gift}</b></p>` : ''}
    <div class="btns"><button class="pill go" id="pcNext">${mailDue(s).length ? 'Next postcard' : 'Lovely!'}</button></div>`);
  m.querySelector('#pcNext').onclick = () => { closeModal(); if (mailDue(G.state).length) readPostcard(); };
}

// ---------- adoptions ----------
function adopters(s) {
  const pool = [];
  for (const c of FLOWER_COWS) if ((s.fshop.met[c.id] || 0) > 0) pool.push({ cow: c, w: 2 + friendLvl(s, c.id) });
  for (const c of COWS) if (COW_TRAITS[c.id] && (s.cowsMet[c.id] || 0) > 0) pool.push({ cow: c, w: 1 });
  if (!pool.length) FLOWER_COWS.forEach((c) => pool.push({ cow: c, w: 1 }));
  return pool;
}
function pickWeighted(list) {
  let r = Math.random() * list.reduce((a, x) => a + x.w, 0);
  for (const x of list) { r -= x.w; if (r <= 0) return x; }
  return list[list.length - 1];
}
// One adoption check at time t. Returns the adoption, or null.
function adoptionCheck(s, t) {
  const p = s.pshop;
  if (adoptsOn(p, t) >= adoptLimit(s)) return null;
  // The very first adoption: any settled pet except the kitten (she might want to stay!), and it always happens.
  const first = !p.adopted;
  const firstReady = first ? p.pets.filter((x) => !x.res && x.uid !== p.kittenUid && t - x.arrived >= FIRST_READY_MS) : [];
  const ready = firstReady.length ? firstReady : p.pets.filter((x) => !x.res && mood(s, x, t) >= ADOPT_MOOD);
  if (!ready.length) return null;
  const star = potwUid(s);
  const pet = pickWeighted(ready.map((x) => ({ x, w: mood(s, x, t) * (x.uid === star ? 3 : 1) }))).x;
  const m = mood(s, pet, t);
  const chance = firstReady.length ? 1 : 0.4 + 0.1 * psLvl(s, 'appeal') + 0.06 * (m - ADOPT_MOOD) + (pet.favFound ? 0.1 : 0) + (s.buffs && s.buffs.adopt > t ? 0.25 : 0);
  if (Math.random() >= chance) return null;
  const pool = adopters(s);
  const same = pool.filter((c) => COW_TRAITS[c.cow.id] === pet.trait);
  const pick = same.length && Math.random() < 0.65 ? pickWeighted(same) : pickWeighted(pool);
  const cow = pick.cow;
  const match = COW_TRAITS[cow.id] === pet.trait;
  const kind = findPet(pet.id).kind;
  const rare = kind === 'rare' ? 2 : KINDS_OK.includes(kind) ? 1 : 1.5;
  const spot = pet.uid === star;
  const gift = Math.round((120 + 30 * m) * rare * (1 + 0.1 * psLvl(s, 'appeal')) * (match ? 1.25 : 1) * (spot ? 1.5 : 1) * E.townSales(s, 'pets'));
  const hearts = 3 + (match ? 2 : 0);
  earn(gift); s.hearts += hearts; giveTokens(s, 3);
  p.earned += gift; p.adopted += 1;
  p.adoptsToday = adoptsOn(p, t) + 1; p.adoptDay = dayKey(t);
  const newSpecies = !p.gallery[pet.id];
  if (kind === 'rare') grantReward(s, pet.id, cow.name);
  p.gallery[pet.id] = (p.gallery[pet.id] || 0) + 1;
  if (newSpecies) s.hearts += 5;
  p.pets = p.pets.filter((x) => x.uid !== pet.uid);
  const entry = { name: pet.name, id: pet.id, trait: pet.trait, cow: cow.id, cowName: cow.name, match, spot, gift, hearts: hearts + (newSpecies ? 5 : 0), t };
  p.log.unshift(entry); if (p.log.length > 20) p.log.length = 20;
  p.mail.push({ name: pet.name, id: pet.id, trait: pet.trait, cow: cow.id, cowName: cow.name, due: t + CARD_MS });
  if (p.mail.length > 10) p.mail.splice(0, p.mail.length - 10);
  if (spot) p.potw.uid = null;
  return entry;
}
const cowById = (id) => FLOWER_COWS.find((c) => c.id === id) || COWS.find((c) => c.id === id);

// Strays and adoptions run on the clock, so they also happen while the game is closed
// (adoptions up to 8 hours' worth, like the Flower Shop). Only one stray waits at the door at a time.
export function tickPetShop(now = Date.now(), { quiet = false } = {}) {
  const s = G.state; const p = s.pshop;
  if (!p.opened) return [];
  let dirty = false;
  if (p.strayDay !== dayKey(now)) { p.strayDay = dayKey(now); p.strays = 0; dirty = true; }
  if (!p.stray && now >= p.nextStray) {
    if (p.strays < strayLimit(s)) {
      p.stray = { ...makeStray(s), at: now }; p.strays += 1;
      if (!quiet) toast(p.stray.rare ? '✨ Something <b>rare</b> is waiting by the Pet Shop door...' : `${ico('heart')} Somebody small is waiting by the Pet Shop door...`);
    }
    p.nextStray = now + strayEvery(s);
    dirty = true;
  }
  if (ensurePotw(s, now)) dirty = true;
  if (!quiet) showRewardNews();
  // Pet Gallery prize: the paw-print rug arrives with the "Pet whisperer" sticker.
  if (s.stickers && s.stickers.pets15 && !p.rugGiven) {
    p.rugGiven = true; s.apartment.owned['ps-pawrug'] = (s.apartment.owned['ps-pawrug'] || 0) + 1; dirty = true;
    if (!quiet) toast('A <b>Paw-print rug</b> arrived for your apartment! Find it in Storage.', 4200);
  }
  const done = [];
  if (p.nextAdopt < now - OFFLINE_CAP) p.nextAdopt = now - OFFLINE_CAP;
  while (p.nextAdopt <= now) {
    const r = adoptionCheck(s, p.nextAdopt);
    if (r) done.push(r);
    p.nextAdopt += adoptEvery(s);
    dirty = true;
  }
  if (done.length) {
    changed('money'); changed('hearts');
    if (!quiet) done.forEach((r) => celebrateAdoption(r));
  }
  if (dirty) { save(); changed('pshop'); }
  return done;
}

function celebrateAdoption(r) {
  play('yay');
  if (view() === 'pets') { confetti(30); psFloat(50, 40, `+${money(r.gift)}`); }
  toast(`<b>${esc(r.cowName)}</b> fell in love with <b>${esc(r.name)}</b> and took them home!${r.match ? ` ${esc(MATCH_LINES[r.trait])}` : ''} +${money(r.gift)}, +${r.hearts} ${ico('heart')}`, 5200);
}
export function awayMessage(list) {
  if (!list.length) return '';
  const names = list.map((r) => esc(r.name));
  const all = names.length > 2 ? `${names.slice(0, -1).join(', ')} and ${names[names.length - 1]}` : names.join(' and ');
  return `While you were away, ${all} found ${list.length === 1 ? 'a' : ''} loving home${list.length === 1 ? '' : 's'}! +${money(list.reduce((a, r) => a + r.gift, 0))}`;
}

// ---------- themes ----------
// A theme changes the walls, floor, kennels, lighting and sign together. Once a theme is owned,
// its wall, floor and sign can be mixed with pieces from other owned themes.
// Every theme after the free Cosy Cottage costs the same, so you can pick the one you like best.
export const THEME_PRICE = 2000;
export const PS_THEMES = [
  { id: 'cottage', name: 'Cosy Cottage', price: 0, what: 'Wood, gingham and warm lamps', deco: '🧺 🕯️' },
  { id: 'meadow', name: 'Sunny Meadow', price: THEME_PRICE, what: 'Pastel greens, picket fences and sunflowers', deco: '🌻 🦋' },
  { id: 'cloud', name: 'Cloud Nursery', price: THEME_PRICE, what: 'Soft blues, star mobiles and pillowy beds', deco: '☁️ ⭐' },
  { id: 'moon', name: 'Midnight Moon', price: THEME_PRICE, what: 'Lanterns, deep purples and fairy lights', deco: '🏮 🌙' },
  { id: 'cowprint', name: 'Cow-print Chic', price: THEME_PRICE, what: 'Playful cow print, pink and proud', deco: '🐄 🎀' },
  { id: 'goth', name: 'Gothic Romance', price: THEME_PRICE, what: 'Black lace, velvet roses, candles and bats', deco: '🦇 🥀' },
  { id: 'seaside', name: 'Seaside Cove', price: THEME_PRICE, what: 'Beach-hut stripes, sandy boards and shells', deco: '🐚 ⚓' },
  { id: 'berry', name: 'Strawberry Patch', price: THEME_PRICE, what: 'Berry red, cream gingham and little blossoms', deco: '🍓 🌼' },
];
const themeById = (id) => PS_THEMES.find((t) => t.id === id) || PS_THEMES[0];
export function buyTheme(id) {
  const s = G.state; const p = s.pshop; const t = PS_THEMES.find((x) => x.id === id);
  if (!t) return false;
  if (!p.themes.includes(id)) {
    if (s.money < t.price) return false;
    s.money -= t.price; p.themes.push(id);
    confetti(40);
  }
  Object.assign(p, { theme: id, wall: id, floor: id, sign: id });
  play('yay');
  save(); changed('pshop'); changed('money');
  return true;
}
// Free looks for the room: furniture layout and kennel style.
export const PS_LAYOUTS = [
  { id: 'classic', name: 'Simple', what: 'A sunny window, pet portraits, plants and a paw-print rug' },
  { id: 'supplies', name: 'Pet supplies', what: 'Leads and collars, a toy shelf, food sacks and a striped runner' },
  { id: 'rescue', name: 'Rescue corner', what: 'An "Adopt me!" board, a Home wreath, paw trim and a heart rug' },
  { id: 'aquarium', name: 'Fish & feathers', what: 'A fish tank, goldfish bowl, birdcage, perch and a pond rug' },
  { id: 'grooming', name: 'Grooming nook', what: 'A bubbly tub, a bulb mirror, spa tiles and a fluffy bath mat' },
];
export const PS_KENNELS = [
  { id: 'house', name: 'Little houses', one: 'Little house' }, { id: 'kennel', name: 'Rescue kennels', one: 'Rescue kennel' },
  { id: 'hutch', name: 'Hutches', one: 'Hutch' }, { id: 'crate', name: 'Cosy crates', one: 'Cosy crate' },
];
// Each kennel can have its own style. A tap on the 🎨 (or on an empty kennel) moves it to the next style.
// Kennels without their own pick use the style chosen in Decor.
const kennelStyleAt = (p, i) => {
  const own = p.kennelStyles && p.kennelStyles[i];
  if (own && PS_KENNELS.some((x) => x.id === own)) return own;
  return PS_KENNELS.some((x) => x.id === p.kennel) ? p.kennel : 'house';
};
export function cycleKennel(i) {
  const p = G.state.pshop;
  const ids = PS_KENNELS.map((x) => x.id);
  const next = ids[(ids.indexOf(kennelStyleAt(p, i)) + 1) % ids.length];
  p.kennelStyles = { ...(p.kennelStyles || {}), [i]: next };
  play('tap'); save(); changed('pshop');
  return PS_KENNELS.find((x) => x.id === next).one;
}
export function setLook(kind, id) {
  const p = G.state.pshop;
  if (kind === 'room' && PS_LAYOUTS.some((x) => x.id === id)) p.room = id;
  else if (kind === 'kennel' && PS_KENNELS.some((x) => x.id === id)) { p.kennel = id; p.kennelStyles = {}; }
  else return false;
  play('tap'); save(); changed('pshop');
  return true;
}
export function setPiece(kind, id) {
  const p = G.state.pshop;
  if (!['wall', 'floor', 'sign'].includes(kind) || !p.themes.includes(id)) return false;
  p[kind] = id;
  play('tap');
  save(); changed('pshop');
  return true;
}

// ---------- the room ----------
let view = () => 'shop';
export function setPetView(fn) { view = fn; }
let goUpstairs = () => {};
export function setPetUpstairs(fn) { goUpstairs = fn; }
// Kennels sit on the floor in two rows: a front row across the rug and, from 4 pets, a back
// row along the wall. The desk sits against the back wall, the door and stray keep the right side,
// and each kennel gets the same breathing room however many there are. w is the slot width in %.
const KROWS = { front: { a: 11, b: 55, y: 97, gap: 22 }, back: { a: 32, b: 68, y: 79, gap: 18 } };
const spread = (k, c, r) => {
  if (c <= 1) return (r.a + r.b) / 2;
  const gap = Math.min(r.gap, (r.b - r.a) / (c - 1));
  return (r.a + r.b) / 2 + (k - (c - 1) / 2) * gap;
};
export const kennelPos = (i, n) => {
  const back = n > 3 ? Math.floor(n / 2) : 0; const front = n - back;
  const w = n <= 3 ? 19 : n <= 6 ? 16 : 13;
  // The back row fills first so the front row (nearest you) holds the newest arrivals.
  if (i < back) return { x: spread(i, back, KROWS.back), y: KROWS.back.y, z: 120, w: w * 0.9 };
  return { x: spread(i - back, front, KROWS.front), y: KROWS.front.y, z: 130, w };
};

function psFloat(x, y, html, cls = '') {
  const box = $('#pfloaters'); if (!box) return;
  const el = document.createElement('div');
  el.className = 'floater ' + cls; el.style.left = x + '%'; el.style.top = y + '%'; el.innerHTML = html;
  box.appendChild(el);
  setTimeout(() => el.remove(), 1400);
}

export function renderPetRoom() {
  const s = G.state; const p = s.pshop;
  const th = themeById(p.theme);
  $('#pscene').className = `scene pscene pth-${th.id} pw-${p.wall} pf-${p.floor}`;
  $('#psSign').className = `ps-sign psg-${p.sign}`;
  $('#psDeco').textContent = p.opened && (p.room || 'classic') === 'classic' ? th.deco : '';
  $('#psDesk').innerHTML = deskSVG(KENNEL_LOOKS[th.id] || KENNEL_LOOKS.cottage);
  $('#psFurn').innerHTML = p.opened ? (ROOM_LAYOUTS[p.room || 'classic'] || ROOM_LAYOUTS.classic)(KENNEL_LOOKS[th.id] || KENNEL_LOOKS.cottage) : '';
  $('#psDoorSign').textContent = p.opened ? 'OPEN' : 'SOON';
  $('#psClosed').classList.toggle('hidden', p.opened);
  $('#psClosed').innerHTML = p.opened ? '' : `<div class="ps-closed-card"><div class="ps-closed-art">${petSVG(findPet(KITTEN.id), { mood: 'sleepy' })}</div><b>The Pet Shop is closed</b><p>A little kitten is curled up on the step, waiting.</p><button class="pill go" id="psOpen">Open Pet Shop · Free</button></div>`;
  const cap = capacity(s);
  $('#psCount').innerHTML = `${PAW}<b>${p.pets.length}/${cap}</b>`;
  $('#psCount').setAttribute('aria-label', `${p.pets.length} of ${cap} pets`);
  const now = Date.now();
  const n = Math.max(cap, p.pets.length);
  $('#psKennels').innerHTML = p.opened ? Array.from({ length: n }, (_, i) => {
    const pet = p.pets[i];
    const { x, y, z, w } = kennelPos(i, n);
    const label = pet ? `${esc(pet.name)}, ${pet.res ? 'resident' : MOOD_NAMES[mood(s, pet, now)]}. Tap to visit.` : 'Empty kennel';
    const ks = kennelStyleAt(p, i);
    return `<div class="ps-kslot" style="left:${x}%;top:${y}%;z-index:${z};width:${w}%"><span class="ps-mat" aria-hidden="true"></span><button class="ps-kbrush" data-pskstyle="${i}" aria-label="Change this kennel's style">🎨</button><button class="ps-kennel ${pet ? 'full' : ''}" ${pet ? `data-pspet="${pet.uid}"` : `data-pskstyle="${i}"`} aria-label="${pet ? label : 'Empty kennel. Tap to change its style.'}">${kennelSVG(th.id, ks)}${pet ? `<span class="ps-pet ${pet.res ? 'res' : ''}">${petSVG(findPet(pet.id), { mood: mood(s, pet, now) <= 1 ? 'sleepy' : 'happy' })}</span><span class="ps-tag">${pet.res ? '⌂ ' : pet.uid === potwUid(s) ? '⭐ ' : pet.rare ? '✨ ' : ''}${esc(pet.name)}${pet.res ? '' : ` <i>${'♥'.repeat(mood(s, pet, now))}</i>`}</span>` : ''}</button></div>`;
  }).join('') : '';
  const due = p.opened ? mailDue(s, now).length : 0;
  $('#psMail').classList.toggle('hidden', !due);
  $('#psMail').innerHTML = due ? `<span class="ps-mail-art">💌</span><b>${due}</b>` : '';
  const sty = p.opened && p.stray;
  $('#psStray').classList.toggle('hidden', !sty);
  $('#psStray').classList.toggle('rare', !!(sty && p.stray.rare));
  if (sty) $('#psStray').innerHTML = `<span class="ps-stray-art">${petSVG(findPet(p.stray.id), { mood: 'happy' })}</span><span class="ps-q">?</span>`;
}

// ---------- panel ----------
let tab = 'adopt';
const petCard = (s, pet, now = Date.now()) => {
  const sp = findPet(pet.id); const m = mood(s, pet, now);
  const star = potwUid(s) === pet.uid;
  return `<div class="row ps-row ${star ? 'ps-star' : ''}"><div class="thumb">${petSVG(sp)}</div><div class="grow"><div class="name">${star ? '⭐ ' : pet.rare ? '✨ ' : ''}${esc(pet.name)} <small>${pet.rare ? 'Rare · ' : ''}${esc(sp.name)} · ${esc(TRAITS[pet.trait].name)}${star ? ' · Pet of the week' : ''}</small></div>
    <div class="sub">${esc(pet.bio)}${pet.found ? ` Found ${esc(pet.found)}.` : ''}${pet.favFound ? ` Loves: ${esc(favName(pet.fav))}.` : ''}</div><div class="sub">${pet.res ? '⌂ Lives here' : moodHTML(m)}${!pet.res && m < ADOPT_MOOD ? ' · getting comfy' : !pet.res ? ' · ready for a home' : ''}</div></div>
    <div class="ps-btns"><button class="buy" data-psvisit="${pet.uid}">Visit</button>${pet.res ? `<button class="buy pink" data-psup="${pet.uid}">Move upstairs</button><button class="buy" data-psunkeep="${pet.uid}">Find a home</button>` : `<button class="buy" data-pskeep="${pet.uid}">Keep</button>`}</div></div>`;
};

export function renderPetPanel() {
  const s = G.state; const p = s.pshop;
  document.querySelectorAll('#psTabs .tab').forEach((t) => t.classList.toggle('active', t.dataset.pstab === tab));
  let html = '';
  if (!p.opened) {
    $('#psPanel').innerHTML = `<p class="hint">Open the Pet Shop to start rescuing strays and finding them loving homes.</p>`;
    return;
  }
  const now = Date.now();
  if (tab === 'adopt') {
    const waiting = p.pets.filter((x) => !x.res);
    html += `<div class="fs-today"><span>Kennels: <b>${p.pets.length}/${capacity(s)}</b></span><span>Strays today: <b>${p.strays}/${strayLimit(s)}</b></span><span>Adoptions today: <b>${adoptsOn(p, now)}/${adoptLimit(s)}</b></span></div>`;
    if (adoptsOn(p, now) >= adoptLimit(s)) html += `<p class="hint">That's ${adoptLimit(s)} happy homes today! The cows will be back tomorrow to meet the rest.</p>`;
    if (p.stray) html += `<div class="row ps-row ps-door"><div class="thumb">${petSVG(findPet(p.stray.id))}</div><div class="grow"><div class="name">At the door: ${esc(p.stray.name)}</div><div class="sub">${esc(p.stray.bio)} Found ${esc(p.stray.found || 'nearby')}.</div></div><div class="ps-btns"><button class="buy pink" data-pstake="1" ${fullUp(s) ? 'disabled' : ''}>${fullUp(s) ? 'No room' : 'Take in'}</button><button class="buy" data-psnb="1">Find them a home</button></div></div>`;
    html += `<p class="hint">Pets grow happier the longer they stay. At ${ADOPT_MOOD} hearts, a cow might fall in love and adopt them (up to ${adoptLimit(s)} a day). Tap a pet to pat it once a day and find its favourite toy or treat, which makes it happier sooner. Tap <b>Keep</b> to make a pet a Resident instead.</p>`;
    html += waiting.length ? waiting.map((x) => petCard(s, x, now)).join('') : `<div class="fs-emptybox"><div class="fs-empty-emoji">🐾</div><b>No pets waiting right now.</b><p>Strays turn up by the door every so often. Keep an eye out!</p></div>`;
    if (p.log.length) html += `<div class="swatch-head">Happy homes</div>${p.log.slice(0, 5).map((r) => { const c = cowById(r.cow);
      return `<div class="row ps-home"><div class="thumb ps-duo">${c ? cowSVG(c) : ''}${petSVG(findPet(r.id))}</div><div class="grow"><div class="name">${esc(r.name)} <small>went home with ${esc(r.cowName)}</small></div><div class="sub">${r.match ? esc(MATCH_LINES[r.trait]) : 'A perfect fit.'} +${money(r.gift)}</div></div></div>`; }).join('')}`;
  } else if (tab === 'residents') {
    const res = p.pets.filter((x) => x.res);
    html += `<p class="hint">Residents live in the Pet Shop for good. Each one makes Flower Shop customers tip a little more (+1%, up to +5%). Move one upstairs and it lives in your apartment instead. If a pet of that kind already lives there, they swap places.</p>`;
    html += res.length ? res.map((x) => petCard(s, x, now)).join('') : `<div class="fs-emptybox"><div class="fs-empty-emoji">🏡</div><b>No residents yet.</b><p>Tap <b>Keep</b> on a pet in the Adopt tab to give them a forever home here.</p></div>`;
    html += galleryHTML(s, true);
  } else if (tab === 'supplies') {
    // Pet supplies: treats for every pet, wherever they live (apartment, Pet Shop or park).
    html += `<p class="hint">Treats for all your pets. Give them in the apartment (3 a day each, for hearts) or try them on Pet Shop pets to find a favourite. You have ${money(s.money)}.</p><div class="treat-shop">`;
    html += TREATS.map((t) => `<button class="treat-buy" data-pstreat="${t.id}" data-cost="${t.coins}" ${s.money < t.coins ? 'disabled' : ''}><div class="treat-art">${treatSVG(t.id)}</div><b>${esc(t.name)}</b><span>+${t.hearts} ${ico('heart')} · have ${s.pet.treats[t.id] || 0}</span><span class="price">${ico('coin')} ${t.coins}</span></button>`).join('');
    html += `</div>`;
  } else if (tab === 'upgrades') {
    html += PS_UPS.map((u) => { const l = psLvl(s, u.id); const c = psCost(u, l);
      return `<div class="row"><div class="grow"><div class="name">${esc(u.name)} <small>Lv ${l}/${u.max}</small></div><div class="sub">${esc(u.what(l))}${l < u.max ? ` &rarr; ${esc(u.what(l + 1))}` : ''}</div></div>
        ${l >= u.max ? '<button class="buy" disabled>Max</button>' : `<button class="buy pink" data-psbuy="${u.id}" data-cost="${c}" ${s.money < c ? 'disabled' : ''}>${money(c)}</button>`}</div>`; }).join('');
  } else {
    html += `<div class="swatch-head">Shop theme</div><p class="hint">A theme changes the walls, floor, kennels, lighting and sign all at once.</p><div class="cat-grid">${PS_THEMES.map((t) => { const has = p.themes.includes(t.id);
      return `<button class="cat fs-look ${p.theme === t.id ? 'sel' : ''}" data-pstheme="${t.id}" ${has ? '' : `data-cost="${t.price}"`} ${!has && s.money < t.price ? 'disabled' : ''}>
        <span class="fs-swatch ps-sw pw-${t.id}"><span class="ps-sw-floor pf-${t.id}"></span><span class="ps-sw-k">${kennelSVG(t.id)}</span></span>${esc(t.name)}<br><small>${esc(t.what)}</small><br><b>${p.theme === t.id ? 'In use' : has ? 'Use' : money(t.price)}</b></button>`; }).join('')}</div>`;
    const k = KENNEL_LOOKS[p.theme] || KENNEL_LOOKS.cottage;
    html += `<div class="swatch-head">Room layout</div><p class="hint">Free to switch. The furniture takes its colours from your theme.</p><div class="cat-grid">${PS_LAYOUTS.map((l) => `<button class="cat fs-look ${(p.room || 'classic') === l.id ? 'sel' : ''}" data-pslook="room" data-id="${l.id}"><span class="fs-swatch ps-sw ps-lay pw-${p.wall}"><span class="ps-sw-floor pf-${p.floor}"></span>${ROOM_LAYOUTS[l.id](k)}</span>${esc(l.name)}<br><small>${esc(l.what)}</small></button>`).join('')}</div>`;
    html += `<div class="swatch-head">Kennel style</div><p class="hint">Sets every kennel at once. To mix styles, tap the 🎨 on any kennel in the shop.</p><div class="cat-grid">${PS_KENNELS.map((x) => `<button class="cat fs-look ${(p.kennel || 'house') === x.id ? 'sel' : ''}" data-pslook="kennel" data-id="${x.id}"><span class="fs-swatch ps-sw ps-ken pf-${p.floor}">${kennelSVG(p.theme, x.id)}</span>${esc(x.name)}</button>`).join('')}</div>`;
    const owned = PS_THEMES.filter((t) => p.themes.includes(t.id));
    if (owned.length > 1) {
      const grid = (kind, cls) => `<div class="cat-grid">${owned.map((t) => `<button class="cat fs-look ${p[kind] === t.id ? 'sel' : ''}" data-pspiece="${kind}" data-id="${t.id}"><span class="fs-swatch ${cls}${t.id}">${kind === 'sign' ? `<span class="ps-sign mini psg-${t.id}">Pet Shop</span>` : ''}</span>${esc(t.name)}<br><b>${p[kind] === t.id ? 'In use' : 'Use'}</b></button>`).join('')}</div>`;
      html += `<div class="swatch-head">Mix and match</div><p class="hint">Mix the wall, floor and sign from any theme you own.</p><div class="swatch-head">Wall</div>${grid('wall', 'pw-')}<div class="swatch-head">Floor</div>${grid('floor', 'pf-')}<div class="swatch-head">Sign</div>${grid('sign', 'ps-sw-sign psg-bg-')}`;
    } else html += `<p class="hint">Unlock a second theme to mix walls, floors and signs.</p>`;
  }
  $('#psPanel').innerHTML = html;
}

// ---------- the Pet Gallery (adopted pets, like the Cowlection) ----------
// Every pet in the gallery, with how to find the ones you haven't homed yet (also used by the Cowlection).
export function galleryList(s = G.state) {
  const kinds = ['cat', 'dog', 'rabbit', 'hamster', 'bird', 'rare'];
  return PETS.filter((x) => kinds.includes(x.kind)).map((pet) => ({ pet, n: s.pshop.gallery[pet.id] || 0,
    hint: pet.kind === 'rare' ? 'A rare arrival. Keep an eye on the door!' : CARE_KINDS[pet.kind] && careLvl(s) < CARE_KINDS[pet.kind] ? 'Needs the Care corner' : `Maybe ${SPECIES_HINT[pet.kind]}...`,
    reward: pet.kind === 'rare' && RARE_REWARDS[pet.id] ? { name: RARE_REWARDS[pet.id].name, got: rewardOwned(s, RARE_REWARDS[pet.id]) } : null }));
}
export function galleryHTML(s, inShop = false) {
  const p = s.pshop;
  if (!p.unlocked) return '';
  const list = galleryList(s);
  const got = list.filter((x) => x.n).length;
  return `<div class="swatch-head">Pet Gallery <small>${got}/${list.length}</small></div><p class="hint">Every kind of pet that found a home through your Pet Shop. ${p.adopted} adoption${p.adopted === 1 ? '' : 's'} so far. Each new kind brings 5 bonus hearts.</p>
    <div class="cow-grid ${inShop ? 'ps-gallery' : ''}">${list.map(({ pet: x, n, hint, reward }) => {
      return `<div class="cow-card ${n ? '' : 'unmet'} ${x.kind === 'rare' ? 'ps-rare-card' : ''}">${x.kind === 'rare' ? '<span class="tier-badge t-rare">Rare</span>' : ''}${petSVG(x)}<div class="name">${n ? esc(x.name) : '???'}</div><div class="sub">${n ? `${n} adopted` : hint}</div>${reward ? `<div class="ps-reward-tag ${reward.got ? 'got' : ''}">${reward.got ? `✓ ${esc(reward.name)}` : '🎁 Thank-you gift'}</div>` : ''}</div>`; }).join('')}</div>`;
}

// ---------- pet cards and the stray at the door ----------
function openPetCard(uid, note = '') {
  const s = G.state; const pet = s.pshop.pets.find((x) => x.uid === uid);
  if (!pet) return;
  ensureFav(pet);
  const sp = findPet(pet.id); const m = mood(s, pet);
  const star = potwUid(s) === uid;
  const tried = pet.triedList || [];
  const things = favPoolFor(pet.id).map((id) => { const toy = TOYS.find((t) => t.id === id); const have = toy ? 1 : s.pet.treats[id] || 0; const no = tried.includes(id) && id !== pet.fav;
    return `<button class="ps-toy ${no ? 'tried' : ''}" data-offer="${id}" ${have ? '' : 'disabled'}>${toy ? `<span>${toy.icon}</span>` : `<span class="ps-toy-treat">${treatSVG(id)}</span>`}${esc(favName(id))}${toy ? '' : `<small>${have ? `x${have}` : 'Buy upstairs'}</small>`}${no ? '<i>✗</i>' : ''}</button>`; }).join('');
  const pm = openModal(`<div class="hero pet-hero">${petSVG(sp)}</div><h2>${star ? '⭐ ' : ''}${esc(pet.name)}</h2>
    <p style="text-align:center"><small>${pet.rare ? '✨ Rare · ' : ''}${esc(sp.name)} · ${esc(TRAITS[pet.trait].name)}${star ? ' · Pet of the week' : ''}</small></p>
    <p style="text-align:center">${esc(pet.bio)}${pet.found ? ` Found ${esc(pet.found)}.` : ''}${pet.favFound ? ` <b>Loves: ${esc(favName(pet.fav))}.</b>` : ''}</p>
    <p class="pet-love ok" style="text-align:center">${pet.res ? `${esc(pet.name)} lives here now ⌂` : `${moodHTML(m)}${m >= ADOPT_MOOD ? '. Ready for a loving home!' : '. Not quite ready for a new home yet.'}`}</p>
    ${note ? `<p class="ps-note">${note}</p>` : ''}
    <div class="pet-care"><button class="pill ${patted(pet) ? 'done' : 'go'}" id="pcPat">${patted(pet) ? '✋ Patted today' : '✋ Pat'}</button></div>
    <div class="swatch-head">${pet.favFound ? 'Play' : 'Find their favourite'}</div>
    ${pet.favFound ? '' : `<p class="ps-clue">🔎 Clue: ${esc(FAV_CLUE[pet.fav] || '')}</p><p class="hint" style="text-align:center">One of these is ${esc(pet.name)}'s favourite. Toys are free to try. Treats use one of your pet treats (buy them in the apartment Shop, under Pets).</p>`}
    <div class="ps-toys">${things}</div>
    <div class="btns"><button class="pill" id="pcClose">Close</button>${pet.res ? `<button class="pill go" id="pcUp">Move upstairs</button>` : `<button class="pill go" id="pcKeep">Keep as resident</button>`}</div>`);
  pm.querySelector('#pcClose').onclick = closeModal;
  pm.querySelector('#pcPat').onclick = () => { if (patPet(uid)) { psFloat(50, 50, `+1 ${ico('heart')}`); openPetCard(uid, `${esc(pet.name)} leans into the pat. So soft! +1 ${ico('heart')}`); } };
  const up = pm.querySelector('#pcUp'); if (up) up.onclick = () => { closeModal(); askMoveUp(uid); };
  const kp = pm.querySelector('#pcKeep'); if (kp) kp.onclick = () => { closeModal(); keepPet(uid); toast(`${esc(pet.name)} is a Resident now! ⌂`); };
  pm.querySelectorAll('[data-offer]').forEach((b) => { b.onclick = () => {
    const thing = b.dataset.offer; const was = pet.favFound;
    const r = offerThing(uid, thing);
    if (!r) return;
    const nm = esc(favName(thing).toLowerCase());
    if (r !== 'fav') { pet.triedList = [...new Set([...(pet.triedList || []), thing])]; save(); }
    const warm = favGroup(thing) === favGroup(pet.fav);
    openPetCard(uid, r === 'fav' ? (was ? `${esc(pet.name)} adores the ${nm}!` : `${esc(pet.name)} LOVES the ${nm}! You found their favourite. Much happier now! +2 ${ico('heart')}`)
      : warm ? `${esc(pet.name)} sniffs the ${nm}... ooh, getting warm! They do want ${GROUP_WORD[favGroup(pet.fav)]}, just not this one.` : `${esc(pet.name)} isn't interested in the ${nm}. They want ${GROUP_WORD[favGroup(pet.fav)]}.`);
  }; });
}

function openStray() {
  const s = G.state; const st = s.pshop.stray;
  if (!st) return;
  const full = fullUp(s);
  const m = openModal(`<div class="hero pet-hero">${petSVG(findPet(st.id))}</div><h2>${st.rare ? '✨ ' : ''}${esc(st.name)} is at the door</h2>${st.rare ? `<p class="ps-note">A rare ${esc(findPet(st.id).name.toLowerCase())}! You won't find one anywhere else.</p>` : ''}
    <p style="text-align:center"><small>${esc(findPet(st.id).name)} · ${esc(TRAITS[st.trait].name)}</small></p>
    <p style="text-align:center">${esc(st.bio)} Found ${esc(st.found || 'nearby')}.</p>
    ${full ? `<p class="hint" style="text-align:center">The kennels are full. You can find ${esc(st.name)} a loving home nearby, or make room first.</p>` : ''}
    <div class="btns"><button class="pill" id="stNb">Find them a home</button><button class="pill go" id="stIn" ${full ? 'disabled' : ''}>Take in</button></div>`);
  m.querySelector('#stNb').onclick = () => { closeModal(); sendToNeighbour(); toast(`${esc(st.name)} found a loving home nearby. +1 ${ico('heart')}`); };
  m.querySelector('#stIn').onclick = () => { closeModal(); if (takeIn()) toast(`Welcome, ${esc(st.name)}! 🐾`); };
}

function askMoveUp(uid) {
  const s = G.state; const pet = s.pshop.pets.find((x) => x.uid === uid);
  if (!pet) return;
  const sp = findPet(pet.id); const slot = petSlots()[sp.kind];
  const go = () => { const r = moveUpstairs(uid); if (r) toast(r.swapped ? `${esc(pet.name)} moved upstairs, and ${esc(r.swapped.name)} came down to live in the Pet Shop!` : `${esc(pet.name)} moved upstairs to your apartment! ⌂`, 4200); };
  if (!slot || !slot.id) { go(); return; }
  const old = PETS.find((x) => x.id === slot.id);
  const m = openModal(`<div class="hero pet-hero ps-duo">${old ? petSVG(old) : ''}${petSVG(sp)}</div><h2>Swap places?</h2>
    <p style="text-align:center">Your apartment has room for one ${esc(sp.kind)}. <b>${esc(slot.name)}</b> will come down to live in the Pet Shop as a Resident, and <b>${esc(pet.name)}</b> moves upstairs.</p>
    <div class="btns"><button class="pill" id="swNo">Not now</button><button class="pill go" id="swYes">Swap</button></div>`);
  m.querySelector('#swNo').onclick = closeModal;
  m.querySelector('#swYes').onclick = () => { closeModal(); go(); };
}

export function bindPetShop() {
  $('#psTabs').addEventListener('click', (e) => { const t = e.target.closest('[data-pstab]'); if (t) { tab = t.dataset.pstab; renderPetPanel(); } });
  $('#pscene').addEventListener('click', (e) => {
    if (e.target.closest('#psOpen')) { if (openPetShop()) toast(`The Pet Shop is open! Say hello to ${esc(KITTEN.name)} the kitten. 🐾`, 4200); return; }
    if (e.target.closest('#psStray')) { openStray(); return; }
    if (e.target.closest('#psMail')) { readPostcard(); return; }
    const ks = e.target.closest('[data-pskstyle]');
    if (ks) { const name = cycleKennel(+ks.dataset.pskstyle); toast(`${name} 🐾`); return; }
    if (e.target.closest('#psUp')) { goUpstairs(); return; }
    const k = e.target.closest('[data-pspet]');
    if (k) { openPetCard(+k.dataset.pspet); return; }
    if (e.target.closest('#psCount')) { const s = G.state; toast(`${s.pshop.pets.length} of ${capacity(s)} kennels in use. ${s.pshop.adopted} pets adopted so far.`); }
  });
  $('#psPanel').addEventListener('click', (e) => {
    const b = e.target.closest('button');
    if (!b || b.disabled) return;
    const d = b.dataset;
    if (d.pstake) { if (takeIn()) toast('Welcome to the Pet Shop! 🐾'); }
    else if (d.psnb) { const n = G.state.pshop.stray && G.state.pshop.stray.name; if (sendToNeighbour()) toast(`${esc(n)} found a loving home nearby. +1 ${ico('heart')}`); }
    else if (d.pskeep) keepPet(+d.pskeep, true);
    else if (d.psunkeep) keepPet(+d.psunkeep, false);
    else if (d.psup) askMoveUp(+d.psup);
    else if (d.psvisit) openPetCard(+d.psvisit);
    else if (d.psbuy) { if (buyPsUp(d.psbuy)) toast('Upgraded!'); }
    else if (d.pstreat) { const t = TREATS.find((x) => x.id === d.pstreat); if (t && buyTreat(t.id)) { toast(`Bought a ${esc(t.name.toLowerCase())}. You have ${G.state.pet.treats[t.id]}.`); renderPetPanel(); } }
    else if (d.pstheme) buyTheme(d.pstheme);
    else if (d.pspiece) setPiece(d.pspiece, d.id);
    else if (d.pslook) setLook(d.pslook, d.id);
  });
}
