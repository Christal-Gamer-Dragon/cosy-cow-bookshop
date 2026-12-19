// Games inside the Buttercup Bay buildings. Each building you own has a little game to play inside,
// three paid plays a day (more plays are just for fun):
//  - Seaview hotel, Front desk: check guests into the room they wish for before they tire of waiting;
//  - Lighthouse café, Tide's coming: pack trays of treats for the cows before the tide comes in;
//  - Seashell arcade, Claw machine: drop the swinging claw on plushies and win them;
//  - Starlight cinema, Find your seat: seat each cow in the row and colour on her ticket;
//  - Aquarium, Fish spotting: tap the fish on the keeper's card as it swims past.
// Rewards grow with the building's level: coins worth some minutes of what it earns, and hearts.
import { G, save, changed, earn, dayKey } from './game.js?v=202612191934';
import { COWS, RARE_COWS, FURNITURE } from './data.js?v=202612191934';
import { cowSVG, furnitureSVG } from './art.js?v=202612191934';
import { esc, money, ico, openModal, closeModal, toast, confetti } from './ui.js?v=202612191934';
import { play } from './audio.js?v=202612191934';
import { BUILDINGS, lvlOf, rateAt, bayMult, bs } from './bay.js?v=202612191934';

const O = '#6b4a3f';
const st = (w = 2) => `stroke="${O}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`;
const inner = (svg) => svg.replace(/^<svg[^>]*>|<\/svg>$/g, '');
const cowArt = (c, mood = 'happy') => `<svg viewBox="0 0 100 112">${inner(cowSVG(c, mood))}</svg>`;
const rnd = (n) => Math.floor(Math.random() * n);
const pick = (a) => a[rnd(a.length)];
const shuffle = (a) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = rnd(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; };
export const PLAYS_PER_DAY = 3;
// Upgrades for each game, bought with coins. cost: the price of each level in turn.
export const GAME_UPS = {
  hotel: [],
  cafe: [
    { id: 'seawall', name: 'Sea wall', what: (l) => `The tide comes in ${15 * l}% slower`, cost: [800000, 1600000, 3200000] },
    { id: 'barista', name: 'Barista calf Mocha', what: () => 'Every tray starts with one treat already on it', cost: [2500000] },
  ],
  arcade: [
    { id: 'coins', name: 'Lucky coin slot', what: (l) => `${2 * l} extra tries every game`, cost: [1500000, 3000000] },
    { id: 'grip', name: 'Grippy claw', what: () => 'The claw holds on from further away', cost: [3500000] },
  ],
  cinema: [
    { id: 'comfy', name: 'Comfy recliners', what: (l) => `Cows wait ${25 * l}% longer for their seat`, cost: [1200000, 2400000] },
    { id: 'usher', name: 'Usher calf Reel', what: () => 'Lights up the row on each ticket', cost: [3000000] },
  ],
  aquarium: [
    { id: 'glasses', name: 'Keeper\'s glasses', what: (l) => `${5 * l} more seconds every game`, cost: [1500000, 3000000] },
    { id: 'feed', name: 'Fish food', what: () => 'Fish swim a little slower while they nibble', cost: [2500000] },
  ],
  carousel: [
    { id: 'music', name: 'Slow waltz organ', what: (l) => `The carousel turns ${10 * l}% slower`, cost: [800000, 1600000] },
    { id: 'arm', name: 'Long reach glove', what: () => 'Grab the ring from further away', cost: [2000000] },
  ],
  spa: [
    { id: 'aroma', name: 'Lavender oil', what: (l) => `Guests stay relaxed ${20 * l}% longer`, cost: [3000000, 6000000] },
    { id: 'robes', name: 'Fluffy robes', what: () => 'Every guest wants one treatment less', cost: [8000000] },
  ],
};
export const upLvl = (id, u, s = G.state) => gs(s).up[`${id}.${u}`] || 0;

export const BAY_GAMES = {
  hotel: { name: 'Front desk', icon: '🛎️', unit: 'guests', stars: [8, 14, 20], how: 'Guest cows arrive at the desk with a wish: which floor, and a sea or garden view. Tap a free room that matches before they get tired of waiting. Guests check out after a while, so rooms free up again.' },
  cafe: { name: 'Tide\'s coming', icon: '☕', unit: 'trays', stars: [6, 10, 14], how: 'Each cow orders a tray of treats. Tap the treats at the bottom to fill her tray. Pack as many trays as you can before the tide comes in. A wrong treat lets the tide in faster.' },
  arcade: { name: 'Claw machine', icon: '🕹️', unit: 'points', stars: [6, 11, 16], how: 'The claw swings from side to side. Tap Drop to send it down and grab a plushie. Land right on top for a firm grip. You get 10 tries. Rare plushies are worth 3 points, and the golden cow is worth 5.' },
  cinema: { name: 'Find your seat', icon: '🎬', unit: 'cows seated', stars: [8, 14, 20], how: 'Each cow shows her ticket: a row letter and a seat colour. Tap the matching seat before the lights go down. When the cinema is full, the film plays and a new crowd comes in.' },
  carousel: { name: 'Brass ring', icon: '🎠', unit: 'rings', stars: [6, 11, 16], how: 'Ride round and round! Tap Grab (or anywhere) just as your ride passes under the ring arm in the middle. You get one grab each pass. Gold rings are worth 3. Catch more rings to unlock new ride animals.' },
  spa: { name: 'Pamper time', icon: '🧖', unit: 'cows pampered', stars: [5, 9, 13], how: 'Each tired cow shows a list of treatments. Tap them in order before she gets restless. Guests staying at the hotel come first, and a pampered hotel guest writes a half star better review.' },
  aquarium: { name: 'Fish spotting', icon: '🐠', unit: 'fish spotted', stars: [8, 14, 20], how: 'The keeper holds up a card with a fish on it. Tap that fish as it swims by. Look closely, because some fish are nearly twins! A wrong tap costs 2 seconds.' },
};

// ---------- plays and rewards ----------
function gs(s = G.state) {
  const b = bs(s); const g = b.games || (b.games = {});
  g.plays = g.plays || {}; g.best = g.best || {}; g.fish = g.fish || {}; g.plush = g.plush || {}; g.total = g.total || 0;
  g.up = g.up || {}; g.films = g.films || {}; g.tank = g.tank || {}; g.tickets = g.tickets || 0; g.trays = g.trays || 0; g.prizes = g.prizes || { day: '', got: {} }; g.rings = g.rings || 0;
  if (g.day !== dayKey()) { g.day = dayKey(); g.plays = {}; }
  return g;
}
export const playsLeft = (id, s = G.state) => Math.max(0, PLAYS_PER_DAY - (gs(s).plays[id] || 0));
export const anyPlaysLeft = (s = G.state) => Object.keys(BAY_GAMES).filter((id) => lvlOf(s, id) > 0).reduce((t, id) => t + playsLeft(id, s), 0);
const starsFor = (id, score) => BAY_GAMES[id].stars.filter((n) => score >= n).length;
export function rewardFor(id, stars, s = G.state) {
  const bd = BUILDINGS.find((b) => b.id === id); const l = Math.max(1, lvlOf(s, id));
  const tank = id === 'aquarium' ? 1 + 0.05 * Object.keys(gs(s).tank).length : 1;
  const coins = Math.max(15000, Math.round((rateAt(bd, l) * bayMult(s) * 15 * Math.max(1, stars) * tank) / 100) * 100);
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
    if (id === 'arcade') { g.tickets += score; lastNote = lastNote || `🎟️ +${score} prize tickets (${g.tickets} in all). Spend them at the prize counter!`; }
    if (id === 'cafe') { const before = g.trays; g.trays += score; const nu = TREATS.filter((t) => t.at > before && t.at <= g.trays); if (nu.length) lastNote = `📜 New on the café menu: <b>${nu.map((t) => t.name).join(', ')}</b>!`; }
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

// Each game's home: how to play, the Play button, upgrades and what you have collected.
export function openBayGame(id, note = '') {
  const g = BAY_GAMES[id]; const left = playsLeft(id); const r = rewardFor(id, 3);
  const m = openModal(`<h2>${g.icon} ${esc(g.name)}</h2>
    ${note ? `<div class="cb-news">${note}</div>` : ''}
    <div class="bg-intro">${INTRO[id]()}</div>
    <p style="text-align:center">${esc(g.how)}</p>
    <p class="hint" style="text-align:center">${left ? `${left} paid play${left === 1 ? '' : 's'} left today. Three stars pays ${money(r.coins)} and ${r.hearts} hearts.` : 'Today\'s paid plays are used up, but you can still play for fun.'}${gs().best[id] ? ` Your best: ${gs().best[id]} ${g.unit}.` : ''}</p>
    <div class="btns"><button class="pill go" id="bgStart">${left ? 'Start!' : 'Play for fun'}</button><button class="pill" id="bgNo">Not now</button></div>
    ${extraInfo(id)}
    ${upsHTML(id)}`);
  m.querySelector('#bgNo').onclick = closeModal;
  m.querySelector('#bgStart').onclick = () => { closeModal(); startGame(id); };
  m.querySelectorAll('[data-gup]').forEach((b) => { b.onclick = () => {
    const s = G.state; const u = GAME_UPS[id].find((x) => x.id === b.dataset.gup); const l = upLvl(id, u.id, s);
    if (l >= u.cost.length || s.money < u.cost[l]) return;
    s.money -= u.cost[l]; gs(s).up[`${id}.${u.id}`] = l + 1; play('yay'); save(); changed('money');
    openBayGame(id, `✨ <b>${esc(u.name)}</b>: ${esc(u.what(l + 1))}.`);
  }; });
  m.querySelectorAll('[data-ride]').forEach((b) => { b.onclick = () => { const r = RIDES.find((x) => x.id === b.dataset.ride); const g = gs(); if (!r || g.rings < r.need) return; g.ride = r.id; play('tap'); save(); openBayGame(id, `🎠 You will ride the <b>${esc(r.name)}</b> ${r.icon}.`); }; });
  m.querySelectorAll('[data-prize]').forEach((b) => { b.onclick = () => { const msg = buyPrize(b.dataset.prize); if (msg) openBayGame(id, msg); }; });
  m.querySelectorAll('[data-tank]').forEach((b) => { b.onclick = () => {
    const s = G.state; const f = FISH.find((x) => x.id === b.dataset.tank); const gg = gs(s);
    if (gg.tank[f.id] || (gg.fish[f.id] || 0) < TANK_NEED || s.money < TANK_COST) return;
    s.money -= TANK_COST; gg.tank[f.id] = Date.now(); play('yay'); confetti(40); save(); changed('money');
    openBayGame(id, `🐠 A <b>${esc(f.name)}</b> now lives in the big tank. Fish spotting pays 5% more for each fish on show.`);
  }; });
}
function upsHTML(id) {
  const ups = GAME_UPS[id]; if (!ups || !ups.length) return '';
  const s = G.state;
  return `<div class="swatch-head">Upgrades</div>${ups.map((u) => { const l = upLvl(id, u.id, s); const max = u.cost.length; const c = l < max ? u.cost[l] : 0; return `<div class="row"><div class="grow"><div class="name">${esc(u.name)} <small>${l}/${max}</small></div><div class="sub">${esc(u.what(Math.max(1, l + (l < max ? 1 : 0))))}</div></div>${l < max ? `<button class="buy" data-gup="${u.id}" data-cost="${c}" ${s.money < c ? 'disabled' : ''}>${ico('coin')} ${money(c)}</button>` : '<span class="secret-tag">Max</span>'}</div>`; }).join('')}`;
}
// The arcade's prize counter: tickets from the claw machine buy little treats and furniture.
const PRIZES = [
  { id: 'hearts', name: '5 hearts', icon: '💖', tickets: 15, daily: 3 },
  { id: 'tries', name: '3 extra tries next game', icon: '🪙', tickets: 10, daily: 1 },
  { id: 'gold', name: 'Golden claw next game (never slips)', icon: '✨', tickets: 25, daily: 1 },
];
const prizeShopable = (f) => f.hearts > 0 && f.hearts <= 60 && !f.starter && !f.exclusive && !f.secret && !f.once && !f.friendGift && !f.spirit && !f.rareCow && !f.fair && !f.fest && !f.gift;
function prizeFurniture() {
  const k = dayKey(); let h = 0; for (const c of k) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  const pool = FURNITURE.filter(prizeShopable); const out = [];
  for (let i = 0; i < 3 && pool.length; i++) { h = (h * 1103515245 + 12345) >>> 0; out.push(pool.splice(h % pool.length, 1)[0]); }
  return out;
}
const furnTickets = (f) => Math.max(30, Math.round(f.hearts * 1.2));
function prizeDay(g) { if (g.prizes.day !== dayKey()) g.prizes = { day: dayKey(), got: {} }; return g.prizes.got; }
function buyPrize(pid) {
  const s = G.state; const g = gs(s); const got = prizeDay(g);
  if (pid.startsWith('f:')) {
    const f = FURNITURE.find((x) => x.id === pid.slice(2)); const t = furnTickets(f);
    if (!f || got[pid] || g.tickets < t) return '';
    g.tickets -= t; got[pid] = 1; s.apartment.owned[f.id] = (s.apartment.owned[f.id] || 0) + 1;
    play('yay'); save(); changed('apartment');
    return `🎁 You won the <b>${esc(f.name)}</b>! It is in your apartment Storage.`;
  }
  const p = PRIZES.find((x) => x.id === pid); if (!p || (got[pid] || 0) >= p.daily || g.tickets < p.tickets) return '';
  g.tickets -= p.tickets; got[pid] = (got[pid] || 0) + 1;
  if (pid === 'hearts') { s.hearts += 5; changed('hearts'); }
  if (pid === 'tries') g.nextTries = (g.nextTries || 0) + 3;
  if (pid === 'gold') g.goldClaw = 1;
  play('yay'); save();
  return `🎟️ Swapped ${p.tickets} tickets for <b>${esc(p.name)}</b>.`;
}
const TANK_NEED = 5;
const TANK_COST = 750000;
// Films the cinema shows: each full house plays one, and they go in your poster collection.
export const FILMS = [
  { id: 'moo', name: 'Moo York Story', c: '#ff8fb1', icon: '🗽' }, { id: 'space', name: 'Cows in Space', c: '#6f6fc0', icon: '🚀' },
  { id: 'pirate', name: 'Pirates of the Dairy Sea', c: '#7fc6ea', icon: '🏴‍☠️' }, { id: 'ghost', name: 'The Friendly Ghost Cow', c: '#c6a8f0', icon: '👻' },
  { id: 'bake', name: 'The Great Barn Bake Off', c: '#ffd36e', icon: '🎂' }, { id: 'dino', name: 'Jurassic Pasture', c: '#8fd16f', icon: '🦕' },
  { id: 'love', name: 'Love in the Meadow', c: '#ff9f9f', icon: '💕' }, { id: 'snow', name: 'Frozen Pasture', c: '#bfe6fa', icon: '❄️' },
  { id: 'detective', name: 'The Case of the Missing Milk', c: '#b4835a', icon: '🔍' }, { id: 'dance', name: 'Moo-sical Nights', c: '#ff9fbf', icon: '💃' },
];
export const filmPoster = (f) => `<svg viewBox="0 0 60 84"><rect x="2" y="2" width="56" height="80" rx="5" fill="${f.c}" ${st(2)}/><rect x="8" y="8" width="44" height="46" rx="3" fill="#fff" opacity=".85" ${st(1.4)}/><text x="30" y="40" font-size="24" text-anchor="middle">${f.icon}</text><text x="30" y="66" font-family="Sour Gummy, sans-serif" font-weight="800" font-size="6.2" fill="#fff" text-anchor="middle" stroke="${O}" stroke-width=".4">${esc(f.name.length > 18 ? f.name.slice(0, 17) + '…' : f.name)}</text><path d="M14 74 h32" stroke="#fff" stroke-width="2" stroke-dasharray="2 3"/></svg>`;
function extraInfo(id) {
  const g = gs();
  if (id === 'aquarium') {
    return `<div class="swatch-head">🐟 Fish log & the big tank</div><p class="hint">Spot a fish ${TANK_NEED} times and you can put one on show in the big tank (${money(TANK_COST)}). Each fish on show makes fish spotting pay 5% more. Golden fish are rare and worth 3!</p>
      <div class="bg-tank">${Object.keys(g.tank).map((fid) => { const f = FISH.find((x) => x.id === fid); return f ? `<span style="animation-delay:-${(fid.length * 0.7) % 4}s">${fishSVG(f)}</span>` : ''; }).join('') || '<small>The big tank is empty, for now.</small>'}</div>
      <div class="bg-log-grid">${FISH.map((f) => { const n = g.fish[f.id] || 0; return `<div class="${n ? '' : 'unknown'}">${fishSVG(f)}<small>${n ? `${esc(f.name)} × ${n}` : '?'}</small>${g.tank[f.id] ? '<em>On show</em>' : n >= TANK_NEED ? `<button class="buy mini" data-tank="${f.id}" ${G.state.money < TANK_COST ? 'disabled' : ''}>Show</button>` : n ? `<em>${n}/${TANK_NEED}</em>` : ''}</div>`; }).join('')}</div>`;
  }
  if (id === 'arcade') {
    const got = prizeDay(g);
    return `<div class="swatch-head">🎟️ Prize counter · ${g.tickets} tickets</div><p class="hint">Every point in the claw machine is a prize ticket.</p>
      ${PRIZES.map((p) => { const used = (got[p.id] || 0) >= p.daily; return `<div class="row"><span class="van-ico">${p.icon}</span><div class="grow"><div class="name">${esc(p.name)}</div><div class="sub">${p.daily > 1 ? `${p.daily - (got[p.id] || 0)} left today` : 'Once a day'}</div></div>${used ? '<span class="secret-tag">Tomorrow</span>' : `<button class="buy" data-prize="${p.id}" ${g.tickets < p.tickets ? 'disabled' : ''}>🎟️ ${p.tickets}</button>`}</div>`; }).join('')}
      <div class="mall-items">${prizeFurniture().map((f) => { const k = `f:${f.id}`; return `<div class="mall-item"><div class="mall-thumb">${furnitureSVG(f.id, COWS)}</div><b>${esc(f.name)}</b>${got[k] ? '<span class="secret-tag">Won today</span>' : `<button class="buy" data-prize="${k}" ${g.tickets < furnTickets(f) ? 'disabled' : ''}>🎟️ ${furnTickets(f)}</button>`}</div>`; }).join('')}</div>
      <details class="bg-log"><summary>🧸 Plushie shelf: ${PLUSH.filter((p) => g.plush[p.id]).length}/${PLUSH.length} won</summary><div class="bg-log-grid">${PLUSH.map((p) => `<div class="${g.plush[p.id] ? '' : 'unknown'}">${plushSVG(p)}<small>${g.plush[p.id] ? `${esc(p.name)} × ${g.plush[p.id]}` : '?'}</small></div>`).join('')}</div></details>`;
  }
  if (id === 'cinema') {
    return `<div class="swatch-head">🎞️ Film posters: ${FILMS.filter((f) => g.films[f.id]).length}/${FILMS.length}</div><p class="hint">Fill every seat and the film starts. Each film you show goes on your poster wall, and a new one gives 10 hearts.</p>
      <div class="bg-posters">${FILMS.map((f) => `<div class="${g.films[f.id] ? '' : 'unknown'}">${filmPoster(f)}<small>${g.films[f.id] ? esc(f.name) : '?'}</small></div>`).join('')}</div>`;
  }
  if (id === 'carousel') {
    const on = rideOf(g);
    return `<div class="swatch-head">🎠 Pick your ride · ${g.rings} rings caught</div><p class="hint">Every ring you catch counts towards new rides, and each ride has its own little perk.</p>
      <div class="cr-rides">${RIDES.map((r) => { const open = g.rings >= r.need; return `<button class="cr-ride ${r === on ? 'on' : ''} ${open ? '' : 'unknown'}" data-ride="${r.id}" ${open ? '' : 'disabled'}>${rideSVG(r)}<b>${open ? esc(r.name) : `${r.need} rings`}</b><small>${open ? esc(r.perk) : '?'}</small></button>`; }).join('')}</div>`;
  }
  if (id === 'spa') {
    const n = spaWaiting();
    return `<div class="swatch-head">🏨 Hotel guests</div><p class="hint">${n ? `${n} hotel guest${n === 1 ? ' is' : 's are'} waiting for a pamper. They come in first, and leave a half star better review.` : 'No hotel guests are waiting for a pamper right now. Day visitors still pay!'}</p>`;
  }
  if (id === 'cafe') {
    return `<div class="swatch-head">📜 Café menu</div><p class="hint">Pack more trays to add new treats to the menu (${g.trays} trays packed so far).</p>
      <div class="bg-menu">${TREATS.map((t) => { const open = g.trays >= t.at; return `<div class="${open ? '' : 'unknown'}">${treatSVG(t)}<small>${open ? esc(t.name) : `${t.at} trays`}</small></div>`; }).join('')}</div>`;
  }
  return '';
}
function startGame(id) { ({ hotel: hotelGame, cafe: cafeGame, arcade: arcadeGame, cinema: cinemaGame, aquarium: aquaGame, carousel: carouselGame, spa: spaGame })[id](); }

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
  { id: 'cocoa', name: 'Cocoa', at: 0, art: `<path d="M10 16 H34 L31 38 Q22 42 13 38Z" fill="#fff" ${st(1.8)}/><path d="M34 20 q7 0 6 7 q-1 5 -8 4" fill="none" ${st(1.6)}/><ellipse cx="22" cy="16" rx="12" ry="3" fill="#a8693f" ${st(1.4)}/><circle cx="18" cy="14" r="2.5" fill="#fff"/><circle cx="24" cy="13" r="2.5" fill="#ffc9dc"/>` },
  { id: 'scone', name: 'Scone', at: 0, art: `<path d="M6 38 L10 20 Q22 12 34 20 L38 38Z" fill="#e8c18a" ${st(1.8)}/><ellipse cx="22" cy="19" rx="10" ry="3.5" fill="#fff" ${st(1.3)}/><circle cx="22" cy="15" r="3.6" fill="#e0475a" ${st(1.1)}/>` },
  { id: 'cookie', name: 'Shortbread', at: 0, art: `<circle cx="22" cy="26" r="15" fill="#f2cf8b" ${st(1.8)}/>${[[16, 21], [27, 20], [22, 30], [15, 31], [29, 30]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="2.2" fill="#7a5240"/>`).join('')}` },
  { id: 'cake', name: 'Cupcake', at: 0, art: `<path d="M10 26 L14 40 H30 L34 26Z" fill="#a9c8f5" ${st(1.8)}/><path d="M8 27 Q8 12 22 12 Q36 12 36 27Z" fill="#ffc9dc" ${st(1.8)}/><circle cx="22" cy="10" r="3.4" fill="#e0475a" ${st(1.1)}/><path d="M15 20 l2 -1 M25 18 l2 1 M20 24 l2 0" stroke="#fff" stroke-width="1.6" stroke-linecap="round"/>` },
  { id: 'lemon', name: 'Lemonade', at: 10, art: `<path d="M12 12 H32 L29 40 H15Z" fill="#fff6a8" ${st(1.8)}/><path d="M13 20 H31" stroke="#ffd36e" stroke-width="2"/><circle cx="30" cy="12" r="6" fill="#ffe066" ${st(1.4)}/><path d="M30 12 l3 -3" stroke="#fff" stroke-width="1.2"/><path d="M20 12 L24 2" ${st(1.6)}/>` },
  { id: 'croissant', name: 'Croissant', at: 25, art: `<path d="M4 30 Q10 14 22 14 Q34 14 40 30 Q34 26 30 30 Q26 22 22 22 Q18 22 14 30 Q10 26 4 30Z" fill="#e8b878" ${st(1.8)}/><path d="M14 30 Q16 24 18 22 M30 30 Q28 24 26 22" stroke="#c98a4a" stroke-width="1.4" fill="none"/>` },
  { id: 'icecream', name: 'Ice cream', at: 50, art: `<path d="M14 22 L22 42 L30 22Z" fill="#e8b878" ${st(1.8)}/><circle cx="22" cy="18" r="9" fill="#bfe8d6" ${st(1.8)}/><circle cx="22" cy="9" r="3" fill="#e0475a" ${st(1.1)}/>` },
  { id: 'pie', name: 'Berry pie', at: 100, art: `<path d="M4 28 Q4 40 22 40 Q40 40 40 28Z" fill="#e8b878" ${st(1.8)}/><ellipse cx="22" cy="28" rx="18" ry="7" fill="#9d4a8a" ${st(1.6)}/><path d="M8 28 L36 28 M14 23 L30 33 M30 23 L14 33" stroke="#f2cf8b" stroke-width="2.4"/>` },
];
const treatSVG = (t) => `<svg viewBox="0 0 44 44">${t.art}</svg>`;
function cafeGame() {
  const { field, foot } = shell('cafe');
  field.innerHTML = `<div class="cf-beach"><div class="cf-cafe">☕ Lighthouse café</div><div class="cf-sand"></div><div class="cf-tide" id="cfTide"></div></div>
    <div class="cf-order"><div class="cf-cow" id="cfCow"></div><div class="cf-bubble" id="cfWant"></div></div>
    <div class="cf-tray" id="cfTray"></div>`;
  const avail = TREATS.filter((t) => gs().trays >= t.at); const seawall = upLvl('cafe', 'seawall'); const barista = upLvl('cafe', 'barista');
  foot.innerHTML = `<div class="cf-btns ${avail.length > 4 ? 'two' : ''}">${avail.map((t) => `<button class="cf-btn" data-t="${t.id}">${treatSVG(t)}<small>${t.name}</small></button>`).join('')}</div>`;
  let tide = 0; let score = 0; let want = {}; let have = {}; let cow = null;
  function nextOrder() {
    cow = pick(COWS); want = {}; have = {};
    const n = Math.min(6, 2 + Math.floor(score / 2) + rnd(2));
    for (let i = 0; i < n; i++) { const t = pick(avail.slice(0, Math.min(avail.length, 2 + Math.floor(score / 2)))); want[t.id] = (want[t.id] || 0) + 1; }
    if (barista) { const k = pick(Object.keys(want)); have[k] = 1; }
    field.querySelector('#cfCow').innerHTML = cowArt(cow);
    draw();
  }
  function draw() {
    field.querySelector('#cfWant').innerHTML = avail.filter((t) => want[t.id]).map((t) => `<span class="${(have[t.id] || 0) >= want[t.id] ? 'done' : ''}">${treatSVG(t)}<b>${have[t.id] || 0}/${want[t.id]}</b></span>`).join('');
    field.querySelector('#cfTray').innerHTML = avail.flatMap((t) => Array(have[t.id] || 0).fill(treatSVG(t))).map((x) => `<i>${x}</i>`).join('');
  }
  nextOrder();
  foot.addEventListener('pointerdown', (e) => {
    const b = e.target.closest('[data-t]'); if (!b || cur.over) return;
    const id = b.dataset.t;
    if ((have[id] || 0) >= (want[id] || 0)) { shake(b); tide = Math.min(1, tide + 0.04); play('tap'); pop(field, field.clientWidth / 2, field.clientHeight - 60, 'Not on her order!', 'bad'); return; }
    have[id] = (have[id] || 0) + 1; play('tap'); draw();
    if (avail.every((t) => (have[t.id] || 0) >= (want[t.id] || 0))) {
      score += 1; setScore(score); play('coin');
      pop(field, field.clientWidth / 2, field.clientHeight - 80, '💖 Thank you!', 'good');
      tide = Math.max(0, tide - 0.05); // a happy cow helps you bail out a little
      later(nextOrder, 250);
    }
  });
  loop((dt) => {
    tide = Math.min(1, tide + (dt / 62) * (1 - 0.15 * seawall));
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
  const g0 = gs(); const total = 10 + 2 * upLvl('arcade', 'coins') + (g0.nextTries || 0); const gold = !!g0.goldClaw; const grip = upLvl('arcade', 'grip');
  g0.nextTries = 0; g0.goldClaw = 0; save();
  let tries = total; let score = 0; let prizes = []; let state = 'move'; let x = 0.5; let dir = 1; let y = 0; let grab = null; let slip = false; let t0 = 0;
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
  const triesText = () => { field.ownerDocument.querySelector('#acTries').textContent = `Tries left: ${tries}${gold ? ' · ✨ golden claw' : ''}`; };
  triesText();
  const drop = () => { if (state !== 'move' || tries <= 0 || cur.over) return; state = 'drop'; tries -= 1; triesText(); play('tap'); };
  foot.querySelector('#acDrop').onclick = drop;
  glass.addEventListener('pointerdown', drop);
  loop((dt, t) => {
    const w = W(); const h = H(); const floor = h * 0.62;
    if (state === 'move') { x += dir * dt * (0.32 + (total - tries) * 0.02); if (x > 0.9) { x = 0.9; dir = -1; } if (x < 0.22) { x = 0.22; dir = 1; } }
    else if (state === 'drop') { y += dt * h * 0.9; if (y >= floor) { y = floor; state = 'grab'; t0 = t;
      const near = prizes.map((p) => ({ p, d: Math.abs(p.x - x) * w })).sort((a, b) => a.d - b.d)[0];
      if (near && near.d < (grip ? 46 : 34)) { grab = near.p; slip = !gold && near.d > (grip ? 28 : 18) && Math.random() < 0.55; grab.el.remove(); prizes = prizes.filter((p) => p !== grab); held.innerHTML = plushSVG(grab); }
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
    setTime(tries / total);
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
    if (!free.length) {
      const g = gs(); const unseen = FILMS.filter((f) => !g.films[f.id]); const film = pick(unseen.length ? unseen : FILMS);
      const isNew = !g.films[film.id]; g.films[film.id] = (g.films[film.id] || 0) + 1;
      if (isNew) { G.state.hearts += 10; changed('hearts'); lastNote = `🎞️ New poster for your wall: <b>${esc(film.name)}</b> (+10 hearts)`; }
      pop(field, field.clientWidth / 2, 70, `🍿 Now showing: ${esc(film.name)}!`, 'good'); play('yay'); save(); newHouse(); return next();
    }
    const t = pick(free);
    cow = { kind: pick(COWS), row: t.row, col: t.col, c: t.c, pat: 1, speed: 1 / (Math.max(4.5, 9 - score * 0.2) * (1 + 0.25 * upLvl('cinema', 'comfy'))) };
    if (upLvl('cinema', 'usher')) grid.querySelectorAll('.cn-row').forEach((el, i) => el.classList.toggle('hl', i === t.row));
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
  { id: 'golden', name: 'Golden fish', body: '#ffd36e', fin: '#fff3b0', pat: 'spots', gold: true },
];
const REG_FISH = FISH.filter((f) => !f.gold);
function fishSVG(f) {
  const ry = f.round ? 15 : 10;
  const tail = f.big ? `<path d="M34 22 L50 6 Q46 22 50 38Z" fill="${f.fin}" ${st(1.6)}/>` : `<path d="M34 22 L46 12 V32Z" fill="${f.fin}" ${st(1.6)}/>`;
  const id = `fc${f.id}`;
  const pat = f.pat === 'stripes' ? `<g clip-path="url(#${id})"><rect x="14" y="0" width="4" height="44" fill="#fff"/><rect x="24" y="0" width="4" height="44" fill="#fff"/></g>` : f.pat === 'spots' ? `<g clip-path="url(#${id})"><circle cx="16" cy="18" r="2.4" fill="#fff"/><circle cx="24" cy="26" r="2.4" fill="#fff"/><circle cx="28" cy="16" r="2" fill="#fff"/><circle cx="18" cy="28" r="1.8" fill="#fff"/></g>` : '';
  return `<svg viewBox="0 0 52 44"><defs><clipPath id="${id}"><ellipse cx="20" cy="22" rx="17" ry="${ry}"/></clipPath></defs>${tail}<path d="M18 ${22 - ry + 1} Q24 ${22 - ry - 6} 30 ${22 - ry + 3}" fill="${f.fin}" ${st(1.3)}/><ellipse cx="20" cy="22" rx="17" ry="${ry}" fill="${f.body}" ${st(1.8)}/>${pat}<ellipse cx="20" cy="22" rx="17" ry="${ry}" fill="none" ${st(1.8)}/><circle cx="10" cy="19" r="2.4" fill="#fff" ${st(1)}/><circle cx="9.5" cy="19" r="1.1" fill="${O}"/></svg>`;
}
function aquaGame() {
  const { field, foot } = shell('aquarium');
  const LEN = 45 + 5 * upLvl('aquarium', 'glasses'); let left = LEN; const slow = upLvl('aquarium', 'feed') ? 0.85 : 1;
  field.innerHTML = '<div class="aq-tank" id="aqTank"><div class="aq-weed w1"></div><div class="aq-weed w2"></div><div class="aq-weed w3"></div><div class="aq-sand"></div></div>';
  foot.innerHTML = '<div class="aq-card"><small>Find this fish:</small><div id="aqTarget"></div><b id="aqName"></b></div>';
  const tank = field.querySelector('#aqTank');
  let fish = []; let target = null; let score = 0;
  function spawn(kind, fromSide = true) {
    const W = tank.clientWidth; const H = tank.clientHeight;
    const f = { kind: kind || (Math.random() < 0.06 ? FISH.find((x) => x.gold) : pick(REG_FISH)), dir: Math.random() < 0.5 ? 1 : -1, y: 0.1 + Math.random() * 0.7, sp: (40 + Math.random() * 40 + score * 2.5) * slow, ph: Math.random() * 6 };
    f.x = fromSide ? (f.dir > 0 ? -60 : W + 10) : Math.random() * (W - 60);
    f.el = document.createElement('button'); f.el.className = 'aq-fish'; f.el.innerHTML = fishSVG(f.kind); f.el.setAttribute('aria-label', f.kind.name);
    f.el.style.top = `${f.y * H}px`; tank.appendChild(f.el); fish.push(f);
    return f;
  }
  function newTarget() {
    const kinds = [...new Set(fish.map((f) => f.kind))].filter((k) => !k.gold);
    target = pick(kinds.length ? kinds : REG_FISH);
    if (!fish.some((f) => f.kind === target)) spawn(target);
    foot.querySelector('#aqTarget').innerHTML = fishSVG(target); foot.querySelector('#aqName').textContent = target.name;
  }
  later(() => { for (let i = 0; i < 9; i++) spawn(null, false); newTarget(); }, 30);
  tank.addEventListener('pointerdown', (e) => {
    const b = e.target.closest('.aq-fish'); if (!b || cur.over || !target) return;
    const f = fish.find((x) => x.el === b); if (!f) return;
    if (f.kind.gold || f.kind === target) {
      const golden = f.kind.gold && f.kind !== target; score += golden ? 3 : 1; if (golden) pop(field, ...at(field, b), '✨ Golden fish! +3', 'good'); setScore(score); play('coin'); if (!golden) pop(field, ...at(field, b), '✓ Spotted!', 'good');
      const g = gs(); g.fish[f.kind.id] = (g.fish[f.kind.id] || 0) + 1;
      f.el.classList.add('gone'); f.dead = true; setTimeout(() => f.el.remove(), 300);
      fish = fish.filter((x) => x !== f); spawn(); if (!golden) newTarget();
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

// ---------- Pier carousel: Brass ring ----------
// Pick a ride animal, then tap Grab as your rider passes under the ring arm. Gold rings are worth 3.
export const RIDES = [
  { id: 'horse', name: 'Painted horse', icon: '🐴', c: '#ff9fbf', need: 0, perk: 'A steady old friend.' },
  { id: 'cow', name: 'Carousel cow', icon: '🐮', c: '#fff3b0', need: 10, perk: 'One extra pass every ride.' },
  { id: 'swan', name: 'Swan seat', icon: '🦢', c: '#dff4ff', need: 25, perk: 'Glides round 10% slower.' },
  { id: 'dolphin', name: 'Sea dolphin', icon: '🐬', c: '#9fdcf0', need: 50, perk: 'Reaches further for the ring.' },
  { id: 'unicorn', name: 'Rainbow unicorn', icon: '🦄', c: '#e3d0ff', need: 100, perk: 'Gold rings come twice as often.' },
];
const rideOf = (g) => RIDES.find((r) => r.id === g.ride && (g.rings || 0) >= r.need) || RIDES[0];
export const rideSVG = (r) => `<svg viewBox="0 0 60 80"><rect x="28" y="0" width="4" height="80" fill="#e8c35a" ${st(1.2)}/><path d="M26 2 h8 M26 78 h8" ${st(2)}/><ellipse cx="30" cy="48" rx="24" ry="16" fill="${r.c}" ${st(2)}/><path d="M14 40 q16 -8 32 0" fill="none" stroke="#ff8fb1" stroke-width="3"/><text x="30" y="56" font-size="26" text-anchor="middle">${r.icon}</text></svg>`;
const ringSVG = (gold) => `<svg viewBox="0 0 40 40"><circle cx="20" cy="20" r="13" fill="none" stroke="${O}" stroke-width="9"/><circle cx="20" cy="20" r="13" fill="none" stroke="${gold ? '#ffd36e' : '#d9a560'}" stroke-width="6"/>${gold ? '<path d="M12 12 l3 3 M28 12 l-3 3" stroke="#fff" stroke-width="2"/>' : ''}</svg>`;
function carouselGame() {
  const { field, foot } = shell('carousel');
  const g = gs(); const ride = rideOf(g);
  const PASSES = 15 + (ride.id === 'cow' ? 1 : 0);
  const slow = (1 - 0.1 * upLvl('carousel', 'music')) * (ride.id === 'swan' ? 0.9 : 1);
  const reach = 26 + 10 * upLvl('carousel', 'arm') + (ride.id === 'dolphin' ? 10 : 0);
  const goldP = (ride.id === 'unicorn' ? 0.24 : 0.12);
  field.innerHTML = `<div class="cr-scene"><div class="cr-roof"></div><div class="cr-arm"><i></i><span id="crRing"></span></div><div class="cr-track"></div><div class="cr-rider" id="crRider">${rideSVG(ride)}</div><div class="cr-pass" id="crPass"></div></div>`;
  foot.innerHTML = '<button class="pill go cr-grab" id="crGrab">✋ Grab!</button>';
  const rider = field.querySelector('#crRider'); const ringEl = field.querySelector('#crRing');
  let pass = 0; let x = -90; let score = 0; let gold = false; let tried = false; let speed = 0;
  function newPass() {
    pass += 1; if (pass > PASSES) { finish('carousel'); return false; }
    gold = Math.random() < goldP; tried = false; x = -90; speed = (130 + pass * 9) * slow;
    ringEl.innerHTML = ringSVG(gold); ringEl.className = gold ? 'gold' : '';
    field.querySelector('#crPass').textContent = `Pass ${pass} of ${PASSES}`;
    return true;
  }
  newPass();
  function grab() {
    if (!cur || cur.over || tried) return; tried = true;
    const W = field.clientWidth; const off = Math.abs(x + 45 - W / 2);
    if (off <= reach) {
      const n = gold ? 3 : 1; score += n; setScore(score); g.rings = (g.rings || 0) + n; play('coin');
      ringEl.className = 'got'; pop(field, W / 2, 70, gold ? '✨ Gold ring! +3' : off < reach / 2 ? '🎯 Perfect catch!' : '💍 Got it!', 'good');
      const nu = RIDES.find((r) => r.need > g.rings - n && r.need <= g.rings);
      if (nu) lastNote = `🎠 A new ride is ready: the <b>${esc(nu.name)}</b> ${nu.icon}! Pick it before your next go.`;
    } else { play('tap'); shake(rider); pop(field, W / 2, 70, x + 45 < W / 2 ? 'Too early!' : 'Too late!', 'bad'); }
  }
  foot.querySelector('#crGrab').onclick = grab;
  field.addEventListener('pointerdown', grab);
  loop((dt, t) => {
    const W = field.clientWidth;
    x += speed * dt;
    rider.style.transform = `translate(${x}px, ${Math.sin(t * 5) * 10}px)`;
    setTime(1 - (pass - 1 + Math.min(1, (x + 90) / (W + 90))) / PASSES);
    if (x > W) { if (!tried) pop(field, W / 2, 70, 'Missed that one', 'bad'); newPass(); }
  });
}

// ---------- Clover spa: Pamper time ----------
// A tired cow asks for a list of treatments. Tap them in order before she gets restless.
// Guests from the hotel come first, and a pampered hotel guest writes a better review.
export const SPA_TREATS = [
  { id: 'mud', name: 'Mud mask', icon: '🟤' }, { id: 'cucumber', name: 'Cucumber slices', icon: '🥒' },
  { id: 'bath', name: 'Bubble bath', icon: '🛁' }, { id: 'towel', name: 'Warm towel', icon: '🧺' },
  { id: 'hoof', name: 'Hoof rub', icon: '💅' }, { id: 'tea', name: 'Daisy tea', icon: '🍵' },
];
function hotelGuests(s = G.state) {
  const h = bs(s).hotel; if (!h || !h.rooms) return [];
  return h.rooms.filter((r) => r.guest && !r.guest.pampered).map((r) => r.guest);
}
export const spaWaiting = (s = G.state) => hotelGuests(s).length;
function spaGame() {
  const { field, foot } = shell('spa');
  const LEN = 60; const aroma = upLvl('spa', 'aroma'); const robes = upLvl('spa', 'robes');
  const queue = hotelGuests().slice();
  field.innerHTML = '<div class="sp-room"><div class="sp-steam"></div><div class="sp-cow" id="spCow"></div><div class="sp-list" id="spList"></div><i class="ht-pat"><span id="spPat"></span></i><div class="sp-tag" id="spTag"></div></div>';
  foot.innerHTML = `<div class="sp-btns">${SPA_TREATS.map((t) => `<button class="sp-btn" data-t="${t.id}"><span>${t.icon}</span><small>${esc(t.name)}</small></button>`).join('')}</div>`;
  let score = 0; let guest = null; let pampered = 0;
  function next() {
    const hotelG = queue.shift();
    const len = Math.max(2, Math.min(5, 3 + Math.floor(score / 4)) - robes);
    const list = Array.from({ length: len }, () => pick(SPA_TREATS));
    guest = { hotel: hotelG || null, kind: hotelG ? ([...COWS, ...RARE_COWS].find((c) => c.id === hotelG.cow) || COWS[0]) : pick(COWS), list, step: 0, pat: 1, speed: 1 / ((5 + len * 1.6) * (1 + 0.2 * aroma)) };
    field.querySelector('#spCow').innerHTML = cowArt(guest.kind, 'sleepy');
    field.querySelector('#spTag').innerHTML = hotelG ? `🏨 Hotel guest${hotelG.vip ? ' ⭐ VIP' : ''}` : 'Day visitor';
    drawList();
  }
  function drawList() { field.querySelector('#spList').innerHTML = guest.list.map((t, i) => `<span class="${i < guest.step ? 'done' : i === guest.step ? 'now' : ''}">${t.icon}</span>`).join(''); }
  next();
  foot.addEventListener('pointerdown', (e) => {
    const b = e.target.closest('.sp-btn'); if (!b || !guest || cur.over) return;
    const want = guest.list[guest.step];
    if (b.dataset.t !== want.id) { shake(b); play('tap'); guest.pat -= 0.15; pop(field, field.clientWidth / 2, 60, `She wants: ${want.icon} ${esc(want.name)}`, 'bad'); return; }
    guest.step += 1; play('tap'); drawList();
    if (guest.step >= guest.list.length) {
      score += 1; setScore(score); play('coin');
      if (guest.hotel) { guest.hotel.pampered = true; pampered += 1; }
      pop(field, field.clientWidth / 2, 60, guest.hotel ? '😌 So relaxed! Her review will glow' : '😌 Aaah, bliss!', 'good');
      field.querySelector('#spCow').innerHTML = cowArt(guest.kind, 'happy');
      guest = null; later(() => { if (cur && !cur.over) next(); }, 350);
    }
  });
  loop((dt, t) => {
    setTime(1 - t / LEN);
    if (guest) { guest.pat -= guest.speed * dt; field.querySelector('#spPat').style.width = `${Math.max(0, guest.pat) * 100}%`; if (guest.pat <= 0) { pop(field, field.clientWidth / 2, 60, 'She got restless and left…', 'bad'); guest = null; later(() => { if (cur && !cur.over) next(); }, 300); } }
    if (t >= LEN) { if (pampered) lastNote = `🏨 ${pampered} hotel guest${pampered === 1 ? '' : 's'} pampered. They will write half a star better reviews!`; finish('spa'); }
  });
}

// Little pictures for the how-to cards.
const INTRO = {
  hotel: () => `<div class="bg-intro-row">${cowArt(COWS[0])}<span class="bg-intro-say">Top floor, 🌊 sea view, please!</span></div>`,
  cafe: () => `<div class="bg-intro-row">${TREATS.map(treatSVG).join('')}</div>`,
  arcade: () => `<div class="bg-intro-row">${[PLUSH[0], PLUSH[4], PLUSH[7], PLUSH[2]].map(plushSVG).join('')}</div>`,
  cinema: () => `<div class="bg-intro-row">${cowArt(COWS[3])}<span class="cn-stub" style="--seat:#ff8fb1"><b>B</b><small>pink</small></span></div>`,
  carousel: () => `<div class="bg-intro-row">${rideSVG(rideOf(gs()))}${ringSVG(false)}${ringSVG(true)}</div>`,
  spa: () => `<div class="bg-intro-row">${cowArt(COWS[1], 'sleepy')}<span class="bg-intro-say">🟤 🥒 🛁 please!</span></div>`,
  aquarium: () => `<div class="bg-intro-row">${[FISH[0], FISH[1], FISH[5], FISH[8]].map(fishSVG).join('')}</div>`,
};
