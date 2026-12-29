// The bookshop: the scene, the wandering cows, and the shelves / upgrades / cowlection panel.
import { buyToyShelf } from './game.js?v=202612290040';
import { G, changed, sale, pat, unlockShelf, restock, buyUpgrade, recommend, meetCow, patRare, collectChurn, save, buySurface, buyShopStyle, hostBookFair, E } from './game.js?v=202612290040';
import { renderShopProps, PROP_ICON, startArrange } from './shopprops.js?v=202612290040';
import { furnitureSVG } from './art.js?v=202612290040';
import { floralOpen } from './floral.js?v=202612290040';
import { pickNightCow } from './sky.js?v=202612290040';
import { FURNITURE, SHELVES, UPGRADES, COWS, CURIOUS, BOOKS, WALLPAPERS, FLOORS, RARE_COWS } from './data.js?v=202612290040';
import { highlandCow, rareLookCow } from './cowstyles.js?v=202612290040';
import { RARE_FX, rareTip, arrivalBurst } from './rarefx.js?v=202612290040';
import { arrivalMult } from './weather.js?v=202612290040';
import { TIERS, RARE_PRIZES, KEEPSAKES, prizeLock, prizeHint } from './rarecows.js?v=202612290040';
import { pigSVG, penguinSVG, ULTRA_SET } from './ultra.js?v=202612290040';
const RARE_ART = { highland: highlandCow, cloud: rareLookCow('cloud'), bee: rareLookCow('bee'), marigold: rareLookCow('marigold'), golden: rareLookCow('golden'), pig: pigSVG, penguin: penguinSVG };
for (const r of RARE_COWS) { r.draw = RARE_ART[r.id]; r.odds = Math.round(1 / r.chance); }
import { cowSVG, shelfBooksSVG, bookCoverSVG, ICONS } from './art.js?v=202612290040';
import { makeRequest, judge, hintText, clueChips, bookById, GENRE_SHELVES, onShelfNow } from './bookreq.js?v=202612290040';
import { nextRider } from './van.js?v=202612290040';
import { openCowBook, newStamps, stampCount, TOTAL } from './cowbook.js?v=202612290040';
import { seasonOf, seasonShelf, SEASON_INFO, IN_DEMAND } from './seasonal.js?v=202612290040';
import { SHELF_DECOR } from './shelfdecor.js?v=202612290040';
import { themedShelfSVG, shelfBg } from './shelfthemes.js?v=202612290040';
import { COUNTERS } from './counters.js?v=202612290040';
import { CHURNS } from './churns.js?v=202612290040';
import { REGULARS, REGULAR_CARD_AT, cupSVG } from './minigames.js?v=202612290040';
import { $, $$, esc, money, moneyExact, ico, openModal, closeModal, toast, modalOpen, confetti } from './ui.js?v=202612290040';
import { play } from './audio.js?v=202612290040';
import { bookHTML } from './garden.js?v=202612290040';
import { flowerCowlectionHTML } from './flowershop.js?v=202612290040';
import { openAlbum, albumButtonHTML } from './album.js?v=202612290040';
import { friendPat, friendSale, friendRow, openLetters } from './friends.js?v=202612290040';
import { openCowFriends } from './cowfriends.js?v=202612290040';
import { galleryHTML } from './petshop.js?v=202612290040';
import { toyCellHTML, openToyStore, wishesWaiting } from './toystore.js?v=202612290040';
import { setPlace } from './looks.js?v=202612290040';
import { shopDressup, befriend, isFriend, sayOf, dressupButtonHTML, openDressup, PAT_HEARTS } from './dressup.js?v=202612290040';

const scene = () => $('#scene');
const cows = [];
let nextArrival = 4;
let bellReadyAt = 0;
const BELL_BASE = 12000;
const BELL_COOLDOWN_FN = () => BELL_BASE * (1 - 0.2 * ((G.state.upgrades && G.state.upgrades.tvad) || 0));
let panelTab = 'shelves';
let cowSeq = 0;

// Where things are in the scene, in percent of its width and height.
const DOOR = { x: 86, y: 64 };
const COUNTER = { x: 40, y: 92 };
// Bookcase: left 3%, top 8%, width 70%, height 50%, 4 columns x 3 rows.
function cellCenterX(i) { const col = i % 4; return 3 + 70 * ((col + 0.5) / 4); }

// ---------- bookcase ----------
export function renderBookcase() {
  const s = G.state;
  const next = E.nextLockedShelf(s);
  let html = '';
  SHELVES.forEach((sh, i) => {
    if (E.isUnlocked(s, sh.id)) {
      html += `<div class="cell" data-shelf="${sh.id}" style="background:${shelfBg(sh.id)}">${themedShelfSVG(sh, i + 3)}<span class="tag">${esc(sh.name)}</span></div>`;
    } else if (next && next.id === sh.id) {
      html += `<button class="cell locked next" data-unlock="${sh.id}" aria-label="Unlock ${esc(sh.name)}"><span class="lock">${money(sh.cost)}</span></button>`;
    } else {
      html += `<div class="cell locked"><span class="lock">?</span></div>`;
    }
  });
  html += s.toyShelf ? toyCellHTML(s) : !next ? `<button class="cell locked next" data-toyshelf="1" aria-label="Open the Toy Shelf"><span class="lock">🧸 ${money(E.TOY_SHELF_COST)}</span></button>` : `<div class="cell plant">${plantSVG()}</div>`;
  $('#bookcase').innerHTML = html;
  toyWishes = s.toyShelf ? wishesWaiting(s) : 0;
  applyShopLook();
}

// The toy shelf's wish bubble: redraw the bookcase when the number of waiting wishes changes.
let toyWishes = 0;
export function refreshToyCell() {
  if (G.state.toyShelf && wishesWaiting() !== toyWishes) renderBookcase();
}

export function applyShopLook() {
  const look = G.state.shopLook;
  $('#scene .wall').className = 'wall wp-' + look.wall;
  $('#scene .floor').className = 'floor fl-' + look.floor;
  const c = COUNTERS[look.counter] ? look.counter : 'cozy';
  if ($('#counter').dataset.style !== c) { $('#counter').innerHTML = COUNTERS[c].svg(); $('#counter').dataset.style = c; }
  drawProps();
}

function renderDecor() {
  const s = G.state;
  const a = s.apartment;
  let html = `<p class="hint">Make the shop yours. Every churn, wallpaper and floor costs ${E.SHOP_LOOK_HEARTS} hearts here; counters cost coins. Patterns you buy here or upstairs work in both places.</p>`;
  const pick = (head, list, owned, cur, attr, draw) => `<div class="swatch-head">${head}</div><div class="counter-pick">${Object.entries(list).map(([k, c]) => {
    const has = owned.includes(k);
    return `<button class="counter-opt ${cur === k ? 'on' : ''} ${has ? '' : 'locked'}" data-${attr}="${k}">${draw(c)}<span>${esc(c.name)}</span><em class="price">${has ? (cur === k ? 'On' : 'Owned') : c.price != null ? money(c.price) : `${ico('heart')} ${E.shopLookHearts(c)}`}</em></button>`;
  }).join('')}</div>`;
  html += pick('Milk Churn', CHURNS, s.shopLook.ownedChurns || ['happy'], s.shopLook.churn || 'happy', 'churnstyle', (c) => c.svg(0.6, false));
  html += pick('Checkout counter', COUNTERS, s.shopLook.ownedCounters || ['cozy', 'basic'], s.shopLook.counter, 'counter', (c) => c.svg());
  for (const [kind, list, owned, cur, label] of [['wall', WALLPAPERS, a.ownedWalls, s.shopLook.wall, 'Wallpaper'], ['floor', FLOORS, a.ownedFloors, s.shopLook.floor, 'Floor']]) {
    html += `<div class="swatch-head">${label}</div><div class="swatches">`;
    for (const it of list) {
      const has = owned.includes(it.id);
      if ((it.fair || it.rareCow || it.spirit || it.dzprize || it.sweet || it.designer || it.town) && !has) continue; // prize looks stay a surprise until won
      html += `<button class="swatch ${cur === it.id ? 'on' : ''} ${(it.fair || it.rareCow || it.spirit) && !has ? 'locked' : ''}" data-shopsurface="${kind}:${it.id}">
        <div class="sw ${kind === 'wall' ? 'wp-' : 'fl-'}${it.id}"></div>
        <div class="lbl">${esc(it.name)}<br>${has ? (cur === it.id ? 'On' : 'Owned') : it.fair ? `Book Fair ${it.fair} prize` : it.rareCow ? prizeLock(it.rareCow) : it.spirit ? `Adopt ${it.spirit}` : !floralOpen(s, it) ? `🔒 ${esc(it.unlockText || 'Locked')}` : E.shopLookHearts(it) ? `${ico('heart')} ${E.shopLookHearts(it)}` : 'Free'}</div></button>`;
    }
    html += '</div>';
  }
  $('#panel').innerHTML = html;
}

function plantSVG() {
  return SHELF_DECOR.espressoMint.svg();
}

// ---------- cows ----------
function availableCows() {
  return COWS.filter((c) => E.isUnlocked(G.state, c.shelf));
}

function spawnCow({ curious = false, rider = null } = {}) {
  const s = G.state;
  const kinds = availableCows();
  let kind = curious ? CURIOUS : rider || kinds[Math.floor(Math.random() * kinds.length)];
  // One roll per customer: each Rare or Legendary cow has her own slice of the odds.
  if (!curious && !rider) { let roll = Math.random(); for (const r of RARE_COWS) { if (roll < r.chance) { kind = r; break; } roll -= r.chance; } }
  // After dark, night cows come in now and then in place of a day cow (sky.js).
  if (!curious && !rider && !kind.rare) { const nc = pickNightCow(); if (nc) kind = nc; }
  // Now and then a highland cow in costume comes by (dressup.js).
  if (!curious && !rider && !kind.rare && !kind.night) { const dg = shopDressup(); if (dg) kind = dg; }
  const shelves = E.unlockedShelves(s);
  let shelf = shelves[Math.floor(Math.random() * shelves.length)];
  if (!curious && kind.fav && E.isUnlocked(s, kind.fav) && Math.random() < 0.4) shelf = SHELVES.find((x) => x.id === kind.fav);
  const idx = SHELVES.findIndex((x) => x.id === shelf.id);
  const el = document.createElement('button');
  el.className = 'cow walking' + (curious ? ' curious' : '');
  el.setAttribute('aria-label', curious ? 'Curious Cow, tap to help' : kind.name + ', tap to pat');
  const fx = kind.rare && RARE_FX[kind.id];
  if (fx) el.className += ` rare rare-${kind.id} tier-${kind.tier || 'rare'}`;
  const tierTag = kind.rare ? `<span class="tier-tag t-${kind.tier || 'rare'}">${(TIERS[kind.tier] || TIERS.rare).label}</span>` : '';
  el.innerHTML = `${fx ? `<div class="rfx">${fx.html}</div>` : ''}${tierTag}<div class="body">${cowSVG(kind)}</div>`;
  const cow = {
    id: ++cowSeq, kind, curious, el, shelf: shelf.id,
    x: DOOR.x, y: DOOR.y,
    tx: curious ? 50 : cellCenterX(idx) + (Math.random() * 8 - 4),
    ty: curious ? 80 : 68 + Math.random() * 6,
    state: 'toShelf', wait: 0, patted: false, speed: 16 + Math.random() * 5,
  };
  el.addEventListener('pointerdown', (e) => { e.preventDefault(); onCowTap(cow); });
  $('#cows').appendChild(el);
  cows.push(cow);
  const firstVisit = !curious && meetCow(kind.id);
  if (firstVisit && kind.tier === 'ultra') unlockUltra(kind);
  else if (firstVisit && kind.night) toast(`🌙 A night visitor! <b>${esc(kind.name)}</b> only comes out after dark. ${esc(kind.blurb)}`, 5200);
  else if (kind.dressup && !isFriend(kind.id)) { play('yay'); toast(`🎭 A dress-up guest! <b>${esc(kind.name)}</b> is here. Pat for a costume gift for your cow.`, 4200); }
  else if (firstVisit) toast(`New friend! <b>${esc(kind.name)}</b> visited for the first time.`);
  else if (kind.tier === 'ultra') toast(`The <b>Ultra Rare</b> ${esc(kind.name)} is back! Pat her for hearts.`);
  else if (kind.rare && kind.tier !== 'ultra') toast(kind.id === 'golden' ? `The <b>Legendary Golden Cow</b> is here! Lucky minute: every cow tips an extra $1. Pat her!` : `A ${kind.tier === 'legendary' ? '<b>Legendary</b>' : 'Rare'} <b>${esc(kind.name)}</b> is visiting! Pat her for a prize.`);
  place(cow);
  if (fx) {
    arrivalBurst($('#cows'), DOOR.x, DOOR.y - 8, fx.burst);
    play('yay');
    if (fx.lucky) luckyUntil = Date.now() + 60000;
  }
  return cow;
}

// The Golden Cow's lucky hour: every sale tips an extra $1 for a minute after she arrives.
let luckyUntil = 0;

function place(cow) {
  cow.el.style.left = cow.x + '%';
  cow.el.style.top = cow.y + '%';
  cow.el.style.zIndex = String(Math.round(cow.y * 2));
}

function setFace(cow, mood) {
  cow.el.querySelector('.body').innerHTML = cowSVG(cow.kind, mood);
}

function bubble(cow, cls, text = '') {
  let b = cow.el.querySelector('.bubble');
  if (!cls) { if (b) b.remove(); return; }
  if (!b) { b = document.createElement('div'); cow.el.appendChild(b); }
  b.className = 'bubble ' + cls;
  b.textContent = text;
}

// Secret: patting the Cloud Cow (who leaves a rainbow behind) unlocks the whole Rainbow furniture set.
function unlockRainbow() {
  const s = G.state;
  if (!s.secrets) s.secrets = {};
  if (s.secrets.rainbow) return false;
  s.secrets.rainbow = Date.now();
  for (const f of FURNITURE.filter((x) => x.set === 'rainbow')) s.apartment.owned[f.id] = Math.max(1, s.apartment.owned[f.id] || 0);
  save();
  setTimeout(() => {
    confetti(70); play('yay');
    openModal(`<div class="rb-unlock">${furnitureSVG('rb-bed')}</div><h2>You found a secret!</h2>
      <p style="text-align:center">The Cloud Cow loved her pat so much, she left you her rainbow. The whole <b>Secret Rainbow set</b> is waiting in your Storage upstairs!</p>
      <div class="btns"><button class="pill go" id="rbOk">Yay!</button></div>`);
    $('#rbOk').onclick = closeModal;
  }, 900);
  return true;
}

// Secret: each pat of the Golden Cow has a 20% chance to unlock the Golden Midas set, plus 10 hearts.
function tryUnlockGolden() {
  const s = G.state;
  if (!s.secrets) s.secrets = {};
  if (s.secrets.golden || Math.random() >= 0.2) return false;
  s.secrets.golden = Date.now();
  for (const f of FURNITURE.filter((x) => x.set === 'golden')) s.apartment.owned[f.id] = Math.max(1, s.apartment.owned[f.id] || 0);
  s.hearts += 10;
  save(); changed('hearts');
  setTimeout(() => {
    confetti(90); play('yay');
    openModal(`<div class="rb-unlock">${furnitureSVG('gd-bed')}</div><h2>Golden touch!</h2>
      <p style="text-align:center">Everything the Golden Cow touches turns to gold, and she just booped you! The whole <b>Secret Golden Midas set</b> is waiting in your Storage upstairs, and here are <b>10 hearts</b> too.</p>
      <div class="btns"><button class="pill go" id="gdOk">Yay!</button></div>`);
    $('#gdOk').onclick = closeModal;
  }, 900);
  return true;
}

// Ultra Rare visitors bring a whole secret furniture set the first time they come. Puddle the Pig also brings a pet pig and its hay bed.
function unlockUltra(kind) {
  const s = G.state;
  if (!s.secrets) s.secrets = {};
  const setId = ULTRA_SET[kind.id];
  const first = !s.secrets[setId];
  s.secrets[setId] = s.secrets[setId] || Date.now();
  for (const f of FURNITURE.filter((x) => x.set === setId)) s.apartment.owned[f.id] = Math.max(1, s.apartment.owned[f.id] || 0);
  let extra = '';
  if (kind.id === 'pig') {
    s.secrets.pig = s.secrets.pig || Date.now();
    s.apartment.owned['petbed-hay'] = Math.max(1, s.apartment.owned['petbed-hay'] || 0);
    extra = ' You can now <b>adopt a pet pig</b> in the Pets tab upstairs, and her <b>hay bale bed</b> is in your Storage.';
  }
  save(); changed('apartment');
  if (!first && kind.id !== 'pig') return;
  const setName = kind.id === 'pig' ? 'Secret Cosy cottage set' : 'Secret Snow crystal set';
  setTimeout(() => {
    confetti(140); play('yay');
    openModal(`<div class="rb-unlock">${cowSVG(kind, 'happy')}</div><h2>Ultra Rare visitor!</h2>
      <p style="text-align:center"><b>${esc(kind.name)}</b> came to your bookshop! Only about 1 in 500 customers is this special. She brought you the whole <b>${setName}</b>, waiting in your Storage upstairs.${extra}</p>
      <div class="btns"><button class="pill go" id="ulOk">Amazing!</button></div>`);
    $('#ulOk').onclick = closeModal;
  }, 900);
}

// A prize from patting a Rare or Legendary cow: her wallpaper or floor, or her keepsake.
function showRarePrize(cow, r, quiet) {
  const parts = [];
  if (r.surface) parts.push(`the <b>${esc(r.surface.name)}</b> (find it in Decor, for the shop or your home)`);
  if (r.keepsake) parts.push(`her keepsake, the <b>${esc(r.keepsake.name)}</b> (in your Storage upstairs)`);
  if (!parts.length) return;
  if (quiet) { toast(`The ${esc(cow.name)} gave you ${parts.join(' and ')}!`); return; }
  setTimeout(() => {
    confetti(70); play('yay');
    const art = r.keepsake ? furnitureSVG(r.keepsake.id) : `<div class="sw big-sw ${r.surface.kind === 'wall' ? 'wp-' : 'fl-'}${r.surface.id}"></div>`;
    openModal(`<div class="rb-unlock">${art}</div><h2>${r.tier === 'legendary' ? 'Legendary' : 'Rare'} gift!</h2>
      <p style="text-align:center">The ${esc(cow.name)} loved that pat! She gave you ${parts.join(' and ')}.</p>
      <div class="btns"><button class="pill go" id="rcOk">Thank you!</button></div>`);
    $('#rcOk').onclick = closeModal;
  }, 900);
}

function onCowTap(cow) {
  if (cow.curious) {
    if (cow.state === 'waiting') openRecommendation(cow);
    return;
  }
  if (cow.patted || cow.state === 'leaving') return;
  cow.patted = true;
  const gotHeart = pat();
  friendPat(cow.kind.id);
  play('pat');
  const secretOpen = (cow.kind.id === 'cloud' && unlockRainbow()) || (cow.kind.id === 'golden' && tryUnlockGolden());
  const rp = cow.kind.rare ? patRare(cow.kind.id) : null;
  if (rp) showRarePrize(cow.kind, rp, secretOpen || modalOpen());
  setFace(cow, 'happy');
  const dg = cow.kind.dressup ? PAT_HEARTS : 0;
  if (dg) { G.state.hearts += dg; changed('hearts'); if (!befriend(cow.kind.id)) toast(`<b>${esc(cow.kind.name)}</b>: "${esc(sayOf(cow.kind))}"`, 2600); }
  const bonus = (gotHeart || 0) + (rp ? rp.hearts : 0) + dg;
  floater(cow.x, cow.y - 22, bonus ? `+${bonus} ${ico('heart')}` : 'Moo!', 'heart');
  setTimeout(() => { if (cow.el.isConnected) setFace(cow, 'normal'); }, 1400);
}

function moveToward(cow, dt) {
  const dx = cow.tx - cow.x;
  const dy = (cow.ty - cow.y) * 1.6;
  const d = Math.hypot(dx, dy);
  const step = cow.speed * dt;
  if (d <= step) { cow.x = cow.tx; cow.y = cow.ty; return true; }
  cow.x += (dx / d) * step;
  cow.y += (dy / 1.6 / d) * step;
  cow.el.classList.toggle('flip', dx > 0.5);
  return false;
}

function counterQueueSpot(cow) {
  const ahead = cows.filter((c) => c !== cow && (c.state === 'toCounter' || c.state === 'paying') && c.id < cow.id).length;
  return { x: COUNTER.x + ahead * 9, y: COUNTER.y - ahead * 2 };
}

function updateCow(cow, dt) {
  switch (cow.state) {
    case 'toShelf':
      if (moveToward(cow, dt)) {
        if (cow.curious) { cow.state = 'waiting'; cow.el.classList.remove('walking'); cow.el.classList.add('browsing'); bubble(cow, 'ask', '?'); play('moo'); }
        else { cow.state = 'browse'; cow.wait = 2 + Math.random() * 1.5; cow.el.classList.remove('walking'); cow.el.classList.add('browsing'); bubble(cow, 'book'); }
      }
      break;
    case 'browse':
      cow.wait -= dt;
      if (cow.wait <= 0) {
        bubble(cow, null);
        cow.state = 'toCounter';
        cow.el.classList.remove('browsing'); cow.el.classList.add('walking');
      }
      break;
    case 'toCounter': {
      const spot = counterQueueSpot(cow);
      cow.tx = spot.x; cow.ty = spot.y;
      if (moveToward(cow, dt) && spot.x === COUNTER.x) {
        cow.state = 'paying'; cow.wait = 0.7; cow.el.classList.remove('walking');
      }
      break;
    }
    case 'paying':
      cow.wait -= dt;
      if (cow.wait <= 0) {
        const extra = rareTip(cow.kind.id) + (Date.now() < luckyUntil ? 1 : 0);
        const r = sale(cow.shelf, extra);
        if (friendSale(cow.kind.id, cow.shelf)) setTimeout(() => floater(cow.x - 4, cow.y - 46, `Best friend +1 ${ico('heart')}`, 'heart'), 700);
        play('coin');
        floater(cow.x, cow.y - 24, `+${moneyExact(Math.round(r.amount * 100) / 100)}`);
        if (cow.kind.rare && rareTip(cow.kind.id)) setTimeout(() => floater(cow.x + 8, cow.y - 52, `Rare tip +${moneyExact(rareTip(cow.kind.id))}!`, 'rare-tip'), 900);
        else if (extra) setTimeout(() => floater(cow.x + 6, cow.y - 40, 'Lucky +$1', 'rare-tip'), 500);
        const cs = $('#churnScene'); cs.classList.remove('gulp'); void cs.offsetWidth; cs.classList.add('gulp');
        if (r.heart) setTimeout(() => floater(cow.x + 6, cow.y - 30, `+1 ${ico('heart')}`, 'heart'), 250);
        if (r.books === 2) setTimeout(() => floater(cow.x - 6, cow.y - 34, 'Two books!'), 400);
        if (cow.kind.rare) { G.state.hearts += cow.kind.hearts; changed('hearts'); setTimeout(() => floater(cow.x, cow.y - 44, `+${cow.kind.hearts} ${ico('heart')}`, 'heart'), 600); }
        leave(cow);
      }
      break;
    case 'leaving':
      if (moveToward(cow, dt)) removeCow(cow);
      break;
    default: break;
  }
  place(cow);
}

function leave(cow) {
  bubble(cow, null);
  cow.state = 'leaving';
  cow.tx = DOOR.x + 2; cow.ty = DOOR.y;
  cow.el.classList.remove('browsing'); cow.el.classList.add('walking');
  setTimeout(() => cow.el.classList.add('leaving'), 1600);
}

function removeCow(cow) {
  cow.el.remove();
  const i = cows.indexOf(cow);
  if (i >= 0) cows.splice(i, 1);
}

export function floater(x, y, html, cls = '') {
  const f = document.createElement('div');
  f.className = 'floater ' + cls;
  f.style.left = x + '%';
  f.style.top = y + '%';
  f.innerHTML = html;
  $('#floaters').appendChild(f);
  setTimeout(() => f.remove(), 1400);
}

let riderWait = 0;
function shoppers() { return cows.filter((c) => !c.curious && c.state !== 'leaving').length; }

// Called every frame while the shop is visible.
export function tickShop(dt) {
  const s = G.state;
  nextArrival -= dt;
  if (nextArrival <= 0) {
    if (shoppers() < E.capacity(s)) spawnCow();
    nextArrival = E.arrivalSeconds(s) * arrivalMult() * (0.7 + Math.random() * 0.6); // more readers on rainy days (weather.js)
  }
  // Storytime Hour: a little group arrives every 10 minutes.
  if ((s.upgrades.storytime || 0) > 0) {
    s.storyNext -= dt;
    if (s.storyNext <= 0) {
      s.storyNext = E.storyEvery(s);
      const n = E.storyGroup(s);
      for (let i = 0; i < n; i++) setTimeout(() => spawnCow(), i * 700);
      toast('Storytime Hour! A little group of cows arrives.');
    }
  }
  // Cows who rode back on the library van walk in one by one.
  if (s.van && s.van.riders && s.van.riders.length) {
    riderWait -= dt;
    if (riderWait <= 0 && shoppers() < E.capacity(s) + 2) { const k = nextRider(s); if (k) spawnCow({ rider: k }); riderWait = 2.5; }
  }
  // Curious Cow
  const cur = cows.find((c) => c.curious);
  if (!cur) {
    if (s.curious.waiting) spawnCow({ curious: true });
    else {
      s.curious.nextIn -= dt;
      if (s.curious.nextIn <= 0) { s.curious.waiting = true; spawnCow({ curious: true }); }
    }
  }
  for (const c of [...cows]) updateCow(c, dt);
  // Bell cooldown bar
  const left = Math.max(0, bellReadyAt - Date.now());
  $('#bellCd').style.width = (left / BELL_COOLDOWN_FN()) * 100 + '%';
  $('#bellBtn').disabled = left > 0;
}

export function ringBell() {
  if (Date.now() < bellReadyAt) return;
  bellReadyAt = Date.now() + BELL_COOLDOWN_FN();
  play('bell');
  if (shoppers() < E.capacity(G.state)) { spawnCow(); floater(70, 48, '+1 customer', 'ad'); }
  else toast('The shop is full! Comfy Cushions make room for more cows.');
  nextArrival = E.arrivalSeconds(G.state);
}

export function clearCows() {
  for (const c of [...cows]) removeCow(c);
}

// ---------- Curious Cow recommendation ----------
// Flow: pick Cosy or Tricky -> request with today's shelf of 6 (or browse the genre shelves) -> peek -> recommend.
// The request is kept in the save (s.curious.req), so reloading does not reroll it.
const STREAK_BONUS = 5;
function openRecommendation(cow) {
  const s = G.state;
  if (s.curious.req && bookById(s.curious.req.target)) return showRequest(cow);
  const c = s.curious;
  const m = openModal(`
    <div class="hero">${cowSVG(CURIOUS, 'happy')}</div>
    <h2>A Curious Cow wants a book!</h2>
    <p class="small" style="text-align:center">How tricky should her request be?</p>
    <button class="rq-mode cosy${c.mode !== 'tricky' ? ' last' : ''}" data-mode="cosy">
      <span class="h">Cosy request <span class="pay">${ico('coin')} normal</span></span>
      <span class="p">Friendly clues, clue tags to help you, and you can read every blurb.</span></button>
    <button class="rq-mode tricky${c.mode === 'tricky' ? ' last' : ''}" data-mode="tricky">
      <span class="h">Tricky request <span class="pay">${ico('coin')} ×${E.TRICKY_MULT} · +3 ${ico('heart')}</span></span>
      <span class="p">Riddle clues, a "no thanks" clue, look-alike books, and blurbs stay hidden unless you use your peek.</span></button>
    <p class="rq-streak">${c.streak ? `Bookworm streak: <b>${c.streak} perfect Tricky pick${c.streak === 1 ? '' : 's'}</b> in a row!` : 'Get 5 perfect Tricky picks in a row for a Bookworm bonus.'}
      ${c.best ? `<br><span class="small">Best streak: ${c.best}</span>` : ''}</p>
    <div class="btns"><button class="pill" id="recLater">Maybe later</button></div>`);
  $$('[data-mode]', m).forEach((b) => b.addEventListener('click', () => {
    const mode = b.dataset.mode;
    c.mode = mode;
    c.req = makeRequest(mode, c.recent || []);
    save();
    play('tap');
    showRequest(cow);
  }));
  $('#recLater', m).onclick = () => closeModal();
}

function showRequest(cow, view = 'shelf', sel = null) {
  const s = G.state;
  const c = s.curious;
  const req = c.req;
  const tricky = req.mode === 'tricky';
  const isNew = (b) => b.added && !c.seen[b.id];
  const tile = (id) => {
    const b = bookById(id);
    return `<button class="rq-tile${id === sel ? ' sel' : ''}" data-pick="${id}">${isNew(b) ? '<span class="rq-new">NEW</span>' : ''}${bookCoverSVG(b)}
      <span class="t">${esc(b.title)}</span><span class="g">${esc(b.genre)}</span></button>`;
  };
  const head = tricky
    ? `<div class="rq-ribbon">${ico('star')} Tricky request · ×${E.TRICKY_MULT} ${ico('coin')}</div>
       <div class="rq-riddle"><p>${esc(req.intro)}</p><ol>${req.lines.map((l, i) => `<li class="${req.no && i === req.lines.length - 1 ? 'no' : ''}">${esc(l)}</li>`).join('')}</ol>
       ${req.hinted ? `<p class="rq-hint">${esc(hintText(req))}</p>` : ''}</div>`
    : `<div class="request">"${esc(req.text)}"</div>
       <div class="rq-clues">${clueChips(req).map((k) => `<span class="rq-clue${k.no ? ' no' : ''}">${esc(k.text)}</span>`).join('')}</div>`;
  let body;
  if (view === 'shelf') {
    body = `<div class="rq-lbl">${tricky ? 'Pick carefully' : "Today's shelf"} <small>${tricky ? 'blurbs hidden' : `6 of ${BOOKS.length} books`}</small></div>
      <div class="rq-grid">${req.shelf.map(tile).join('')}</div>
      <div class="rq-row"><button class="pill small" id="rqAll">Browse the whole house list</button>
        ${tricky ? `<button class="pill small" id="rqHint" ${req.hinted ? 'disabled' : ''}>${req.hinted ? 'Hint used' : 'Ask her for a hint'}</button>` : ''}</div>
      ${tricky ? `<div class="rq-rw"><div><span>Perfect pick</span><span>${ico('coin')} ×${E.TRICKY_MULT} · +8 ${ico('heart')} · streak +1</span></div>
        <div><span>Close pick</span><span>${ico('coin')} half · +2 ${ico('heart')}</span></div><div><span>Miss</span><span>small tip, streak resets</span></div></div>
        <p class="small" id="rqPeekNote" style="text-align:center">${req.peeks ? 'You have 1 peek: tap a book, then read its blurb.' : 'Peek used.'}</p>` : ''}`;
  } else {
    body = `<input type="text" class="rq-search" id="rqSearch" placeholder="Search the house list..." autocomplete="off">
      <div class="chips" id="rqChips"><button class="chip-btn on" data-g="all">All</button>${GENRE_SHELVES.map((g) => `<button class="chip-btn" data-g="${g.id}">${esc(g.name)}</button>`).join('')}</div>
      <div id="rqShelves"></div>
      <div class="rq-row"><button class="pill small" id="rqBack">Back to today's shelf</button></div>`;
  }
  const m = openModal(`
    <div class="hero rq-hero">${cowSVG(CURIOUS)}</div>
    ${head}
    ${body}
    <div class="rq-peek hidden" id="rqPeek"></div>
    <div class="btns"><button class="pill" id="recLater">Maybe later</button></div>`);

  const peek = (id) => {
    const b = bookById(id);
    sel = id;
    $$('[data-pick]', m).forEach((t) => t.classList.toggle('sel', t.dataset.pick === id));
    const shown = !tricky || req.peeked.includes(id);
    if (!c.seen[id]) { c.seen[id] = 1; save(); $$(`[data-pick="${id}"] .rq-new`, m).forEach((n) => n.remove()); }
    const p = $('#rqPeek', m);
    p.classList.remove('hidden');
    p.innerHTML = `<div class="top">${bookCoverSVG(b)}<div><div class="t">${esc(b.title)}</div><div class="g">${esc(b.genre)}</div></div></div>
      ${shown ? `<div class="b">${esc(b.blurb)}</div>`
    : `<div class="b hid">The blurb is hidden in Tricky mode.${req.peeks ? '' : ' Your peek is used up.'}</div>${req.peeks ? '<button class="pill small" id="rqPeekUse">Read the blurb (1 peek left)</button>' : ''}`}
      <div class="btns"><button class="pill" id="rqClose">Back</button><button class="pill go" id="rqRec">Recommend this</button></div>`;
    $('#rqClose', p).onclick = () => { p.classList.add('hidden'); sel = null; $$('[data-pick]', m).forEach((t) => t.classList.remove('sel')); };
    $('#rqRec', p).onclick = () => finishRecommendation(cow, id);
    const use = $('#rqPeekUse', p);
    if (use) use.onclick = () => { req.peeks = 0; req.peeked.push(id); save(); play('tap'); peek(id); const n = $('#rqPeekNote', m); if (n) n.textContent = 'Peek used.'; };
    p.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
  };
  const wireTiles = (root) => $$('[data-pick]', root).forEach((t) => t.addEventListener('click', () => { play('tap'); peek(t.dataset.pick); }));

  if (view === 'shelf') {
    wireTiles(m);
    $('#rqAll', m).onclick = () => showRequest(cow, 'all');
    const h = $('#rqHint', m);
    if (h) h.onclick = () => { req.hinted = true; save(); showRequest(cow, 'shelf', sel); };
  } else {
    let genre = 'all';
    const drawShelves = () => {
      const q = $('#rqSearch', m).value.trim().toLowerCase();
      const html = GENRE_SHELVES.filter((g) => genre === 'all' || g.id === genre).map((g) => {
        const ids = g.books.filter((id) => { const b = bookById(id); return b && onShelfNow(id) && (!q || b.title.toLowerCase().includes(q) || b.genre.toLowerCase().includes(q)); });
        if (!ids.length) return '';
        return `<div class="rq-shelf"><h4>${esc(g.name)} <small>${ids.length} book${ids.length === 1 ? '' : 's'}</small></h4>
          <div class="rq-plank">${ids.map((id) => { const b = bookById(id); return `<button class="rq-bk${id === sel ? ' sel' : ''}" data-pick="${id}">${isNew(b) ? '<span class="rq-new">NEW</span>' : ''}${bookCoverSVG(b)}<span>${esc(b.title)}</span></button>`; }).join('')}</div><div class="rq-wood"></div></div>`;
      }).join('');
      const box = $('#rqShelves', m);
      box.innerHTML = html || '<p class="small" style="text-align:center">No books match that search.</p>';
      wireTiles(box);
    };
    $('#rqSearch', m).addEventListener('input', drawShelves);
    $$('#rqChips [data-g]', m).forEach((b) => b.addEventListener('click', () => {
      genre = b.dataset.g;
      $$('#rqChips [data-g]', m).forEach((x) => x.classList.toggle('on', x === b));
      drawShelves();
    }));
    drawShelves();
    $('#rqBack', m).onclick = () => showRequest(cow, 'shelf');
  }
  $('#recLater', m).onclick = () => closeModal();
}

function finishRecommendation(cow, id) {
  const s = G.state;
  const c = s.curious;
  const req = c.req;
  const tricky = req.mode === 'tricky';
  const { quality, line } = judge(req, id);
  let bonus = 0;
  if (tricky) {
    if (quality === 'perfect') {
      c.streak = (c.streak || 0) + 1;
      c.tricky = (c.tricky || 0) + 1;
      c.best = Math.max(c.best || 0, c.streak);
      if (c.streak % STREAK_BONUS === 0) { bonus = 25; s.hearts += bonus; }
    } else c.streak = 0;
  }
  c.recent = [req.target, ...(c.recent || []).filter((x) => x !== req.target)].slice(0, 8);
  c.req = null;
  c.waiting = false;
  c.nextIn = E.curiousInterval(s);
  const r = recommend(quality, req.mode);
  const book = bookById(id);
  const right = bookById(req.target);
  play(quality === 'perfect' ? 'yay' : 'coin');
  if (bonus) confetti();
  openModal(`
    <div class="hero">${cowSVG(CURIOUS, quality === 'other' ? 'normal' : 'happy')}</div>
    <h2>${quality === 'perfect' ? (tricky ? 'Tricky pick, nailed it!' : 'Perfect pick!') : quality === 'close' ? 'Nice pick!' : 'Thank you!'}</h2>
    <p style="text-align:center">"${esc(line)}"</p>
    <p class="small" style="text-align:center">You recommended <b>${esc(book.title)}</b>.${quality !== 'perfect' ? ` She was hoping for <b>${esc(right.title)}</b>.` : ''}</p>
    <div class="big-reward"><span>${ico('coin')} ${money(r.money)}</span><span>${ico('heart')} ${r.hearts + bonus}</span></div>
    ${tricky ? `<p class="rq-streak">${quality === 'perfect' ? `Bookworm streak: <b>${c.streak}</b>${bonus ? `<br>Bookworm bonus! +${bonus} ${ico('heart')}` : ''}` : 'Your Bookworm streak starts again.'}</p>` : ''}
    <div class="btns"><button class="pill go" id="recDone">Yay!</button></div>`);
  $('#recDone').onclick = () => closeModal();
  cow.curious = false; // stops it being tappable again
  bubble(cow, null);
  setFace(cow, 'happy');
  leave(cow);
  changed('money');
}

// ---------- churn ----------
export function renderChurn() {
  const c = G.state.churn;
  const frac = Math.min(1, c.secs / E.churnCap(G.state));
  const full = frac >= 0.999;
  const look = CHURNS[G.state.shopLook.churn] ? G.state.shopLook.churn : 'happy';
  const shown = c.money >= 1 ? Math.max(0.08, frac) : frac;
  const key = `${look}:${Math.round(shown * 50)}:${full}`;
  const art = $('#churnArt');
  if (art.dataset.key !== key) { art.innerHTML = CHURNS[look].svg(shown, full); art.dataset.key = key; }
  $('#churnScene').classList.toggle('full', full);
  $('#churnBtn').classList.toggle('full', full || c.money >= 1);
  $('#churnText').textContent = c.money >= 1 ? `Collect ${money(c.money)}${c.hearts >= 1 ? ` +${Math.floor(c.hearts)}♥` : ''}` : `Churn ${Math.floor(frac * 100)}%`;
}

export function doCollect() {
  const got = collectChurn();
  if (!got) { toast(`The Milk Churn is still filling. Every book sale goes in here, and it keeps filling while you are away (up to ${E.churnCapHours(G.state)} hours).`); return; }
  floater(32, 70, `+${money(got.money)}`);
  if (got.hearts) setTimeout(() => floater(36, 62, `+${got.hearts} ${ico('heart')}`, 'heart'), 300);
  toast(`Collected ${money(got.money)}${got.hearts ? ` and ${got.hearts} hearts` : ''} from the Milk Churn.`);
}

// ---------- panel ----------
export function refreshAffordability() {
  const m = G.state.money;
  $$('#panel [data-cost]').forEach((b) => { b.disabled = m < +b.dataset.cost; });
}

export function setTab(tab) {
  panelTab = tab;
  $$('.tab').forEach((t) => t.classList.toggle('active', t.dataset.tab === tab));
  renderPanel();
}

export function renderPanel() {
  if (panelTab === 'shelves') renderShelves();
  else if (panelTab === 'upgrades') renderUpgrades();
  else if (panelTab === 'decor') renderDecor();
  else renderCowlection();
}

function renderShelves() {
  const s = G.state;
  const next = E.nextLockedShelf(s);
  let html = `<p class="hint">Each cow buys a book from one shelf. New shelves bring new books and new cow friends. Upgrade a shelf with nicer editions to add 20 cents to every book it sells.</p>`;
  for (const sh of SHELVES) {
    if (E.isUnlocked(s, sh.id)) {
      const c = E.restockCost(s, sh.id);
      const lvl = s.shelves[sh.id];
      const hot = seasonShelf() === sh.id; const SI = SEASON_INFO[seasonOf()];
      html += `<div class="row"><div class="grow"><div class="name">${esc(sh.name)}${hot ? ` <span class="sea-tag">${SI.icon} ${SI.name} favourite</span>` : ''}</div>
        <div class="sub">Books sell for ${moneyExact(E.shelfPrice(s, sh.id))}${hot ? ` (+${Math.round(IN_DEMAND * 100)}% this ${SI.name.toLowerCase()})` : ''}</div><div class="lvl">Shelf level ${lvl} of 10 &middot; +20¢ per book each level</div></div>
        ${c == null ? '<span class="lvl">Max level!</span>' : `<button class="buy" data-restock="${sh.id}" data-cost="${c}" ${s.money < c ? 'disabled' : ''}>Upgrade ${money(c)}</button>`}</div>`;
    } else if (next && next.id === sh.id) {
      html += `<div class="row"><div class="grow"><div class="name">${esc(sh.name)}</div><div class="sub">New bookcase and stock. Books sell for $${sh.price}.</div></div>
        <button class="buy pink" data-unlock="${sh.id}" data-cost="${sh.cost}" ${s.money < sh.cost ? 'disabled' : ''}>Unlock ${money(sh.cost)}</button></div>`;
    } else {
      html += `<div class="row dim"><div class="grow"><div class="name">${esc(sh.name)}</div><div class="sub">Unlocks after the shelf above. ${money(sh.cost)}</div></div></div>`;
    }
  }
  $('#panel').innerHTML = html;
}

const propPos = () => G.state.shopLook.propPos || {};
function drawProps() {
  renderShopProps({ ...G.state.upgrades, bakery: E.hasBakery(G.state) ? 1 : 0 }, scene(), propPos());
  scene().classList.toggle('tip-on-counter', (G.state.upgrades.tip || 0) > 0 && !propPos().tip1);
}

// Arrange mode: drag your upgrades anywhere in the shop. The layout is saved; Reset puts everything back.
let stopArrange = null;
function openArrange() {
  if (stopArrange) return;
  const sc = scene();
  sc.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  const bar = document.createElement('div');
  bar.className = 'arrange-bar';
  bar.innerHTML = `<span>Drag to move</span><button class="pill small" data-areset>Reset</button><button class="pill small go" data-adone>Done</button>`;
  sc.appendChild(bar);
  stopArrange = startArrange(sc, propPos(), (k, xy) => {
    G.state.shopLook.propPos = { ...propPos(), [k]: xy };
    save(); drawProps();
  });
  bar.querySelector('[data-areset]').onclick = (e) => { e.stopPropagation(); G.state.shopLook.propPos = {}; save(); drawProps(); toast('Everything is back in its spot.'); };
  bar.querySelector('[data-adone]').onclick = (e) => { e.stopPropagation(); stopArrange(); stopArrange = null; bar.remove(); toast('Shop layout saved!'); };
}

function renderUpgrades() {
  const s = G.state;
  drawProps();
  let html = `<p class="hint">Every upgrade moves into your shop and grows as you level it up. Each one also earns review points toward your stars.</p>`;
  if (Object.values(s.upgrades).some((l) => l > 0)) html += `<button class="pill arrange-btn" data-arrange="1">✋ Move things around</button>`;
  // Cheapest next purchase first; finished upgrades sink to the bottom (above the Book Fair).
  const sorted = [...UPGRADES].sort((x, y) => (E.upgradeCost(s, x.id) ?? 1e12) - (E.upgradeCost(s, y.id) ?? 1e12));
  for (const u of sorted) {
    const lvl = s.upgrades[u.id] || 0;
    const c = E.upgradeCost(s, u.id);
    const maxed = c == null;
    const pips = Array.from({ length: u.max }, (_, i) => `<i class="${i < lvl ? 'on' : ''}"></i>`).join('');
    html += `<div class="row up-card ${maxed ? 'maxed' : ''} ${lvl ? '' : 'new'}"><div class="up-ico">${PROP_ICON[u.id](Math.max(1, lvl))}</div>
      <div class="grow"><div class="name">${esc(u.name)}${maxed ? ' <span class="up-max">Max!</span>' : ''}</div><div class="sub">${esc(u.what)}.</div>
      <div class="up-fx">${maxed ? `<b>${esc(u.fx(lvl))}</b>` : `${lvl ? `<span>${esc(u.fx(lvl))}</span><br><span class="arr">→ next:</span> ` : ''}<b>${esc(u.fx(lvl + 1))}</b>`}</div>
      <div class="up-pips">${pips}</div></div>
      ${maxed ? '<span class="up-done">★</span>' : `<button class="buy" data-upgrade="${u.id}" data-cost="${c}" ${s.money < c ? 'disabled' : ''}>${lvl ? '' : 'Get '}${money(c)}</button>`}</div>`;
  }
  html += fairCard(s);
  $('#panel').innerHTML = html;
}

export const FAIR_ICON = `<svg viewBox="0 0 60 50" class="fair-ico"><path d="M6 20 L30 6 L54 20Z" fill="#ff8fb1" stroke="#6b4a3f" stroke-width="2.2" stroke-linejoin="round"/><path d="M14 20 V44 M46 20 V44" stroke="#6b4a3f" stroke-width="2.4"/><path d="M6 20 Q12 26 18 20 Q24 26 30 20 Q36 26 42 20 Q48 26 54 20" fill="#fff" stroke="#6b4a3f" stroke-width="2" stroke-linejoin="round"/><rect x="18" y="30" width="24" height="14" rx="2" fill="#ffd36e" stroke="#6b4a3f" stroke-width="2"/><rect x="21" y="26" width="5" height="10" fill="#9fd8c4" stroke="#6b4a3f" stroke-width="1.4"/><rect x="27" y="24" width="5" height="12" fill="#b9a3ec" stroke="#6b4a3f" stroke-width="1.4"/><rect x="33" y="27" width="5" height="9" fill="#a9c8f5" stroke="#6b4a3f" stroke-width="1.4"/><path d="M30 6 V1" stroke="#6b4a3f" stroke-width="2"/><path d="M30 1 L37 3 L30 5Z" fill="#ffd36e" stroke="#6b4a3f" stroke-width="1.2"/></svg>`;
const PRIZE_NAMES = { 1: 'Book Fair bunting wallpaper', 2: 'Prize ribbon checker floor', 3: 'Golden fair stars wallpaper' };

function fairCard(s) {
  const n = s.fairs || 0;
  const bonus = Math.round(E.FAIR_BONUS * 100);
  const stars = E.starInfo(s.reviewPoints).stars;
  const shelvesLeft = SHELVES.filter((sh) => !E.isUnlocked(s, sh.id)).length;
  const ready = E.canHostFair(s);
  const need = [];
  if (shelvesLeft) need.push(`unlock ${shelvesLeft} more ${shelvesLeft > 1 ? 'shelves' : 'shelf'}`);
  if (stars < 5) need.push('reach 5 stars');
  const days = E.fairDaysLeft(s);
  const prize = PRIZE_NAMES[n + 1];
  return `<div class="fair-card ${ready ? 'ready' : ''}">${FAIR_ICON}<div class="grow">
    <div class="name">Book Fair${n ? ` <span class="fair-count">${n} hosted</span>` : ''}</div>
    <div class="sub">Host a big fair to sell everything off and start fresh (coins, shelves, upgrades and everyday Cowlection cows), with <b>+${bonus}% on every sale forever</b>${prize ? ` and a <b>surprise prize</b>` : ''}.${n ? ` Your fairs give +${bonus * n}% right now.` : ''}</div>
    ${days ? `<div class="lvl">Unlocks in ${days} day${days > 1 ? 's' : ''}.${need.length ? ` Then ${need.join(' and ')}.` : ''}</div>` : ready ? '' : `<div class="lvl">To host: ${need.join(' and ')}</div>`}</div>
    <button class="buy pink" data-fair="1" ${ready ? '' : 'disabled'}>Host</button></div>`;
}

function confirmFair() {
  const s = G.state;
  const bonus = Math.round(E.FAIR_BONUS * 100);
  openModal(`<div class="fair-big">${FAIR_ICON}</div><h2>Host Book Fair ${(s.fairs || 0) + 1}?</h2>
    <p>Every cow in town comes to buy your books! Afterwards you start a fresh little shop that sells <b>${bonus}% more</b>, forever.</p>
    <div class="fair-lists"><div><b>Starts fresh</b><br>Coins, shelves, shelf levels, upgrades and the everyday cows in your Cowlection</div>
    <div><b>You keep</b><br>Stars, hearts, rare cows you found, furniture, wallpaper, floors, pets, spirits, patio, stickers and games</div></div>
    <p class="small">You also get hearts and 300 review points. A backup is saved first, just in case.</p>
    <div class="btns"><button class="pill" id="fairNo">Not yet</button><button class="pill go" id="fairYes">Host the fair!</button></div>`);
  $('#fairNo').onclick = closeModal;
  $('#fairYes').onclick = () => {
    const r = hostBookFair();
    closeModal();
    if (!r) return;
    clearCows();
    confetti(120);
    const prize = r.prize ? `<p>You won the <b>${PRIZE_NAMES[r.fairs]}</b>! Find it in the decor list.</p>` : '';
    openModal(`<div class="fair-big">${FAIR_ICON}</div><h2>What a fair!</h2><p>The whole town came. Your shop now sells <b>+${bonus * r.fairs}%</b> more on every book.</p>
      <div class="big-reward"><span>${ico('heart')} +${r.hearts}</span></div>${prize}
      <div class="btns"><button class="pill go" id="fairDone">Open the new shop</button></div>`);
    $('#fairDone').onclick = closeModal;
  };
}

function renderCowlection() {
  const s = G.state;
  const star = E.starInfo(s.reviewPoints);
  const nextTxt = star.next ? `${Math.ceil(star.next.points - s.reviewPoints)} review points to ${star.next.stars} stars` : 'Top rating!';
  const nb = newStamps(s);
  let html = `<div class="cb-row"><button class="pill go cb-open" data-cowbook="1">📔 Cow book · ${stampCount(s)}/${TOTAL} stamps${nb ? ` · <b>${nb} new!</b>` : ''}</button><button class="pill go cb-open cf-open" data-cowfriends="1">💞 Cow friends</button>${albumButtonHTML(s)}${dressupButtonHTML(s)}</div><p class="hint">Every cow kind you have met, and how often they visit. ${esc(nextTxt)}.</p><div class="cow-grid">`;
  const pats = s.rarePats || {};
  for (const c of COWS) {
    const n = s.cowsMet[c.id] || 0;
    const sh = SHELVES.find((x) => x.id === c.shelf);
    html += `<div class="cow-card ${n ? '' : 'unmet'}">${cowSVG(c)}<div class="name">${n ? esc(c.name) : '???'}</div>
      <div class="sub">${n ? `${n} visits. ${esc(c.blurb)}` : `Comes when ${esc(sh ? sh.name : 'the Toy Shelf')} opens`}</div>${n ? friendRow(c.id) : ''}</div>`;
  }
  html += `<div class="cow-card">${cowSVG(CURIOUS)}<div class="name">Curious Cow</div><div class="sub">${s.totals.recs} recommendations</div></div>`;
  html += `</div><div class="swatch-head">Rare and Legendary cows</div><p class="hint">Each Rare cow visits about once every 125 customers (roughly every 45 minutes of play). Legendary cows are shyer, about once every 250 to 333. Ultra Rare visitors come about once every 500 customers. Pat them for bonus hearts and prizes!</p><div class="cow-grid">`;
  for (const r of RARE_COWS) {
    const n = s.cowsMet[r.id] || 0;
    const t = TIERS[r.tier] || TIERS.rare;
    const p = pats[r.id] || 0;
    const prize = RARE_PRIZES[r.id];
    const kp = KEEPSAKES.find((k) => k.keepsake === r.id);
    const hasPrize = prize && (prize.kind === 'wall' ? s.apartment.ownedWalls : s.apartment.ownedFloors).includes(prize.id);
    const hasKp = kp && s.apartment.owned[kp.id];
    const odds = r.odds;
    if (r.tier === 'ultra' && !n) { html += `<div class="cow-card rare tier-ultra unmet mystery"><span class="tier-badge t-ultra">Ultra Rare</span><div class="mystery-q">?</div><div class="name">???</div><div class="sub">A secret visitor, about 1 in 500 customers. Who could it be?</div></div>`; continue; }
    if (r.tier === 'ultra') { html += `<div class="cow-card rare tier-ultra"><span class="tier-badge t-ultra">Ultra Rare</span>${cowSVG(r)}<div class="name">${esc(r.name)}</div><div class="sub">Visits: ${n} · Pats: ${p}. About 1 in ${odds} customers. Tips an extra ${moneyExact(rareTip(r.id))}. Every pat gives +${t.patHearts} bonus hearts. ${esc(r.blurb)}</div><div class="rc-prizes"><span class="got">✓ ${r.id === 'pig' ? 'Cosy cottage set, pet pig and hay bed' : 'Snow crystal set'}</span></div></div>`; continue; }
    const prizes = `<div class="rc-prizes"><span class="${hasPrize ? 'got' : ''}">${hasPrize ? `✓ ${esc(prize.name)}` : '○ Mystery prize'}</span><span class="${hasKp ? 'got' : ''}">${hasKp ? `✓ ${esc(kp.name)}` : '○ Mystery keepsake'}</span></div>`;
    html += `<div class="cow-card rare tier-${r.tier} ${n ? '' : 'unmet'}"><span class="tier-badge t-${r.tier}">${t.label}</span>${cowSVG(r)}<div class="name">${n ? esc(r.name) : '???'}</div>
      <div class="sub">${n ? `Visits: ${n} · Pats: ${p}. About 1 in ${odds} customers. Tips an extra ${moneyExact(rareTip(r.id))}. Every pat gives +${t.patHearts} bonus hearts. ${esc(r.blurb)}` : `A ${t.label.toLowerCase()} visitor, about 1 in ${odds} customers. Keep your shop open!`}</div>${prizes}</div>`;
  }
  const gallery = galleryHTML(s);
  html += '</div>' + bookHTML(s) + (gallery ? flowerCowlectionHTML(s) + gallery : flowerCowlectionHTML(s)).replace(/<\/div>$/, '');
  const regs = (s.games.cafe && s.games.cafe.regulars) || {};
  html += `</div><div class="swatch-head">Café regulars</div><p class="hint">Serve a regular their favourite drink in Coffee Rush ${REGULAR_CARD_AT} times to earn their card.</p><div class="cow-grid">`;
  for (const r of REGULARS) {
    const c = COWS.find((x) => x.id === r.cow);
    const n = regs[r.cow] || 0;
    const got = n >= REGULAR_CARD_AT;
    html += `<div class="cow-card regular ${got ? '' : 'unmet'}"><div class="reg-art">${cowSVG(c)}<span class="reg-cup">${cupSVG(['espresso', 'milk'], r.art)}</span></div><div class="name">${got ? esc(c.name) : '???'}</div>
      <div class="sub">${got ? `Café regular! Served ${n} times.` : `${n} of ${REGULAR_CARD_AT} favourite drinks served`}</div></div>`;
  }
  html += `</div><div class="stats">
    <div>Books sold: <b>${s.totals.sales.toLocaleString()}</b></div><div>Cows served: <b>${s.totals.cows.toLocaleString()}</b></div>
    <div>Pats given: <b>${s.totals.pats.toLocaleString()}</b></div><div>Perfect picks: <b>${s.totals.perfect}</b></div>
    <div>Review points: <b>${Math.floor(s.reviewPoints)}</b></div><div>Total earned: <b>${money(s.totals.earned)}</b></div></div>`;
  $('#panel').innerHTML = html;
}

export function bindShop() {
  $('#panel').addEventListener('click', (e) => {
    const lt = e.target.closest('[data-letters]');
    if (lt) { openLetters(lt.dataset.letters); renderPanel(); return; }
    if (e.target.closest('[data-cowbook]')) { openCowBook(); renderPanel(); return; }
    if (e.target.closest('[data-cowfriends]')) { openCowFriends(() => renderPanel()); return; }
    if (e.target.closest('[data-dressup]')) { openDressup(); return; }
    if (e.target.closest('[data-album]')) { openAlbum(null, () => renderPanel()); return; }
    const b = e.target.closest('button');
    if (!b || b.disabled) return;
    if (b.dataset.restock) restock(b.dataset.restock);
    else if (b.dataset.unlock) unlockShelf(b.dataset.unlock);
    else if (b.dataset.upgrade) buyUpgrade(b.dataset.upgrade);
    else if (b.dataset.arrange) openArrange();
    else if (b.dataset.fair) confirmFair();
    else if (b.dataset.churnstyle) {
      if (!buyShopStyle('churn', b.dataset.churnstyle, CHURNS)) toast('Not enough hearts yet. Pat cows and help Curious Cows to earn more.');
      renderChurn();
      renderPanel();
    }
    else if (b.dataset.counter) {
      if (!buyShopStyle('counter', b.dataset.counter, COUNTERS)) toast('Not enough coins yet. Keep selling books!');
      applyShopLook();
      renderPanel();
    }
    else if (b.dataset.shopsurface) {
      const [kind, id] = b.dataset.shopsurface.split(':');
      const it = (kind === 'wall' ? WALLPAPERS : FLOORS).find((x) => x.id === id);
      if (!buySurface(kind, id, 'shop')) toast(it && it.spirit ? `A gift from the ${it.spirit} spirit. Adopt it upstairs in Spirits!` : it && it.rareCow ? prizeHint(it.rareCow) : it && it.fair ? `Win this by hosting Book Fair ${it.fair}. Look in Upgrades.` : it && !floralOpen(G.state, it) ? `Locked: ${it.unlockText}` : 'Not enough hearts yet. Pat cows and help Curious Cows to earn more.');
      applyShopLook();
      renderPanel();
    }
  });
  $('#bookcase').addEventListener('click', (e) => {
    if (e.target.closest('[data-toystore]')) { setPlace('toys', () => openToyStore()); openToyStore(); return; }
    if (e.target.closest('[data-toyshelf]')) { if (!buyToyShelf()) toast(`The Toy Shelf opens for ${money(E.TOY_SHELF_COST)}. Sales +10%, a new cow, toy decor, and a little toy store run by Tinker the calf!`); else renderBookcase(); return; }
    const b = e.target.closest('[data-unlock]');
    if (!b) return;
    const sh = SHELVES.find((x) => x.id === b.dataset.unlock);
    if (G.state.money >= sh.cost) unlockShelf(sh.id);
    else toast(`${esc(sh.name)} unlocks for ${money(sh.cost)}.`);
  });
  $$('.tab').forEach((t) => t.addEventListener('click', () => setTab(t.dataset.tab)));
  $('#bellBtn').addEventListener('click', ringBell);
  $('#churnBtn').addEventListener('click', doCollect);
  $('#churnScene').addEventListener('click', doCollect);
}

export { modalOpen };
