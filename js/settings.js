// Settings, saving tools, cloud save, the welcome tour and the welcome-back card.
import { G, save, replaceState, collectChurn, changed, dayKey, E } from './game.js?v=202612290234';
import { exportCode, importCode, listBackups, unwrap, safetyBackup } from './save.js?v=202612290234';
import { newState } from './state.js?v=202612290234';
import { cloudSave, cloudLoad, newCloudCode } from './cloud.js?v=202612290234';
import { cowSVG, setCowStyle, COW_STYLE_CHOICES, ICONS, furnitureSVG } from './art.js?v=202612290234';
import { COWS, CURIOUS, FURNITURE, SHELVES } from './data.js?v=202612290234';
import { $, esc, money, ico, openModal, closeModal, toast, copyText, ago, duration, starsHTML, confetti } from './ui.js?v=202612290234';
import { sound, play } from './audio.js?v=202612290234';
import { music, TRACKS, ambience } from './music.js?v=202612290234';
import { CHURNS } from './churns.js?v=202612290234';
import { COUNTERS } from './counters.js?v=202612290234';
import { slotSVG } from './garden.js?v=202612290234';
import { F2 } from './furniture2.js?v=202612290234';
import { cakeSVG, CAKES } from './minigames.js?v=202612290234';
import { petSVG, PETS } from './pets.js?v=202612290234';
import { buildingSVG } from './townmap.js?v=202612290234';

const isIOS = () => /iPad|iPhone|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
const isStandalone = () => window.matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;

// ---------- cloud ----------
let cloudBusy = false;
export async function syncCloud(force = false) {
  const s = G.state;
  if (!s.settings.cloudCode || cloudBusy) return false;
  if (!force && G.dirty === 0) return false;
  cloudBusy = true;
  try {
    const d = G.dirty;
    await cloudSave(s);
    s.settings.lastCloudSave = Date.now();
    G.dirty = Math.max(0, G.dirty - d);
    save();
    return true;
  } catch (e) {
    console.warn('Cloud save failed', e);
    return false;
  } finally { cloudBusy = false; }
}

async function turnOnCloud() {
  const s = G.state;
  if (!s.settings.cloudCode) s.settings.cloudCode = newCloudCode();
  save();
  toast('Saving your shop to the cloud...');
  const ok = await syncCloud(true);
  if (ok) { toast('Cloud save is on!'); showCloudCode(); }
  else toast('Could not reach the cloud right now. Your shop is still saved on this device, and the game will try again.', 4500);
}

function showCloudCode() {
  const code = G.state.settings.cloudCode;
  openModal(`
    <h2>Your cloud code</h2>
    <p>Your shop now backs itself up to the cloud. If you ever get a new phone or your browser is cleared, choose <b>Restore from cloud</b> in Settings and type this code.</p>
    <div class="code-box">${esc(code)}</div>
    <p class="small">Keep it somewhere safe, like a note or a screenshot. Anyone with this code can open your shop, so only share it with yourself.</p>
    <div class="btns"><button class="pill go" id="copyCloud">Copy code</button><button class="pill" id="closeIt">Done</button></div>`);
  $('#copyCloud').onclick = async () => { toast((await copyText(code)) ? 'Cloud code copied.' : 'Could not copy. Take a screenshot instead.'); };
  $('#closeIt').onclick = closeModal;
}

function restoreFromCloud() {
  openModal(`
    <h2>Restore from cloud</h2>
    <p>Type the cloud code for the shop you want to bring back.</p>
    <input type="text" id="cloudIn" placeholder="MOO-PEACH-LANTERN-CLOVER-TEAPOT-4821" autocapitalize="characters" autocomplete="off" spellcheck="false">
    <p class="small">Your current shop is backed up first, so you can switch back from the restore list.</p>
    <div class="btns"><button class="pill" id="cancel">Cancel</button><button class="pill go" id="go">Find my shop</button></div>`);
  $('#cancel').onclick = openSettings;
  $('#go').onclick = async () => {
    const btn = $('#go');
    btn.disabled = true; btn.textContent = 'Looking...';
    try {
      const { state, updatedAt } = await cloudLoad($('#cloudIn').value);
      confirmRestore(state, `Cloud save from ${ago(updatedAt)}`);
    } catch (e) {
      toast(esc(e.message || 'Could not reach the cloud. Check your connection and try again.'), 4500);
      btn.disabled = false; btn.textContent = 'Find my shop';
    }
  };
}

function confirmRestore(state, label) {
  const st = E.starInfo(state.reviewPoints);
  openModal(`
    <h2>Load this shop?</h2>
    <p style="text-align:center">${esc(label)}</p>
    <div class="big-reward"><span>${ico('coin')} ${money(state.money)}</span><span>${ico('heart')} ${Math.floor(state.hearts)}</span></div>
    <div class="stars" style="justify-content:center">${starsHTML(st.stars)}</div>
    <p class="small" style="text-align:center">Your current shop is backed up first.</p>
    <div class="btns"><button class="pill" id="no">Cancel</button><button class="pill go" id="yes">Load it</button></div>`);
  $('#no').onclick = closeModal;
  $('#yes').onclick = () => {
    replaceState(state, 'Before loading another save');
    closeModal();
    toast('Shop loaded. Welcome back!');
    confetti(40);
  };
}

// ---------- settings ----------
export function openSettings() {
  const s = G.state;
  const st = s.settings;
  const backups = listBackups();
  const backupRows = backups.length ? backups.map((b, i) => `
    <div class="backup-row"><div class="grow"><b>${new Date(b.t).toLocaleString([], { weekday: 'short', month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' })}</b>
      ${b.label ? `<br><span class="small">${esc(b.label)}</span>` : ''}<br><span class="small">${money(b.info?.money || 0)} and ${b.info?.hearts || 0} hearts</span></div>
      <button class="buy" data-restore="${i}">Restore</button></div>`).join('') : '<p class="small">Backups appear here after a few minutes of play.</p>';

  const m = openModal(`
    <h2>Settings</h2>
    <div class="btns" style="margin-top:0"><button class="pill" id="giftsFromSettings">Daily gifts</button><button class="pill" id="guideFromSettings">How to play</button><button class="pill" id="statsFromSettings">See shop stats</button><button class="pill" id="stickersFromSettings">Sticker Book</button><button class="pill" id="albumFromSettings">📒 Sticker album</button></div>
    <h3>Cow style</h3>
    <div class="style-pick">${COW_STYLE_CHOICES.map(([k, n]) => { setCowStyle(k); const svg = cowSVG(COWS[0], 'happy'); return `<button class="style-opt ${st.cowStyle === k ? 'on' : ''}" data-cowstyle="${k}">${svg}<span>${n}</span></button>`; }).join('')}</div>
    <div class="toggle-row"><span>Sound effects</span><button class="switch ${st.sound ? 'on' : ''}" id="swSound" aria-label="Sound"></button></div>
    <div class="toggle-row"><span>Music</span><button class="switch ${st.music ? 'on' : ''}" id="swMusic" aria-label="Music"></button></div>
    <div class="music-box">
      <div class="music-track"><button class="pill small" id="trkPrev" aria-label="Previous song">&lsaquo;</button><b id="trkName">${esc(TRACKS[st.musicTrack % TRACKS.length].name)}</b><button class="pill small" id="trkNext" aria-label="Next song">&rsaquo;</button></div>
      <label class="music-vol"><span>Volume</span><input type="range" id="musicVol" min="0" max="100" value="${Math.round(st.musicVol * 100)}"></label>
      <div class="toggle-row"><span>Music changes with each place</span><button class="switch ${st.musicFollow ? 'on' : ''}" id="swFollow" aria-label="Music changes with each place"></button></div>
      <p class="small">Original loops made for the shop, played live in your browser. With "changes with each place" on, the bookshop, garden, park, home, town and the bay each have their own gentle tune.</p>
    </div>
    <div class="toggle-row"><span>Cosy sounds</span><button class="switch ${st.ambience ? 'on' : ''}" id="swAmb" aria-label="Cosy sounds"></button></div>
    <div class="music-box">
      <label class="music-vol"><span>Volume</span><input type="range" id="ambVol" min="0" max="100" value="${Math.round((st.ambienceVol ?? 0.5) * 100)}"></label>
      <p class="small">Rain on the windows, page flips in the bookshop, café chatter, a crackling fire on cold nights, birds and crickets in the garden and waves at the bay. They follow where you are, the weather and the time of day.</p>
    </div>

    <h3>Cloud save</h3>
    ${st.cloudCode ? `
      <p>Your shop backs itself up to the cloud. Last cloud save: <b>${st.lastCloudSave ? ago(st.lastCloudSave) : 'not yet'}</b>.</p>
      <div class="code-box">${esc(st.cloudCode)}</div>
      <div class="btns"><button class="pill" id="copyCloud">Copy code</button><button class="pill go" id="cloudNow">Save now</button></div>`
    : `<p>Keep your shop safe even if you lose your phone. No account or password: you get a cute cloud code instead.</p>
      <div class="btns"><button class="pill go" id="cloudOn">Turn on cloud save</button></div>`}
    <div class="btns"><button class="pill" id="cloudRestore">Restore from cloud</button></div>

    <h3>Backup code</h3>
    <p>Your whole shop as a block of text. Paste it into a note to keep it safe, or use it to move your shop to another device.</p>
    <div class="btns"><button class="pill" id="copyCode">Copy save code</button><button class="pill" id="pasteCode">Paste save code</button></div>
    <div class="toggle-row"><span>Weekly reminder to copy it</span><button class="switch ${st.backupReminder ? 'on' : ''}" id="swRemind" aria-label="Weekly backup reminder"></button></div>

    <h3>Restore a backup</h3>
    <p class="small">The game keeps your last few saves and one from each of the last 7 days.</p>
    ${backupRows}

    <h3>Add to Home Screen</h3>
    <p>${isStandalone() ? 'You are playing from the Home Screen. Lovely!' : 'On iPhone, tap the <b>Share</b> button in Safari, then <b>Add to Home Screen</b>. The game then opens like an app and keeps its save safe.'}</p>

    <h3>Start over</h3>
    <p class="small">Your current shop is backed up first, so even this can be undone from the restore list.</p>
    <div class="btns"><button class="pill warn" id="reset">Reset shop</button></div>

    <p class="small" style="text-align:center;margin-top:16px">The Dairy Tale, version 1. Made with love for cows and books.</p>
    <div class="btns"><button class="pill go" id="closeIt">Close</button></div>`);

  setCowStyle(st.cowStyle);
  document.querySelectorAll('[data-cowstyle]').forEach((b) => { b.onclick = () => {
    st.cowStyle = b.dataset.cowstyle; setCowStyle(st.cowStyle); save(); changed('cowstyle');
    document.querySelectorAll('[data-cowstyle]').forEach((x) => x.classList.toggle('on', x === b));
  }; });
  $('#statsFromSettings').onclick = () => { closeModal(); openStats(); };
  $('#guideFromSettings').onclick = () => { closeModal(); startTour(); };
  $('#stickersFromSettings').onclick = () => { closeModal(); import('./stickers.js?v=202612290234').then((m) => m.openStickerBook()); };
  $('#albumFromSettings').onclick = () => { closeModal(); import('./album.js?v=202612290234').then((m) => m.openAlbum()); };
  $('#giftsFromSettings').onclick = () => { closeModal(); import('./calendar.js?v=202612290234').then((m) => m.openCalendar()); };
  $('#swSound').onclick = (e) => { st.sound = !st.sound; sound.on = st.sound; e.currentTarget.classList.toggle('on', st.sound); play('pat'); save(); };
  $('#swMusic').onclick = (e) => { st.music = !st.music; music.setOn(st.music); e.currentTarget.classList.toggle('on', st.music); save(); };
  $('#musicVol').oninput = (e) => { st.musicVol = e.target.value / 100; music.setVol(st.musicVol); };
  $('#musicVol').onchange = () => save();
  const trk = (d) => { st.musicTrack = (st.musicTrack + d + TRACKS.length) % TRACKS.length; music.setTrack(st.musicTrack); $('#trkName').textContent = TRACKS[st.musicTrack].name; save(); };
  $('#swFollow').onclick = (e) => { st.musicFollow = !st.musicFollow; music.setFollow(st.musicFollow); e.currentTarget.classList.toggle('on', st.musicFollow); save(); window.dispatchEvent(new Event('cosyplace')); };
  $('#swAmb').onclick = (e) => { st.ambience = !st.ambience; ambience.setOn(st.ambience); e.currentTarget.classList.toggle('on', st.ambience); save(); window.dispatchEvent(new Event('cosyplace')); };
  $('#ambVol').oninput = (e) => { st.ambienceVol = e.target.value / 100; ambience.setVol(st.ambienceVol); };
  $('#ambVol').onchange = () => save();
  $('#trkPrev').onclick = () => trk(-1);
  $('#trkNext').onclick = () => trk(1);
  $('#swRemind').onclick = (e) => { st.backupReminder = !st.backupReminder; e.currentTarget.classList.toggle('on', st.backupReminder); save(); };
  if ($('#cloudOn')) $('#cloudOn').onclick = turnOnCloud;
  if ($('#copyCloud')) $('#copyCloud').onclick = async () => toast((await copyText(st.cloudCode)) ? 'Cloud code copied.' : 'Could not copy. Take a screenshot instead.');
  if ($('#cloudNow')) $('#cloudNow').onclick = async () => { toast('Saving to the cloud...'); toast((await syncCloud(true)) ? 'Saved to the cloud.' : 'Could not reach the cloud right now. Your shop is still saved on this device.', 3500); };
  $('#cloudRestore').onclick = restoreFromCloud;
  $('#copyCode').onclick = copySaveCode;
  $('#pasteCode').onclick = pasteSaveCode;
  m.querySelectorAll('[data-restore]').forEach((b) => b.addEventListener('click', () => {
    const bk = backups[+b.dataset.restore];
    const state = unwrap(bk);
    if (!state) { toast('That backup is damaged, so it cannot be used.'); return; }
    confirmRestore(state, `Backup from ${ago(bk.t)}`);
  }));
  $('#reset').onclick = confirmReset;
  $('#closeIt').onclick = closeModal;
}

async function copySaveCode() {
  const code = exportCode(G.state);
  const ok = await copyText(code);
  G.state.settings.lastBackupReminder = Date.now();
  save();
  openModal(`
    <h2>Your save code</h2>
    <p>${ok ? 'Copied! Paste it into a note or message to yourself.' : 'Select all of this text and copy it into a note.'}</p>
    <textarea readonly id="codeOut">${esc(code)}</textarea>
    <div class="btns"><button class="pill go" id="closeIt">Done</button></div>`);
  $('#codeOut').onclick = (e) => e.target.select();
  $('#closeIt').onclick = openSettings;
}

function pasteSaveCode() {
  openModal(`
    <h2>Paste save code</h2>
    <p>Paste a Dairy Tale save code to load that shop.</p>
    <textarea id="codeIn" placeholder="DAIRYTALE1:..."></textarea>
    <div class="btns"><button class="pill" id="cancel">Cancel</button><button class="pill go" id="go">Load</button></div>`);
  $('#cancel').onclick = openSettings;
  $('#go').onclick = () => {
    try { confirmRestore(importCode($('#codeIn').value), 'From a save code'); } catch (e) { toast(esc(e.message), 4000); }
  };
}

function confirmReset() {
  openModal(`
    <h2>Reset your shop?</h2>
    <p>This starts a brand new Dairy Tale. Your current shop is backed up first, and you can bring it back from the restore list in Settings.</p>
    <div class="btns"><button class="pill go" id="no">Keep my shop</button><button class="pill warn" id="yes">Reset</button></div>`);
  $('#no').onclick = closeModal;
  $('#yes').onclick = () => {
    openModal(`<h2>Are you really sure?</h2><p>One more tap starts over from the very beginning.</p>
      <div class="btns"><button class="pill go" id="no2">No, keep it</button><button class="pill warn" id="yes2">Yes, start over</button></div>`);
    $('#no2').onclick = closeModal;
    $('#yes2').onclick = () => {
      const fresh = newState();
      fresh.settings.tourDone = true;
      fresh.settings.guideSeen = true;
      fresh.settings.sound = G.state.settings.sound;
      fresh.settings.homeTipShown = G.state.settings.homeTipShown;
      replaceState(fresh, 'Before reset');
      closeModal();
      toast('A brand new Dairy Tale! Your old shop is in the restore list.');
    };
  };
}

// ---------- how to play ----------
// A friendly guide shown on first start (and once to existing players after big updates).
// It can be opened again from Settings > How to play.
export function startTour(after, only) {
  const tip = (icon, bold, text) => `<div class="tour-tip"><span class="tour-ico">${icon}</span><div><b>${bold}</b><br>${text}</div></div>`;
  const I = (k) => ICONS[k];
  const pet = (id) => petSVG(PETS.find((p) => p.id === id) || PETS.find((p) => p.kind === (id.startsWith('cat') ? 'cat' : 'dog')));
  const steps = [
    { bg: 'pink', art: `<div class="tour-duo">${cowSVG(COWS[0], 'happy')}${cowSVG(COWS[1], 'happy')}</div>`, title: 'Welcome to The Dairy Tale!',
      tips: [tip(I('books'), 'Run a cosy bookshop', 'Cows wander in, browse the shelves and buy books.'), tip(I('coin'), 'Open all day and night', 'Cows keep shopping even while the game is closed.')] },
    { bg: 'mint', art: CHURNS.happy.svg(0.7, true), title: 'Earn coins and hearts',
      tips: [tip(I('heart'), 'Tap a cow', 'Happy cows give hearts for decorating.'), tip(I('megaphone'), 'Advertise', 'Bring a new customer in right now. The TV advertisement upgrade makes it ready sooner.'), tip(I('churn'), 'Collect the Milk Churn', 'Sales pour in for up to 12 hours. Tap it to collect!')] },
    { bg: 'butter', art: cowSVG(CURIOUS, 'happy'), title: 'Grow your shop',
      tips: [tip(I('books'), 'New shelves', 'New books bring new cow friends.'), tip(I('star'), 'Upgrades and stars', 'More stars bring more cows.'), tip(I('heart'), 'Curious Cows', 'Recommend a book for bonus hearts and fill your Cowlection.')] },
    { id: 'town', bg: 'sky', art: `<div class="tour-duo">${buildingSVG('bakery')}${buildingSVG('shop')}${buildingSVG('flowers')}</div>`, title: 'Get around town',
      tips: [tip('🗺️', 'The town map', 'Tap Town on any screen, then tap a place to visit it. A pink dot means something is waiting for you there.'), tip(I('stairs'), 'Home is upstairs', 'Your apartment is above the bookshop. Tap the stairs button next to Town to go up, and Shop to come back down.')] },
    { bg: 'lav', art: cakeSVG(CAKES[0]), title: 'Play in the Games corner',
      tips: [tip(I('console'), 'Four cute games', 'Book Stack, Gift Wrap, Cake Match and Coffee Rush.'), tip(I('bell'), 'Daily games', 'The pink bell means you have games left today.'), tip(I('gift'), 'Daily gifts', 'Log in each day to open the gift calendar.')] },
    { bg: 'peach', art: `<div class="tour-duo">${furnitureSVG('star-bed')}${pet('dog-corgi')}</div>`, title: 'Make it home',
      tips: [tip(I('stairs'), 'Your apartment', 'Head upstairs and decorate with furniture sets bought with hearts.'), tip(pet('cat-calico'), 'Adopt pets', 'Have a dog, a cat and an axolotl! They wander, nap and eat treats 3 times a day.'), tip(I('flower'), 'The garden', 'Grow flowers out back to sell in the Flower Shop.')] },
    { bg: 'mint', art: I('flower'), title: 'Grow a patio garden',
      tips: [tip('🪴', 'Plant and tend', 'Buy a pot and a seed. Water once, and tap the plant to tend it for faster growth. Plant all fills every empty pot with one kind of seed, and Fertilize all feeds every plant.'), tip('🌦️', 'Weather and critters', 'Each day has its own weather. Visiting critters bring little gifts, so tap them!'), tip('🧬', 'Surprise blooms', 'Fertilizers and seed packets help flowers cross-pollinate into rare kinds. Collect them all in the Flower Collection Book.')] },
    { bg: 'pink', art: furnitureSVG('daisy-pot'), title: 'Run the Flower Shop',
      tips: [tip('💐', 'Fill the display', 'Put your flowers out to sell, and collect coins from the register.'), tip('🎀', 'Five tabs', 'Flowers is your display and bouquets, Orders has special requests, Seeds restocks the garden, Regulars are your flower friends, and Shop has upgrades and themes.'), tip('🔎', 'The Clue Cow', 'Solve the Clue Cow\'s riddle for a bonus.')] },
    { bg: 'peach', art: `<div class="tour-duo">${pet('cat-orange')}${pet('dog-corgi')}</div>`, title: 'Open the Pet Shop',
      tips: [tip('🐾', 'Unlock it', 'Sell 5 flowers and a stray kitten finds the empty shop next to the Flower Shop. Opening it is free.'), tip('🏡', 'Rescue and rehome', 'Take in strays at the door. The longer they stay, the happier they get, and cows fall in love and adopt them.'), tip('⌂', 'Keep your favourites', 'Keep a pet as a Resident, or move it upstairs to your apartment. Fill the Pet Gallery!')] },
    { id: 'shops', bg: 'butter', art: `<div class="tour-duo">${buildingSVG('bakery')}${buildingSVG('store')}</div>`, title: 'Bakery and Home Store',
      tips: [tip('🥐', 'Butter & Bun Bakery', 'Butterbun bakes 4 treats every morning. Each one powers up a business you run, like faster flowers or bonus hearts.'), tip('🛋️', 'Hay Loft Home Store', 'A new collection of home pieces goes on display every day, and each one comes back every 10 days. They are paid in coins and found nowhere else.')] },
    { id: 'projects', bg: 'mint', art: `<div class="tour-duo">${buildingSVG('tea')}${buildingSVG('library')}</div>`, title: 'Build up the town',
      tips: [tip('🏗️', 'Town projects', 'Once 5 shelves are open and you have sold a flower, put coins into the fountain, tea house, library, bandstand and clock tower. Each one gives a lasting perk. After those, five grand buildings on Grand Avenue cost millions each.'), tip('🍵', 'The tea house', 'Build it to run a second café. Serve your Coffee Rush drinks, collect the teapot, and mix themes, walls and floors.'), tip('🧶', 'The Woolly Nook', 'After the tea house, open a knitting shop on the new street. Collect the yarn basket and knit custom orders stripe by stripe.')] },
    { bg: 'butter', art: furnitureSVG('dz-easel'), title: 'Design rooms',
      tips: [tip('📦', 'Unpack the box', 'In Room Designer, tap the box, then drag each piece into the room. Toss what does not fit the vibe.'), tip('⭐', 'Match the brief', 'Stay on budget and use the liked colour and style for more stars.'), tip('🎁', 'Gifts and golden boxes', 'Happy clients send rare gifts, and a golden box pays double.')] },
    { bg: 'sky', art: ICONS.gear, title: 'Your shop is safe',
      tips: [tip(I('gear'), 'Saves by itself', 'In Settings, turn on cloud save and music, or open this guide again.'), tip(I('heart'), 'Moving phones?', 'Turn on cloud save first, so your shop comes with you.')] },
  ].filter((st) => !only || only.includes(st.id));
  if (only) steps[0] = { ...steps[0], title: `New in town! ${steps[0].title}` };
  G.state.settings.townNews = true;
  // Count the guide as seen as soon as it opens, on this save and on this phone, so it can never
  // pop up again by surprise (even if it gets closed some other way, the app reloads, or a save is restored).
  G.state.settings.tourDone = true;
  G.state.settings.guideSeen = true;
  try { localStorage.setItem('dairytale.guideDone', '1'); } catch { /* private mode */ }
  save();
  let i = 0;
  const show = () => {
    const st = steps[i];
    const last = i === steps.length - 1;
    const m = openModal(`
      <div class="tour-scene tour-${st.bg}"><div class="tour-art">${st.art}</div><span class="tour-step">${i + 1} of ${steps.length}</span></div>
      <h2>${st.title}</h2><div class="tour-tips">${st.tips.join('')}</div>
      <div class="guide-dots">${steps.map((_, k) => `<span class="${k === i ? 'on' : ''}"></span>`).join('')}</div>
      <div class="btns">${i > 0 ? '<button class="pill" id="back">Back</button>' : '<button class="pill" id="skip">Skip</button>'}<button class="pill go" id="next">${last ? "Let's go!" : 'Next'}</button></div>`,
    { dismissable: false });
    m.classList.add('tour');
    $('#next').onclick = () => { i++; if (i < steps.length) show(); else finish(); };
    if ($('#skip')) $('#skip').onclick = finish;
    if ($('#back')) $('#back').onclick = () => { i--; show(); };
    let sx = null;
    m.ontouchstart = (e) => { sx = e.touches[0].clientX; };
    m.ontouchend = (e) => {
      if (sx == null) return;
      const dx = e.changedTouches[0].clientX - sx; sx = null;
      if (dx < -50 && i < steps.length - 1) { i++; show(); } else if (dx > 50 && i > 0) { i--; show(); }
    };
  };
  const finish = () => {
    G.state.settings.tourDone = true;
    G.state.settings.guideSeen = true;
    save();
    closeModal();
    if (after) after();
  };
  show();
}

export function cloudPrompt() {
  const st = G.state.settings;
  if (st.cloudCode || st.cloudPrompted) return;
  st.cloudPrompted = true;
  save();
  openModal(`
    <div class="hero">${cowSVG(COWS[2], 'happy')}</div>
    <h2>Keep your shop safe</h2>
    <p style="text-align:center">Your shop saves on this phone automatically. Turn on cloud save too, and you can bring it back on any device with a cute cloud code. No account needed.</p>
    <div class="btns"><button class="pill" id="later">Maybe later</button><button class="pill go" id="on">Turn on cloud save</button></div>`);
  $('#later').onclick = () => { closeModal(); toast('You can turn on cloud save any time in Settings.'); };
  $('#on').onclick = () => { closeModal(); turnOnCloud(); };
}

// ---------- welcome back ----------
// ---------- gentle reminders ----------
let playSeconds = 0;
export function tickReminders(dt) {
  if (document.querySelector('#modalWrap:not(.hidden)')) return;
  playSeconds += dt;
  const st = G.state.settings;
  if (!st.homeTipShown && playSeconds > 150 && isIOS() && !isStandalone()) {
    st.homeTipShown = true;
    save();
    openModal(`
      <div class="hero">${cowSVG(COWS[0], 'happy')}</div>
      <h2>Add me to your Home Screen</h2>
      <p style="text-align:center">Tap the <b>Share</b> button in Safari, then <b>Add to Home Screen</b>. The Dairy Tale will open like an app, and your iPhone will keep your shop's save safe even if you take a long break.</p>
      <div class="btns"><button class="pill go" id="ok">Got it</button></div>`);
    $('#ok').onclick = closeModal;
    return;
  }
  if (st.backupReminder && !st.cloudCode && playSeconds > 60 && Date.now() - (st.lastBackupReminder || 0) > 7 * 86400 * 1000) {
    st.lastBackupReminder = Date.now();
    save();
    openModal(`
      <h2>Weekly backup</h2>
      <p style="text-align:center">Copy your save code into a note so your shop is safe no matter what. Or turn on cloud save and it happens automatically.</p>
      <div class="btns"><button class="pill" id="later">Not now</button><button class="pill go" id="copy">Copy save code</button></div>
      <div class="btns"><button class="pill" id="cloud">Turn on cloud save</button></div>`);
    $('#later').onclick = closeModal;
    $('#copy').onclick = copySaveCode;
    $('#cloud').onclick = () => { closeModal(); turnOnCloud(); };
  }
}

export { safetyBackup };

// A simple stats page: today, the last 7 days, best day and all-time numbers.
export function openStats() {
  const s = G.state;
  const days = [];
  for (let i = 6; i >= 0; i--) {
    const t = Date.now() - i * 86400000;
    const d = new Date(t);
    days.push({ key: dayKey(t), label: i === 0 ? 'Today' : d.toLocaleDateString(undefined, { weekday: 'short' }), v: s.daily[dayKey(t)] || 0 });
  }
  const max = Math.max(1, ...days.map((d) => d.v));
  const vals = Object.entries(s.daily);
  const best = vals.reduce((b, e) => (e[1] > b[1] ? e : b), ['', 0]);
  const daysOpen = Math.max(1, Math.ceil((Date.now() - s.createdAt) / 86400000));
  const shelfRows = Object.entries(s.totals.byShelf || {}).sort((a, b) => b[1] - a[1]).slice(0, 5);
  const shelfName = (id) => (SHELVES.find((x) => x.id === id) || {}).name || id;
  const stat = (label, val) => `<div class="stat"><div class="v">${val}</div><div class="l">${label}</div></div>`;
  openModal(`
    <h2>Shop stats</h2>
    <div class="period-tabs">${['today', 'week', 'month', 'all'].map((k) => `<button data-period="${k}" class="${k === 'today' ? 'on' : ''}">${{ today: 'Today', week: 'This week', month: 'This month', all: 'All time' }[k]}</button>`).join('')}</div>
    <div class="stat-grid period" id="periodStats"></div>
    <div class="stat-today">${stat('Right now', money(E.activeMoneyPerMinute(s)) + '/min')}</div>
    ${days.every((d) => !d.v) ? '<p class="small" style="text-align:center">Your sales for the last 7 days will show here as cows buy books.</p>' : ''}
    <div class="week">${days.map((d) => `<div class="bar"><div class="amt">${d.v ? money(d.v) : ''}</div><div class="fill" style="height:${Math.round((d.v / max) * 100)}%"></div><div class="day">${esc(d.label)}</div></div>`).join('')}</div>
    <div class="stat-grid">
      ${stat('All-time sales', money(s.totals.earned))}
      ${stat('Best day', best[1] ? money(best[1]) : '-')}
      ${stat('Books sold', s.totals.sales.toLocaleString())}
      ${stat('Cows served', s.totals.cows.toLocaleString())}
      ${stat('Recommendations', `${s.totals.recs} (${s.totals.perfect} perfect)`)}
      ${stat('Pats given', s.totals.pats.toLocaleString())}
      ${stat('Days open', daysOpen)}
      ${stat('Star rating', E.starInfo(s.reviewPoints).stars + ' of 10')}
    </div>
    ${shelfRows.length ? `<h3 class="swatch-head">Best-selling shelves</h3>${shelfRows.map(([id, n]) => `<div class="row"><div class="grow">${esc(shelfName(id))}</div><b>${n.toLocaleString()} books</b></div>`).join('')}` : ''}
    <div class="btns"><button class="pill go" id="closeStats">Close</button></div>`);
  $('#closeStats').onclick = closeModal;
  const period = (k) => {
    const now = new Date();
    const inRange = (key) => {
      if (k === 'all') return true;
      if (k === 'today') return key === dayKey();
      if (k === 'week') { const t = new Date(key + 'T12:00:00'); return (now - t) / 86400000 < 7; }
      return key.slice(0, 7) === dayKey().slice(0, 7);
    };
    const sum = { money: 0, books: 0, cows: 0, hearts: 0 };
    for (const [key, v] of Object.entries(s.daily)) if (inRange(key)) sum.money += v;
    for (const [key, v] of Object.entries(s.dayStats || {})) if (inRange(key)) { sum.books += v.books || 0; sum.cows += v.cows || 0; sum.hearts += v.hearts || 0; }
    if (k === 'all') { sum.money = s.totals.earned; sum.books = s.totals.sales; sum.cows = s.totals.cows; }
    $('#periodStats').innerHTML = stat('Money earned', money(sum.money)) + stat('Books sold', sum.books.toLocaleString()) + stat('Cows served', sum.cows.toLocaleString()) + stat('Hearts earned', k === 'all' && !Object.keys(s.dayStats || {}).length ? '-' : sum.hearts.toLocaleString());
    document.querySelectorAll('[data-period]').forEach((b) => b.classList.toggle('on', b.dataset.period === k));
  };
  document.querySelectorAll('[data-period]').forEach((b) => { b.onclick = () => period(b.dataset.period); });
  period('today');
}
