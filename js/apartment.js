// The upstairs studio apartment: buy fruity furniture with hearts and arrange it by dragging.
import { G, buyFurniture, placeItem, storeItem, storageCount, buySurface, save, changed, dayKey, E } from './game.js?v=202612281646';
import { FURNITURE, SETS, WALLPAPERS, FLOORS, COWS } from './data.js?v=202612281646';
import { furnitureSVG } from './art.js?v=202612281646';
import { prizeLock, prizeHint } from './rarecows.js?v=202612281646';
import { $, $$, esc, ico, toast, openModal, closeModal, fillIcons, money, burstAt } from './ui.js?v=202612281646';
import { showHelp, helpOnce } from './gamehelp.js?v=202612281646';
import { play } from './audio.js?v=202612281646';
import { PETS, petSVG, TREATS, treatSVG } from './pets.js?v=202612281646';
import { floralOpen } from './floral.js?v=202612281646';
import { TOWN_LOOKS, townLookOpen } from './townlooks.js?v=202612281646';
import { SPIRITS, spiritSVG, SPIRIT_VIEW, SPIRIT_RENAMES, LORE, RARITY, SPIRIT_GOALS, spiritReady, giveSpiritGifts, SPIRIT_WALLS } from './spirits.js?v=202612281646';
import { fromApartment, toApartment, park, patParkPets, PAT_HEARTS } from './park.js?v=202612281646';
import { aptWidth, homeLookHTML, homesPanelHTML, buyHome, moveHome, packHome, needsChoice, tapFx, homeHotHTML, homeNightHTML, FX_SAY, HOMES, homeOf } from './homes.js?v=202612281646';
import { friendsCardHTML, openCowFriends, renderVisitors } from './cowfriends.js?v=202612281646';
import { openSewing, dressPet, sewButtonArt, sewingNote } from './sewing.js?v=202612281646';
import { KINDS, openKinds, an, openPetMenu, renderPet, myPet, myPets, buyTreat, openAdopt, feedsLeft, fedToday, FEEDS_PER_DAY, renamePet, checkScratches, setScratchable, fixScratch, SCRATCH_FIX_HEARTS, CARE_HEARTS, patHomePets, pattedToday } from './petlife.js?v=202612281646';

let mode = 'storage';
let decorKind = 'wall';
let selected = null;
let drag = null;
let trayFilter = 'all';
let lastTrayFilter = 'all';
// Storage tray filters: one per furniture set, plus windows and little extras.
const trayKey = (f) => f.group || f.set || 'extras';
const trayName = (k) => k === 'extras' ? 'Little extras' : k === 'windows' ? 'Windows' : ((SETS.find((st) => st.id === k) || {}).name || k).replace(/ set$/i, '');

// Items can go almost anywhere: floor things can sit up on tables and shelves, wall things anywhere on the wall.
const LIMITS = {
  wall: { y0: 8, y1: 66 },
  floor: { y0: 34, y1: 99 },
  rug: { y0: 60, y1: 97 },
};
const snap = (v) => Math.round(v / 0.5) * 0.5;
// Stacking order: further down the room is in front, and Forward / Back moves an item up or down the stack.
const zFor = (f, p) => Math.max(1, (f.kind === 'rug' ? 5 : f.id.startsWith('window-') ? 6 : f.kind === 'wall' ? 8 : 20 + Math.round(p.y * 2)) + (p.z || 0) * 25);
const def = (id) => FURNITURE.find((f) => f.id === id);
// Small things sitting up on a bigger piece (a lamp on a table, a plant on a shelf) go in front of it,
// so they never vanish behind the thing they sit on. Forward / Back still nudge on top of this.
function stackZ(placed) {
  const z = new Map();
  const items = placed.map((p) => ({ p, f: def(p.id) })).filter((x) => x.f);
  for (const { p, f } of items) z.set(p.uid, zFor(f, p));
  for (const { p, f } of items) {
    if (f.kind !== 'floor') continue;
    for (const { p: q, f: g } of items) {
      if (q === p || g.kind !== 'floor' || g.w <= f.w) continue;
      const over = Math.abs(p.x - q.x) < g.w / 2 + 1;
      const onTop = p.y < q.y - 2 && p.y > q.y - 48;
      if (over && onTop && z.get(p.uid) <= z.get(q.uid)) z.set(p.uid, z.get(q.uid) + 1 + Math.max(0, p.z || 0) * 25);
    }
  }
  return z;
}
let justPlaced = 0;

// Pets only scratch floor furniture: not rugs, wall things, windows or their own beds.
setScratchable((id) => { const f = def(id); return !!f && f.kind === 'floor' && !f.starter && !/bed|pedestal/.test(id); });
const SCRATCH_SVG = '<svg viewBox="0 0 40 30" preserveAspectRatio="none" aria-hidden="true">' + [0, 1, 2].map((i) => `<path d="M${10 + i * 8} 4 Q${14 + i * 8} 14 ${8 + i * 8} 26" stroke="#6b4a3f" stroke-width="4.4" fill="none" stroke-linecap="round" opacity=".55"/><path d="M${10 + i * 8} 4 Q${14 + i * 8} 14 ${8 + i * 8} 26" stroke="#fff3e0" stroke-width="2" fill="none" stroke-linecap="round"/>`).join('') + '</svg>';
function openFix(p) {
  const s = G.state;
  const f = def(p.id);
  const pet = s.pets && s.pets[p.scratch];
  const name = pet && pet.name ? esc(pet.name) : 'Your pet';
  const can = s.hearts >= SCRATCH_FIX_HEARTS;
  const m = openModal(`<div class="hero scratch-hero"><div class="scratch-wrap">${furnitureSVG(p.id, COWS)}<div class="scratch-marks">${SCRATCH_SVG}</div></div></div>
    <h2>Scratched ${esc(f ? f.name.toLowerCase() : 'furniture')}</h2>
    <p style="text-align:center">${name} felt a bit left out yesterday and scratched this. Fix it up for ${ico('heart')} <b>${SCRATCH_FIX_HEARTS}</b> hearts.</p>
    <p class="hint" style="text-align:center">Scratched furniture doesn't count toward your decor bonus until it's fixed. A hug, a pet or a treat each day keeps your pets happy.</p>
    <div class="btns"><button class="pill" id="fixLater">Later</button><button class="pill go" id="fixNow" ${can ? '' : 'disabled'}>${can ? `Fix it (${SCRATCH_FIX_HEARTS} hearts)` : `Need ${SCRATCH_FIX_HEARTS} hearts`}</button></div>`);
  m.querySelector('#fixLater').onclick = closeModal;
  m.querySelector('#fixNow').onclick = () => {
    if (!fixScratch(p.uid)) return;
    closeModal();
    toast(`Good as new! ${name === 'Your pet' ? '' : `Give ${name} a hug so it doesn't happen again.`}`);
    renderRoom();
  };
}

// Moving to a home you own. A home with no furniture of its own yet asks whether to bring what fits.
function askMove(id) {
  const h = HOMES.find((x) => x.id === id); if (!h) return;
  const done = () => {
    selected = null; renderRoom(); renderAptPanel();
    const sc = $('#roomScroll'); if (sc) sc.scrollLeft = 0;
    toast(`🏡 Home sweet home: you're in your <b>${esc(h.name.toLowerCase())}</b>.`, 3000);
  };
  if (!needsChoice(G.state, id)) { if (moveHome(id)) done(); return; }
  const all = G.state.apartment.placed.length;
  const fits = G.state.apartment.placed.filter((p) => p.x <= h.w * 100 - 2).length;
  const from = homeOf().name.toLowerCase();
  openModal(`<h2>${h.icon} Move to your ${esc(h.name.toLowerCase())}</h2><p style="text-align:center">Bring your furniture along, or start this home fresh? Anything you leave stays just where it is in your ${esc(from)}, ready for when you go back.</p>
    <div class="btns col"><button class="pill go" id="mvBring">${fits === all ? 'Bring all my furniture' : `Bring the ${fits} pieces that fit`}</button><button class="pill" id="mvEmpty">Start fresh and empty</button><button class="pill" id="mvNo">Not now</button></div>`);
  $('#mvBring').onclick = () => { closeModal(); if (moveHome(id, true)) done(); };
  $('#mvEmpty').onclick = () => { closeModal(); if (moveHome(id, false)) done(); };
  $('#mvNo').onclick = closeModal;
}
function askPack(id) {
  const h = HOMES.find((x) => x.id === id); if (!h) return;
  const nm = esc(h.name.toLowerCase());
  openModal(`<h2>📦 Pack up the ${nm}?</h2><p style="text-align:center">Every piece of furniture in your ${nm} goes back into Storage, so you can use it where you live now. It counts toward your shop's decor again once you place it.</p><div class="btns"><button class="pill go" id="packYes">Pack it up</button><button class="pill" id="packNo">Keep it there</button></div>`);
  $('#packYes').onclick = () => { const n = packHome(h.id); closeModal(); if (n) toast(`📦 ${n} piece${n === 1 ? '' : 's'} went into Storage.`); renderAptPanel(); };
  $('#packNo').onclick = closeModal;
}

// Plants and flowers in your home sway a little, as if a window were open.
const PLANTY = /plant|fern|cactus|monstera|palm|bonsai|succulent|tree|flower|tulip|rose|bouquet|ivy|blossom|sunflower|daisy|lavender|bloom|posy|herb|vine/i;
export function renderRoom() {
  const a = G.state.apartment;
  const made = checkScratches();
  if (made.length) {
    const { kind, q } = made[0];
    const pet = G.state.pets[kind];
    setTimeout(() => toast(`Oh no! ${esc(pet.name)} scratched your ${esc((def(q.id) || {}).name || 'furniture').toLowerCase()}. Tap the scratches to fix it.`, 4200), 600);
  }
  const aw = aptWidth();
  $('#room').style.setProperty('--aw', aw);
  $('#room').classList.toggle('wide', aw > 1);
  $('#roomArch').innerHTML = homeLookHTML();
  $('#roomWall').className = 'room-wall wp-' + a.wallpaper;
  $('#roomFloor').className = 'room-floor fl-' + a.floor;
  const box = $('#roomItems');
  box.innerHTML = '';
  const zs = stackZ(a.placed);
  for (const p of a.placed) {
    const f = def(p.id);
    if (!f) continue;
    const el = document.createElement('div');
    el.className = 'ritem' + (f.kind === 'rug' ? ' rug' : '') + (p.flip ? ' flip' : '') + (selected === p.uid ? ' selected' : '');
    // Positions and sizes are in studio widths: a bigger home is wider, so divide by its width.
    el.style.left = (p.x / aw) + '%';
    el.style.top = p.y + '%';
    el.style.width = (f.w / aw) + '%';
    el.style.zIndex = String(zs.get(p.uid));
    el.dataset.uid = p.uid;
    if (p.uid === justPlaced) el.classList.add('placed-pop');
    el.innerHTML = PLANTY.test(f.name || '') ? `<div class="sway-in">${furnitureSVG(p.id, COWS)}</div>` : furnitureSVG(p.id, COWS);
    if (p.scratch) {
      el.classList.add('scratched');
      const sc = document.createElement('button');
      sc.className = 'scratch-marks tap';
      sc.setAttribute('aria-label', 'Fix the scratches');
      sc.innerHTML = SCRATCH_SVG + '<span class="scratch-fix">Fix</span>';
      sc.addEventListener('pointerdown', (e) => e.stopPropagation());
      sc.addEventListener('click', (e) => { e.stopPropagation(); openFix(p); });
      el.appendChild(sc);
    }
    el.addEventListener('pointerdown', (e) => startDrag(e, p, el));
    box.appendChild(el);
  }
  box.insertAdjacentHTML('afterbegin', homeHotHTML());
  const night = $('#roomNight'); if (night) night.innerHTML = homeNightHTML();
  renderVisitors(box, () => { renderRoom(); if (mode === 'home') renderAptPanel(); });
  renderPet(box, openFurnitureShop);
  $('#itemTools').classList.toggle('hidden', !selected || !a.placed.some((p) => p.uid === selected));
  spiritBtn();
}

function startDrag(e, p, el) {
  e.preventDefault();
  e.stopPropagation();
  selected = p.uid;
  $$('.ritem').forEach((x) => x.classList.toggle('selected', x === el));
  $('#itemTools').classList.remove('hidden');
  spiritBtn();
  const rect = $('#roomStage').getBoundingClientRect();
  const sc = $('#roomScroll');
  drag = { p, el, rect, sc, sl: sc.scrollLeft, aw: aptWidth(), sx: e.clientX, sy: e.clientY, cx: e.clientX, cy: e.clientY, ox: p.x, oy: p.y, moved: false };
  el.setPointerCapture?.(e.pointerId);
  el.classList.add('dragging');
  // Whatever you are holding stays in front while it moves, so it never disappears behind a sofa.
  el.style.zIndex = '250';
}

let moveRaf = 0;
function onMove(e) {
  if (!drag) return;
  drag.cx = e.clientX; drag.cy = e.clientY;
  if (!moveRaf) moveRaf = requestAnimationFrame(applyMove);
}

// Move with a GPU transform while dragging (iPhone Safari smears when left/top change every frame).
function applyMove() {
  moveRaf = 0;
  if (!drag) return;
  const { p, el, rect, sc, aw } = drag;
  const f = def(p.id);
  // In a wide home, holding an item near the edge of the view scrolls the room along.
  if (aw > 1 && sc && sc.clientWidth) {
    const v = sc.getBoundingClientRect(); const edge = 34;
    const step = drag.cx > v.right - edge ? 9 : drag.cx < v.left + edge ? -9 : 0;
    if (step) { const before = sc.scrollLeft; sc.scrollLeft += step; if (sc.scrollLeft !== before && !moveRaf) moveRaf = requestAnimationFrame(applyMove); }
  }
  const scrolled = sc ? sc.scrollLeft - drag.sl : 0;
  const dx = ((drag.cx - drag.sx + scrolled) / rect.width) * 100 * aw;
  const dy = ((drag.cy - drag.sy) / rect.height) * 100;
  if (Math.abs(dx) + Math.abs(dy) > 0.8) drag.moved = true;
  const lim = { y0: f.y0 ?? LIMITS[f.kind].y0, y1: f.y1 ?? LIMITS[f.kind].y1 };
  p.x = snap(Math.min(100 * aw - f.w / 2, Math.max(f.w / 2, drag.ox + dx)));
  p.y = snap(Math.min(lim.y1, Math.max(lim.y0, drag.oy + dy)));
  const tx = ((p.x - drag.ox) / (100 * aw)) * rect.width;
  const ty = ((p.y - drag.oy) / 100) * rect.height;
  el.style.translate = `${tx.toFixed(1)}px ${ty.toFixed(1)}px`;
}

function onUp() {
  if (!drag) return;
  if (moveRaf) { cancelAnimationFrame(moveRaf); moveRaf = 0; applyMove(); }
  drag.el.style.translate = '';
  // Positions are in studio widths, so a bigger home divides by its width (this used to drop pieces
  // off the side of a big home, where they looked invisible until the room redrew).
  drag.el.style.left = (drag.p.x / drag.aw) + '%';
  drag.el.style.top = drag.p.y + '%';
  drag.el.classList.remove('dragging');
  const zs = stackZ(G.state.apartment.placed);
  $$('#roomItems .ritem').forEach((x) => { const z = zs.get(+x.dataset.uid); if (z) x.style.zIndex = String(z); });
  if (drag.moved) save();
  else if (drag.p.id === 'spirit-pedestal') setTimeout(openSpiritPicker, 0);
  drag = null;
}

// Tap the pedestal to pick which of your spirits sits on it.
function openSpiritPicker() {
  const sp = spiritState();
  const mine = SPIRITS.filter((x) => sp.owned.includes(x.id));
  const cards = mine.map((x) => `<button class="sp-card own ${sp.shown === x.id ? 'shown sel' : ''}" data-pickshow="${x.id}" style="--a:${x.glow || x.c2};--b:${x.c1}"><div class="sp-card-art">${spiritSVG(x, { still: true })}</div><b>${esc(x.name)}</b>${sp.shown === x.id ? '<span class="sp-price"><span class="sp-flag">On display ✓</span></span>' : ''}</button>`).join('');
  openModal(`<h2>Show off a spirit</h2>${mine.length ? `<p style="text-align:center">Tap a spirit to put it on your pedestal.</p><div class="sp-grid picker">${cards}</div>` : '<p style="text-align:center">You have no spirits yet. Find one in the Spirits collection!</p>'}
    <div class="btns"><button class="pill" id="spMore">Find more spirits</button><button class="pill go" id="spDone">Done</button></div>`);
  $('#modal').querySelectorAll('[data-pickshow]').forEach((b) => { b.onclick = () => { sp.shown = b.dataset.pickshow; play('yay'); save(); changed('apartment'); renderRoom(); closeModal(); }; });
  $('#spMore').onclick = () => { closeModal(); openFurnitureShop('spirits'); };
  $('#spDone').onclick = closeModal;
}

const NEW = ['bath', 'kitchen', 'diamond', 'princess', 'walnut', 'pets'];
const THUMB = { floral: 'fl-bed', banana: 'banana-bed', orchard: 'apple-bed', peach: 'peach-bed', strawberry: 'strawberry-bed', blueberry: 'blueberry-bed', katrina: 'katrina-bed', cosycow: 'cow-bed', bookish: 'book-bed', dreamy: 'cloud-bed', stargazer: 'star-bed', rainbow: 'rb-bed', golden: 'gd-bed', clinic: 'clinic-bed', frost: 'fr-bed', cottage: 'ct-armchair', cafe: 'cafe-golden', sprinkle: 'sw-bed', diamond: 'dm-bed', princess: 'pr-bed', walnut: 'vt-bed', bath: 'bt-tub', kitchen: 'kt-stove', extras: 'sleigh-bed', windows: 'window-arch' };
// Newest sets first, in the order of NEW, then everything else as it was.
const rankNew = (id) => (NEW.includes(id) ? NEW.indexOf(id) : NEW.length);
let shopView = 'grid';

function shopGroups() {
  const sets = [...SETS].filter((st) => !st.secret || G.state.secrets?.[st.id]).sort((x, y) => rankNew(x.id) - rankNew(y.id));
  return [...sets.map((st) => ({ id: st.id, name: st.name })), { id: null, key: 'extras', name: 'Little extras' }, { id: 'windows', name: 'Windows', group: true }];
}
const groupItems = (g) => FURNITURE.filter((f) => (g.group ? f.group === g.id : f.set === g.id && !f.group) && !f.starter && (!f.hideUntil || (G.state.secrets && G.state.secrets[f.hideUntil])));

function itemRow(f) {
  const s = G.state;
  const owned = s.apartment.owned[f.id] || 0;
  return `<div class="row cat-item"><div class="thumb">${furnitureSVG(f.id, COWS)}</div>
    <div class="grow"><div class="name">${esc(f.name)}</div><div class="sub">${owned ? `You have ${owned}` : 'Not owned yet'}</div></div>
    ${f.once && owned ? '<span class="secret-tag">Owned ✓</span>' : !floralOpen(s, f) ? `<span class="secret-tag fl-lock">🔒 ${esc(f.unlockText)}</span>` : f.secret ? `<span class="secret-tag">${f.store ? 'Home Store' : f.fest ? 'Festival stall' : f.sweet ? `★ ${f.sweet} at Sprinkle &amp; Stack` : f.cafeDay ? `Café day ${f.cafeDay}` : f.keepsake ? prizeLock(f.keepsake) : f.plush ? 'Comes with the spirit' : f.friendGift ? 'Friendship gift' : 'Secret ✨'}</span>` : `<button class="buy pink" data-buy="${f.id}" ${s.hearts < f.hearts ? 'disabled' : ''}>${ico('heart')} ${f.hearts}</button>`}</div>`;
}

// The pedestal shows whichever spirit the player picked.
SPIRIT_VIEW.get = () => (G.state.spirits ? spiritState().shown : null);
function spiritBtn() {
  const p = G.state.apartment.placed.find((x) => x.uid === selected);
  $('#spiritBtn').classList.toggle('hidden', !p || p.id !== 'spirit-pedestal');
}
const spiritState = () => {
  const s = G.state;
  if (!s.spirits) s.spirits = { owned: [], shown: null };
  const sp = s.spirits;
  if (sp.owned.some((x) => SPIRIT_RENAMES[x]) || SPIRIT_RENAMES[sp.shown]) {
    sp.owned = [...new Set(sp.owned.map((x) => SPIRIT_RENAMES[x] || x))];
    if (SPIRIT_RENAMES[sp.shown]) sp.shown = SPIRIT_RENAMES[sp.shown];
  }
  if (!sp.gifted) { for (const id of sp.owned) giveSpiritGifts(s, id); if (sp.owned.length) sp.gifted = 1; }
  return sp;
};

let spiritPick = null;
function spiritsHTML() {
  const s = G.state;
  const sp = spiritState();
  const hasPed = (s.apartment.owned['spirit-pedestal'] || 0) > 0;
  const pick = SPIRITS.find((x) => x.id === spiritPick) || SPIRITS.find((x) => x.id === sp.shown) || SPIRITS[0];
  const [rar, mood, story] = LORE[pick.id] || ['common', '', ''];
  const R = RARITY[rar];
  const own = sp.owned.includes(pick.id);
  const goal = SPIRIT_GOALS[pick.id];
  const [gHave, gNeed] = goal ? goal.prog(s) : [0, 0];
  const ready = !goal || gHave >= gNeed;
  const gifts = `<div class="sp-gifts">Comes with: <b>${esc(pick.name)} plushie</b>${SPIRIT_WALLS[pick.id] ? ' and a <b>secret surprise</b>' : ''}</div>`;
  const goalLine = goal && !own ? `<div class="sp-goal ${ready ? 'ready' : ''}"><b>${ready ? 'Unlocked!' : 'To unlock:'}</b> ${esc(goal.goal)}${ready ? '' : ` <span>(${Math.min(gHave, gNeed).toLocaleString()} of ${gNeed.toLocaleString()})</span>`}<span class="bar"><i style="width:${Math.round(Math.min(1, gHave / gNeed) * 100)}%"></i></span></div>` : '';
  const action = !own ? (goal ? `${goalLine}<button class="pill go sp-act" data-spiritbuy="${pick.id}" ${ready ? '' : 'disabled'}>${ready ? 'Adopt for free!' : 'Locked'}</button>`
    : `<button class="pill go sp-act" data-spiritbuy="${pick.id}" ${s.hearts < pick.hearts ? 'disabled' : ''}>Adopt for ${ico('heart')} ${pick.hearts}</button>`)
    : sp.shown === pick.id ? `<button class="pill sp-act on" data-spiritshow="">On display ✓</button>`
      : `<button class="pill go sp-act" data-spiritshow="${pick.id}">Put on display</button>`;
  let html = `<button class="pill small back-btn" data-view="grid">‹ All collections</button>`;
  html += `<div class="sp-hero" style="--a:${pick.glow || pick.c2};--b:${pick.c1}">
    <div class="sp-hero-art">${hasPed && own ? furnitureSVG('spirit-pedestal', COWS).replace(/<svg[^>]*>/, '<svg viewBox="0 0 80 130">') : spiritSVG(pick)}</div>
    <div class="sp-hero-info"><span class="sp-rar" style="background:${R.c}">${R.label}</span><h3>${esc(pick.name)}</h3><div class="sp-mood">${esc(pick.theme)} spirit · ${esc(mood)}</div><p>${esc(story)}</p>${gifts}${action}</div></div>`;
  html += `<div class="section-title">Your collection <span class="coin-note">(${sp.owned.length} of ${SPIRITS.length} found)</span></div><div class="sp-grid">`;
  html += SPIRITS.map((x) => {
    const o = sp.owned.includes(x.id);
    const r = RARITY[(LORE[x.id] || ['common'])[0]];
    return `<button class="sp-card ${o ? 'own' : ''} ${x.id === pick.id ? 'sel' : ''} ${sp.shown === x.id ? 'shown' : ''}" data-spiritpick="${x.id}" style="--a:${x.glow || x.c2};--b:${x.c1}">
      <span class="sp-rar small" style="background:${r.c}">${r.label}</span>
      <div class="sp-card-art">${spiritSVG(x, { still: x.id !== pick.id })}</div><b>${esc(x.name)}</b><span class="sp-price">${sp.shown === x.id ? '<span class="sp-flag">On display ✓</span>' : o ? 'Yours ♥' : SPIRIT_GOALS[x.id] ? (spiritReady(s, x.id) ? '<span class="sp-flag">Ready! ✨</span>' : '🔒 Goal') : `${ico('heart')} ${x.hearts}`}</span></button>`;
  }).join('');
  html += `</div><div class="section-title">Display pedestal</div><p class="hint">Your spirit sits on this pedestal in your room. You can show one spirit at a time.</p>`;
  html += groupItems({ id: 'spirits', group: true }).map(itemRow).join('');
  return html;
}

function gridHTML() {
  const s = G.state;
  const a = s.apartment;
  const done = new Set(E.completedSets(s).map((x) => x.id));
  const pets = myPets();
  const pet = pets[0] && pets[0].p;
  let html = `<p class="hint">Pick a collection to shop. Each placed item adds 1% to shop earnings, and a full set adds 5% more.</p><div class="set-grid">`;
  html += `<button class="set-card pets" data-view="supplies"><div class="set-thumb">${furnitureSVG('petbed-donut', COWS)}</div><b>Pet supplies</b><span class="set-prog">Pet beds · ${groupItems({ id: 'petbeds', group: true }).filter((f) => (s.apartment.owned[f.id] || 0) > 0).length} of ${groupItems({ id: 'petbeds', group: true }).length} owned</span></button>`;
  html += `<button class="set-card pets" data-view="pets"><span class="badge-new">New!</span><div class="set-thumb">${petSVG(pet || PETS.find((p) => p.id === 'cat-calico'))}</div><b>Pets</b><span class="set-prog">${pets.length ? pets.map((x) => `${esc(x.st.name)} ${fedToday(x.kind)}/${FEEDS_PER_DAY}`).join(' · ') + ' treats' : 'Adopt a friend'}</span></button>`;
  { const sp = spiritState(); const sh = SPIRITS.find((x) => x.id === sp.shown) || SPIRITS.find((x) => x.id === 'puffscale');
    html += `<button class="set-card spirits" data-view="spirits"><span class="badge-new">New!</span><div class="set-thumb">${spiritSVG(sh)}</div><b>Spirits</b><span class="set-prog">${sp.owned.length} of ${SPIRITS.length} collected${(() => { const r = SPIRITS.filter((x) => SPIRIT_GOALS[x.id] && !sp.owned.includes(x.id) && spiritReady(s, x.id)).length; return r ? ` · ${r} ready!` : ''; })()}</span></button>`; }
  for (const g of shopGroups()) {
    const items = groupItems(g);
    if (!items.length) continue;
    const key = g.key || g.id;
    const have = items.filter((f) => a.owned[f.id]).length;
    const thumbId = THUMB[key] && items.some((f) => f.id === THUMB[key]) ? THUMB[key] : items[0].id;
    html += `<button class="set-card ${done.has(g.id) ? 'done' : ''}" data-view="${key}">${NEW.includes(g.id) ? '<span class="badge-new">New!</span>' : ''}${done.has(g.id) ? '<span class="badge-done">Complete</span>' : ''}
      <div class="set-thumb">${furnitureSVG(thumbId, COWS)}</div><b>${esc(g.name)}</b>
      <span class="set-prog"><span class="bar"><i style="width:${Math.round((have / items.length) * 100)}%"></i></span>${have}/${items.length}</span></button>`;
  }
  return html + '</div>';
}

function setHTML(key) {
  const s = G.state;
  const g = shopGroups().find((x) => (x.key || x.id) === key);
  if (!g) { shopView = 'grid'; return gridHTML(); }
  const items = groupItems(g);
  const done = g.id && E.completedSets(s).some((x) => x.id === g.id);
  const have = items.filter((f) => s.apartment.owned[f.id]).length;
  return `<button class="pill small back-btn" data-view="grid">‹ All collections</button>
    <div class="set-banner"><div class="set-thumb">${furnitureSVG(THUMB[key] && items.some((f) => f.id === THUMB[key]) ? THUMB[key] : items[0].id, COWS)}</div>
    <div><h3>${esc(g.name)}</h3><div class="sub">${g.id && !g.group ? (done ? 'Set complete! +5% shop earnings.' : `${have} of ${items.length} owned. Place them all for +5% earnings.`) : `${have} of ${items.length} owned.`}</div></div></div>
    ${items.map(itemRow).join('')}`;
}

function petsHTML() {
  const s = G.state;
  const pets = myPets();
  let html = `<button class="pill small back-btn" data-view="grid">‹ All collections</button>`;
  for (const { kind, p, st } of pets) {
    const left = feedsLeft(kind);
    html += `<div class="set-banner pet-banner"><div class="set-thumb">${dressPet(kind, petSVG(p))}</div><div><h3>${esc(st.name)} the ${esc(p.name.toLowerCase())} <button class="pill small rename-btn" data-rename="${kind}">Rename</button></h3><div class="sub">${left ? `Can have ${left} more treat${left > 1 ? 's' : ''} today.` : 'Full tummy today. More treats tomorrow!'} Tap ${esc(st.name)} in the room to feed, brush and play.</div></div></div>`;
  }
  if (pets.length < openKinds().length) {
    const need = pets.length ? openKinds().find((k) => !pets.some((x) => x.kind === k)) : null;
    html += `<div class="set-banner pet-banner"><div class="set-thumb">${petSVG(PETS.find((p) => p.kind === (need || 'dog')))}</div><div><h3>Adopt ${need === 'axolotl' ? 'an axolotl' : `a ${need || 'pet'}`}</h3><div class="sub">You can have one dog, one cat and one axolotl. Adopting is free in the <b>Pets</b> tab of your apartment.</div></div></div>
      <button class="pill go wide-btn" data-gopets="1">Go to the Pets tab</button>`;
  }
  html += treatsHTML();
  html += `<div class="section-title">Pet beds</div><p class="hint">Place a pet bed and your pet will curl up for naps.</p>`;
  html += groupItems({ id: 'petbeds', group: true }).map(itemRow).join('');
  return html;
}

function treatsHTML() {
  const s = G.state;
  let html = '';
  html += `<div class="section-title">Treats <span class="coin-note">(cost coins, you have ${money(s.money)})</span></div>`;
  html += TREATS.map((t) => `<div class="row cat-item"><div class="thumb">${treatSVG(t.id)}</div>
    <div class="grow"><div class="name">${esc(t.name)}</div><div class="sub">Gives +${t.hearts} hearts · You have ${s.pet.treats[t.id] || 0}</div></div>
    <button class="buy" data-treat="${t.id}" ${s.money < t.coins ? 'disabled' : ''}>${ico('coin')} ${t.coins}</button></div>`).join('');
  return html;
}
// Pet supplies: the pet beds, all in one place.
function suppliesHTML() {
  // Pet beds for your pets to nap in (treats are sold in the Pet Shop's Supplies tab and under Pets).
  const beds = groupItems({ id: 'petbeds', group: true });
  return `<button class="pill small back-btn" data-view="grid">‹ All collections</button><p class="hint">Cosy beds for your pets. Place one upstairs or put it out in the park, and your pets will curl up in it for naps. Looking for treats? They're in the Pet Shop's <b>Supplies</b> tab.</p>${beds.map(itemRow).join('')}`;
}

function catalogHTML() {
  if (shopView === 'pets') return petsHTML();
  if (shopView === 'supplies') return suppliesHTML();
  if (shopView === 'spirits') return spiritsHTML();
  if (shopView !== 'grid') return setHTML(shopView);
  return gridHTML();
}

export function openFurnitureShop(view) {
  if (typeof view === 'string') shopView = view;
  const draw = () => `<div class="shop-head"><h2>Furniture shop <button class="pill small shop-help" data-help="1" aria-label="How it works">?</button></h2><div class="shop-hearts">${shopView === 'pets' ? `${ico('coin')} <b>${money(G.state.money)}</b></div><div class="shop-hearts">` : ''}${ico('heart')} <b>${G.state.hearts}</b></div></div>${catalogHTML()}
    <div class="btns sticky-btns"><button class="pill go" id="shopDone">Done: go to Storage</button></div>`;
  const m = openModal(draw(), { onClose: () => { mode = 'storage'; renderAptPanel(); } });
  helpOnce('furniture');
  m.classList.add('wide');
  const redraw = (keep) => { const top = m.scrollTop; m.innerHTML = draw(); fillIcons(m); m.scrollTop = keep ? top : 0; };
  m.onclick = (e) => {
    const b = e.target.closest('button');
    if (!b || b.disabled) return;
    if (b.dataset.help) { showHelp(document.body, 'furniture'); return; }
    if (b.dataset.view) { shopView = b.dataset.view; redraw(false); return; }
    if (b.id === 'shopDone') { closeModal(); mode = 'storage'; renderAptPanel(); return; }
    if (b.dataset.gopets) { closeModal(); mode = 'pets'; renderAptPanel(); return; }
    if (b.dataset.rename) { renamePet(b.dataset.rename, () => openFurnitureShop('pets')); return; }
    if (b.dataset.adopt) { openAdopt(() => { shopView = 'pets'; }); return; }
    if (b.dataset.spiritpick) { spiritPick = b.dataset.spiritpick; redraw(true); return; }
    if (b.dataset.spiritbuy) {
      const x = SPIRITS.find((q) => q.id === b.dataset.spiritbuy);
      const sp = spiritState();
      const free = !!SPIRIT_GOALS[x.id];
      if (!x || sp.owned.includes(x.id) || (free ? !spiritReady(G.state, x.id) : G.state.hearts < x.hearts)) return;
      if (!free) G.state.hearts -= x.hearts;
      sp.owned.push(x.id);
      const gifts = giveSpiritGifts(G.state, x.id);
      if (gifts.length) setTimeout(() => toast(`${esc(x.name)} brought you ${gifts.map(esc).join(' and ')}! Find them in Storage and Decor.`), 1800);
      if (!sp.shown) sp.shown = x.id;
      play('yay'); save(); changed('hearts'); changed('apartment');
      toast(`${esc(x.name)} joined your collection!${(G.state.apartment.owned['spirit-pedestal'] || 0) ? '' : ' Get a pedestal to show it off.'}`);
      redraw(true); return;
    }
    if (b.dataset.spiritshow !== undefined) {
      spiritState().shown = b.dataset.spiritshow || null;
      save(); changed('apartment'); renderRoom(); redraw(true); return;
    }
    if (b.dataset.treat) {
      const t = TREATS.find((x) => x.id === b.dataset.treat);
      if (buyTreat(t.id)) { toast(`Bought a ${esc(t.name.toLowerCase())}.`); redraw(true); }
      return;
    }
    if (b.dataset.buy) {
      const f = def(b.dataset.buy);
      if (buyFurniture(f.id)) {
        toast(`${esc(f.name)} is in your Storage.`);
        redraw(true);
      }
    }
  };
}

// A pet of this kind that's out at the park (one that came from the apartment first).
const atPark = (kind) => { const ps = park().pets.filter((x) => (PETS.find((p) => p.id === x.id) || {}).kind === kind); return ps.find((x) => x.from === 'apt') || ps[0] || null; };
// Pet all: one tap pats every pet at home and every pet out at the park. Each pet still gives its
// usual hearts for the first pat of the day, and you can keep petting them after that just for love.
function petAllHTML() {
  const home = myPets();
  const out = park().pets;
  const n = home.length + out.length;
  if (!n) return '';
  const hearts = home.filter((x) => !pattedToday(x.kind)).length * CARE_HEARTS + out.filter((x) => x.patDay !== dayKey()).length * PAT_HEARTS;
  const only = n === 1 ? esc(home.length ? home[0].st.name : out[0].name) : '';
  const where = !out.length ? '' : home.length ? ', at home and at the park' : ' at the park';
  const note = hearts ? `Give ${only || `all ${n} pets`} some love${where}` : `${only || 'Everyone'} feels loved today. Pet again any time!`;
  return `<button class="pet-all ${hearts ? '' : 'done'}" data-petall="1"><span class="pet-all-hand">✋</span><span class="grow"><b>Pet all</b><small>${note}</small></span><span class="pet-all-go">${hearts ? `+${hearts} ` : ''}${ico('heart')}</span></button>`;
}
function petAll() {
  const n = myPets().length + park().pets.length;
  if (!n) return;
  const hearts = patHomePets() + patParkPets();
  G.state.hearts += hearts;
  play(hearts ? 'yay' : 'pat');
  save();
  if (hearts) changed('hearts');
  renderAptPanel();
  // Every pet card in the list wiggles too, since the room may be scrolled out of view.
  $$('#aptPanel .pet-slot:not(.empty) .pet-slot-art').forEach((el) => el.classList.add('patted'));
  burstAt($('#aptPanel .pet-all'), 'heart', 12);
  toast(`${n === 1 ? 'Your pet loves' : `All ${n} pets love`} being petted!${hearts ? ` +${hearts} ${ico('heart')}` : ''}`);
}
function petPanelHTML() {
  const s = G.state;
  const pets = myPets();
  let html = `<div class="pet-panel"><button class="sew-open" data-sewing="1"><span class="sew-open-art">${sewButtonArt()}</span><span class="grow"><b>🧵 Sewing room</b><small>${sewingNote()}</small></span><span class="sew-open-go">Open ›</span></button>${petAllHTML()}`;
  for (const k of openKinds()) {
    const x = pets.find((q) => q.kind === k);
    if (x) {
      const done = fedToday(k);
      html += `<div class="pet-slot"><div class="pet-slot-art">${dressPet(x.kind, petSVG(x.p))}</div><div class="grow"><b>${esc(x.st.name)}</b><div class="sub">${esc(x.p.name)}</div>
        <div class="pet-meals small">${Array.from({ length: FEEDS_PER_DAY }, (_, i) => `<span class="${i < done ? 'full' : ''}">${ico('heart')}</span>`).join('')}</div></div>
        <div class="pet-slot-btns"><button class="pill small go" data-petfeed="${k}" ${feedsLeft(k) ? '' : 'disabled'}>${feedsLeft(k) ? 'Feed' : 'Full'}</button><button class="pill small" data-petrename="${k}">Rename</button><button class="pill small" data-petpark="${k}">To park</button></div></div>`;
    } else if (atPark(k)) {
      // This pet is out playing in the park: show them, with a way to bring them home.
      const pp = atPark(k);
      html += `<div class="pet-slot park"><div class="pet-slot-art">${petSVG(PETS.find((p) => p.id === pp.id) || PETS.find((p) => p.kind === k))}</div><div class="grow"><b>${esc(pp.name)}</b><div class="sub">🌳 Playing at the park</div></div>
        <div class="pet-slot-btns"><button class="pill small go" data-pethome="${pp.uid}">Bring home</button><button class="pill small" data-gopark="1">Visit park</button></div></div>`;
    } else {
      html += `<div class="pet-slot empty"><div class="pet-slot-art">${petSVG(PETS.find((p) => p.kind === k))}</div><div class="grow"><b>No ${k === 'ambulance' ? 'ambulance buddy' : k} yet</b><div class="sub">You can have one dog, one cat and one axolotl.</div></div>
        <div class="pet-slot-btns"><button class="pill small go" data-adoptcta="1">Adopt ${an(k)}</button></div></div>`;
    }
  }
  html += `<div class="section-title" id="aptTreats">Treats <span class="coin-note">(cost coins, you have ${money(s.money)})</span></div><div class="treat-shop">`;
  html += TREATS.map((t) => `<button class="treat-buy" data-treat="${t.id}" ${s.money < t.coins ? 'disabled' : ''}><div class="treat-art">${treatSVG(t.id)}</div><b>${esc(t.name)}</b><span>+${t.hearts} ${ico('heart')} · have ${s.pet.treats[t.id] || 0}</span><span class="price">${ico('coin')} ${t.coins}</span></button>`).join('');
  html += `</div><button class="pill wide-btn" data-petshop="1">Shop pet beds</button></div>`;
  return html;
}

export function renderAptPanel() {
  const s = G.state;
  const a = s.apartment;
  $$('[data-apt]').forEach((b) => b.classList.toggle('active', b.dataset.apt === mode));
  let html = '';
  if (mode === 'storage') {
    const inStore = FURNITURE.filter((f) => storageCount(f.id) > 0);
    // A short sideways tray right under the room, with set filters, so the room stays in view while picking.
    const groups = [];
    for (const f of inStore) { const k = trayKey(f); if (!groups.includes(k)) groups.push(k); }
    if (trayFilter !== 'all' && !groups.includes(trayFilter)) trayFilter = 'all';
    const shown = trayFilter === 'all' ? inStore : inStore.filter((f) => trayKey(f) === trayFilter);
    if (!inStore.length) html += `<p class="hint"><b>Storage is empty.</b> Tap Shop to buy something cute.</p>`;
    else {
      if (groups.length > 1) {
        html += `<div class="chips tray-chips"><button class="chip-btn ${trayFilter === 'all' ? 'on' : ''}" data-tray="all">All ${inStore.length}</button>`
          + groups.map((k) => `<button class="chip-btn ${trayFilter === k ? 'on' : ''}" data-tray="${k}">${esc(trayName(k))}</button>`).join('') + '</div>';
      }
      html += `<div class="tray tray-strip" id="aptTray">`;
      for (const f of shown) {
        const n = storageCount(f.id);
        html += `<button class="cat" data-place="${f.id}"><div class="tthumb">${furnitureSVG(f.id, COWS)}</div><span class="tname">${esc(f.name)}</span>${n > 1 ? `<b class="tcount">x${n}</b>` : ''}</button>`;
      }
      html += '</div>';
      html += `<p class="hint tray-hint">Tap to place, then drag it in the room. Tap a placed item to flip it, move it forward or back, or put it away. Small things can sit on tables and shelves.</p>`;
    }
  } else if (mode === 'pets') {
    html += petPanelHTML();
  } else if (mode === 'home') {
    html += friendsCardHTML() + homesPanelHTML();
  } else {
    const isWall = decorKind === 'wall';
    html += `<div class="seg"><button class="${isWall ? 'on' : ''}" data-dk="wall">Wallpaper</button><button class="${isWall ? '' : 'on'}" data-dk="floor">Floor</button></div>`;
    const list = isWall ? WALLPAPERS : FLOORS;
    const owned = isWall ? a.ownedWalls : a.ownedFloors;
    const cur = isWall ? a.wallpaper : a.floor;
    html += `<p class="hint">${isWall ? 'Wallpaper' : 'Floors'}: plain colours are free, patterns cost a few hearts. Tap to try one on.</p><div class="swatches">`;
    for (const [n, it] of list.entries()) {
      if (it.town && !(list[n - 1] || {}).town) html += `</div><div class="swatch-head">From around town</div><p class="hint">A new pair arrives each time a business opens or a town building is finished.</p><div class="swatches">`;
      const has = owned.includes(it.id);
      if ((it.fair || it.rareCow || it.spirit || it.dzprize || it.petPrize || it.sweet) && !has) continue; // prize looks stay a surprise until won
      const flLock = !has && !floralOpen(G.state, it);
      html += `<button class="swatch ${cur === it.id ? 'on' : ''} ${((it.fair || it.rareCow || it.spirit) && !has) || flLock ? 'locked' : ''}" data-surface="${it.id}" ${flLock ? 'disabled' : ''}>
        <div class="sw ${isWall ? 'wp-' : 'fl-'}${it.id}"></div>
        <div class="lbl">${esc(it.name)}<br>${has ? (cur === it.id ? 'On' : 'Owned') : flLock ? `🔒 ${esc(it.unlockText)}` : it.fair ? `Book Fair ${it.fair} prize` : it.rareCow ? prizeLock(it.rareCow) : it.spirit ? `Adopt ${it.spirit}` : `${ico('heart')} ${it.hearts}`}</div></button>`;
    }
    html += '</div>';
  }
  const oldTray = $('#aptTray');
  const keepX = oldTray && mode === 'storage' && trayFilter === lastTrayFilter ? oldTray.scrollLeft : 0;
  $('#aptPanel').innerHTML = html;
  lastTrayFilter = trayFilter;
  const tray = $('#aptTray');
  // Two rows of furniture when there is room for them under the tabs, one row on smaller phones.
  if (tray) tray.classList.toggle('two-rows', tray.children.length > 4 && window.innerHeight - $('#room').offsetHeight - 120 >= 190);
  if (tray && keepX) tray.scrollLeft = keepX;
}

// Scroll the page so the whole room and the storage tray are on screen together, so a new piece can be dragged
// straight away and the next one picked without scrolling back and forth.
function fitRoomAndTray() {
  const room = $('#room').getBoundingClientRect();
  const tray = $('#aptTray');
  const bottom = tray ? tray.getBoundingClientRect().bottom : room.bottom;
  if (room.top >= 0 && bottom <= window.innerHeight) return;
  window.scrollBy({ top: room.top - 8, behavior: 'smooth' });
}

// Town looks: when a business opens or a town building is finished, its wallpaper and floor arrive here.
// Checked every few seconds from main.js. A save that already has several open gets them all in one go.
export function checkTownLooks() {
  const s = G.state; const a = s.apartment; const got = [];
  for (const l of TOWN_LOOKS) {
    if (!townLookOpen(s, l.town)) continue;
    let fresh = false;
    if (!a.ownedWalls.includes(l.wall.id)) { a.ownedWalls.push(l.wall.id); fresh = true; }
    if (!a.ownedFloors.includes(l.floor.id)) { a.ownedFloors.push(l.floor.id); fresh = true; }
    if (fresh) got.push(l);
  }
  if (!got.length) return;
  save();
  if (got.length === 1) toast(`🏠 New in your apartment, for opening ${esc(got[0].place)}: <b>${esc(got[0].wall.name)}</b> and <b>${esc(got[0].floor.name)}</b>. Find them under Walls &amp; floors.`, 5200);
  else toast(`🏠 <b>${got.length} new wallpaper and floor pairs</b> are in your apartment, one for each place you've opened in town. Find them under Walls &amp; floors.`, 5200);
  if ($('#aptPanel')) renderAptPanel();
}

export function bindApartment() {
  window.addEventListener('pointermove', onMove);
  window.addEventListener('pointerup', onUp);
  window.addEventListener('pointercancel', onUp);
  $('#room').addEventListener('pointerdown', (e) => {
    if (e.target.closest('.ritem') || e.target.closest('.item-tools') || e.target.closest('.home-hot')) return;
    selected = null;
    renderRoom();
  });
  // Things to tap in the home: the light switch, curtains, the fire and so on.
  $('#room').addEventListener('click', (e) => {
    const hb = e.target.closest('.home-hot'); if (!hb) return;
    const res = tapFx(hb.dataset.fx); if (!res) return;
    play(res.heart ? 'yay' : 'tap');
    const say = FX_SAY[res.key];
    toast(`${say ? say(res.value) : esc(res.label)}${res.heart ? ` · ${ico('heart')} +${res.heart}` : ''}`, 2200);
    renderRoom(); if (mode === 'home') renderAptPanel();
  });
  $$('[data-apt]').forEach((b) => b.addEventListener('click', () => {
    if (b.dataset.apt === 'shop') { openFurnitureShop('grid'); return; }
    mode = b.dataset.apt; renderAptPanel();
    if (mode === 'storage') fitRoomAndTray();
  }));
  $('#aptPanel').addEventListener('click', (e) => {
    const b = e.target.closest('button');
    if (!b || b.disabled) return;
    if (b.dataset.sewing) { openSewing(() => { renderAptPanel(); renderRoom(); }); return; }
    if (b.dataset.petall) { petAll(); return; }
    if (b.dataset.adoptcta) { openAdopt(); return; }
    if (b.dataset.cowfriends) { openCowFriends(() => { renderRoom(); renderAptPanel(); }); return; }
    if (b.dataset.home) { if (buyHome(b.dataset.home)) { renderRoom(); renderAptPanel(); } return; }
    if (b.dataset.move) { askMove(b.dataset.move); return; }
    if (b.dataset.pack) { askPack(b.dataset.pack); return; }
    if (b.dataset.tray) { trayFilter = b.dataset.tray; renderAptPanel(); return; }
    if (b.dataset.dk) { decorKind = b.dataset.dk; renderAptPanel(); return; }
    if (b.dataset.petfeed) { openPetMenu(b.dataset.petfeed, openFurnitureShop); return; }
    if (b.dataset.petrename) { renamePet(b.dataset.petrename, () => { closeModal(); renderAptPanel(); }); return; }
    if (b.dataset.petshop) { openFurnitureShop('pets'); return; }
    if (b.dataset.pethome) { const pp = park().pets.find((x) => x.uid === +b.dataset.pethome); if (pp && toApartment(pp.uid)) toast(`${esc(pp.name)} came home from the park!`); return; }
    if (b.dataset.gopark) { $('#toPark').click(); return; }
    if (b.dataset.petpark) { const n = G.state.pets[b.dataset.petpark].name; if (fromApartment(b.dataset.petpark)) toast(`${esc(n)} bounded out to the park! Tap the › arrow to visit.`); return; }
    if (b.dataset.treat) {
      const t = TREATS.find((x) => x.id === b.dataset.treat);
      if (t && buyTreat(t.id)) { toast(`Bought a ${esc(t.name.toLowerCase())}.`); renderAptPanel(); }
      return;
    }
    if (b.dataset.buy) {
      const f = def(b.dataset.buy);
      if (buyFurniture(f.id)) toast(`${esc(f.name)} is in your Storage. Tap Storage to place it.`);
    } else if (b.dataset.place) {
      const f = def(b.dataset.place);
      const y = f.y0 ? 46 : f.kind === 'wall' ? 36 : f.kind === 'rug' ? 84 : 90;
      // Pick the spot along the row that is furthest from things already placed.
      const others = G.state.apartment.placed.filter((q) => (def(q.id) || {}).kind === f.kind);
      const sc = $('#roomScroll'); const aw = aptWidth();
      const view = sc && sc.scrollWidth ? (sc.scrollLeft / sc.scrollWidth) * 100 * aw : 0;
      let x = view + 50, best = -1;
      for (const cx of [50, 28, 72, 15, 85, 39, 61].map((c) => view + c)) {
        const gap = Math.min(100, ...others.map((q) => Math.abs(q.x - cx)));
        if (gap > best + 4) { best = gap; x = cx; }
      }
      x = Math.min(100 * aw - f.w / 2, Math.max(f.w / 2, x));
      const item = placeItem(f.id, x, y);
      if (item) {
        selected = item.uid; justPlaced = item.uid; renderRoom(); justPlaced = 0;
        fitRoomAndTray();
        toast(`${esc(f.name)} is in your room. Drag it where you like!`, 1800);
      }
    } else if (b.dataset.surface) {
      const kind = decorKind;
      const it = (kind === 'wall' ? WALLPAPERS : FLOORS).find((x) => x.id === b.dataset.surface);
      if (!buySurface(kind, b.dataset.surface)) toast(it && it.spirit ? `A gift from the ${it.spirit} spirit. Adopt it in Spirits!` : it && it.rareCow ? prizeHint(it.rareCow) : it && it.fair ? `Win this by hosting Book Fair ${it.fair}. Look in the shop's Upgrades.` : 'Not enough hearts yet. Pat cows and help Curious Cows to earn more.');
    }
  });
  $('#flipBtn').addEventListener('click', () => {
    const p = G.state.apartment.placed.find((x) => x.uid === selected);
    if (p) { p.flip = !p.flip; save(); renderRoom(); }
  });
  $('#spiritBtn').addEventListener('click', () => openSpiritPicker());
  $('#itemDoneBtn').addEventListener('click', () => { selected = null; renderRoom(); });
  const layer = (d) => { const p = G.state.apartment.placed.find((x) => x.uid === selected); if (p) { p.z = Math.max(-8, Math.min(8, (p.z || 0) + d)); save(); renderRoom(); } };
  $('#fwdBtn').addEventListener('click', () => layer(1));
  $('#backBtn').addEventListener('click', () => layer(-1));
  $('#storeBtn').addEventListener('click', () => {
    if (selected) { storeItem(selected); selected = null; }
  });
}
