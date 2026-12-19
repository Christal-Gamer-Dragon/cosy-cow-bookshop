// Games inside the Buttercup Bay buildings. Each building you own has a little game to play inside,
// three paid plays a day (more plays are just for fun):
//  - Seaview hotel, Front desk: check guests into the room they wish for before they tire of waiting;
//  - Lighthouse café, Tide's coming: pack trays of treats for the cows before the tide comes in;
//  - Seashell arcade, Claw machine: drop the swinging claw on plushies and win them;
//  - Starlight cinema, Find your seat: seat each cow in the row and colour on her ticket;
//  - Aquarium, Fish spotting: tap the fish on the keeper's card as it swims past.
// Rewards grow with the building's level: coins worth some minutes of what it earns, and hearts.
import { G, save, changed, earn, dayKey } from './game.js?v=202612190311';
import { COWS } from './data.js?v=202612190311';
import { cowSVG } from './art.js?v=202612190311';
import { esc, money, ico, openModal, closeModal, toast, confetti } from './ui.js?v=202612190311';
import { play } from './audio.js?v=202612190311';
import { BUILDINGS, lvlOf, rateAt, bayMult, bs } from './bay.js?v=202612190311';

const O = '#6b4a3f';
const st = (w = 2) => `stroke="${O}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`;
const inner = (svg) => svg.replace(/^<svg[^>]*>|<\/svg>$/g, '');
const cowArt = (c, mood = 'happy') => `<svg viewBox="0 0 100 112">${inner(cowSVG(c, mood))}</svg>`;
const rnd = (n) => Math.floor(Math.random() * n);
const pick = (a) => a[rnd(a.length)];
const shuffle = (a) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = rnd(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; };
export const PLAYS_PER_DAY = 3;

export const BAY_GAMES = {
  hotel: { name: 'Front desk', icon: '🛎️', unit: 'guests', stars: [8, 14, 20], how: 'Guest cows arrive at the desk with a wish: which floor, and a sea or garden view. Tap a free room that matches before they get tired of waiting. Guests check out after a while, so rooms free up again.' },
  cafe: { name: 'Tide\'s coming', icon: '☕', unit: 'trays', stars: [6, 10, 14], how: 'Each cow orders a tray of treats. Tap the treats at the bottom to fill her tray. Pack as many trays as you can before the tide comes in. A wrong treat lets the tide in faster.' },
  arcade: { name: 'Claw machine', icon: '🕹️', unit: 'points', stars: [6, 11, 16], how: 'The claw swings from side to side. Tap Drop to send it down and grab a plushie. Land right on top for a firm grip. You get 10 tries. Rare plushies are worth 3 points, and the golden cow is worth 5.' },
  cinema: { name: 'Find your seat', icon: '🎬', unit: 'cows seated', stars: [8, 14, 20], how: 'Each cow shows her ticket: a row letter and a seat colour. Tap the matching seat before the lights go down. When the cinema is full, the film plays and a new crowd comes in.' },
  aquarium: { name: 'Fish spotting', icon: '🐠', unit: 'fish spotted', stars: [8, 14, 20], how: 'The keeper holds up a card with a fish on it. Tap that fish as it swims by. Look closely, because some fish are nearly twins! A wrong tap costs 2 seconds.' },
};

// ---------- plays and rewards ----------
function gs(s = G.state) {
  const b = bs(s); const g = b.games || (b.games = {});
  g.plays = g.plays || {}; g.best = g.best || {}; g.fish = g.fish || {}; g.plush = g.plush || {}; g.total = g.total || 0;
  if (g.day !== dayKey()) { g.day = dayKey(); g.plays = {}; }
  return g;
}
export const playsLeft = (id, s = G.state) => Math.max(0, PLAYS_PER_DAY - (gs(s).plays[id] || 0));
export const anyPlaysLeft = (s = G.state) => Object.keys(BAY_GAMES).filter((id) => lvlOf(s, id) > 0).reduce((t, id) => t + playsLeft(id, s), 0);
const starsFor = (id, score) => BAY_GAMES[id].stars.filter((n) => score >= n).length;
export function rewardFor(id, stars, s = G.state) {
  const bd = BUILDINGS.find((b) => b.id === id); const l = Math.max(1, lvlOf(s, id));
  const coins = Math.max(15000, Math.round((rateAt(bd, l) * bayMult(s) * 15 * Math.max(1, stars)) / 100) * 100);
  return { coins: stars ? coins : Math.round(coins / 3 / 100) * 100, hearts: 1 + 2 * stars };
}

// ---------- the game screen ----------
let cur = null;
function stop() {
  if (!cur) return;
  cancelAnimationFrame(cur.raf); cur.timers.forEach(clearTimeout);
  cur.wrap.remove(); cur = null;
}
function shell(id) {
  stop();
  const g = BAY_GAMES[id];
  const wrap = document.createElement('div');
  wrap.className = `bg-wrap bg-${id}`;
  wrap.innerHTML = `<div class="bg-top"><button class="pill small" id="bgQuit" aria-label="Stop playing">✕</button><div class="bg-title">${g.icon} ${esc(g.name)}</div><div class="bg-score"><b id="bgScore">0</b><small>${g.unit}</small></div></div>
    <div class="bg-timer"><i id="bgTime"></i></div><div class="bg-field" id="bgField"></div><div class="bg-foot" id="bgFoot"></div>`;
  document.body.appendChild(wrap);
  cur = { id, wrap, raf: 0, timers: [], score: 0, over: false };
  wrap.querySelector('#bgQuit').onclick = () => { stop(); toast('No play used. Come back any time!'); };
  return { wrap, field: wrap.querySelector('#bgField'), foot: wrap.querySelector('#bgFoot') };
}
const later = (fn, ms) => { if (cur) cur.timers.push(setTimeout(fn, ms)); };
function setScore(n) { if (!cur) return; cur.score = n; const el = cur.wrap.querySelector('#bgScore'); el.textContent = n; el.classList.remove('bump'); void el.offsetWidth; el.classList.add('bump'); }
function setTime(frac) { if (!cur) return; cur.wrap.querySelector('#bgTime').style.width = `${Math.max(0, Math.min(1, frac)) * 100}%`; }
function pop(field, x, y, text, cls = '') { const p = document.createElement('div'); p.className = `bg-pop ${cls}`; p.style.left = `${x}px`; p.style.top = `${y}px`; p.innerHTML = text; field.appendChild(p); setTimeout(() => p.remove(), 900); }
const shake = (el) => { el.classList.remove('bg-shake'); void el.offsetWidth; el.classList.add('bg-shake'); };
function at(field, el) { const f = field.getBoundingClientRect(); const r = el.getBoundingClientRect(); return [r.left - f.left + r.width / 2, r.top - f.top]; }
// A loop that runs every frame until the game is over: fn(dt in seconds, elapsed seconds).
function loop(fn) {
  let last = performance.now(); const t0 = last;
  const step = (now) => { if (!cur || cur.over) return; const dt = Math.min(0.05, (now - last) / 1000); last = now; fn(dt, (now - t0) / 1000); if (cur && !cur.over) cur.raf = requestAnimationFrame(step); };
  cur.raf = requestAnimationFrame(step);
}

function finish(id) {
  if (!cur || cur.over) return;
  cur.over = true; const score = cur.score;
  later(() => {
    stop();
    const s = G.state; const g = gs(s); const paid = playsLeft(id, s) > 0;
    const stars = starsFor(id, score); const r = rewardFor(id, stars, s);
    const best = score > (g.best[id] || 0); if (best) g.best[id] = score;
    if (paid) { g.plays[id] = (g.plays[id] || 0) + 1; g.total += 1; earn(r.coins); s.hearts += r.hearts; }
    play(stars >= 2 ? 'yay' : 'coin'); if (stars === 3) confetti(90);
    save(); changed('money'); changed('hearts');
    const G0 = BAY_GAMES[id];
    const m = openModal(`<h2>${G0.icon} ${esc(G0.name)}</h2>
      <p class="bg-res-stars">${'★'.repeat(stars)}${'☆'.repeat(3 - stars)}</p>
      <p style="text-align:center"><b>${score}</b> ${G0.unit}${best ? ' · <b>new best!</b>' : ` · best ${g.best[id]}`}</p>
      ${paid ? `<div class="van-haul"><span>${ico('coin')} <b>+${money(r.coins)}</b></span><span>${ico('heart')} <b>+${r.hearts}</b></span></div>` : '<p class="hint" style="text-align:center">A game just for fun: today\'s paid plays are used up. New ones tomorrow!</p>'}
      ${resultNote(id)}
      <p class="hint" style="text-align:center">${playsLeft(id) ? `${playsLeft(id)} paid play${playsLeft(id) === 1 ? '' : 's'} left today.` : 'No paid plays left today.'} Stars: ${G0.stars.join(' / ')} ${G0.unit}.</p>
      <div class="btns"><button class="pill go" id="bgAgain">Play again</button><button class="pill" id="bgDone">Back to the bay</button></div>`);
    m.querySelector('#bgDone').onclick = closeModal;
    m.querySelector('#bgAgain').onclick = () => { closeModal(); startGame(id); };
  }, 900);
}
let lastNote = '';
const resultNote = () => { const n = lastNote; lastNote = ''; return n ? `<div class="cb-news">${n}</div>` : ''; };

// The how-to card before each game.
export function openBayGame(id) {
  const g = BAY_GAMES[id]; const left = playsLeft(id); const stars = 3; const r = rewardFor(id, stars);
  const m = openModal(`<h2>${g.icon} ${esc(g.name)}</h2>
    <div class="bg-intro">${INTRO[id]()}</div>
    <p style="text-align:center">${esc(g.how)}</p>
    <p class="hint" style="text-align:center">${left ? `${left} paid play${left === 1 ? '' : 's'} left today. Three stars pays ${money(r.coins)} and ${r.hearts} hearts.` : 'Today\'s paid plays are used up, but you can still play for fun.'}${gs().best[id] ? ` Your best: ${gs().best[id]} ${g.unit}.` : ''}</p>
    ${extraInfo(id)}
    <div class="btns"><button class="pill go" id="bgStart">${left ? 'Start!' : 'Play for fun'}</button><button class="pill" id="bgNo">Not now</button></div>`);
  m.querySelector('#bgNo').onclick = closeModal;
  m.querySelector('#bgStart').onclick = () => { closeModal(); startGame(id); };
}
function extraInfo(id) {
  const g = gs();
  if (id === 'aquarium') return `<details class="bg-log"><summary>🐟 Fish log: ${FISH.filter((f) => g.fish[f.id]).length}/${FISH.length} spotted</summary><div class="bg-log-grid">${FISH.map((f) => `<div class="${g.fish[f.id] ? '' : 'unknown'}">${fishSVG(f)}<small>${g.fish[f.id] ? `${esc(f.name)} × ${g.fish[f.id]}` : '?'}</small></div>`).join('')}</div></details>`;
  if (id === 'arcade') return `<details class="bg-log"><summary>🧸 Plushie shelf: ${PLUSH.filter((p) => g.plush[p.id]).length}/${PLUSH.length} won</summary><div class="bg-log-grid">${PLUSH.map((p) => `<div class="${g.plush[p.id] ? '' : 'unknown'}">${plushSVG(p)}<small>${g.plush[p.id] ? `${esc(p.name)} × ${g.plush[p.id]}` : '?'}</small></div>`).join('')}</div></details>`;
  return '';
}
function startGame(id) { ({ hotel: hotelGame, cafe: cafeGame, arcade: arcadeGame, cinema: cinemaGame, aquarium: aquaGame })[id](); }

// ---------- Seaview hotel: Front desk ----------
const FLOORS = ['Ground', 'Middle', 'Top'];
function hotelGame() {
  const { field, foot } = shell('hotel');
  const LEN = 60;
  // 3 floors x 4 rooms; the two rooms on the left look over the garden, the two on the right over the sea.
  const rooms = [];
  let html = '<div class="ht-front"><div class="ht-roof">SEAVIEW HOTEL</div>';
  for (let f = 2; f >= 0; f--) {
    html += `<div class="ht-floor"><span class="ht-flabel">${FLOORS[f]}</span>`;
    for (let c = 0; c < 4; c++) { const view = c < 2 ? 'garden' : 'sea'; const i = rooms.length; rooms.push({ i, floor: f, view, until: 0 }); html += `<button class="ht-room ${view}" data-r="${i}"><span class="ht-win">${view === 'sea' ? '🌊' : '🌷'}</span><span class="ht-guest"></span></button>`; }
    html += '</div>';
  }
  field.innerHTML = `${html}</div><div class="ht-desk"><div class="ht-queue" id="htQueue"></div><div class="ht-now"><div class="ht-cow" id="htCow"></div><div class="ht-bubble" id="htWish"></div></div><i class="ht-pat"><span id="htPat"></span></i></div>`;
  foot.innerHTML = '<span>🌊 sea view on the right · 🌷 garden view on the left</span>';
  const els = [...field.querySelectorAll('.ht-room')];
  let guest = null; const queue = [pick(COWS), pick(COWS)]; let score = 0; let served = 0;
  const free = (now) => rooms.filter((r) => r.until <= now);
  function next() {
    const now = performance.now(); const f = free(now);
    const target = f.length ? pick(f) : pick(rooms);
    guest = { cow: queue.shift(), floor: target.floor, view: target.view, pat: 1, speed: 1 / Math.max(5, 10 - served * 0.25) };
    queue.push(pick(COWS));
    field.querySelector('#htCow').innerHTML = cowArt(guest.cow);
    field.querySelector('#htWish').innerHTML = `<b>${FLOORS[guest.floor]} floor</b>, ${guest.view === 'sea' ? '🌊 sea view' : '🌷 garden view'}, please!`;
    field.querySelector('#htQueue').innerHTML = queue.map((c) => `<span>${cowArt(c)}</span>`).join('');
  }
  next();
  field.addEventListener('pointerdown', (e) => {
    const b = e.target.closest('.ht-room'); if (!b || !guest || cur.over) return;
    const r = rooms[+b.dataset.r]; const now = performance.now();
    if (r.until > now) { shake(b); pop(field, ...at(field, b), 'Taken!', 'bad'); return; }
    if (r.floor !== guest.floor || r.view !== guest.view) { shake(b); guest.pat -= 0.25; pop(field, ...at(field, b), 'Not quite', 'bad'); play('tap'); return; }
    r.until = now + 7000 + rnd(5000); served += 1; score += 1; setScore(score);
    b.querySelector('.ht-guest').innerHTML = cowArt(guest.cow); b.classList.add('busy');
    pop(field, ...at(field, b), guest.pat > 0.6 ? '💖 Lovely!' : '✓', 'good'); play('coin');
    next();
  });
  loop((dt, t) => {
    setTime(1 - t / LEN);
    const now = performance.now();
    rooms.forEach((r, i) => { if (r.until && r.until <= now) { r.until = 0; els[i].classList.remove('busy'); els[i].querySelector('.ht-guest').innerHTML = ''; els[i].classList.add('clean'); setTimeout(() => els[i].classList.remove('clean'), 600); } });
    if (guest) { guest.pat -= guest.speed * dt; field.querySelector('#htPat').style.width = `${Math.max(0, guest.pat) * 100}%`; if (guest.pat <= 0) { pop(field, field.clientWidth / 2, field.clientHeight - 90, 'She left for another hotel…', 'bad'); next(); } }
    if (t >= LEN) finish('hotel');
  });
}

// ---------- Lighthouse café: Tide's coming ----------
const TREATS = [
  { id: 'cocoa', name: 'Cocoa', art: `<path d="M10 16 H34 L31 38 Q22 42 13 38Z" fill="#fff" ${st(1.8)}/><path d="M34 20 q7 0 6 7 q-1 5 -8 4" fill="none" ${st(1.6)}/><ellipse cx="22" cy="16" rx="12" ry="3" fill="#a8693f" ${st(1.4)}/><circle cx="18" cy="14" r="2.5" fill="#fff"/><circle cx="24" cy="13" r="2.5" fill="#ffc9dc"/>` },
  { id: 'scone', name: 'Scone', art: `<path d="M6 38 L10 20 Q22 12 34 20 L38 38Z" fill="#e8c18a" ${st(1.8)}/><ellipse cx="22" cy="19" rx="10" ry="3.5" fill="#fff" ${st(1.3)}/><circle cx="22" cy="15" r="3.6" fill="#e0475a" ${st(1.1)}/>` },
  { id: 'cookie', name: 'Shortbread', art: `<circle cx="22" cy="26" r="15" fill="#f2cf8b" ${st(1.8)}/>${[[16, 21], [27, 20], [22, 30], [15, 31], [29, 30]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="2.2" fill="#7a5240"/>`).join('')}` },
  { id: 'cake', name: 'Cupcake', art: `<path d="M10 26 L14 40 H30 L34 26Z" fill="#a9c8f5" ${st(1.8)}/><path d="M8 27 Q8 12 22 12 Q36 12 36 27Z" fill="#ffc9dc" ${st(1.8)}/><circle cx="22" cy="10" r="3.4" fill="#e0475a" ${st(1.1)}/><path d="M15 20 l2 -1 M25 18 l2 1 M20 24 l2 0" stroke="#fff" stroke-width="1.6" stroke-linecap="round"/>` },
];
const treatSVG = (t) => `<svg viewBox="0 0 44 44">${t.art}</svg>`;
function cafeGame() {
  const { field, foot } = shell('cafe');
  field.innerHTML = `<div class="cf-beach"><div class="cf-cafe">☕ Lighthouse café</div><div class="cf-sand"></div><div class="cf-tide" id="cfTide"></div></div>
    <div class="cf-order"><div class="cf-cow" id="cfCow"></div><div class="cf-bubble" id="cfWant"></div></div>
    <div class="cf-tray" id="cfTray"></div>`;
  foot.innerHTML = `<div class="cf-btns">${TREATS.map((t) => `<button class="cf-btn" data-t="${t.id}">${treatSVG(t)}<small>${t.name}</small></button>`).join('')}</div>`;
  let tide = 0; let score = 0; let want = {}; let have = {}; let cow = null;
  function nextOrder() {
    cow = pick(COWS); want = {}; have = {};
    const n = Math.min(6, 2 + Math.floor(score / 2) + rnd(2));
    for (let i = 0; i < n; i++) { const t = pick(TREATS.slice(0, Math.min(4, 2 + Math.floor(score / 2)))); want[t.id] = (want[t.id] || 0) + 1; }
    field.querySelector('#cfCow').innerHTML = cowArt(cow);
    draw();
  }
  function draw() {
    field.querySelector('#cfWant').innerHTML = TREATS.filter((t) => want[t.id]).map((t) => `<span class="${(have[t.id] || 0) >= want[t.id] ? 'done' : ''}">${treatSVG(t)}<b>${have[t.id] || 0}/${want[t.id]}</b></span>`).join('');
    field.querySelector('#cfTray').innerHTML = TREATS.flatMap((t) => Array(have[t.id] || 0).fill(treatSVG(t))).map((x) => `<i>${x}</i>`).join('');
  }
  nextOrder();
  foot.addEventListener('pointerdown', (e) => {
    const b = e.target.closest('[data-t]'); if (!b || cur.over) return;
    const id = b.dataset.t;
    if ((have[id] || 0) >= (want[id] || 0)) { shake(b); tide = Math.min(1, tide + 0.04); play('tap'); pop(field, field.clientWidth / 2, field.clientHeight - 60, 'Not on her order!', 'bad'); return; }
    have[id] = (have[id] || 0) + 1; play('tap'); draw();
    if (TREATS.every((t) => (have[t.id] || 0) >= (want[t.id] || 0))) {
      score += 1; setScore(score); play('coin');
      pop(field, field.clientWidth / 2, field.clientHeight - 80, '💖 Thank you!', 'good');
      tide = Math.max(0, tide - 0.05); // a happy cow helps you bail out a little
      later(nextOrder, 250);
    }
  });
  loop((dt) => {
    tide = Math.min(1, tide + dt / 62);
    field.querySelector('#cfTide').style.height = `${12 + tide * 70}%`;
    setTime(1 - tide);
    if (tide >= 1) { pop(field, field.clientWidth / 2, 60, '🌊 The tide is in!', 'bad'); finish('cafe'); }
  });
}

// ---------- Seashell arcade: Claw machine ----------
const PLUSH = [
  { id: 'duck', name: 'Duck', pts: 1, c: '#ffd86b', ear: 'none', w: 10 }, { id: 'bear', name: 'Bear', pts: 1, c: '#d9a873', ear: 'round', w: 10 },
  { id: 'bunny', name: 'Bunny', pts: 1, c: '#ffc9dc', ear: 'long', w: 10 }, { id: 'crab', name: 'Crab', pts: 1, c: '#ff8f7a', ear: 'claws', w: 10 },
  { id: 'whale', name: 'Whale', pts: 3, c: '#a9c8f5', ear: 'spout', w: 4 }, { id: 'star', name: 'Starfish', pts: 3, c: '#ffb86b', ear: 'star', w: 4 },
  { id: 'cow', name: 'Cow', pts: 3, c: '#ffffff', ear: 'cow', w: 4 }, { id: 'gold', name: 'Golden cow', pts: 5, c: '#ffd36e', ear: 'cow', w: 1 },
];
function plushSVG(p) {
  const ears = { round: `<circle cx="10" cy="10" r="6" fill="${p.c}" ${st(1.6)}/><circle cx="34" cy="10" r="6" fill="${p.c}" ${st(1.6)}/>`, long: `<ellipse cx="14" cy="6" rx="4" ry="10" fill="${p.c}" ${st(1.6)}/><ellipse cx="30" cy="6" rx="4" ry="10" fill="${p.c}" ${st(1.6)}/>`, claws: `<path d="M4 20 q-4 -10 4 -12 q2 4 -1 6 M40 20 q4 -10 -4 -12 q-2 4 1 6" fill="${p.c}" ${st(1.4)}/>`, spout: '<path d="M22 6 q-4 -6 -8 -4 M22 6 q4 -6 8 -4 M22 6 V12" stroke="#7fc6ea" stroke-width="2" fill="none" stroke-linecap="round"/>', star: '', cow: `<path d="M8 14 l-4 -6 l8 2Z M36 14 l4 -6 l-8 2Z" fill="${p.c}" ${st(1.3)}/>`, none: '' }[p.ear];
  const body = p.ear === 'star' ? `<path d="M22 4 L27 17 L41 17 L30 26 L34 40 L22 32 L10 40 L14 26 L3 17 L17 17Z" fill="${p.c}" ${st(1.8)}/>` : `<ellipse cx="22" cy="26" rx="${p.id === 'whale' ? 19 : 15}" ry="14" fill="${p.c}" ${st(1.8)}/>`;
  const spots = p.ear === 'cow' ? `<path d="M12 22 q4 -4 7 0 q-2 5 -7 0Z M28 30 q4 -3 6 1 q-3 4 -6 -1Z" fill="${p.id === 'gold' ? '#e0a93c' : '#4a3a35'}"/>` : '';
  const beak = p.id === 'duck' ? '<path d="M18 30 h8 l-4 4Z" fill="#ff9f43" stroke="#6b4a3f" stroke-width="1"/>' : '<ellipse cx="22" cy="31" rx="3.5" ry="2.2" fill="#ffc9dc"/>';
  const shine = p.id === 'gold' ? '<path d="M34 8 l1.5 3 3 1.5 -3 1.5 -1.5 3 -1.5 -3 -3 -1.5 3 -1.5Z" fill="#fff"/>' : '';
  return `<svg viewBox="0 0 44 44">${ears}${body}${spots}<circle cx="16" cy="24" r="1.8" fill="${O}"/><circle cx="28" cy="24" r="1.8" fill="${O}"/>${beak}${shine}</svg>`;
}
function pickPlush() { const tot = PLUSH.reduce((t, p) => t + p.w, 0); let x = Math.random() * tot; for (const p of PLUSH) { x -= p.w; if (x < 0) return p; } return PLUSH[0]; }
function arcadeGame() {
  const { field, foot } = shell('arcade');
  field.innerHTML = '<div class="ac-glass" id="acGlass"><div class="ac-rail"></div><div class="ac-claw" id="acClaw"><i class="ac-cord" id="acCord"></i><div class="ac-head"><b></b><b></b></div><div class="ac-held" id="acHeld"></div></div><div class="ac-chute">PRIZE</div><div class="ac-pile" id="acPile"></div></div>';
  foot.innerHTML = '<button class="pill go ac-drop" id="acDrop">⬇ Drop!</button><span class="ac-tries" id="acTries"></span>';
  setTime(1);
  const glass = field.querySelector('#acGlass'); const clawEl = field.querySelector('#acClaw'); const cord = field.querySelector('#acCord'); const pile = field.querySelector('#acPile'); const held = field.querySelector('#acHeld');
  const W = () => glass.clientWidth; const H = () => glass.clientHeight;
  let tries = 10; let score = 0; let prizes = []; let state = 'move'; let x = 0.5; let dir = 1; let y = 0; let grab = null; let slip = false; let t0 = 0;
  const chuteX = 0.1;
  function refill() {
    while (prizes.length < 9) {
      const free = [0.24, 0.34, 0.44, 0.54, 0.64, 0.74, 0.84, 0.29, 0.49, 0.69, 0.89].filter((px) => !prizes.some((p) => Math.abs(p.x - px) < 0.07));
      if (!free.length) break;
      const p = { ...pickPlush(), x: pick(free), row: rnd(2) };
      p.el = document.createElement('div'); p.el.className = 'ac-prize'; p.el.innerHTML = plushSVG(p);
      p.el.style.left = `${p.x * 100}%`; p.el.style.bottom = `${4 + p.row * 11}%`; pile.appendChild(p.el); prizes.push(p);
    }
  }
  refill();
  const triesText = () => { field.ownerDocument.querySelector('#acTries').textContent = `Tries left: ${tries}`; };
  triesText();
  const drop = () => { if (state !== 'move' || tries <= 0 || cur.over) return; state = 'drop'; tries -= 1; triesText(); play('tap'); };
  foot.querySelector('#acDrop').onclick = drop;
  glass.addEventListener('pointerdown', drop);
  loop((dt, t) => {
    const w = W(); const h = H(); const floor = h * 0.62;
    if (state === 'move') { x += dir * dt * (0.32 + (10 - tries) * 0.02); if (x > 0.9) { x = 0.9; dir = -1; } if (x < 0.22) { x = 0.22; dir = 1; } }
    else if (state === 'drop') { y += dt * h * 0.9; if (y >= floor) { y = floor; state = 'grab'; t0 = t;
      const near = prizes.map((p) => ({ p, d: Math.abs(p.x - x) * w })).sort((a, b) => a.d - b.d)[0];
      if (near && near.d < 34) { grab = near.p; slip = near.d > 18 && Math.random() < 0.55; grab.el.remove(); prizes = prizes.filter((p) => p !== grab); held.innerHTML = plushSVG(grab); }
      clawEl.classList.add('closed'); } }
    else if (state === 'grab') { if (t - t0 > 0.35) state = 'rise'; }
    else if (state === 'rise') { y -= dt * h * 0.7;
      if (grab && slip && y < floor * 0.55) { pop(field, x * w, y + 40, 'Oops, it slipped!', 'bad'); const p = grab; grab = null; held.innerHTML = ''; p.el = document.createElement('div'); p.el.className = 'ac-prize'; p.el.innerHTML = plushSVG(p); p.x = x; p.el.style.left = `${x * 100}%`; p.el.style.bottom = `${4 + p.row * 11}%`; pile.appendChild(p.el); prizes.push(p); }
      if (y <= 0) { y = 0; state = grab ? 'carry' : 'open'; t0 = t; } }
    else if (state === 'carry') { x -= dt * 0.6; if (x <= chuteX) { x = chuteX; state = 'open'; t0 = t;
      const p = grab; grab = null; held.innerHTML = ''; score += p.pts; setScore(score); const g = gs(); g.plush[p.id] = (g.plush[p.id] || 0) + 1;
      pop(field, chuteX * w + 30, h * 0.3, `${p.pts > 1 ? '✨ ' : ''}${esc(p.name)}! +${p.pts}`, 'good'); play(p.pts > 1 ? 'yay' : 'coin'); refill(); } }
    else if (state === 'open') { clawEl.classList.remove('closed'); if (t - t0 > 0.3) { state = 'move'; if (x < 0.22) x = 0.22; if (tries <= 0) finish('arcade'); } }
    clawEl.style.left = `${x * 100}%`; cord.style.height = `${12 + y}px`; clawEl.querySelector('.ac-head').style.top = `${12 + y}px`; held.style.top = `${30 + y}px`;
    setTime(tries / 10);
  });
}

// ---------- Starlight cinema: Find your seat ----------
const SEAT_COLS = [['#ff8fb1', 'pink'], ['#ffd36e', 'yellow'], ['#9fdcc4', 'mint'], ['#a9c8f5', 'blue'], ['#c6a8f0', 'lilac']];
function cinemaGame() {
  const { field, foot } = shell('cinema');
  const LEN = 60; const ROWS = 'ABCD';
  let seats = [];
  field.innerHTML = '<div class="cn-room"><div class="cn-screen">🎬 Starlight cinema</div><div class="cn-seats" id="cnSeats"></div><div class="cn-dim" id="cnDim"></div></div><div class="cn-usher"><div class="cn-cow" id="cnCow"></div><div class="cn-ticket" id="cnTicket"></div><i class="ht-pat"><span id="cnPat"></span></i></div>';
  foot.innerHTML = '<span>Match the row letter and the seat colour on her ticket.</span>';
  const grid = field.querySelector('#cnSeats');
  function newHouse() {
    seats = [];
    grid.innerHTML = [...ROWS].map((r, ri) => `<div class="cn-row"><span>${r}</span>${shuffle(SEAT_COLS).map(([c, n]) => { const i = seats.length; seats.push({ i, row: ri, col: n, c, taken: false }); return `<button class="cn-seat" data-s="${i}" style="--seat:${c}" aria-label="Row ${r}, ${n} seat"><i></i></button>`; }).join('')}<span>${r}</span></div>`).join('');
  }
  newHouse();
  let score = 0; let cow = null;
  function next() {
    const free = seats.filter((s) => !s.taken);
    if (!free.length) { pop(field, field.clientWidth / 2, 70, '🍿 The film starts! A new crowd comes in.', 'good'); play('yay'); newHouse(); return next(); }
    const t = pick(free);
    cow = { kind: pick(COWS), row: t.row, col: t.col, c: t.c, pat: 1, speed: 1 / Math.max(4.5, 9 - score * 0.2) };
    field.querySelector('#cnCow').innerHTML = cowArt(cow.kind);
    field.querySelector('#cnTicket').innerHTML = `<span class="cn-stub" style="--seat:${cow.c}"><b>${ROWS[cow.row]}</b><small>${cow.col}</small></span><span>Row <b>${ROWS[cow.row]}</b>, a <b>${cow.col}</b> seat, please!</span>`;
  }
  next();
  grid.addEventListener('pointerdown', (e) => {
    const b = e.target.closest('.cn-seat'); if (!b || !cow || cur.over) return;
    const s = seats[+b.dataset.s];
    if (s.taken) { shake(b); return; }
    if (s.row !== cow.row || s.col !== cow.col) { shake(b); cow.pat -= 0.25; play('tap'); pop(field, ...at(field, b), 'Wrong seat', 'bad'); return; }
    s.taken = true; b.classList.add('taken'); b.querySelector('i').innerHTML = cowArt(cow.kind);
    score += 1; setScore(score); play('coin'); pop(field, ...at(field, b), '🍿', 'good');
    next();
  });
  loop((dt, t) => {
    setTime(1 - t / LEN);
    field.querySelector('#cnDim').style.opacity = Math.min(0.55, (t / LEN) * 0.55);
    if (cow) { cow.pat -= cow.speed * dt; field.querySelector('#cnPat').style.width = `${Math.max(0, cow.pat) * 100}%`; if (cow.pat <= 0) { pop(field, field.clientWidth / 2, field.clientHeight - 90, 'She went for popcorn instead…', 'bad'); next(); } }
    if (t >= LEN) finish('cinema');
  });
}

// ---------- Aquarium: Fish spotting ----------
// Some fish are near twins (same colour, different pattern), which is the fun of it.
const FISH = [
  { id: 'clown', name: 'Clownfish', body: '#ff9f43', fin: '#ffd36e', pat: 'stripes' },
  { id: 'tangerine', name: 'Tangerine fish', body: '#ff9f43', fin: '#ffd36e', pat: 'spots' },
  { id: 'tang', name: 'Blue tang', body: '#6f9ff0', fin: '#ffd36e', pat: 'plain' },
  { id: 'sky', name: 'Sky darter', body: '#6f9ff0', fin: '#fff', pat: 'stripes' },
  { id: 'lemon', name: 'Lemon fish', body: '#ffe066', fin: '#ff9f43', pat: 'plain' },
  { id: 'puffer', name: 'Pink puffer', body: '#ffb3c7', fin: '#ff8fb1', pat: 'spots', round: true },
  { id: 'betta', name: 'Lilac betta', body: '#c6a8f0', fin: '#9d7bd8', pat: 'plain', big: true },
  { id: 'mint', name: 'Mint minnow', body: '#9fdcc4', fin: '#6cbf9a', pat: 'stripes' },
];
function fishSVG(f) {
  const ry = f.round ? 15 : 10;
  const tail = f.big ? `<path d="M34 22 L50 6 Q46 22 50 38Z" fill="${f.fin}" ${st(1.6)}/>` : `<path d="M34 22 L46 12 V32Z" fill="${f.fin}" ${st(1.6)}/>`;
  const id = `fc${f.id}`;
  const pat = f.pat === 'stripes' ? `<g clip-path="url(#${id})"><rect x="14" y="0" width="4" height="44" fill="#fff"/><rect x="24" y="0" width="4" height="44" fill="#fff"/></g>` : f.pat === 'spots' ? `<g clip-path="url(#${id})"><circle cx="16" cy="18" r="2.4" fill="#fff"/><circle cx="24" cy="26" r="2.4" fill="#fff"/><circle cx="28" cy="16" r="2" fill="#fff"/><circle cx="18" cy="28" r="1.8" fill="#fff"/></g>` : '';
  return `<svg viewBox="0 0 52 44"><defs><clipPath id="${id}"><ellipse cx="20" cy="22" rx="17" ry="${ry}"/></clipPath></defs>${tail}<path d="M18 ${22 - ry + 1} Q24 ${22 - ry - 6} 30 ${22 - ry + 3}" fill="${f.fin}" ${st(1.3)}/><ellipse cx="20" cy="22" rx="17" ry="${ry}" fill="${f.body}" ${st(1.8)}/>${pat}<ellipse cx="20" cy="22" rx="17" ry="${ry}" fill="none" ${st(1.8)}/><circle cx="10" cy="19" r="2.4" fill="#fff" ${st(1)}/><circle cx="9.5" cy="19" r="1.1" fill="${O}"/></svg>`;
}
function aquaGame() {
  const { field, foot } = shell('aquarium');
  const LEN = 45; let left = LEN;
  field.innerHTML = '<div class="aq-tank" id="aqTank"><div class="aq-weed w1"></div><div class="aq-weed w2"></div><div class="aq-weed w3"></div><div class="aq-sand"></div></div>';
  foot.innerHTML = '<div class="aq-card"><small>Find this fish:</small><div id="aqTarget"></div><b id="aqName"></b></div>';
  const tank = field.querySelector('#aqTank');
  let fish = []; let target = null; let score = 0;
  function spawn(kind, fromSide = true) {
    const W = tank.clientWidth; const H = tank.clientHeight;
    const f = { kind: kind || pick(FISH), dir: Math.random() < 0.5 ? 1 : -1, y: 0.1 + Math.random() * 0.7, sp: 40 + Math.random() * 40 + score * 2.5, ph: Math.random() * 6 };
    f.x = fromSide ? (f.dir > 0 ? -60 : W + 10) : Math.random() * (W - 60);
    f.el = document.createElement('button'); f.el.className = 'aq-fish'; f.el.innerHTML = fishSVG(f.kind); f.el.setAttribute('aria-label', f.kind.name);
    f.el.style.top = `${f.y * H}px`; tank.appendChild(f.el); fish.push(f);
    return f;
  }
  function newTarget() {
    const kinds = [...new Set(fish.map((f) => f.kind))];
    target = pick(kinds.length ? kinds : FISH);
    if (!fish.some((f) => f.kind === target)) spawn(target);
    foot.querySelector('#aqTarget').innerHTML = fishSVG(target); foot.querySelector('#aqName').textContent = target.name;
  }
  later(() => { for (let i = 0; i < 9; i++) spawn(null, false); newTarget(); }, 30);
  tank.addEventListener('pointerdown', (e) => {
    const b = e.target.closest('.aq-fish'); if (!b || cur.over || !target) return;
    const f = fish.find((x) => x.el === b); if (!f) return;
    if (f.kind === target) {
      score += 1; setScore(score); play('coin'); pop(field, ...at(field, b), '✓ Spotted!', 'good');
      const g = gs(); g.fish[f.kind.id] = (g.fish[f.kind.id] || 0) + 1;
      f.el.classList.add('gone'); f.dead = true; setTimeout(() => f.el.remove(), 300);
      fish = fish.filter((x) => x !== f); spawn(); newTarget();
    } else { left -= 2; shake(b); play('tap'); pop(field, ...at(field, b), `That's a ${f.kind.name}`, 'bad'); }
  });
  loop((dt, t) => {
    left -= dt; setTime(left / LEN);
    const W = tank.clientWidth;
    for (const f of fish) {
      f.x += f.dir * f.sp * dt; f.ph += dt * 2;
      f.el.style.transform = `translate(${f.x}px, ${Math.sin(f.ph) * 6}px) scaleX(${f.dir > 0 ? -1 : 1})`;
      if ((f.dir > 0 && f.x > W + 20) || (f.dir < 0 && f.x < -70)) { f.dir *= -1; f.y = 0.1 + Math.random() * 0.7; f.el.style.top = `${f.y * tank.clientHeight}px`; }
    }
    if (left <= 0) finish('aquarium');
  });
}

// Little pictures for the how-to cards.
const INTRO = {
  hotel: () => `<div class="bg-intro-row">${cowArt(COWS[0])}<span class="bg-intro-say">Top floor, 🌊 sea view, please!</span></div>`,
  cafe: () => `<div class="bg-intro-row">${TREATS.map(treatSVG).join('')}</div>`,
  arcade: () => `<div class="bg-intro-row">${[PLUSH[0], PLUSH[4], PLUSH[7], PLUSH[2]].map(plushSVG).join('')}</div>`,
  cinema: () => `<div class="bg-intro-row">${cowArt(COWS[3])}<span class="cn-stub" style="--seat:#ff8fb1"><b>B</b><small>pink</small></span></div>`,
  aquarium: () => `<div class="bg-intro-row">${[FISH[0], FISH[1], FISH[5], FISH[6]].map(fishSVG).join('')}</div>`,
};
