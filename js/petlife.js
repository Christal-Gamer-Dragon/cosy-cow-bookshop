// The apartment pet: adopt one, it wanders the room, naps in its bed, and eats treats up to 3 times a day.
import { G, save, changed, dayKey } from './game.js?v=202612112355';
import { PETS, PET_FALLBACK, petSVG, TREATS, treatSVG, PET_BEDS } from './pets.js?v=202612112355';
import { $, esc, ico, toast, openModal, closeModal, fillIcons, money } from './ui.js?v=202612112355';
import { aptWidth } from './homes.js?v=202612112355';
import { play } from './audio.js?v=202612112355';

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
// how: 'hug' or 'pat'. Each gives a couple of hearts once a day.
export function careFor(kind, how) {
  const pt = petSlots()[kind];
  if (!pt.id) return false;
  const key = how === 'hug' ? 'hugDay' : 'patDay';
  const first = pt[key] !== dayKey();
  pt[key] = dayKey();
  markLoved(kind);
  if (first) { G.state.hearts += CARE_HEARTS; changed('hearts'); }
  play('pat');
  save();
  const w = walkers.find((x) => x.kind === kind);
  const name = esc(pt.name);
  if (w && w.el.isConnected) {
    w.el.classList.remove('happy', 'hugged', 'patted'); void w.el.offsetWidth;
    w.el.classList.add(how === 'hug' ? 'hugged' : 'patted', 'happy');
  }
  celebrate(kind, first ? CARE_HEARTS : 0, how === 'hug' ? `${name} loves your hug!` : `${name} loves being petted!`);
  return true;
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
    return `<div class="hero pet-hero">${petSVG(p, { mood: left ? 'happy' : 'sleepy' })}</div><h2>${esc(pt.name)} <button class="pill small rename-btn" id="petRename">Rename</button></h2>
      <div class="pet-care"><button class="pill ${pt.hugDay === dayKey() ? 'done' : 'go'}" id="petHug">🤗 Hug</button><button class="pill ${pt.patDay === dayKey() ? 'done' : 'go'}" id="petPat">✋ Pet</button></div>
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
    el.innerHTML = `<span class="pet-name">${esc(st.name)}</span>${st.lovedDay === dayKey() ? '' : '<span class="pet-need">♥</span>'}<div class="pet-bob">${petSVG(p)}</div>`;
    if (st._x == null) { st._x = [60, 34, 78, 46, 22][i] || 50; st._y = [92, 88, 90, 95, 94][i] || 90; }
    el.style.left = st._x + '%';
    el.style.top = st._y + '%';
    el.style.zIndex = String(20 + Math.round(st._y * 2) + 1);
    el.addEventListener('pointerdown', (e) => { e.stopPropagation(); });
    el.addEventListener('click', (e) => { e.stopPropagation(); openPetMenu(kind, openShop); });
    box.appendChild(el);
    walkers.push({ el, p, kind, nap: 0, bed: null });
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
  if (w.nap > 0) { w.nap--; if (!w.nap) { bob.innerHTML = petSVG(p); el.classList.remove('napping'); w.bed = null; } return; }
  // Each pet naps in its own bed: skip a bed the other pet is using.
  const taken = new Set(walkers.filter((o) => o !== w && o.bed).map((o) => o.bed));
  const beds = G.state.apartment.placed.filter((q) => BED_IDS.has(q.id) && !taken.has(q));
  let x, y;
  if (beds.length && Math.random() < 0.22) {
    const b = beds[Math.floor(Math.random() * beds.length)];
    x = b.x / aptWidth(); y = b.y - 2.5;
    w.nap = 4; w.bed = b;
    setTimeout(() => { if (w.nap) { bob.innerHTML = petSVG(p, { mood: 'sleepy' }); el.classList.add('napping'); } }, 2300);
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
  const w = walkers.find((x) => x.kind === kind);
  const name = G.state.pets[kind].name;
  setTimeout(() => toast(`${msg || `${esc(name)} loved it!`}${n ? ` +${n} hearts` : ''}`), 200);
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
