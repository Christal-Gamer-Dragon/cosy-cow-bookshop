// The cosy corner: ties the newer features into the game.
//  - A row under the top bar with today's weather (and the time of day), the festival bar and the
//    ✨ Cosy corner button: Story, My cow, Photo album, Collection book, Festival quests and Sounds.
//  - Your cow behind the bookshop counter and at home in the apartment.
//  - Every second: which place you are in, for the music and the cosy sounds; weather, night and
//    festival decorations in every place; snow-day cocoa in the bookshop; 📷 in more places.
import { G, save } from './game.js?v=202612202115';
import { $, esc, ico, openModal, closeModal, toast, modalOpen } from './ui.js?v=202612202115';
import { play } from './audio.js?v=202612202115';
import { music, ambience } from './music.js?v=202612202115';
import { skyNow, openSkyCard, isNight } from './sky.js?v=202612202115';
import { forecastHTML, weatherEverywhere, tickCocoa, isSnowDay } from './weather.js?v=202612202115';
import { festivalNow } from './festcal.js?v=202612202115';
import { curPlace } from './looks.js?v=202612202115';
import { me, myCowSVG, openMyCow, waveHello } from './mycow.js?v=202612202115';
import { openStory, storyWaiting, checkStory, startStory, story, nextChapter } from './story.js?v=202612202115';
import { openQuests, questsReady, checkQuests, festDecor } from './festquests.js?v=202612202115';
import { openCollections, collectReady } from './collections.js?v=202612202115';
import { openPhotoAlbum } from './snaps.js?v=202612202115';
import { startPhoto } from './photo.js?v=202612202115';

// ---------- where are we? ----------
const CAFE = new Set(['tea', 'bookwing', 'bakery', 'cart']);
export function placeNow() {
  if (document.querySelector('.sv-wrap')) return 'hotel';
  if (document.querySelector('.bay-wrap')) return 'bay';
  if (modalOpen() && document.querySelector('#modal .town-svg')) return 'town';
  if (modalOpen() && CAFE.has(curPlace())) return 'cafe';
  const v = document.querySelector('main > .view:not(.hidden)');
  return { shopView: 'shop', flowerView: 'flowers', petView: 'pets', aptView: 'apt', patioView: 'patio', parkView: 'park' }[v && v.id] || 'shop';
}
// The cosy sounds for a place, the weather and the time of day.
export function soundsFor(place) {
  const k = skyNow(); const wet = k.wx === 'rainy'; const snow = wet && k.sea === 'winter'; const night = k.dp === 'night'; const cold = k.sea === 'winter';
  const outdoor = { patio: 1, park: 1, town: 1, bay: 1 }[place];
  const out = [];
  if (wet && !snow) out.push('rain', 'drips'); else if (snow && outdoor) out.push('wind');
  if (k.wx === 'breezy' && outdoor) out.push('wind');
  if (place === 'shop') out.push('pages', 'room');
  if (place === 'pets' || place === 'flowers') out.push('room');
  if (place === 'cafe') out.push('chatter', 'room');
  if (place === 'apt' && (night || cold)) out.push('crackle');
  if (place === 'shop' && night && cold) out.push('crackle');
  if (place === 'bay' || place === 'hotel') out.push('waves', ...(night ? ['crickets'] : ['gulls']));
  if ((place === 'patio' || place === 'park' || place === 'town') && !wet) out.push(night ? 'crickets' : 'birds');
  return [...new Set(out)];
}

// ---------- the cosy row under the top bar ----------
function buildRow() {
  if ($('#cosyRow')) return;
  const bar = $('#festBar'); if (!bar) return;
  const row = document.createElement('div'); row.id = 'cosyRow'; row.className = 'cosy-row';
  row.innerHTML = '<button class="cosy-wx" id="cosyWx" aria-label="Today\'s weather"></button><div class="cosy-mid" id="cosyMid"></div><button class="cosy-btn" id="cosyBtn" aria-label="Cosy corner"><span>✨</span><b>Cosy</b><i class="cosy-dot"></i></button>';
  bar.parentNode.insertBefore(row, bar);
  $('#cosyMid').appendChild(bar);
  const note = document.createElement('button'); note.className = 'cosy-note'; note.id = 'cosyNote'; $('#cosyMid').appendChild(note);
  $('#cosyWx').onclick = () => openSkyCard();
  $('#cosyBtn').onclick = () => openCorner();
  note.onclick = () => { if (storyWaiting()) openStory(); else openCorner(); };
}
let rowSig = '';
function renderRow() {
  const k = skyNow(); const f = festivalNow();
  const waiting = storyWaiting(); const quests = questsReady(); const cols = collectReady();
  const nx = nextChapter();
  const note = waiting ? `📖 New story page to read!` : nx ? `📖 Next: ${nx.title}` : `${me().name ? `🐮 ${me().name}'s` : '🐮 Your'} cosy town`;
  const sig = [k.dp, k.wx, k.sea, !!f, waiting, quests, cols, note].join('|');
  if (sig === rowSig) return;
  rowSig = sig;
  $('#cosyWx').innerHTML = `<span>${k.dp === 'night' ? '🌙' : k.dp === 'dusk' ? '🌆' : k.dp === 'dawn' ? '🌅' : ''}${k.wxIcon}</span>`;
  $('#cosyWx').title = k.name;
  $('#cosyNote').textContent = note;
  $('#cosyNote').classList.toggle('hidden', !!f);
  $('#cosyNote').classList.toggle('new', !!waiting);
  $('#cosyBtn').classList.toggle('ready', waiting + quests + cols > 0);
}

// ---------- the cosy corner ----------
export function openCorner() {
  const s = G.state; const k = skyNow(); const f = festivalNow(); const st = s.settings;
  const waiting = storyWaiting(); const quests = questsReady(); const cols = collectReady();
  const tile = (id, icon, name, sub, dot = 0) => `<button class="cc-tile ${dot ? 'ready' : ''}" data-cc="${id}"><span class="cc-ico">${icon}</span><b>${name}</b><small>${sub}</small>${dot ? `<i class="cc-dot">${dot}</i>` : ''}</button>`;
  const m = openModal(`<h2>✨ Cosy corner</h2>
    <button class="cc-wx" data-cc="sky"><span class="cc-wx-ico">${k.icon}</span><span class="grow"><b>${esc(k.name)}</b><small>Tap to see what the weather does around town</small></span></button>
    ${forecastHTML()}
    <div class="cc-grid">
      ${tile('story', '📖', 'Story', waiting ? `${waiting} new to read` : `${Object.keys(story(s).read).length} pages read`, waiting)}
      ${tile('me', `<span class="cc-cow">${myCowSVG('happy')}</span>`, esc(me(s).name || 'My cow'), 'Dress up and the Moo-tique')}
      ${tile('photos', '📷', 'Photo album', 'Tap 📷 in a place to snap')}
      ${tile('collect', '📚', 'Collection book', cols ? 'A page is ready!' : 'Everything you collect', cols)}
      ${tile('quests', f ? f.token : '🎉', f ? 'Festival quests' : 'Festivals', f ? esc(f.name) : 'None on today', quests)}
      ${tile('sounds', '🎵', 'Music & sounds', `${st.music ? 'Music on' : 'Music off'} · ${st.ambience ? 'sounds on' : 'sounds off'}`)}
    </div>
    <div class="btns"><button class="pill" id="ccClose">Close</button></div>`);
  m.querySelector('#ccClose').onclick = closeModal;
  const back = () => openCorner();
  m.querySelectorAll('[data-cc]').forEach((b) => {
    b.onclick = () => {
      const id = b.dataset.cc;
      if (id === 'sky') openSkyCard(back);
      else if (id === 'story') openStory(back);
      else if (id === 'me') openMyCow(back);
      else if (id === 'photos') openPhotoAlbum(back);
      else if (id === 'collect') openCollections(back);
      else if (id === 'quests') openQuests(back);
      else if (id === 'sounds') openSounds(back);
    };
  });
}
function openSounds(back) {
  const st = G.state.settings;
  const row = (id, name, on, sub) => `<div class="toggle-row"><span>${name}<br><small class="small">${sub}</small></span><button class="switch ${on ? 'on' : ''}" data-sw="${id}" aria-label="${name}"></button></div>`;
  const m = openModal(`<h2>🎵 Music & sounds</h2>
    ${row('music', 'Music', st.music, 'Gentle loops made for the shop')}
    ${row('follow', 'Music changes with each place', st.musicFollow, 'The bookshop, garden, park, home, town and bay each have a tune')}
    ${row('ambience', 'Cosy sounds', st.ambience, 'Rain, page flips, café chatter, a crackling fire, birds, crickets and waves')}
    ${row('sound', 'Sound effects', st.sound, 'Coins, pats, moos and page turns')}
    <p class="hint" style="text-align:center">Now playing around you: ${ambience.layers.length && st.ambience ? esc(ambience.layers.join(', ')) : 'nothing yet'}. Volumes are in Settings.</p>
    <div class="btns"><button class="pill" id="snBack">Back</button></div>`);
  m.querySelector('#snBack').onclick = back;
  m.querySelectorAll('[data-sw]').forEach((b) => {
    b.onclick = () => {
      const id = b.dataset.sw;
      if (id === 'music') { st.music = !st.music; music.setOn(st.music); }
      else if (id === 'follow') { st.musicFollow = !st.musicFollow; music.setFollow(st.musicFollow); }
      else if (id === 'ambience') { st.ambience = !st.ambience; ambience.setOn(st.ambience); }
      else if (id === 'sound') { st.sound = !st.sound; import('./audio.js?v=202612202115').then((a) => { a.sound.on = st.sound; a.play('pat'); }); }
      save(); place = ''; tickPlace(); openSounds(back);
    };
  });
}

// ---------- your cow in the bookshop and at home ----------
let cowSig = '';
function renderMyCow() {
  const s = G.state; const m = me(s);
  const sig = JSON.stringify([m.coat, m.spot, m.snout, m.on, s.settings.cowStyle, isNight()]);
  const scene = $('#scene');
  if (scene) {
    let b = scene.querySelector('.my-cow');
    if (!b) {
      b = document.createElement('button'); b.className = 'my-cow'; b.setAttribute('aria-label', 'Your cow: tap to dress up');
      b.addEventListener('pointerdown', (e) => e.stopPropagation());
      b.onclick = (e) => {
        e.stopPropagation();
        const h = waveHello(s);
        b.classList.remove('wave'); void b.offsetWidth; b.classList.add('wave');
        play('moo');
        if (h) toast(`🐮 ${esc(m.name || 'Your cow')} waves hello! +${h} ${ico('heart')} <small>(once a day)</small>`, 2600);
        else openMyCow();
      };
      scene.appendChild(b);
    }
    if (b.dataset.sig !== sig) { b.innerHTML = myCowSVG(isNight() ? 'sleepy' : 'happy'); b.dataset.sig = sig; }
  }
  const room = $('#roomStage');
  if (room) {
    let b = room.querySelector('.my-cow-home');
    if (!b) {
      b = document.createElement('button'); b.className = 'my-cow-home'; b.setAttribute('aria-label', 'Your cow: tap to dress up');
      b.addEventListener('pointerdown', (e) => e.stopPropagation());
      b.onclick = (e) => { e.stopPropagation(); openMyCow(); };
      room.appendChild(b);
    }
    if (b.dataset.sig !== sig) { b.innerHTML = myCowSVG(isNight() ? 'sleepy' : 'happy'); b.dataset.sig = sig; }
  }
  if (cowSig !== sig) cowSig = sig;
}

// ---------- 📷 in more places ----------
function photoButtons() {
  const spots = [['#patio', null], ['#parkView .park, #parkView .pk-scene', null], ['.bay-wrap', '.bay-wrap #bayScroll'], ['.sv-wrap', '.sv-wrap .sv-stage']];
  for (const [host, target] of spots) {
    const el = document.querySelector(host); if (!el || el.querySelector(':scope > .photo-btn.cosy-cam')) continue;
    const b = document.createElement('button');
    b.className = 'look-btn scene-look photo-btn cosy-cam'; b.type = 'button'; b.setAttribute('aria-label', 'Photo mode'); b.textContent = '📷';
    b.addEventListener('pointerdown', (e) => e.stopPropagation());
    b.onclick = (e) => { e.stopPropagation(); startPhoto(target ? document.querySelector(target) : el); };
    el.appendChild(b);
  }
}

// ---------- the loop ----------
let place = '';
let soundSig = '';
function tickPlace() {
  const p = placeNow();
  if (p !== place) { place = p; music.setPlace(p); }
  const snd = soundsFor(p).join(',');
  if (snd !== soundSig) { soundSig = snd; ambience.set(snd ? snd.split(',') : []); }
}
export function startExtras() {
  const s = G.state; const st = s.settings;
  music.setFollow(!!st.musicFollow);
  ambience.init({ on: !!st.ambience, vol: st.ambienceVol ?? 0.5 });
  buildRow();
  window.addEventListener('cosyplace', () => { place = ''; soundSig = ''; tickPlace(); });
  const each = () => {
    try {
      renderRow(); renderMyCow(); tickPlace(); weatherEverywhere(); festDecor(); photoButtons();
      if (placeNow() === 'shop' && !document.hidden && isSnowDay()) tickCocoa(1);
    } catch (e) { console.error(e); }
  };
  each();
  setInterval(each, 1000);
  // The story and festival quests say when something new is ready.
  let idle = 0;
  setInterval(() => {
    if (!s.settings.tourDone || document.querySelector('.stack-wrap, .mg-wrap')) return;
    checkStory(); checkQuests();
    // The first chapter opens by itself once, when the game is quiet.
    const t = story(s);
    if (!t.read.c1 && !t.auto) {
      if (modalOpen() || document.querySelector('.bay-wrap, .photo-town') || document.body.classList.contains('photo-mode')) { idle = 0; return; }
      if (++idle < 3) return;
      t.auto = Date.now(); save();
      startStory();
    }
  }, 3000);
}
