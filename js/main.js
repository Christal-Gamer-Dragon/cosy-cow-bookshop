// Start-up, the main loop, and keeping the top bar in sync.
import { openMuseum } from './museum.js?v=202612290040';
import { G, onChange, save, catchUp, changed, E, bumpDay, rainWater } from './game.js?v=202612290040';
import { loadBest, askPersist } from './save.js?v=202612290040';
import { $, fillIcons, money, starsHTML, modalOpen, toast, onModalOpen } from './ui.js?v=202612290040';
import { ICONS, setCowStyle } from './art.js?v=202612290040';
import { sound } from './audio.js?v=202612290040';
import { startPolish } from './polish.js?v=202612290040';
import { music } from './music.js?v=202612290040';
import { openCalendar, canClaim } from './calendar.js?v=202612290040';
import { checkStickers } from './stickers.js?v=202612290040';
import { renderBookcase, renderPanel, renderChurn, tickShop, bindShop, setTab, clearCows, refreshAffordability, refreshToyCell } from './shop.js?v=202612290040';
import { renderRoom, renderAptPanel, bindApartment, checkTownLooks } from './apartment.js?v=202612290040';
import { renderFlowerRoom, renderFlowerPanel, tickFlowerShop, fshopIdle, bindFlowerShop, clearFlowerCows, OFFLINE_CAP } from './flowershop.js?v=202612290040';
import { renderPatio, renderPatioPanel, tickPatio, bindPatio, readyBlooms, setGardenView } from './patio.js?v=202612290040';
import { renderPetRoom, renderPetPanel, tickPetShop, bindPetShop, checkPetUnlock, lockedArrowTap, setPetView, setPetUpstairs, awayMessage } from './petshop.js?v=202612290040';
import { renderPark, renderParkPanel, bindPark } from './park.js?v=202612290040';
import { openGames, openCoffeeRush, totalPlaysLeft } from './minigames.js?v=202612290040';
import { openSettings, startTour, cloudPrompt, tickReminders, syncCloud, openStats } from './settings.js?v=202612290040';
import { welcomeBack } from './letter.js?v=202612290040';
import { renderLinks } from './links.js?v=202612290040';
import { openMap, renderMapDot, decorateModal, paintScenes } from './townmap.js?v=202612290040';
import { setPlace } from './looks.js?v=202612290040';
import { catchUpGifts } from './friends.js?v=202612290040';
import { renderFest, openStall } from './festivals.js?v=202612290040';
import { openBakeryFromMap } from './bakery.js?v=202612290040';
import { openFishing } from './fish.js?v=202612290040';
import { openMail } from './requests.js?v=202612290040';
import { startSky } from './sky.js?v=202612290040';
import { openOvens, tickOvens, retireOvens, ovensNote } from './ovens.js?v=202612290040';
import { openClub } from './bookclub.js?v=202612290040';
import { openCowBook } from './cowbook.js?v=202612290040';
import { openVan } from './van.js?v=202612290040';
import { openStore } from './store.js?v=202612290040';
import { openProjects } from './town.js?v=202612290040';
import { openTeaHouse, tickTea } from './teahouse.js?v=202612290040';
import { openRestaurant } from './restaurant.js?v=202612290040';
import { openKnitShop, tickKnit } from './knitshop.js?v=202612290040';
import { openMarket, tickMarket } from './market.js?v=202612290040';
import { openToyStore, tickToys } from './toystore.js?v=202612290040';
import { openBay } from './bay.js?v=202612290040';
import { startExtras } from './extras.js?v=202612290040';

let view = 'shop';
let last = performance.now();
let lastSave = 0;
let lastCloud = Date.now();
let lastPanelRefresh = 0;
let lastHearts = null;

function renderTop() {
  const s = G.state;
  $('#money').textContent = money(s.money);
  $('#hearts').textContent = Math.floor(s.hearts).toLocaleString();
  $('#rate').textContent = `${money(E.activeMoneyPerMinute(s))}/min`;
  $('#stars').innerHTML = starsHTML(E.starInfo(s.reviewPoints).stars);
}

function renderBadges() {
  const left = totalPlaysLeft();
  // A little bell shows while there are daily games left to play.
  const bd = $('#stackBadge');
  bd.classList.toggle('bell', left > 0);
  if (left > 0 && !bd.firstChild) bd.innerHTML = ICONS.bell;
  else if (!left) bd.innerHTML = '';
  bd.setAttribute('aria-label', left ? `${left} daily games left` : '');
  const blooms = readyBlooms();
  $('#toPatio').classList.toggle('ready', blooms > 0);
  $('#upBtn').classList.toggle('ready', blooms > 0);
}

function showView(v) {
  const from = view;
  view = v;
  if (from === 'flowers' && v !== 'flowers') clearFlowerCows();
  $('#flowerView').classList.toggle('hidden', v !== 'flowers');
  $('#petView').classList.toggle('hidden', v !== 'pets');
  // Sliding along the street: bookshop, Flower Shop, Pet Shop.
  const ORDER = ['shop', 'flowers', 'pets'];
  const a = ORDER.indexOf(from); const b = ORDER.indexOf(v);
  const slide = a >= 0 && b >= 0 && a !== b ? [`#${{ shop: 'shopView', flowers: 'flowerView', pets: 'petView' }[v]}`, b > a ? 'slide-l' : 'slide-r'] : null;
  document.querySelectorAll('.slide-l, .slide-r').forEach((e) => e.classList.remove('slide-l', 'slide-r'));
  if (slide) { const el = $(slide[0]); void el.offsetWidth; el.classList.add(slide[1]); }
  $('#shopView').classList.toggle('hidden', v !== 'shop');
  $('#aptView').classList.toggle('hidden', v !== 'apt');
  $('#patioView').classList.toggle('hidden', v !== 'patio');
  $('#parkView').classList.toggle('hidden', v !== 'park');
  // Out the back door to the park, and home again.
  if ((from === 'apt' && v === 'park') || (from === 'park' && v === 'apt')) { const el = $(v === 'park' ? '#parkView' : '#aptView'); void el.offsetWidth; el.classList.add(v === 'park' ? 'slide-l' : 'slide-r'); }
  window.scrollTo(0, 0);
  if (v === 'apt') { renderRoom(); renderAptPanel(); }
  else if (v === 'patio') { renderPatio(); renderPatioPanel(); }
  else if (v === 'park') { renderPark(); renderParkPanel(); }
  else if (v === 'flowers') { renderFlowerRoom(); renderFlowerPanel(); checkPetUnlock(); }
  else if (v === 'pets') { renderPetRoom(); renderPetPanel(); }
  else { renderBookcase(); renderPanel(); renderLinks(); }
}

onChange((what) => {
  renderTop();
  if (what === 'looks' || what === 'all') paintScenes();
  if (what === 'cowstyle') { clearCows(); renderPanel(); return; }
  if (what === 'all') { setCowStyle(G.state.settings.cowStyle); clearCows(); renderBookcase(); renderPanel(); renderChurn(); renderRoom(); renderAptPanel(); return; }
  if (what === 'shelves') renderBookcase();
  if (view === 'shop' && (what === 'shelves' || what === 'upgrades' || what === 'stars')) renderPanel();
  if (what === 'apartment' && view === 'apt') { renderRoom(); renderAptPanel(); }
  if (view === 'patio' && (what === 'patio' || what === 'money')) { renderPatioPanel(); }
  if (view === 'flowers' && (what === 'fshop' || what === 'all')) { renderFlowerRoom(); renderFlowerPanel(); }
  if (view === 'pets' && (what === 'pshop' || what === 'all')) { renderPetRoom(); renderPetPanel(); }
  if (view === 'park' && (what === 'park' || what === 'pshop' || what === 'apartment' || what === 'all')) { renderPark(); renderParkPanel(); }
  if (what === 'all') { renderPatio(); renderPatioPanel(); }
  if (what === 'money' || what === 'hearts') {
    renderChurn();
    if (view === 'apt') renderAptPanel();
    if (view === 'park') renderParkPanel();
  }
});

function frame(now) {
  const dtRaw = (now - last) / 1000;
  last = now;
  if (dtRaw > 5) {
    // The tab was asleep: let the churn catch up rather than fast-forwarding cows.
    catchUp(dtRaw);
  } else {
    const dt = Math.min(dtRaw, 0.25);
    catchUp(dt, false);
    if (view === 'shop') tickShop(dt);
    if (view === 'flowers') tickFlowerShop(dt); else fshopIdle(dt);
    tickReminders(dt);
  }
  if (now - lastPanelRefresh > 1000) {
    lastPanelRefresh = now;
    renderTop();
    renderChurn();
    // keep buy buttons' enabled state fresh as money comes in
    if (view === 'shop') refreshAffordability();
    if (view === 'flowers') document.querySelectorAll('#fsPanel [data-cost]').forEach((b) => { b.disabled = G.state.money < +b.dataset.cost; });
    if (view === 'pets') document.querySelectorAll('#psPanel [data-cost]').forEach((b) => { b.disabled = G.state.money < +b.dataset.cost; });
    tickPetShop();
    checkPetUnlock();
    rainWater(); // rainy days water the patio, even when you are elsewhere
    if (view === 'patio') {
      tickPatio();
      document.querySelectorAll('#patioPanel [data-cost]').forEach((b) => { b.disabled = G.state.money < +b.dataset.cost; });
    }
    if (view === 'shop') { renderLinks(); tickToys(); refreshToyCell(); }
    renderBadges();
    renderMapDot();
    renderFest();
    // Count hearts gained today for the stats screen.
    if (lastHearts != null && G.state.hearts > lastHearts) bumpDay('hearts', Math.round(G.state.hearts - lastHearts));
    lastHearts = G.state.hearts;
  }
  if (now - lastSave > 5000) { lastSave = now; save(); }
  if (Date.now() - lastCloud > 3 * 60 * 1000) { lastCloud = Date.now(); syncCloud(); }
  requestAnimationFrame(frame);
}

function onHide() {
  save();
  syncCloud();
}

async function boot() {
  fillIcons();
  $('#settingsBtn').innerHTML = ICONS.gear;
  const { state, fresh } = await loadBest();
  G.state = state;
  if (location.search.includes('debug')) window.G = G;
  sound.on = !!state.settings.sound;
  music.init({ on: !!state.settings.music, vol: state.settings.musicVol ?? 0.5, track: state.settings.musicTrack || 0 });
  state.settings.cowStyle = setCowStyle(state.settings.cowStyle);

  // Time away: fill the churn (capped at 12 to 24 hours) and maybe have a Curious Cow waiting.
  const awaySecs = Math.max(0, (Date.now() - (state.lastSeen || Date.now())) / 1000);
  if (!fresh) catchUp(awaySecs);
  // The Flower Shop keeps selling while you are away, for as long as the Milk Churn fills.
  const fsAway = fresh ? { n: 0 } : fshopIdle(Math.min(Math.max(OFFLINE_CAP, E.churnCap(state)), awaySecs));
  // The Pet Shop: strays and adoptions catch up too. Existing saves with 5+ flowers sold unlock it now.
  const psAway = fresh ? [] : tickPetShop(Date.now(), { quiet: true });
  if (!fresh) { tickTea(); tickKnit(); tickMarket(); tickToys(); }
  startSky(); // night lanterns, rain on the windows, and night cows after dark
  // Butterbun's ovens closed when the restaurant opened: anyone who had them gets their value back, once.
  retireOvens(state);
  { const n = ovensNote(state); if (n) setTimeout(() => toast(n, 6500), 3200); }
  // Everything that happened goes in one welcome-back letter. Short breaks just get the old toasts.
  const letterDue = !fresh && awaySecs > 5 * 60;
  // Regulars who are already Close friends bring their framed portraits (friends.js).
  { const got = catchUpGifts(); if (got.length) setTimeout(() => toast(`💌 ${got.length === 1 ? `<b>${got[0]}</b> left you her` : `<b>${got.length} cow friends</b> left you their`} friendship portrait${got.length === 1 ? '' : 's'}! Find ${got.length === 1 ? 'it' : 'them'} in your apartment Storage.`, 5200), 8000); }
  // Home prices came down: anyone who had already moved gets the difference back (state.js).
  if (state.apartment.refunded) { const r = state.apartment.refunded; delete state.apartment.refunded; setTimeout(() => toast(`🏡 Homes cost less now, so you got back <b>${money(r)}</b> for the moves you already made.`, 5200), 2500); }
  const awayToasts = () => {
    if (fsAway.n) setTimeout(() => toast(`While you were away, your Flower Shop made <b>${fsAway.n}</b> sale${fsAway.n === 1 ? '' : 's'} for <b>${money(fsAway.money)}</b>!${state.fshop.till >= 0.5 ? ' Tap the register to collect.' : ''}`, 4200), 1500);
    if (psAway.length) setTimeout(() => toast(awayMessage(psAway), 4600), fsAway.n ? 6000 : 1500);
  };
  const showLetter = () => { if (!welcomeBack(awaySecs, { fsAway, psAway })) awayToasts(); };
  if (awaySecs > 30 * 60) state.curious.waiting = true;
  state.lastSeen = Date.now();
  save();
  askPersist();

  bindShop();
  bindApartment();
  $('#settingsBtn').addEventListener('click', openSettings);
  $('#festBar').addEventListener('click', openStall);
  // A place's popup knows which place it is, so it gets that place's look and a 🎨 button.
  const inPlace = (id, open) => { setPlace(id, open); open(); };
  onModalOpen(decorateModal, () => setPlace(null));
  paintScenes();
  const goMap = () => openMap((where) => {
    if (where === 'games') openGames(renderBadges);
    else if (where === 'calendar') openCalendar();
    else if (where === 'bakery') inPlace('bakery', openBakeryFromMap);
    else if (where === 'cart') inPlace('cart', openOvens);
    else if (where === 'club') inPlace('library', openClub);
    else if (where === 'cowbook') openCowBook();
    else if (where === 'van') inPlace('van', () => openVan());
    else if (where === 'store') inPlace('store', openStore);
    else if (where === 'projects') openProjects();
    else if (where === 'tea') inPlace('tea', openTeaHouse);
    else if (where === 'resto') inPlace('bookwing', () => openRestaurant());
    else if (where === 'glasshouse') { setGardenView('glass'); showView('patio'); }
    else if (where === 'fishing') openFishing();
    else if (where === 'mail') openMail();
    else if (where === 'yarn') inPlace('yarn', openKnitShop);
    else if (where === 'market') inPlace('market', openMarket);
    else if (where === 'toys') inPlace('toys', () => openToyStore());
    else if (where === 'museum') openMuseum(goMap);
    else if (where === 'bay') openBay();
    else if (where === 'pets') { if (G.state.pshop.unlocked) showView('pets'); else lockedArrowTap(); }
    else showView(where);
  });
  $('#mapBtn').addEventListener('click', goMap);
  document.querySelectorAll('[data-town]').forEach((b) => b.addEventListener('click', goMap));
  document.querySelector('.chip.rate').addEventListener('click', openStats);
  $('#upBtn').addEventListener('click', () => showView('apt'));
  $('#toPatio').addEventListener('click', () => showView('patio'));
  $('#patioBack').addEventListener('click', () => showView('shop'));
  $('#patioUp').addEventListener('click', () => showView('apt'));
  $('#stackBtn').addEventListener('click', () => openGames(renderBadges));
  // The espresso corner on the shelves opens Coffee Rush.
  $('#bookcase').addEventListener('click', (e) => { if (e.target.closest('.cell.plant')) openCoffeeRush(renderBadges); });
  bindPatio();
  bindFlowerShop();
  $('#toFlowers').addEventListener('click', () => showView('flowers'));
  $('#fromFlowers').addEventListener('click', () => showView('shop'));
  bindPetShop();
  setPetView(() => view);
  setPetUpstairs(() => showView('apt'));
  $('#toPets').addEventListener('click', () => { if (G.state.pshop.unlocked) showView('pets'); else lockedArrowTap(); });
  $('#fromPets').addEventListener('click', () => showView('flowers'));
  $('#downBtn').addEventListener('click', () => showView('shop'));
  bindPark();
  $('#toPark').addEventListener('pointerdown', (e) => e.stopPropagation());
  $('#toPark').addEventListener('click', () => showView('park'));
  $('#fromPark').addEventListener('click', () => showView('apt'));
  $('#parkHome').addEventListener('click', () => showView('apt'));
  $('#parkShop').addEventListener('click', () => showView('shop'));
  // Coming back to an app left open in the background (common on iPhone): catch every area up
  // and, after a proper break, show the welcome-back letter too.
  let hiddenAt = 0;
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) { hiddenAt = Date.now(); onHide(); music.pause(); return; }
    music.resume();
    const secs = hiddenAt ? (Date.now() - hiddenAt) / 1000 : 0;
    hiddenAt = 0;
    if (secs < 5 * 60) return;
    last = performance.now();
    catchUp(secs);
    const fs = fshopIdle(Math.min(Math.max(OFFLINE_CAP, E.churnCap(G.state)), secs));
    const ps = tickPetShop(Date.now(), { quiet: true });
    if (secs > 30 * 60) G.state.curious.waiting = true;
    G.state.lastSeen = Date.now();
    save();
    if (G.state.settings.tourDone && !modalOpen()) welcomeBack(secs, { fsAway: fs, psAway: ps });
  });
  window.addEventListener('pagehide', onHide);

  renderTop();
  showView('shop');
  renderChurn();
  startExtras(); // the cosy corner: story, your cow, photos, sounds, weather and festivals everywhere
  requestAnimationFrame((t) => { last = t; requestAnimationFrame(frame); });

  let guideDone = false;
  try { guideDone = localStorage.getItem('dairytale.guideDone') === '1'; } catch { /* private mode */ }
  if (guideDone) { state.settings.tourDone = true; state.settings.guideSeen = true; }
  if (!state.settings.tourDone) startTour(() => setTimeout(cloudPrompt, 400));
  else if (!state.settings.guideSeen) setTimeout(() => startTour(() => { if (letterDue) showLetter(); else awayToasts(); }), 600);
  else if (!state.settings.townNews) setTimeout(() => startTour(() => { if (letterDue) showLetter(); else awayToasts(); }, ['town', 'shops', 'projects']), 600);
  else if (letterDue) showLetter();
  else { awayToasts(); if (!state.settings.cloudCode && !state.settings.cloudPrompted && state.totals.cows > 20) cloudPrompt(); }
  // Stickers are checked every few seconds, but not while the first-time guide is open.
  setInterval(() => { if (state.settings.tourDone && !document.querySelector('.stack-wrap, .mg-wrap')) { checkStickers(); checkTownLooks(); } }, 3000);
  // The daily gift waits until any welcome pop-ups are closed.
  let quiet = 0;
  const giftTimer = setInterval(() => {
    if (!state.settings.tourDone || document.querySelector('#modalWrap:not(.hidden)') || document.querySelector('.stack-wrap, .bay-wrap')) { quiet = 0; return; }
    if (++quiet < 2) return;
    clearInterval(giftTimer);
    if (canClaim()) openCalendar();
  }, 1200);
}

boot();
startPolish();
