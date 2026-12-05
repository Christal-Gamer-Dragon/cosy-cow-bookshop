// The games corner: Book Stack plus two more mini games, Cake Match and Coffee Rush.
// Each game gives hearts and money for its first three plays a day; after that it's just for fun.
import { G, earn, save, changed, dayKey, E } from './game.js?v=202612050807';
import { COWS } from './data.js?v=202612050807';
import { cowSVG } from './art.js?v=202612050807';
import { heart } from './cowstyles.js?v=202612050807';
import { money, ico, esc, confetti, openModal, closeModal } from './ui.js?v=202612050807';
import { play } from './audio.js?v=202612050807';
import { openBookStack, playsLeft as stackPlaysLeft, REWARDED_PLAYS } from './bookstack.js?v=202612050807';

const OUT = '#6b4a3f';

// ---------- daily plays ----------
export function playsLeftFor(key) {
  const g = G.state.games;
  return g[key + 'Day'] === dayKey() ? Math.max(0, REWARDED_PLAYS - (g[key + 'Plays'] || 0)) : REWARDED_PLAYS;
}

export function totalPlaysLeft() {
  return stackPlaysLeft() + playsLeftFor('match') + playsLeftFor('coffee');
}

// score is on the same scale as Book Stack (about 10 to 25 for a good game).
function reward(key, score) {
  const s = G.state;
  const g = s.games;
  const best = score > (g[key + 'Best'] || 0);
  if (best) g[key + 'Best'] = score;
  let html = '';
  if (playsLeftFor(key) > 0 && score > 0) {
    if (g[key + 'Day'] !== dayKey()) { g[key + 'Day'] = dayKey(); g[key + 'Plays'] = 0; }
    g[key + 'Plays'] += 1;
    const r = { hearts: Math.min(12, Math.floor(score / 2)), money: Math.round(score * E.activeMoneyPerMinute(s) * 0.5) };
    earn(r.money);
    s.hearts += r.hearts;
    html = `<div class="big-reward"><span>${ico('coin')} ${money(r.money)}</span><span>${ico('heart')} ${r.hearts}</span></div>`;
    if (score >= 14) confetti(40);
  } else if (score > 0) {
    html = `<p class="small">That was a just-for-fun game. Reward games come back tomorrow.</p>`;
  }
  save();
  changed('money');
  return { best, html };
}

function shell(title, unit, bestKey, onClose) {
  const wrap = document.createElement('div');
  wrap.className = 'stack-wrap mg-wrap';
  wrap.innerHTML = `<div class="stack-top"><button class="pill small" data-close>Close</button>
      <div class="stack-score"><span data-score>0</span><small>${unit}</small></div>
      <div class="stack-best">Best<br><b data-best>${G.state.games[bestKey] || 0}</b></div></div>
    <div class="stack-field mg-field" data-field></div>
    <div class="stack-msg" data-msg></div>`;
  document.body.appendChild(wrap);
  const api = {
    wrap,
    field: wrap.querySelector('[data-field]'),
    msg: wrap.querySelector('[data-msg]'),
    setScore: (n) => { wrap.querySelector('[data-score]').textContent = n; },
    setBest: (n) => { wrap.querySelector('[data-best]').textContent = n; },
    timers: [],
    close: () => { api.timers.forEach(clearInterval); api.timers.forEach(clearTimeout); wrap.remove(); onClose && onClose(); },
  };
  wrap.querySelector('[data-close]').onclick = api.close;
  return api;
}

function card(api, html, onGo, goLabel = 'Start') {
  api.msg.innerHTML = `<div class="stack-card">${html}<div class="btns">${goLabel === 'Start' ? '' : '<button class="pill" data-done>Close</button>'}<button class="pill go" data-go>${goLabel}</button></div></div>`;
  api.msg.querySelector('[data-go]').onclick = (e) => { e.stopPropagation(); api.msg.innerHTML = ''; onGo(); };
  const d = api.msg.querySelector('[data-done]');
  if (d) d.onclick = api.close;
}

function playsLine(key) {
  const left = playsLeftFor(key);
  return left ? `${left} of ${REWARDED_PLAYS} reward games left today.` : 'No reward games left today. You can still play for fun!';
}

// ---------- Cake Match ----------
const CAKES = [
  { id: 'strawberry', sponge: '#fff1dc', cream: '#ffc9d9', fruit: (x, y) => `<path d="M${x} ${y - 5} C${x - 6} ${y - 5} ${x - 6} ${y + 3} ${x} ${y + 7} C${x + 6} ${y + 3} ${x + 6} ${y - 5} ${x} ${y - 5}Z" fill="#ff5c7a" stroke="${OUT}" stroke-width="1.4"/><path d="M${x - 3} ${y - 5} L${x} ${y - 8} L${x + 3} ${y - 5}Z" fill="#6cc46c"/>` },
  { id: 'peach', sponge: '#fff1dc', cream: '#ffd9c2', fruit: (x, y) => `<circle cx="${x}" cy="${y}" r="6" fill="#ffb38f" stroke="${OUT}" stroke-width="1.4"/><path d="M${x} ${y - 6} Q${x + 2} ${y} ${x} ${y + 5}" stroke="#e98a6a" stroke-width="1" fill="none"/><path d="M${x} ${y - 6} C${x + 3} ${y - 10} ${x + 7} ${y - 9} ${x + 6} ${y - 7}Z" fill="#8fd16f"/>` },
  { id: 'blueberry', sponge: '#f6e8ff', cream: '#d6deff', fruit: (x, y) => [[-4, 1], [4, 1], [0, -4]].map(([dx, dy]) => `<circle cx="${x + dx}" cy="${y + dy}" r="3.8" fill="#5e72c4" stroke="${OUT}" stroke-width="1.2"/>`).join('') },
  { id: 'lemon', sponge: '#fffbe0', cream: '#fff1a8', fruit: (x, y) => `<ellipse cx="${x}" cy="${y}" rx="7" ry="5" fill="#ffe45c" stroke="${OUT}" stroke-width="1.4"/><path d="M${x - 7} ${y} h-2 M${x + 7} ${y} h2" stroke="${OUT}" stroke-width="1.4" stroke-linecap="round"/>` },
  { id: 'watermelon', sponge: '#fff1f4', cream: '#ff9fb2', fruit: (x, y) => `<path d="M${x - 8} ${y - 3} A8 8 0 0 0 ${x + 8} ${y - 3}Z" fill="#ff6f8a" stroke="${OUT}" stroke-width="1.3"/><path d="M${x - 8} ${y - 3} A8 8 0 0 0 ${x + 8} ${y - 3}" stroke="#5fbf6a" stroke-width="2" fill="none"/><circle cx="${x - 2.5}" cy="${y}" r=".9" fill="${OUT}"/><circle cx="${x + 2.5}" cy="${y}" r=".9" fill="${OUT}"/>` },
  { id: 'kiwi', sponge: '#f3ffe6', cream: '#c9ecb0', fruit: (x, y) => `<circle cx="${x}" cy="${y}" r="6.5" fill="#8fd16f" stroke="#8a6a4a" stroke-width="1.8"/><circle cx="${x}" cy="${y}" r="2.2" fill="#f6ffe0"/>${[0, 60, 120, 180, 240, 300].map((a) => `<circle cx="${(x + 4 * Math.cos(a * Math.PI / 180)).toFixed(1)}" cy="${(y + 4 * Math.sin(a * Math.PI / 180)).toFixed(1)}" r=".7" fill="${OUT}"/>`).join('')}` },
  { id: 'cherry', sponge: '#fff1dc', cream: '#fff', fruit: (x, y) => `<path d="M${x - 3} ${y} Q${x} ${y - 10} ${x + 4} ${y - 10} M${x + 3} ${y} Q${x + 3} ${y - 6} ${x + 4} ${y - 10}" stroke="#6cbf5c" stroke-width="1.4" fill="none"/><circle cx="${x - 3}" cy="${y + 1}" r="3.6" fill="#e0325a" stroke="${OUT}" stroke-width="1.2"/><circle cx="${x + 3}" cy="${y + 1}" r="3.6" fill="#e0325a" stroke="${OUT}" stroke-width="1.2"/>` },
  { id: 'orange', sponge: '#fff1dc', cream: '#ffd59a', fruit: (x, y) => `<circle cx="${x}" cy="${y}" r="6.5" fill="#ffa53d" stroke="${OUT}" stroke-width="1.4"/><circle cx="${x}" cy="${y}" r="4.5" fill="#ffd08a"/>${[0, 60, 120].map((a) => `<path d="M${(x - 4.5 * Math.cos(a * Math.PI / 180)).toFixed(1)} ${(y - 4.5 * Math.sin(a * Math.PI / 180)).toFixed(1)} L${(x + 4.5 * Math.cos(a * Math.PI / 180)).toFixed(1)} ${(y + 4.5 * Math.sin(a * Math.PI / 180)).toFixed(1)}" stroke="#ffa53d" stroke-width=".9"/>`).join('')}` },
];

export function cakeSVG(c) {
  return `<svg viewBox="0 0 60 60" aria-hidden="true">
    <ellipse cx="30" cy="52" rx="24" ry="4" fill="#fff" stroke="${OUT}" stroke-width="1.6"/>
    <path d="M12 30 H48 V48 Q30 53 12 48Z" fill="${c.sponge}" stroke="${OUT}" stroke-width="2" stroke-linejoin="round"/>
    <path d="M12 38 Q30 42 48 38" stroke="${c.cream}" stroke-width="3.5" fill="none"/>
    <path d="M10 30 Q10 22 30 22 Q50 22 50 30 Q46 35 42 31 Q38 36 34 31 Q30 36 26 31 Q22 36 18 31 Q14 35 10 30Z" fill="${c.cream}" stroke="${OUT}" stroke-width="2" stroke-linejoin="round"/>
    ${c.fruit(30, 18)}</svg>`;
}

const MATCH_SECS = 75;

export function openCakeMatch(onClose) {
  const api = shell('Cake Match', 'pairs', 'matchBest', onClose);
  const intro = () => card(api, `<h2>Cake Match</h2><div class="mg-cakes">${CAKES.slice(0, 4).map(cakeSVG).join('')}</div>
    <p>Flip two cards at a time to find matching fruit cakes. Clear the whole table before the timer runs out for a bonus!</p>
    <p class="small">${playsLine('match')}</p>`, () => start());
  const start = () => {
    const deck = [...CAKES, ...CAKES].map((c, i) => ({ c, i })).sort(() => Math.random() - 0.5);
    let open = [];
    let pairs = 0;
    let busy = false;
    let left = MATCH_SECS;
    api.setScore(0);
    api.field.innerHTML = `<div class="mg-timer"><div data-bar></div></div><div class="mg-grid">${deck.map((d, k) => `<button class="mg-card" data-k="${k}"><span class="back"><svg viewBox="0 0 24 24">${heart(12, 12, 14, '#fff', OUT)}</svg></span><span class="front">${cakeSVG(d.c)}</span></button>`).join('')}</div>`;
    const bar = api.field.querySelector('[data-bar]');
    const done = (cleared) => {
      api.timers.forEach(clearInterval);
      const score = pairs * 2 + (cleared ? 4 + Math.floor(left / 10) : 0);
      const r = reward('match', score);
      api.setBest(G.state.games.matchBest || 0);
      if (cleared) play('yay');
      setTimeout(() => card(api, `<h2>${cleared ? 'Table cleared!' : `${pairs} ${pairs === 1 ? 'pair' : 'pairs'}!`}</h2>
        ${r.best ? '<p><b>New best!</b></p>' : ''}${r.html}<p class="small">${playsLine('match')}</p>`, () => start(), 'Play again'), 600);
    };
    const tick = setInterval(() => {
      left -= 0.25;
      bar.style.width = Math.max(0, (left / MATCH_SECS) * 100) + '%';
      bar.classList.toggle('low', left < 15);
      if (left <= 0) done(false);
    }, 250);
    api.timers.push(tick);
    api.field.querySelector('.mg-grid').onclick = (e) => {
      const b = e.target.closest('.mg-card');
      if (!b || busy || b.classList.contains('up') || left <= 0) return;
      b.classList.add('up');
      play('tap');
      open.push(b);
      if (open.length < 2) return;
      const [a, c] = open;
      open = [];
      if (deck[+a.dataset.k].c.id === deck[+c.dataset.k].c.id) {
        pairs += 1;
        api.setScore(pairs);
        a.classList.add('matched'); c.classList.add('matched');
        play('pat');
        if (pairs === CAKES.length) done(true);
      } else {
        busy = true;
        setTimeout(() => { a.classList.remove('up'); c.classList.remove('up'); busy = false; }, 700);
      }
    };
  };
  intro();
}

// ---------- Coffee Rush ----------
const ING = {
  espresso: { name: 'Espresso', color: '#6b3f2a', icon: `<svg viewBox="0 0 24 24"><path d="M12 3 C7 10 6 13 6 15 a6 6 0 0 0 12 0 C18 13 17 10 12 3Z" fill="#6b3f2a" stroke="${OUT}" stroke-width="1.5"/><path d="M9.5 14 q0 3 3 3.5" stroke="#b98a6a" stroke-width="1.4" fill="none"/></svg>` },
  milk: { name: 'Milk', color: '#fffaf2', icon: `<svg viewBox="0 0 24 24"><path d="M9 3 H15 V6 L17 9 V20 Q17 21 16 21 H8 Q7 21 7 20 V9 L9 6Z" fill="#fff" stroke="${OUT}" stroke-width="1.5" stroke-linejoin="round"/><rect x="7" y="12" width="10" height="4" fill="#9fd8c4"/></svg>` },
  chocolate: { name: 'Choc', color: '#8a5a3a', icon: `<svg viewBox="0 0 24 24"><rect x="5" y="5" width="14" height="14" rx="2" fill="#8a5a3a" stroke="${OUT}" stroke-width="1.5"/><path d="M12 5 V19 M5 12 H19" stroke="#6b4030" stroke-width="1.4"/></svg>` },
  strawberry: { name: 'Berry', color: '#ff8fb1', icon: `<svg viewBox="0 0 24 24"><path d="M12 6 C5 6 5 14 12 21 C19 14 19 6 12 6Z" fill="#ff5c7a" stroke="${OUT}" stroke-width="1.5"/><path d="M8 6 L12 2.5 L16 6Z" fill="#6cc46c"/><circle cx="10" cy="11" r=".9" fill="#fff"/><circle cx="14" cy="13" r=".9" fill="#fff"/></svg>` },
  matcha: { name: 'Matcha', color: '#9ccf7a', icon: `<svg viewBox="0 0 24 24"><path d="M12 3 C4 8 5 17 12 21 C19 17 20 8 12 3Z" fill="#9ccf7a" stroke="${OUT}" stroke-width="1.5"/><path d="M12 6 V19" stroke="#5f9e4a" stroke-width="1.3"/></svg>` },
  cream: { name: 'Cream', color: '#fff', icon: `<svg viewBox="0 0 24 24"><path d="M5 18 Q5 13 9 13 Q8 9 12 8 Q11 4 14 4 Q14 8 16 9 Q19 10 18 13 Q20 14 19 18Z" fill="#fff" stroke="${OUT}" stroke-width="1.5" stroke-linejoin="round"/>${heart(12, 14, 5, '#ff8fb1')}</svg>` },
};

const DRINKS = [
  { name: 'Espresso', parts: ['espresso'] },
  { name: 'Latte', parts: ['espresso', 'milk'] },
  { name: 'Mocha', parts: ['espresso', 'chocolate', 'milk'] },
  { name: 'Strawberry latte', parts: ['espresso', 'strawberry', 'milk'] },
  { name: 'Matcha latte', parts: ['matcha', 'milk'] },
  { name: 'Hot chocolate', parts: ['chocolate', 'milk', 'cream'] },
  { name: 'Strawberry milk', parts: ['strawberry', 'milk', 'cream'] },
  { name: 'Mocha with cream', parts: ['espresso', 'chocolate', 'milk', 'cream'] },
];

const COFFEE_SECS = 60;

function cupSVG(parts) {
  const layers = parts.filter((p) => p !== 'cream');
  const h = 30 / Math.max(1, layers.length);
  const fill = layers.map((p, i) => `<rect x="14" y="${54 - (i + 1) * h}" width="32" height="${h + 0.5}" fill="${ING[p].color}"/>`).join('');
  const cream = parts.includes('cream') ? `<path d="M14 22 Q14 14 22 15 Q24 8 30 9 Q36 8 38 15 Q46 14 46 22Z" fill="#fff" stroke="${OUT}" stroke-width="1.8"/>` : '';
  return `<svg viewBox="0 0 60 64" aria-hidden="true"><defs><clipPath id="cupclip"><path d="M12 22 H48 L44 56 Q30 60 16 56Z"/></clipPath></defs>
    <g clip-path="url(#cupclip)"><rect x="0" y="0" width="60" height="64" fill="#fff"/>${fill}</g>
    <path d="M12 22 H48 L44 56 Q30 60 16 56Z" fill="none" stroke="${OUT}" stroke-width="2.4" stroke-linejoin="round"/>
    <path d="M47 28 Q56 28 55 36 Q54 43 45 42" stroke="${OUT}" stroke-width="2.4" fill="none"/>
    ${cream}${parts.length ? '' : heart(30, 40, 12, '#ffc9d9')}</svg>`;
}

export function openCoffeeRush(onClose) {
  const api = shell('Coffee Rush', 'served', 'coffeeBest', onClose);
  const intro = () => card(api, `<h2>Coffee Rush</h2><div class="mg-cakes">${cupSVG(['espresso', 'milk', 'cream'])}${cupSVG(['strawberry', 'milk'])}${cupSVG(['matcha', 'milk'])}</div>
    <p>Cows are lining up at the espresso machine! Tap the ingredients in each order, then press Serve before the cow gets tired of waiting.</p>
    <p class="small">${playsLine('coffee')}</p>`, () => start());
  const start = () => {
    let served = 0;
    let left = COFFEE_SECS;
    let cup = [];
    let order = null;
    let patience = 0;
    api.setScore(0);
    api.field.innerHTML = `<div class="mg-timer"><div data-bar></div></div>
      <div class="cf-stage"><div class="cf-cow" data-cow></div><div class="cf-bubble" data-order></div></div>
      <div class="cf-patience"><div data-pat></div></div>
      <div class="cf-bar"><div class="cf-cup" data-cup></div>
        <div class="cf-btns"><button class="pill small" data-toss>Start over</button><button class="pill go" data-serve>Serve</button></div></div>
      <div class="cf-ings">${Object.entries(ING).map(([k, v]) => `<button class="cf-ing" data-ing="${k}">${v.icon}<span>${v.name}</span></button>`).join('')}</div>`;
    const $f = (q) => api.field.querySelector(q);
    const bar = $f('[data-bar]');
    const pat = $f('[data-pat]');
    const drawCup = () => { $f('[data-cup]').innerHTML = cupSVG(cup); };
    const newCow = () => {
      const pool = DRINKS.slice(0, Math.min(DRINKS.length, 3 + served));
      const d = pool[Math.floor(Math.random() * pool.length)];
      const cow = COWS[Math.floor(Math.random() * COWS.length)];
      order = d;
      patience = Math.max(8, 16 - served * 0.6);
      order.max = patience;
      cup = [];
      drawCup();
      $f('[data-cow]').innerHTML = cowSVG(cow, 'happy');
      $f('[data-cow]').className = 'cf-cow in';
      $f('[data-order]').innerHTML = `<b>${esc(d.name)}</b><div class="cf-recipe">${d.parts.map((p) => ING[p].icon).join('<i>+</i>')}</div>`;
    };
    const flash = (t) => { const f = document.createElement('div'); f.className = 'stack-flash'; f.textContent = t; api.field.appendChild(f); setTimeout(() => f.remove(), 800); };
    const same = (a, b) => a.length === b.length && [...a].sort().join() === [...b].sort().join();
    let over = false;
    const done = () => {
      if (over) return;
      over = true;
      api.timers.forEach(clearInterval);
      const r = reward('coffee', served * 2);
      api.setBest(G.state.games.coffeeBest || 0);
      setTimeout(() => card(api, `<h2>${served} ${served === 1 ? 'drink' : 'drinks'} served!</h2>
        ${r.best ? '<p><b>New best!</b></p>' : ''}${r.html}<p class="small">${playsLine('coffee')}</p>`, () => start(), 'Play again'), 500);
    };
    $f('.cf-ings').onclick = (e) => {
      const b = e.target.closest('[data-ing]');
      if (!b || over || cup.length >= 5) return;
      cup.push(b.dataset.ing);
      play('tap');
      drawCup();
    };
    $f('[data-toss]').onclick = () => { cup = []; drawCup(); };
    $f('[data-serve]').onclick = () => {
      if (over || !cup.length) return;
      if (same(cup, order.parts)) {
        served += 1;
        api.setScore(served);
        play('pat');
        flash(patience > order.max * 0.6 ? 'Speedy!' : 'Thank you!');
        newCow();
      } else {
        play('tap');
        flash('Oops, not quite!');
        cup = [];
        drawCup();
      }
    };
    newCow();
    api.timers.push(setInterval(() => {
      if (over) return;
      left -= 0.25;
      patience -= 0.25;
      bar.style.width = Math.max(0, (left / COFFEE_SECS) * 100) + '%';
      bar.classList.toggle('low', left < 10);
      pat.style.width = Math.max(0, (patience / order.max) * 100) + '%';
      if (patience <= 0) { flash('Moo... they left'); newCow(); }
      if (left <= 0) done();
    }, 250));
  };
  intro();
}

// ---------- the games menu ----------
export function openGames(onClose) {
  const row = (key, title, what, art, best) => {
    const left = key === 'stack' ? stackPlaysLeft() : playsLeftFor(key);
    return `<button class="game-card" data-game="${key}"><span class="game-art">${art}</span>
      <span class="game-txt"><b>${title}</b><small>${what}</small><small>Best: ${best || 0}</small></span>
      <span class="game-left ${left ? '' : 'none'}">${left ? `${left} reward ${left === 1 ? 'game' : 'games'}` : 'Just for fun'}</span></button>`;
  };
  const g = G.state.games;
  const m = openModal(`<h2>Games corner</h2><p class="hint">Each game gives hearts and coins for its first ${REWARDED_PLAYS} plays every day.</p>
    <div class="game-list">
      ${row('stack', 'Book Stack', 'Drop books into a tidy pile.', `<svg viewBox="0 0 24 24"><rect x="3" y="16" width="18" height="5" rx="1.5" fill="#9fd8c4" stroke="${OUT}" stroke-width="1.6"/><rect x="5" y="11" width="15" height="5" rx="1.5" fill="#ffd86b" stroke="${OUT}" stroke-width="1.6"/><rect x="4" y="6" width="14" height="5" rx="1.5" fill="#ff8fb1" stroke="${OUT}" stroke-width="1.6" transform="rotate(-6 11 8)"/></svg>`, g.stackBest)}
      ${row('match', 'Cake Match', 'Find the matching fruit cakes.', cakeSVG(CAKES[0]), g.matchBest)}
      ${row('coffee', 'Coffee Rush', 'Make drinks for thirsty cows.', cupSVG(['espresso', 'milk', 'cream']), g.coffeeBest)}
    </div><div class="btns"><button class="pill" data-x>Close</button></div>`, { onClose });
  const root = m;
  root.querySelector('[data-x]').onclick = () => closeModal();
  root.querySelectorAll('[data-game]').forEach((b) => {
    b.onclick = () => {
      closeModal();
      const k = b.dataset.game;
      if (k === 'stack') openBookStack(onClose);
      else if (k === 'match') openCakeMatch(onClose);
      else openCoffeeRush(onClose);
    };
  });
}
