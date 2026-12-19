// Fishing at the park pond. Cast your line, wait for the bobber to dip, tap Reel in, then stop the marker
// in the green part of the bar to land it. Fish go into a cool box and the restaurant kitchen cooks them
// (each fish dish is learned the first time you catch its fish). Now and then an odd find comes up
// instead: an old boot, a pretty shell, a soggy book, a message in a bottle or a gold coin.
// A few casts a day, with 3 more on rainy days, and moonfish only bite after dark.
// Needs the park's duck pond (a park feature bought with hearts).
import { G, save, changed, earn, E, dayKey } from './game.js?v=202612192139';
import { esc, money, ico, openModal, closeModal, toast, confetti } from './ui.js?v=202612192139';
import { play } from './audio.js?v=202612192139';
import { FISH, FINDS, fishOf, findOf, pondSVG } from './fishdata.js?v=202612192139';
import { recipeOf, RECIPES } from './ovens.js?v=202612192139';
import { isNight, isRainy } from './sky.js?v=202612192139';

export const CASTS = 8;
export const RAIN_CASTS = 3;
export const FIND_CHANCE = 0.15;
export const FIRST_CATCH_HEARTS = 10;
export const BITE_WINDOW = 1600;     // ms to tap Reel in once the bobber dips
const WAIT = [1200, 3200];           // ms before something bites

export function fs(s = G.state) {
  const f = s.fish && typeof s.fish === 'object' ? s.fish : (s.fish = {});
  f.inv = f.inv || {}; f.seen = f.seen || {}; f.finds = f.finds || {};
  f.caught = f.caught || 0;
  if (f.day !== dayKey()) { f.day = dayKey(); f.casts = 0; }
  return f;
}
export const pondReady = (s = G.state) => !!(s.park && s.park.feat && s.park.feat.pond);
export const castsToday = (t = Date.now()) => CASTS + (isRainy(t) ? RAIN_CASTS : 0);
export const castsLeft = (s = G.state, t = Date.now()) => Math.max(0, castsToday(t) - (fs(s).casts || 0));
export const fishCount = (s = G.state) => Object.values(fs(s).inv).reduce((a, b) => a + (b || 0), 0);
const dishFor = (id) => RECIPES.find((r) => r.fish && r.needs[id]);

// What bites: an odd find now and then, otherwise a fish, picked by weight. Catfish bite more in the
// rain and moonfish only at night.
export function bitePlan(rand = Math.random, t = Date.now()) {
  if (rand() < FIND_CHANCE) { const f = FINDS[Math.floor(rand() * FINDS.length) % FINDS.length]; return { find: f.id, zone: 0.36, speed: 0.8 }; }
  const night = isNight(t); const rain = isRainy(t);
  const pool = FISH.filter((f) => !f.night || night).map((f) => [f, f.weight * (f.rain && rain ? 2.5 : 1)]);
  let roll = rand() * pool.reduce((a, [, w]) => a + w, 0);
  let pick = pool[0][0];
  for (const [f, w] of pool) { if (roll < w) { pick = f; break; } roll -= w; }
  return { fish: pick.id, zone: pick.zone, speed: 0.9 + (0.34 - pick.zone) * 4 };
}
// Where the reel marker is, from 0 to 1 along the bar, after ms milliseconds. It swings back and forth.
export const reelPos = (ms, speed) => (1 - Math.cos((ms / 1000) * speed * Math.PI)) / 2;
export const inZone = (pos, zone) => Math.abs(pos - 0.5) <= zone / 2;

// Use one cast. Returns what will bite, or null when the pond isn't there or the casts are used up.
export function startCast(s = G.state, rand = Math.random, t = Date.now()) {
  if (!pondReady(s) || castsLeft(s, t) <= 0) return null;
  fs(s).casts += 1; save();
  return bitePlan(rand, t);
}
// Landing it: pos is where the marker stopped. A miss means it got away (the cast is still used).
export function landCatch(plan, pos, s = G.state) {
  const f = fs(s);
  if (!plan || !inZone(pos, plan.zone)) return { ok: false };
  if (plan.find) {
    const x = findOf(plan.find); const first = !f.finds[x.id];
    f.finds[x.id] = (f.finds[x.id] || 0) + 1;
    const hearts = x.hearts || 0;
    const coins = x.coins ? Math.round(x.coins * 150 * E.shopScale(s)) : 0;
    if (hearts) s.hearts += hearts;
    if (coins) earn(coins);
    save(); changed('hearts'); changed('money');
    return { ok: true, find: x.id, first, hearts, coins };
  }
  const fish = fishOf(plan.fish); const first = !f.seen[fish.id];
  f.inv[fish.id] = (f.inv[fish.id] || 0) + 1; f.seen[fish.id] = 1; f.caught += 1;
  if (first) s.hearts += FIRST_CATCH_HEARTS;
  save(); changed('fish'); if (first) changed('hearts');
  const dish = dishFor(fish.id);
  return { ok: true, fish: fish.id, first, hearts: first ? FIRST_CATCH_HEARTS : 0, dish: first && dish ? dish.id : null };
}

// ---------- the pond screen ----------
const O = '#6b4a3f';
const st = (w = 2.2) => `stroke="${O}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`;
const POND_ART = (night) => `<svg viewBox="0 0 320 170" class="fi-art" aria-hidden="true">
  <rect width="320" height="170" fill="${night ? '#3b4a86' : '#cfeefe'}"/>
  ${night ? `${[[30, 20], [90, 34], [150, 14], [250, 26], [290, 12], [200, 40]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="1.6" fill="#fff8d6"/>`).join('')}<g transform="translate(270 34)"><circle r="13" fill="#fff6c8" ${st(1.6)}/><circle cx="6" cy="-4" r="11" fill="#3b4a86"/></g>` : '<circle cx="270" cy="34" r="16" fill="#fff3b0"/>'}
  <path d="M0 70 Q60 52 120 66 Q200 50 320 64 V170 H0Z" fill="${night ? '#5f8f5a' : '#bfe8a8'}" ${st()}/>
  <ellipse cx="160" cy="120" rx="148" ry="42" fill="${night ? '#3f6fa8' : '#8fd0ee'}" ${st()}/><ellipse cx="160" cy="116" rx="128" ry="30" fill="${night ? '#5a8ac0' : '#b8e6fa'}"/>
  <path d="M70 112 Q86 106 102 112 M206 128 Q222 122 238 128 M120 136 Q136 130 152 136" stroke="#fff" stroke-width="2" fill="none" opacity=".8"/>
  ${[[22, 100], [34, 96], [292, 104], [302, 98]].map(([x, y]) => `<path d="M${x} ${y + 30} V${y}" stroke="#6cbf5c" stroke-width="3"/><rect x="${x - 2.5}" y="${y - 10}" width="5" height="13" rx="2.5" fill="#a37a5a" ${st(1.2)}/>`).join('')}
  <ellipse cx="236" cy="104" rx="16" ry="5" fill="#8fd16f" ${st(1.4)}/><circle cx="232" cy="101" r="3.5" fill="#ffc9dc" ${st(1)}/>
  <rect x="0" y="122" width="78" height="12" rx="2" fill="#c98a4a" ${st()}/><path d="M14 134 V160 M58 134 V160" stroke="#a36a3a" stroke-width="6"/>
  <path d="M46 120 Q100 40 180 76" stroke="${O}" stroke-width="3" fill="none" stroke-linecap="round"/>
  </svg>`;
const BOBBER = `<svg viewBox="0 0 24 30" aria-hidden="true"><path d="M12 0 V7" stroke="${O}" stroke-width="1.6"/><circle cx="12" cy="16" r="9" fill="#fff" ${st(2)}/><path d="M3 16 A9 9 0 0 1 21 16Z" fill="#ff5c7a" ${st(2)}/></svg>`;

let fi = null;
const stopTimers = () => { if (fi) { fi.timers.forEach((x) => clearTimeout(x)); fi.timers = []; clearInterval(fi.anim); fi.anim = 0; } };

function coolBoxHTML(s) {
  const f = fs(s); const have = FISH.filter((x) => f.inv[x.id] > 0);
  return have.length ? have.map((x) => `<span class="mk-chip">${pondSVG(x.id)}x${f.inv[x.id]}</span>`).join('') : '<small>Empty. Catch something!</small>';
}
function pondHTML(s) {
  const left = castsLeft(s); const night = isNight(); const rain = isRainy();
  const notes = [rain ? `🌧️ The fish bite in the rain: ${RAIN_CASTS} extra casts today.` : '', night ? '🌙 Moonfish are out tonight.' : 'Moonfish only bite after 8 pm.'].filter(Boolean).join(' ');
  return `<h2>🎣 Fishing at the pond</h2>
    <div class="fi-pond">${POND_ART(night)}<div class="fi-bobber" id="fiBob">${BOBBER}</div><div class="fi-catch" id="fiCatch"></div></div>
    <p class="fi-msg" id="fiMsg">${left ? 'Tap Cast to throw your line in.' : 'That\'s all your casts for today. The fish will be back tomorrow.'}</p>
    <div class="fi-bar hidden" id="fiBar"><span class="fi-zone" id="fiZone"></span><i id="fiMark"></i></div>
    <div class="btns"><button class="pill go" id="fiBtn" ${left ? '' : 'disabled'}>🎣 Cast</button></div>
    <p class="small fi-left" id="fiLeft">${left} of ${castsToday()} casts left today. ${notes}</p>
    <div class="mk-inv fi-box"><b>Cool box:</b> <span id="fiBox">${coolBoxHTML(s)}</span></div>
    <p class="hint">Fish go to your restaurant kitchen. The first time you catch each fish, you learn a new dish to cook with it.</p>
    <div class="btns"><button class="pill" id="fiLog">📖 Pond log</button><button class="pill" id="fiClose">Close</button></div>`;
}
function logHTML(s) {
  const f = fs(s);
  const fishCells = FISH.map((x) => { const seen = f.seen[x.id]; const d = dishFor(x.id);
    return `<div class="rs-page ${seen ? '' : 'locked'}">${seen ? pondSVG(x.id) : '<b class="rs-q">?</b>'}<b>${seen ? esc(x.name) : 'Not caught yet'}</b><small>${seen ? `In the cool box: ${f.inv[x.id] || 0}` : x.night ? 'Bites at night' : x.rain ? 'Likes the rain' : ''}</small>${seen && d ? `<small>Cook: ${esc(d.name)}</small>` : ''}</div>`; }).join('');
  const findCells = FINDS.map((x) => { const n = f.finds[x.id] || 0;
    return `<div class="rs-page ${n ? '' : 'locked'}">${n ? pondSVG(x.id) : '<b class="rs-q">?</b>'}<b>${n ? esc(x.name.replace(/^an? /, '').replace(/^./, (c) => c.toUpperCase())) : 'Odd find'}</b><small>${n ? `Found ${n} time${n === 1 ? '' : 's'}` : 'Keep fishing'}</small></div>`; }).join('');
  return `<h2>📖 Pond log</h2><p class="small rs-center">${f.caught} fish caught so far.</p>
    <div class="swatch-head">Fish</div><div class="rs-book">${fishCells}</div>
    <div class="swatch-head">Odd finds</div><div class="rs-book">${findCells}</div>
    <div class="btns"><button class="pill" id="fiBack">Back</button></div>`;
}

let after = null;
export function openFishing(onDone) {
  const s = G.state;
  if (typeof onDone === 'function') after = onDone;
  if (!pondReady(s)) {
    const m = openModal(`<h2>🎣 Fishing</h2><p class="hint">Fishing happens at the park's duck pond. Get the <b>Duck pond</b> in the park (Park tab, Features) for 60 ${ico('heart')}, then come back with your rod.</p><div class="btns"><button class="pill" id="fiClose">Close</button></div>`);
    m.querySelector('#fiClose').onclick = closeModal; return;
  }
  stopTimers();
  fi = { phase: 'idle', plan: null, t0: 0, timers: [], anim: 0 };
  const m = openModal(pondHTML(s), { onClose: () => { stopTimers(); const f = after; after = null; if (f) f(); } });
  bind(m);
}
function setMsg(m, html) { const e = m.querySelector('#fiMsg'); if (e) e.innerHTML = html; }
function refresh(m) {
  const s = G.state; const left = castsLeft(s);
  const l = m.querySelector('#fiLeft'); if (l) l.textContent = l.textContent.replace(/^\d+ of \d+/, `${left} of ${castsToday()}`);
  const b = m.querySelector('#fiBox'); if (b) b.innerHTML = coolBoxHTML(s);
  const btn = m.querySelector('#fiBtn'); btn.textContent = '🎣 Cast'; btn.disabled = !left; btn.classList.add('go');
}
function bind(m) {
  m.querySelector('#fiClose').onclick = closeModal;
  m.querySelector('#fiLog').onclick = () => { stopTimers(); const keep = after; const mm = openModal(logHTML(G.state), { onClose: () => { if (keep) keep(); } }); mm.querySelector('#fiBack').onclick = () => openFishing(keep); };
  m.querySelector('#fiBtn').onclick = () => press(m);
}
function press(m) {
  const s = G.state; const btn = m.querySelector('#fiBtn'); const bob = m.querySelector('#fiBob'); const bar = m.querySelector('#fiBar');
  if (fi.phase === 'idle') {
    const plan = startCast(s); if (!plan) { refresh(m); return; }
    fi.plan = plan; fi.phase = 'wait'; play('tap');
    m.querySelector('#fiCatch').innerHTML = '';
    bob.className = 'fi-bobber in'; btn.disabled = true; btn.textContent = 'Waiting…'; btn.classList.remove('go');
    setMsg(m, 'Your line is in. Watch the bobber…');
    refresh(m); btn.disabled = true; btn.textContent = 'Waiting…'; btn.classList.remove('go');
    fi.timers.push(setTimeout(() => {
      if (!m.isConnected || fi.phase !== 'wait') return;
      fi.phase = 'bite'; bob.className = 'fi-bobber in bite'; play('pat');
      btn.disabled = false; btn.textContent = '❗ Reel in!'; btn.classList.add('go');
      setMsg(m, '<b>Something is biting!</b> Tap Reel in, quick!');
      fi.timers.push(setTimeout(() => {
        if (!m.isConnected || fi.phase !== 'bite') return;
        fi.phase = 'idle'; bob.className = 'fi-bobber';
        setMsg(m, 'It swam off before you reeled in. Try again!'); refresh(m);
      }, BITE_WINDOW));
    }, WAIT[0] + Math.random() * (WAIT[1] - WAIT[0])));
    return;
  }
  if (fi.phase === 'bite') {
    clearTimeout(fi.timers.pop());
    fi.phase = 'reel'; fi.t0 = Date.now();
    const z = m.querySelector('#fiZone'); z.style.left = `${(0.5 - fi.plan.zone / 2) * 100}%`; z.style.width = `${fi.plan.zone * 100}%`;
    bar.classList.remove('hidden');
    const mark = m.querySelector('#fiMark');
    const draw = () => { mark.style.left = `${reelPos(Date.now() - fi.t0, fi.plan.speed) * 100}%`; };
    draw(); fi.anim = setInterval(draw, 30);
    btn.textContent = '✋ Stop!';
    setMsg(m, 'Stop the marker in the green to land it!');
    return;
  }
  if (fi.phase === 'reel') {
    clearInterval(fi.anim); fi.anim = 0;
    const pos = reelPos(Date.now() - fi.t0, fi.plan.speed);
    m.querySelector('#fiMark').style.left = `${pos * 100}%`;
    const r = landCatch(fi.plan, pos);
    fi.phase = 'idle'; bob.className = 'fi-bobber';
    fi.timers.push(setTimeout(() => { if (m.isConnected) bar.classList.add('hidden'); }, 900));
    if (!r.ok) { play('tap'); setMsg(m, `${fi.plan.find ? 'Something' : 'The fish'} wriggled off the hook. So close!`); refresh(m); return; }
    m.querySelector('#fiCatch').innerHTML = pondSVG(r.fish || r.find);
    if (r.find) {
      const x = findOf(r.find); play('coin');
      setMsg(m, `You fished up <b>${esc(x.name)}</b>! ${esc(x.line)}${r.hearts ? ` +${r.hearts} ${ico('heart')}` : ''}${r.coins ? ` +${money(r.coins)}` : ''}`);
    } else {
      const x = fishOf(r.fish); play('yay');
      if (r.first) confetti();
      setMsg(m, r.first
        ? `<b>New fish: ${esc(x.name)}!</b> +${r.hearts} ${ico('heart')}${r.dish ? ` Your kitchen learned <b>${esc(recipeOf(r.dish).name)}</b>.` : ''}`
        : `You caught a <b>${esc(x.one)}</b>! It's in your cool box.`);
    }
    refresh(m);
  }
}
