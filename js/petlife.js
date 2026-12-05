// The apartment pet: adopt one, it wanders the room, naps in its bed, and eats treats up to 3 times a day.
import { G, save, changed, dayKey } from './game.js?v=202612051924';
import { PETS, petSVG, TREATS, treatSVG, PET_BEDS } from './pets.js?v=202612051924';
import { $, esc, ico, toast, openModal, closeModal, fillIcons, money } from './ui.js?v=202612051924';
import { play } from './audio.js?v=202612051924';

export const FEEDS_PER_DAY = 3;
const NAMES = ['Mochi', 'Biscuit', 'Pudding', 'Bean', 'Muffin', 'Peaches', 'Dumpling', 'Sprinkles', 'Waffles', 'Cocoa'];
const BED_IDS = new Set(PET_BEDS.map((b) => b.id).concat(['katrina-catbed', 'katrina-catbed-blue']));

export const myPet = () => PETS.find((p) => p.id === G.state.pet.id) || null;
export function fedToday() { const p = G.state.pet; return p.fedDay === dayKey() ? p.fed : 0; }
export const feedsLeft = () => Math.max(0, FEEDS_PER_DAY - fedToday());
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

export function feedPet(id) {
  const s = G.state;
  const t = TREATS.find((x) => x.id === id);
  if (!t || !s.pet.id || !(s.pet.treats[id] > 0) || feedsLeft() <= 0) return false;
  if (s.pet.fedDay !== dayKey()) { s.pet.fedDay = dayKey(); s.pet.fed = 0; }
  s.pet.treats[id] -= 1;
  s.pet.fed += 1;
  s.pet.fedTotal = (s.pet.fedTotal || 0) + 1;
  s.hearts += t.hearts;
  play('pat');
  save();
  changed('hearts');
  celebrate(t.hearts);
  return true;
}

// ---------- adopting ----------
export function openAdopt(onDone) {
  let pick = null;
  const draw = () => `<h2>Adopt a pet</h2>
    <p style="text-align:center">Pick one friend to live in your apartment. <b>You can only adopt one</b>, so choose your favourite!</p>
    <div class="section-title">Dogs</div><div class="pet-grid">${PETS.filter((p) => p.kind === 'dog').map(card).join('')}</div>
    <div class="section-title">Cats</div><div class="pet-grid">${PETS.filter((p) => p.kind === 'cat').map(card).join('')}</div>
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
    <p class="hint" style="text-align:center">Your pet will wander around the apartment and nap in a pet bed. Feed it treats up to 3 times a day for hearts.</p>
    <div class="btns"><button class="pill" id="petBack">Back</button><button class="pill go" id="petYes">Welcome home!</button></div>`);
  m.querySelector('#petBack').onclick = () => openAdopt(onDone);
  m.querySelector('#petYes').onclick = () => {
    const s = G.state;
    if (s.pet.id) { closeModal(); return; }
    s.pet.id = id;
    s.pet.name = (m.querySelector('#petName').value || suggestion).trim().slice(0, 14) || suggestion;
    s.pet.adopted = Date.now();
    play('yay');
    save();
    closeModal();
    toast(`${esc(s.pet.name)} moved in! Tap your pet to feed it treats.`);
    changed('apartment');
    if (onDone) onDone();
  };
}

// ---------- feeding ----------
export function openPetMenu(openShop) {
  const s = G.state;
  const p = myPet();
  if (!p) return;
  const draw = () => {
    const left = feedsLeft();
    const owned = TREATS.filter((t) => s.pet.treats[t.id] > 0);
    return `<div class="hero pet-hero">${petSVG(p, { mood: left ? 'happy' : 'sleepy' })}</div><h2>${esc(s.pet.name)} <button class="pill small rename-btn" id="petRename">Rename</button></h2>
      <div class="pet-meals">${Array.from({ length: FEEDS_PER_DAY }, (_, i) => `<span class="${i < fedToday() ? 'full' : ''}">${ico('heart')}</span>`).join('')}</div>
      <p style="text-align:center">${left ? `${s.pet.name} can have <b>${left} more treat${left > 1 ? 's' : ''}</b> today.` : `${esc(s.pet.name)} has a full tummy! Come back tomorrow for more treats.`}</p>
      ${owned.length ? `<div class="treat-list">${owned.map((t) => `<button class="treat-btn" data-feed="${t.id}" ${left ? '' : 'disabled'}><div class="treat-art">${treatSVG(t.id)}</div><b>${esc(t.name)}</b><span>x${s.pet.treats[t.id]} · +${t.hearts} ${ico('heart')}</span></button>`).join('')}</div>`
        : `<p class="hint" style="text-align:center">You have no treats yet. Buy some in the furniture <b>Shop</b> under <b>Pets</b>.</p>`}
      <div class="btns"><button class="pill" id="petClose">Close</button><button class="pill go" id="petShop">Buy treats</button></div>`;
  };
  const m = openModal(draw());
  m.onclick = (e) => {
    const b = e.target.closest('button');
    if (!b || b.disabled) return;
    if (b.id === 'petClose') { closeModal(); return; }
    if (b.id === 'petRename') { renamePet(() => openPetMenu(openShop)); return; }
    if (b.id === 'petShop') { closeModal(); openShop && openShop('pets'); return; }
    if (b.dataset.feed && feedPet(b.dataset.feed)) {
      closeModal();
    }
  };
}

export function renamePet(back) {
  const s = G.state;
  const m = openModal(`<div class="hero pet-hero">${petSVG(myPet())}</div><h2>Rename your pet</h2>
    <input type="text" id="petName" maxlength="14" value="${esc(s.pet.name)}" aria-label="Pet name">
    <div class="btns"><button class="pill" id="rnBack">Cancel</button><button class="pill go" id="rnSave">Save name</button></div>`);
  m.querySelector('#rnBack').onclick = () => back();
  m.querySelector('#rnSave').onclick = () => {
    const n = m.querySelector('#petName').value.trim().slice(0, 14);
    if (n) { s.pet.name = n; save(); changed('apartment'); toast(`Your pet is now called ${esc(n)}!`); }
    back();
  };
}

// ---------- wandering in the room ----------
let walker = null;
let timer = null;
let napping = 0;

export function renderPet(box, openShop) {
  const p = myPet();
  walker = null;
  if (!p) return;
  const el = document.createElement('div');
  el.className = 'pet-walker';
  el.id = 'petWalker';
  el.innerHTML = `<span class="pet-name">${esc(G.state.pet.name)}</span><div class="pet-bob">${petSVG(p)}</div>`;
  const st = G.state.pet;
  if (st._x == null) { st._x = 60; st._y = 92; }
  el.style.left = st._x + '%';
  el.style.top = st._y + '%';
  el.style.zIndex = String(20 + Math.round(st._y * 2) + 1);
  el.addEventListener('pointerdown', (e) => { e.stopPropagation(); });
  el.addEventListener('click', (e) => { e.stopPropagation(); openPetMenu(openShop); });
  box.appendChild(el);
  walker = { el, p };
  if (!timer) timer = setInterval(wander, 3200);
}

function wander() {
  if (!walker || !walker.el.isConnected || document.hidden) return;
  const st = G.state.pet;
  const { el, p } = walker;
  const bob = el.querySelector('.pet-bob');
  if (napping > 0) { napping--; if (!napping) { bob.innerHTML = petSVG(p); el.classList.remove('napping'); } return; }
  const beds = G.state.apartment.placed.filter((q) => BED_IDS.has(q.id));
  let x, y;
  if (beds.length && Math.random() < 0.22) {
    const b = beds[Math.floor(Math.random() * beds.length)];
    x = b.x; y = b.y - 2.5;
    napping = 4;
    setTimeout(() => { if (napping && walker) { bob.innerHTML = petSVG(p, { mood: 'sleepy' }) ; el.classList.add('napping'); } }, 2300);
  } else if (Math.random() < 0.3) {
    return; // sit and look cute for a moment
  } else {
    x = Math.max(8, Math.min(92, st._x + (Math.random() * 50 - 25)));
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

function celebrate(n) {
  const el = walker && walker.el;
  if (!el || !el.isConnected) return;
  el.classList.remove('happy'); void el.offsetWidth; el.classList.add('happy');
  for (let i = 0; i < Math.min(n, 6); i++) {
    const h = document.createElement('div');
    h.className = 'pet-heart';
    h.style.left = (30 + Math.random() * 40) + '%';
    h.style.animationDelay = (i * 0.12) + 's';
    h.innerHTML = ico('heart');
    el.appendChild(h);
    setTimeout(() => h.remove(), 1600);
  }
  setTimeout(() => toast(`${esc(G.state.pet.name)} loved it! +${n} hearts`), 200);
}
