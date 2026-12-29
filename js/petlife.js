// The apartment pet: adopt one, it wanders the room, naps in its bed, and eats treats up to 3 times a day.
import { G, save, changed, dayKey, earn, E } from './game.js?v=202612290040';
import { PETS, PET_FALLBACK, petSVG, TREATS, treatSVG, PET_BEDS } from './pets.js?v=202612290040';
import { $, esc, ico, toast, openModal, closeModal, fillIcons, money } from './ui.js?v=202612290040';
import { aptWidth } from './homes.js?v=202612290040';
import { play } from './audio.js?v=202612290040';
import { dressPet } from './sewing.js?v=202612290040';

export const FEEDS_PER_DAY = 3;
// Daily love: a hug, a pat or a treat each day keeps a pet happy. A pet that was missed yesterday
// scratches one piece of furniture. Tap the scratches to fix them. Nothing is ever broken for good.
export const CARE_HEARTS = 2;
export const SCRATCH_FIX_HEARTS = 10;
const NAMES = ['Mochi', 'Biscuit', 'Pudding', 'Bean', 'Muffin', 'Peaches', 'Dumpling', 'Sprinkles', 'Waffles', 'Cocoa'];
const BED_IDS = new Set(PET_BEDS.map((b) => b.id).concat(['katrina-catbed', 'katrina-catbed-blue']));

// One dog, one cat and one axolotl can live together. Each has its own name, bed naps and 3 treats a day.
export const KINDS = ['dog', 'cat', 'axolotl', 'ambulance', 'pig', 'flower', 'rabbit', 'hamster', 'bird', 'rare'];
// The pig slot only opens once Puddle the Pig has visited the bookshop.
// The flower sprite slot opens with the Flower friends sticker (meet every Flower Shop customer).
// Bunnies, hamsters and birds move in once the Pet Shop's Care corner can look after them.
export const CARE_KINDS = { rabbit: 1, hamster: 2, bird: 3 };
// Rare arrivals: one can live upstairs, picked from the rares you have met at the Pet Shop.
const rareMet = () => Object.keys((G.state.pshop && G.state.pshop.rareMet) || {});
const careLvl = () => (G.state.pshop && G.state.pshop.up && G.state.pshop.up.care) || 0;
export const openKinds = () => KINDS.filter((k) => (k !== 'pig' || (G.state.secrets && G.state.secrets.pig)) && (k !== 'flower' || (G.state.stickers && G.state.stickers.fcust)) && (!CARE_KINDS[k] || careLvl() >= CARE_KINDS[k]) && (k !== 'rare' || rareMet().length > 0));
const PLURAL = { dog: 'Dogs', cat: 'Cats', axolotl: 'Axolotls', ambulance: 'Rescue buddies (little ambulances)', pig: 'Piglets', flower: 'Flower sprites', rabbit: 'Bunnies', hamster: 'Hamsters', bird: 'Little birds', rare: 'Rare friends (ones you have met at the Pet Shop)' };
export const an = (k) => (k === 'axolotl' ? 'an axolotl' : k === 'ambulance' ? 'an ambulance buddy' : `a ${k}`);
const blank = () => ({ id: null, name: '', fedDay: '', fed: 0, adopted: 0, fedTotal: 0 });
export function petSlots() {
  const s = G.state;
  if (!s.pets || typeof s.pets !== 'object') s.pets = {};
  for (const k of KINDS) if (!s.pets[k] || typeof s.pets[k] !== 'object') s.pets[k] = blank();
  // Carry over the single pet from older saves.
  if (s.pet.id) {
    const p = findPet(s.pet.id);
    if (p && !s.pets[p.kind].id) {
      const o = s.pet;
      Object.assign(s.pets[p.kind], { id: p.id, name: o.name || p.name, fedDay: o.fedDay || '', fed: o.fed || 0, adopted: o.adopted || Date.now(), fedTotal: o.fedTotal || 0 });
    }
    s.pet.id = null;
  }
  for (const k of KINDS) {
    const st = s.pets[k];
    if (st.id) { const p = findPet(st.id); if (!p || p.kind !== k) st.id = null; else st.id = p.id; }
  }
  return s.pets;
}
const findPet = (id) => PETS.find((p) => p.id === id) || PETS.find((p) => p.id === (PET_FALLBACK[id] || ''));
export const myPet = (kind) => {
  const sl = petSlots();
  const k = kind || KINDS.find((x) => sl[x].id);
  return k && sl[k].id ? findPet(sl[k].id) : null;
};
export const myPets = () => KINDS.filter((k) => petSlots()[k].id).map((k) => ({ kind: k, p: myPet(k), st: G.state.pets[k] }));
export function fedToday(kind) {
  if (!kind) return myPets().reduce((a, x) => a + fedToday(x.kind), 0);
  const p = petSlots()[kind];
  return p.fedDay === dayKey() ? p.fed : 0;
}
export const feedsLeft = (kind) => kind ? Math.max(0, FEEDS_PER_DAY - fedToday(kind)) : myPets().reduce((a, x) => a + feedsLeft(x.kind), 0);
export const treatCount = () => Object.values(G.state.pet.treats).reduce((a, b) => a + b, 0);

export function buyTreat(id) {
  const t = TREATS.find((x) => x.id === id);
  const s = G.state;
  if (!t || s.money < t.coins) return false;
  s.money -= t.coins;
  s.pet.treats[id] = (s.pet.treats[id] || 0) + 1;
  play('coin');
  save();
  changed('money');
  return true;
}

export function feedPet(kind, id) {
  const s = G.state;
  const t = TREATS.find((x) => x.id === id);
  const pt = petSlots()[kind];
  if (!t || !pt || !pt.id || !(s.pet.treats[id] > 0) || feedsLeft(kind) <= 0) return false;
  if (pt.fedDay !== dayKey()) { pt.fedDay = dayKey(); pt.fed = 0; }
  s.pet.treats[id] -= 1;
  pt.fed += 1;
  markLoved(kind);
  pt.fedTotal = (pt.fedTotal || 0) + 1;
  s.hearts += t.hearts;
  play('pat');
  save();
  changed('hearts');
  celebrate(kind, t.hearts);
  checkGift(kind);
  return true;
}

// ---------- hugs, pats and scratched furniture ----------
const yesterday = () => dayKey(Date.now() - 864e5);
export const lovedToday = (kind) => petSlots()[kind].lovedDay === dayKey();
function markLoved(kind) {
  const pt = petSlots()[kind];
  pt.lovedDay = dayKey();
  const need = document.querySelector(`.pet-walker[data-kind="${kind}"] .pet-need`);
  if (need) need.remove();
}
// A hug or a pat: marks the day and wiggles the pet in the room. True if it is the first one today.
function giveLove(kind, how) {
  const pt = petSlots()[kind];
  const key = how === 'hug' ? 'hugDay' : 'patDay';
  const first = pt[key] !== dayKey();
  pt[key] = dayKey();
  markLoved(kind);
  const w = walkers.find((x) => x.kind === kind);
  if (w && w.el.isConnected) {
    w.el.classList.remove('happy', 'hugged', 'patted'); void w.el.offsetWidth;
    w.el.classList.add(how === 'hug' ? 'hugged' : 'patted', 'happy');
  }
  return first;
}
// how: 'hug' or 'pat'. Each gives a couple of hearts once a day.
export function careFor(kind, how) {
  const pt = petSlots()[kind];
  if (!pt.id) return false;
  const first = giveLove(kind, how);
  if (first) { G.state.hearts += CARE_HEARTS; changed('hearts'); }
  play('pat');
  save();
  const name = esc(pt.name);
  celebrate(kind, first ? CARE_HEARTS : 0, how === 'hug' ? `${name} loves your hug!` : `${name} loves being petted!`);
  checkGift(kind);
  return true;
}
export const pattedToday = (kind) => petSlots()[kind].patDay === dayKey();
// Pats every pet in the apartment. Returns the hearts earned; the caller adds them and saves, so the
// Pet all button can count the park pets in the same go.
export function patHomePets() {
  let hearts = 0;
  for (const { kind } of myPets()) {
    const n = giveLove(kind, 'pat') ? CARE_HEARTS : 0;
    hearts += n;
    floatHearts(kind, n);
    checkGift(kind);
  }
  return hearts;
}
// Once a day: any pet nobody loved yesterday scratches one piece of furniture (one scratch per pet at a time).
export function checkScratches() {
  const s = G.state;
  const placed = s.apartment.placed || [];
  const today = dayKey();
  const made = [];
  for (const { kind, st } of myPets()) {
    if (st.scratchCheck === today) continue;
    st.scratchCheck = today;
    // Pets from older saves start out loved, so nobody gets a surprise on day one.
    if (!st.lovedDay) { st.lovedDay = today; continue; }
    if (st.lovedDay === today || st.lovedDay === yesterday() || (st.adopted && dayKey(st.adopted) >= yesterday())) continue;
    if (placed.some((q) => q.scratch === kind)) continue;
    const pick = placed.filter((q) => !q.scratch && SCRATCHABLE(q.id));
    if (!pick.length) continue;
    const q = pick[Math.floor(Math.random() * pick.length)];
    q.scratch = kind;
    made.push({ kind, q });
  }
  if (made.length || myPets().length) save();
  return made;
}
let SCRATCHABLE = () => false;
export function setScratchable(fn) { SCRATCHABLE = fn; }
export function fixScratch(uid) {
  const s = G.state;
  const q = (s.apartment.placed || []).find((x) => x.uid === uid);
  if (!q || !q.scratch || s.hearts < SCRATCH_FIX_HEARTS) return false;
  s.hearts -= SCRATCH_FIX_HEARTS;
  delete q.scratch;
  play('coin');
  save();
  changed('hearts');
  return true;
}

// ---------- adopting ----------
export function openAdopt(onDone) {
  let pick = null;
  const sl = petSlots();
  const open = openKinds().filter((k) => !sl[k].id);
  if (!open.length) { toast('Every pet spot is full!'); return; }
  const section = (k) => `<div class="section-title">${PLURAL[k]}</div><div class="pet-grid">${PETS.filter((p) => p.kind === k && (k !== 'rare' || rareMet().includes(p.id))).map(card).join('')}</div>`;
  const draw = () => `<h2>Adopt ${open.length > 1 ? 'a pet' : an(open[0])}</h2>
    <p style="text-align:center">You can have <b>one of each kind of pet</b>. ${open.length === openKinds().length ? 'Pick your first friend!' : `Pick a new friend to join ${myPets().map((x) => esc(x.st.name)).join(' and ')}!`}</p>
    ${open.map(section).join('')}${openKinds().includes('flower') ? '' : '<p class="hint" style="text-align:center">🔒 <b>Flower sprites</b> move in when you earn the Flower friends sticker (meet all 8 Flower Shop customers).</p>'}
    <div class="btns sticky-btns"><button class="pill" id="adoptCancel">Not yet</button><button class="pill go" id="adoptNext" ${pick ? '' : 'disabled'}>${pick ? `Adopt the ${esc(PETS.find((p) => p.id === pick).name)}` : 'Tap a pet'}</button></div>`;
  const card = (p) => `<button class="pet-card ${pick === p.id ? 'on' : ''}" data-pet="${p.id}">${petSVG(p)}<span>${esc(p.name)}</span></button>`;
  const m = openModal(draw());
  m.classList.add('wide');
  m.onclick = (e) => {
    const b = e.target.closest('button');
    if (!b || b.disabled) return;
    if (b.dataset.pet) { pick = b.dataset.pet; const top = m.scrollTop; m.innerHTML = draw(); m.scrollTop = top; return; }
    if (b.id === 'adoptCancel') { closeModal(); return; }
    if (b.id === 'adoptNext') nameStep(pick, onDone);
  };
}

function nameStep(id, onDone) {
  const p = PETS.find((x) => x.id === id);
  const suggestion = NAMES[Math.floor(Math.random() * NAMES.length)];
  const m = openModal(`<div class="hero pet-hero">${petSVG(p)}</div><h2>Name your ${esc(p.name.toLowerCase())}</h2>
    <input type="text" id="petName" maxlength="14" value="${suggestion}" aria-label="Pet name">
    <p class="hint" style="text-align:center">Your pet will wander around the apartment and nap in a pet bed. Hug it, pet it or give it treats each day, or it might scratch the furniture!</p>
    <div class="btns"><button class="pill" id="petBack">Back</button><button class="pill go" id="petYes">Welcome home!</button></div>`);
  m.querySelector('#petBack').onclick = () => openAdopt(onDone);
  m.querySelector('#petYes').onclick = () => {
    const s = G.state;
    const pt = petSlots()[p.kind];
    if (pt.id) { closeModal(); return; }
    Object.assign(pt, blank(), { id, name: (m.querySelector('#petName').value || suggestion).trim().slice(0, 14) || suggestion, adopted: Date.now(), lovedDay: dayKey() });
    play('yay');
    save();
    closeModal();
    toast(`${esc(pt.name)} moved in! Tap your pet to hug it or give it treats.`);
    changed('apartment');
    if (onDone) onDone();
  };
}

// ---------- feeding ----------
export function openPetMenu(kind, openShop) {
  const s = G.state;
  const p = myPet(kind);
  if (!p) return;
  const pt = s.pets[kind];
  const draw = () => {
    const left = feedsLeft(kind);
    const owned = TREATS.filter((t) => s.pet.treats[t.id] > 0);
    return `<div class="hero pet-hero">${dressPet(kind, petSVG(p, { mood: left ? 'happy' : 'sleepy' }))}</div><h2>${esc(pt.name)} <button class="pill small rename-btn" id="petRename">Rename</button></h2>
      <div class="pet-care"><button class="pill ${pt.hugDay === dayKey() ? 'done' : 'go'}" id="petHug">🤗 Hug</button><button class="pill ${pt.patDay === dayKey() ? 'done' : 'go'}" id="petPat">✋ Pet</button><button class="pill ${pt.brushDay === dayKey() ? 'done' : 'go'}" id="petBrush">✨ Brush</button><button class="pill ${pt.playDay === dayKey() ? 'done' : 'go'}" id="petPlay">${TOY_ICON[toyOf(kind)]} Play</button></div>
      ${careMeterHTML(kind)}
      <p class="pet-love ${lovedToday(kind) ? 'ok' : ''}">${lovedToday(kind) ? `${esc(pt.name)} feels loved today ♥` : `${esc(pt.name)} misses you! A hug, a pet or a treat each day keeps the furniture safe from scratches.`}</p>
      <div class="pet-meals">${Array.from({ length: FEEDS_PER_DAY }, (_, i) => `<span class="${i < fedToday(kind) ? 'full' : ''}">${ico('heart')}</span>`).join('')}</div>
      <p style="text-align:center">${left ? `${esc(pt.name)} can have <b>${left} more treat${left > 1 ? 's' : ''}</b> today.` : `${esc(pt.name)} has a full tummy! Come back tomorrow for more treats.`}</p>
      ${owned.length ? `<div class="treat-list">${owned.map((t) => `<button class="treat-btn" data-feed="${t.id}" ${left ? '' : 'disabled'}><div class="treat-art">${treatSVG(t.id)}</div><b>${esc(t.name)}</b><span>x${s.pet.treats[t.id]} · +${t.hearts} ${ico('heart')}</span></button>`).join('')}</div>`
        : `<p class="hint" style="text-align:center">You have no treats yet. Buy some in the furniture <b>Shop</b> under <b>Pets</b>.</p>`}
      <div class="btns"><button class="pill" id="petClose">Close</button><button class="pill go" id="petShop">Buy treats</button></div>`;
  };
  const m = openModal(draw());
  m.onclick = (e) => {
    const b = e.target.closest('button');
    if (!b || b.disabled) return;
    if (b.id === 'petClose') { closeModal(); return; }
    if (b.id === 'petHug' || b.id === 'petPat') { closeModal(); careFor(kind, b.id === 'petHug' ? 'hug' : 'pat'); return; }
    if (b.id === 'petBrush') { openBrush(kind, () => openPetMenu(kind, openShop)); return; }
    if (b.id === 'petPlay') { openPlay(kind, () => openPetMenu(kind, openShop)); return; }
    if (b.id === 'petRename') { renamePet(kind, () => openPetMenu(kind, openShop)); return; }
    if (b.id === 'petShop') { closeModal(); openShop && openShop('pets'); return; }
    if (b.dataset.feed && feedPet(kind, b.dataset.feed)) {
      closeModal();
    }
  };
}

export function renamePet(kind, back) {
  const pt = petSlots()[kind];
  const m = openModal(`<div class="hero pet-hero">${petSVG(myPet(kind))}</div><h2>Rename your ${kind}</h2>
    <input type="text" id="petName" maxlength="14" value="${esc(pt.name)}" aria-label="Pet name">
    <div class="btns"><button class="pill" id="rnBack">Cancel</button><button class="pill go" id="rnSave">Save name</button></div>`);
  m.querySelector('#rnBack').onclick = () => back();
  m.querySelector('#rnSave').onclick = () => {
    const n = m.querySelector('#petName').value.trim().slice(0, 14);
    if (n) { pt.name = n; save(); changed('apartment'); toast(`Your ${kind} is now called ${esc(n)}!`); }
    back();
  };
}

// ---------- wandering in the room ----------
let walkers = [];
let timer = null;

export function renderPet(box, openShop) {
  walkers = [];
  myPets().forEach(({ kind, p, st }, i) => {
    const el = document.createElement('div');
    el.className = 'pet-walker';
    el.id = { dog: 'petWalker', cat: 'petWalkerCat', axolotl: 'petWalkerAxo', ambulance: 'petWalkerAmb', pig: 'petWalkerPig', flower: 'petWalkerFlower' }[kind] || `petWalker-${kind}`;
    if (kind === 'ambulance') el.classList.add('amb-walker');
    el.dataset.kind = kind;
    el.innerHTML = `<span class="pet-name">${esc(st.name)}</span>${st.lovedDay === dayKey() ? '' : '<span class="pet-need">♥</span>'}<div class="pet-bob">${dressPet(kind, petSVG(p))}</div>`;
    if (st._x == null) { st._x = [60, 34, 78, 46, 22][i] || 50; st._y = [92, 88, 90, 95, 94][i] || 90; }
    el.style.left = st._x + '%';
    el.style.top = st._y + '%';
    el.style.zIndex = String(20 + Math.round(st._y * 2) + 1);
    el.addEventListener('pointerdown', (e) => { e.stopPropagation(); });
    el.addEventListener('click', (e) => { e.stopPropagation(); openPetMenu(kind, openShop); });
    box.appendChild(el);
    walkers.push({ el, p, kind, nap: 0, bed: null });
    if (giftWaiting(kind)) placeGift(kind, box);
  });
  if (!timer) timer = setInterval(() => walkers.forEach(wander), 3200);
  const amb = walkers.find((w) => w.kind === 'ambulance');
  if (amb && Date.now() - lastSiren > SIREN_EVERY) setTimeout(() => siren(amb), 1500);
}

// The ambulance buddy zooms around the room with its lights flashing and says "wee woo wee woo" every 20 minutes.
const SIREN_EVERY = 20 * 60 * 1000;
let lastSiren = 0;
function siren(w) {
  if (!w.el.isConnected || document.hidden) return;
  lastSiren = Date.now();
  w.nap = 0; w.bed = null; w.el.classList.remove('napping');
  const st = G.state.pets[w.kind];
  const say = document.createElement('div');
  say.className = 'weewoo';
  say.textContent = 'Wee woo wee woo!';
  w.el.appendChild(say);
  w.el.classList.add('siren');
  const stops = [[14, 94], [86, 84], [20, 82], [80, 96], [st._x, st._y]];
  stops.forEach(([x, y], i) => setTimeout(() => {
    if (!w.el.isConnected) return;
    w.el.classList.toggle('face-left', x < st._x);
    st._x = x; st._y = y;
    w.el.style.left = x + '%'; w.el.style.top = y + '%';
    w.el.style.zIndex = String(20 + Math.round(y * 2) + 1);
  }, i * 900));
  setTimeout(() => { say.remove(); w.el.classList.remove('siren'); }, stops.length * 900 + 600);
}

function wander(w) {
  if (!w.el.isConnected || document.hidden) return;
  if (w.kind === 'ambulance' && Date.now() - lastSiren > SIREN_EVERY) { siren(w); return; }
  const st = G.state.pets[w.kind];
  const { el, p } = w;
  const bob = el.querySelector('.pet-bob');
  if (w.nap > 0) { w.nap--; if (!w.nap) { bob.innerHTML = dressPet(w.kind, petSVG(p)); el.classList.remove('napping'); w.bed = null; } return; }
  // Each pet naps in its own bed: skip a bed the other pet is using.
  const taken = new Set(walkers.filter((o) => o !== w && o.bed).map((o) => o.bed));
  const beds = G.state.apartment.placed.filter((q) => BED_IDS.has(q.id) && !taken.has(q));
  let x, y;
  if (beds.length && Math.random() < 0.22) {
    const b = beds[Math.floor(Math.random() * beds.length)];
    x = b.x / aptWidth(); y = b.y - 2.5;
    w.nap = 4; w.bed = b;
    setTimeout(() => { if (w.nap) { bob.innerHTML = dressPet(w.kind, petSVG(p, { mood: 'sleepy' })); el.classList.add('napping'); } }, 2300);
  } else if (Math.random() < 0.3) {
    return; // sit and look cute for a moment
  } else {
    x = Math.max(8 / aptWidth(), Math.min(100 - 8 / aptWidth(), st._x + (Math.random() * 50 - 25) / aptWidth())); // steps the same size in any home
    y = Math.max(76, Math.min(98, st._y + (Math.random() * 14 - 7)));
  }
  el.classList.toggle('face-left', x < st._x);
  el.classList.add('walking');
  setTimeout(() => el.classList.remove('walking'), 2300);
  st._x = x; st._y = y;
  el.style.left = x + '%';
  el.style.top = y + '%';
  el.style.zIndex = String(20 + Math.round(y * 2) + 1);
}

function celebrate(kind, n, msg) {
  const name = G.state.pets[kind].name;
  setTimeout(() => toast(`${msg || `${esc(name)} loved it!`}${n ? ` +${n} hearts` : ''}`), 200);
  floatHearts(kind, n);
}
function floatHearts(kind, n) {
  const w = walkers.find((x) => x.kind === kind);
  const el = w && w.el;
  if (!el || !el.isConnected) return;
  el.classList.remove('happy'); void el.offsetWidth; el.classList.add('happy');
  for (let i = 0; i < Math.min(Math.max(n, 3), 6); i++) {
    const h = document.createElement('div');
    h.className = 'pet-heart';
    h.style.left = (30 + Math.random() * 40) + '%';
    h.style.animationDelay = (i * 0.12) + 's';
    h.innerHTML = ico('heart');
    el.appendChild(h);
    setTimeout(() => h.remove(), 1600);
  }
}

// ---------- brushing, playtime and little gifts ----------
// Four kinds of care a day: a treat, a hug or a pat, a brush and a play. Do all four and the pet
// brings you a little present, once a day. Brushing and playing are small tap games.
export const BRUSH_STROKES = 8;
export const PLAY_CATCHES = 5;
const TOYS = { dog: 'ball', cat: 'yarn', axolotl: 'bubble', flower: 'petal', bird: 'feather', hamster: 'seed', rabbit: 'carrot', pig: 'ball', ambulance: 'ball', rare: 'star' };
export const toyOf = (kind) => TOYS[kind] || 'ball';
const TOY_ICON = { ball: '🎾', yarn: '🧶', bubble: '🫧', petal: '🌸', feather: '🪶', seed: '🌻', carrot: '🥕', star: '⭐' };
const TOY_WORD = { ball: 'ball', yarn: 'yarn ball', bubble: 'bubble', petal: 'petal', feather: 'feather', seed: 'sunflower seed', carrot: 'carrot', star: 'star' };
export function careDone(kind) {
  const pt = petSlots()[kind]; const d = dayKey();
  return { treat: pt.fedDay === d && pt.fed > 0, love: pt.hugDay === d || pt.patDay === d, brush: pt.brushDay === d, play: pt.playDay === d };
}
export const careCount = (kind) => Object.values(careDone(kind)).filter(Boolean).length;
export const giftWaiting = (kind) => { const pt = petSlots()[kind]; return !!pt.id && pt.giftDay === dayKey() && !pt.giftOpen; };
function careMeterHTML(kind) {
  const c = careDone(kind); const pt = petSlots()[kind]; const n = careCount(kind);
  const chip = (on, icon, word) => `<span class="cm-chip ${on ? 'on' : ''}"><i>${on ? '✓' : icon}</i>${word}</span>`;
  const note = pt.giftDay === dayKey() ? (pt.giftOpen ? `${esc(pt.name)} already brought you a gift today. More tomorrow!` : `${esc(pt.name)} left you a present in the room. Tap it to open!`)
    : n === 3 ? `One more and ${esc(pt.name)} will bring you a little gift!` : `Do all four today and ${esc(pt.name)} will bring you a little gift.`;
  return `<div class="care-meter"><div class="cm-chips">${chip(c.treat, '🍪', 'Treat')}${chip(c.love, '🤗', 'Hug or pet')}${chip(c.brush, '✨', 'Brush')}${chip(c.play, TOY_ICON[toyOf(kind)], 'Play')}</div><p class="cm-note">${note}</p></div>`;
}
function finishCare(kind, key) {
  const pt = petSlots()[kind];
  const first = pt[key] !== dayKey();
  pt[key] = dayKey();
  markLoved(kind);
  if (first) { G.state.hearts += CARE_HEARTS; changed('hearts'); }
  save();
  return first;
}
// All four kinds of care done today: the pet trots off and comes back with a present.
export function checkGift(kind) {
  const pt = petSlots()[kind];
  if (!pt.id || careCount(kind) < 4 || pt.giftDay === dayKey()) return false;
  pt.giftDay = dayKey(); pt.giftOpen = false;
  save();
  setTimeout(() => toast(`🎁 ${esc(pt.name)} trotted off and came back with a present! Tap it in the room to open.`, 4200), 900);
  const w = walkers.find((x) => x.kind === kind);
  if (w && w.el.isConnected) placeGift(kind, w.el.parentNode);
  return true;
}
const GIFT_SVG = `<svg viewBox="0 0 40 40" aria-hidden="true"><ellipse cx="20" cy="37" rx="14" ry="2.5" fill="#6b4a3f" opacity=".15"/><rect x="7" y="17" width="26" height="19" rx="3" fill="#ffc9d9" stroke="#6b4a3f" stroke-width="2"/><rect x="5" y="12" width="30" height="7" rx="2.5" fill="#ff9fbd" stroke="#6b4a3f" stroke-width="2"/><path d="M20 12 V36" stroke="#fff3b0" stroke-width="4"/><path d="M20 12 C14 4 8 8 12 12Z M20 12 C26 4 32 8 28 12Z" fill="#fff3b0" stroke="#6b4a3f" stroke-width="1.8" stroke-linejoin="round"/><circle cx="12" cy="26" r="1.4" fill="#fff"/><circle cx="28" cy="30" r="1.4" fill="#fff"/></svg>`;
export const giftSVG = () => GIFT_SVG;
function placeGift(kind, box) {
  if (!box || box.querySelector(`.pet-gift[data-gift="${kind}"]`)) return;
  const st = petSlots()[kind];
  const b = document.createElement('button');
  b.className = 'pet-gift'; b.dataset.gift = kind;
  b.setAttribute('aria-label', `A present from ${st.name}. Tap to open`);
  b.innerHTML = GIFT_SVG;
  b.style.left = Math.min(94, (st._x == null ? 50 : st._x) + 6) + '%';
  b.style.top = Math.min(98, (st._y == null ? 90 : st._y) + 1) + '%';
  b.addEventListener('pointerdown', (e) => e.stopPropagation());
  b.addEventListener('click', (e) => { e.stopPropagation(); openGift(kind); });
  box.appendChild(b);
}
// What's inside: hearts, a treat, some coins or (now and then) a Mystery seed packet.
export function rollGift(kind, r = Math.random()) {
  const s = G.state;
  if (r < 0.4) { const n = 5 + Math.floor(Math.random() * 4); s.hearts += n; changed('hearts'); return { type: 'hearts', n, text: `${n} hearts` }; }
  if (r < 0.65) { const t = TREATS[Math.floor(Math.random() * TREATS.length)]; s.pet.treats[t.id] = (s.pet.treats[t.id] || 0) + 1; return { type: 'treat', id: t.id, text: `a ${t.name.toLowerCase()}` }; }
  if (r < 0.85 || !s.garden) { const n = Math.max(50, Math.round(E.activeMoneyPerMinute(s) * 3)); earn(n); changed('money'); return { type: 'coins', n, text: `${money(n)} in shiny coins` }; }
  s.garden.packets.mystery = (s.garden.packets.mystery || 0) + 1;
  return { type: 'packet', text: 'a Mystery seed packet for the garden' };
}
const FOUND = { dog: 'dug up', cat: 'found under the sofa', bird: 'carried home', axolotl: 'blew a bubble around', flower: 'grew' };
export function openGift(kind) {
  const pt = petSlots()[kind];
  if (!giftWaiting(kind)) return null;
  pt.giftOpen = true;
  const g = rollGift(kind);
  save();
  document.querySelectorAll(`.pet-gift[data-gift="${kind}"]`).forEach((el) => el.remove());
  play('yay');
  const pic = g.type === 'treat' ? treatSVG(g.id) : g.type === 'hearts' ? `<div class="gift-big">${ico('heart')}</div>` : g.type === 'coins' ? `<div class="gift-big">${ico('coin')}</div>` : '<div class="gift-big">🌱</div>';
  const m = openModal(`<div class="hero gift-hero"><div class="gift-open">${GIFT_SVG}</div><div class="gift-prize">${pic}</div></div>
    <h2>A present from ${esc(pt.name)}!</h2><p style="text-align:center">${esc(pt.name)} ${FOUND[kind] || 'found'} <b>${esc(g.text)}</b> just for you.</p>
    <p class="hint" style="text-align:center">Give ${esc(pt.name)} a treat, a hug, a brush and a play each day for another present tomorrow.</p>
    <div class="btns"><button class="pill go" id="giftOk">Thank you, ${esc(pt.name)}!</button></div>`);
  m.querySelector('#giftOk').onclick = () => { closeModal(); celebrate(kind, 0, `${esc(pt.name)} is so proud!`); };
  return g;
}

// Brushing: stroke the pet (or tap it) and the fur gets fluffier and sparklier.
export function openBrush(kind, back) {
  const p = myPet(kind); const pt = petSlots()[kind];
  if (!p) return;
  let n = pt.brushDay === dayKey() ? BRUSH_STROKES : 0; let dist = 0; let last = null;
  const m = openModal(`<h2>Brush ${esc(pt.name)}</h2><p class="hint" style="text-align:center">${n ? `${esc(pt.name)} is already brushed today, but a little more never hurts!` : `Stroke ${esc(pt.name)} with your finger, or tap, to brush.`}</p>
    <div class="brush-pad" id="brushPad"><div class="brush-pet">${dressPet(kind, petSVG(p))}</div></div>
    <div class="care-bar"><div style="width:${n ? 100 : 0}%"></div></div><p class="care-count" id="brushCount">${n ? 'So fluffy! ✨' : `0 of ${BRUSH_STROKES} strokes`}</p>
    <div class="btns"><button class="pill" id="brushBack">${n ? 'Done' : 'Back'}</button></div>`);
  const pad = m.querySelector('#brushPad');
  const stroke = (x, y) => {
    const r = pad.getBoundingClientRect();
    const sp = document.createElement('span'); sp.className = 'brush-spark'; sp.textContent = ['✨', '💗', '✨', '🫧'][Math.floor(Math.random() * 4)];
    sp.style.left = (x == null || !r.width ? 30 + Math.random() * 40 : ((x - r.left) / r.width) * 100) + '%';
    sp.style.top = (y == null || !r.height ? 30 + Math.random() * 40 : ((y - r.top) / r.height) * 100) + '%';
    pad.appendChild(sp); setTimeout(() => sp.remove(), 900);
    const pet = pad.querySelector('.brush-pet'); pet.classList.remove('wiggle'); void pet.offsetWidth; pet.classList.add('wiggle');
    if (n >= BRUSH_STROKES) return;
    n += 1;
    m.querySelector('.care-bar > div').style.width = Math.round((n / BRUSH_STROKES) * 100) + '%';
    m.querySelector('#brushCount').textContent = n < BRUSH_STROKES ? `${n} of ${BRUSH_STROKES} strokes` : 'So fluffy! ✨';
    play('pat');
    if (n === BRUSH_STROKES) {
      const first = finishCare(kind, 'brushDay');
      pad.classList.add('shiny'); play('yay');
      m.querySelector('#brushBack').textContent = 'Done';
      toast(`${esc(pt.name)} looks so fluffy!${first ? ` +${CARE_HEARTS} hearts` : ''}`);
      checkGift(kind);
    }
  };
  pad.addEventListener('pointerdown', (e) => { last = { x: e.clientX, y: e.clientY }; dist = 0; });
  pad.addEventListener('pointermove', (e) => {
    if (!last) return;
    dist += Math.hypot(e.clientX - last.x, e.clientY - last.y); last = { x: e.clientX, y: e.clientY };
    if (dist >= 60) { dist = 0; stroke(e.clientX, e.clientY); }
  });
  const up = () => { last = null; };
  pad.addEventListener('pointerup', up); pad.addEventListener('pointerleave', up); pad.addEventListener('pointercancel', up);
  pad.addEventListener('click', (e) => stroke(e.clientX || null, e.clientY || null));
  m.querySelector('#brushBack').onclick = () => (back ? back() : closeModal());
}

// Playtime: the toy hops around the play mat. Tap it and the pet pounces after it.
export function openPlay(kind, back) {
  const p = myPet(kind); const pt = petSlots()[kind];
  if (!p) return;
  const toy = toyOf(kind);
  const done0 = pt.playDay === dayKey();
  let n = done0 ? PLAY_CATCHES : 0;
  const m = openModal(`<h2>Play with ${esc(pt.name)}</h2><p class="hint" style="text-align:center">Tap the ${TOY_WORD[toy]} and ${esc(pt.name)} will pounce on it!</p>
    <div class="play-mat" id="playMat"><button class="play-toy" id="playToy" aria-label="Tap the ${TOY_WORD[toy]}">${TOY_ICON[toy]}</button><div class="play-pet" id="playPet">${dressPet(kind, petSVG(p))}</div></div>
    <div class="care-bar"><div style="width:${done0 ? 100 : 0}%"></div></div><p class="care-count" id="playCount">${done0 ? 'What a fun game! 🎉' : `0 of ${PLAY_CATCHES} catches`}</p>
    <div class="btns"><button class="pill" id="playBack">${done0 ? 'Done' : 'Back'}</button></div>`);
  const mat = m.querySelector('#playMat'); const tb = m.querySelector('#playToy'); const pet = m.querySelector('#playPet');
  let tx = 70; let ty = 30;
  const hop = () => { tx = 12 + Math.random() * 76; ty = 12 + Math.random() * 46; tb.style.left = tx + '%'; tb.style.top = ty + '%'; };
  hop();
  const timer = setInterval(() => { if (!tb.isConnected || document.getElementById('playToy') !== tb) { clearInterval(timer); return; } hop(); }, 1500);
  tb.addEventListener('click', (e) => {
    e.stopPropagation();
    pet.classList.toggle('face-left', tx < parseFloat(pet.style.left || 50));
    pet.style.left = Math.max(14, Math.min(86, tx)) + '%';
    pet.classList.remove('pounce'); void pet.offsetWidth; pet.classList.add('pounce');
    const sp = document.createElement('span'); sp.className = 'brush-spark'; sp.textContent = '💗'; sp.style.left = tx + '%'; sp.style.top = ty + '%';
    mat.appendChild(sp); setTimeout(() => sp.remove(), 900);
    hop();
    if (n >= PLAY_CATCHES) return;
    n += 1;
    m.querySelector('.care-bar > div').style.width = Math.round((n / PLAY_CATCHES) * 100) + '%';
    m.querySelector('#playCount').textContent = n < PLAY_CATCHES ? `${n} of ${PLAY_CATCHES} catches` : 'What a fun game! 🎉';
    play('pat');
    if (n === PLAY_CATCHES) {
      const first = finishCare(kind, 'playDay');
      play('yay');
      m.querySelector('#playBack').textContent = 'Done';
      toast(`${esc(pt.name)} had so much fun!${first ? ` +${CARE_HEARTS} hearts` : ''}`);
      checkGift(kind);
    }
  });
  m.querySelector('#playBack').onclick = () => { clearInterval(timer); back ? back() : closeModal(); };
}
