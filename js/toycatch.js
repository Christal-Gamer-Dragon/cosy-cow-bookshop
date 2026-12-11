// Toy Catch: a mini game for the Toy Shelf. Tinker tips toys off the top shelf and they tumble down.
// Slide the toy chest left and right to catch them. A toy that hits the floor costs one of your three
// hearts. Golden stars are worth 3, and dust bunnies are not toys: catch one and you lose a heart too.
// Things fall faster and more often as you go. Three games a day, each giving hearts and money.
// It uses the old Block Tower's daily games (blockDay, blockPlays) and keeps its own best score.
import { G, earn, save, changed, dayKey } from './game.js?v=202612111730';
import { money, ico, confetti } from './ui.js?v=202612111730';
import { play } from './audio.js?v=202612111730';
import { addHelp } from './gamehelp.js?v=202612111730';
import { cowSVG } from './art.js?v=202612111730';
import { toySVG, TINKER } from './toystore.js?v=202612111730';
import { stackReward, BEST_BONUS, REWARDED_PLAYS } from './bookstack.js?v=202612111730';

const KEY = { day: 'blockDay', plays: 'blockPlays', best: 'catchBest' };
const LIVES = 3;
// A good game catches about two and a half times as many toys as Book Stack stacks books, so the
// rewards count every two and a half points as one book.
export const POINTS_PER_BOOK = 2.5;
const TOY_IDS = ['ball', 'duck', 'blocks', 'teddy', 'top', 'kite', 'train', 'jack', 'plush', 'rocket'];
const O = '#6b4a3f';

export function catchPlaysLeft() {
  const g = G.state.games;
  return g[KEY.day] === dayKey() ? Math.max(0, REWARDED_PLAYS - (g[KEY.plays] || 0)) : REWARDED_PLAYS;
}
export const catchReward = (score) => stackReward(Math.round(score / POINTS_PER_BOOK));

const CHEST = `<svg viewBox="0 0 100 56" aria-hidden="true"><path d="M6 14 H94 L88 52 Q87 54 84 54 H16 Q13 54 12 52Z" fill="#ffb3c7" stroke="${O}" stroke-width="3" stroke-linejoin="round"/>
  <path d="M9 30 H91" stroke="${O}" stroke-width="2.4"/><path d="M4 8 H96 V16 H4Z" fill="#ff8fb1" stroke="${O}" stroke-width="3" stroke-linejoin="round"/>
  <rect x="42" y="24" width="16" height="12" rx="3" fill="#ffd36e" stroke="${O}" stroke-width="2.2"/>
  <circle cx="26" cy="42" r="4" fill="#fff" opacity=".7"/><circle cx="74" cy="42" r="4" fill="#fff" opacity=".7"/></svg>`;
const STAR = `<svg viewBox="0 0 40 40" class="toy-art"><path d="M20 3 L25 15 L38 15 L27.5 23 L31.5 36 L20 28 L8.5 36 L12.5 23 L2 15 L15 15Z" fill="#ffd84a" stroke="${O}" stroke-width="2.4" stroke-linejoin="round"/><path d="M15 17 L19 17" stroke="#fff" stroke-width="2.4" stroke-linecap="round"/></svg>`;
const BUNNY = `<svg viewBox="0 0 40 40" class="toy-art"><path d="M13 12 Q11 2 15 3 Q18 4 17 12 M23 12 Q22 3 26 3 Q29 4 27 12" fill="#d8d2cc" stroke="${O}" stroke-width="2" stroke-linejoin="round"/>
  <path d="M6 26 Q4 16 12 13 Q15 9 20 11 Q26 9 29 13 Q37 16 34 26 Q36 34 26 35 Q20 38 14 35 Q4 34 6 26Z" fill="#cfc8c2" stroke="${O}" stroke-width="2.2" stroke-linejoin="round"/>
  <circle cx="15" cy="23" r="1.8" fill="${O}"/><circle cx="25" cy="23" r="1.8" fill="${O}"/><path d="M17 29 Q20 27 23 29" stroke="${O}" stroke-width="1.6" fill="none" stroke-linecap="round"/></svg>`;
const inner = (svg) => svg.replace(/^<svg[^>]*>|<\/svg>$/g, '');

let game = null;

export function openToyCatch(onClose) {
  const g = G.state.games;
  if (g[KEY.best] == null) g[KEY.best] = 0;
  const wrap = document.createElement('div');
  wrap.className = 'stack-wrap toycatch';
  wrap.innerHTML = `<div class="stack-top"><button class="pill small" id="stackClose">Close</button>
      <div class="stack-score"><span id="tcScore">0</span><small>toys</small></div>
      <div class="stack-best">Best<br><b id="tcBest">${g[KEY.best]}</b></div></div>
    <div class="stack-field tc-field" id="tcField">
      <div class="tc-shelf"><svg viewBox="0 0 100 112" class="tc-tinker" aria-hidden="true">${inner(cowSVG(TINKER, 'happy'))}</svg></div>
      <div class="tc-lives" id="tcLives"></div>
      <div class="tc-chest" id="tcChest">${CHEST}</div>
      <div class="stack-msg" id="tcMsg"></div></div>
    <div class="stack-foot"></div>`;
  document.body.appendChild(wrap);
  const close = () => { stop(); wrap.remove(); onClose && onClose(); };
  wrap.querySelector('#stackClose').onclick = close;
  intro(wrap, close);
  addHelp(wrap, 'catch');
  return wrap;
}

function stop() {
  if (!game) return;
  cancelAnimationFrame(game.raf);
  window.removeEventListener('keydown', game.key);
  game = null;
}

function intro(wrap, close) {
  const left = catchPlaysLeft();
  wrap.querySelector('#tcMsg').innerHTML = `<div class="stack-card"><h2>Toy Catch</h2>
    <p>Tinker is tidying the top shelf and the toys are tumbling down! Slide the toy chest to catch them.</p>
    <p class="small">⭐ Stars are worth 3. Leave the dust bunnies alone! Every toy that hits the floor costs a heart.</p>
    <p class="small">${left ? `${left} of ${REWARDED_PLAYS} daily games left. Beat your best for a bonus!` : 'No daily games left. Come back tomorrow!'}</p>
    ${left ? '<button class="pill go big-go" id="tcGo">Start</button>' : '<button class="pill big-go" id="tcGo">Close</button>'}</div>`;
  wrap.querySelector('#tcGo').onclick = (e) => { e.stopPropagation(); if (left) start(wrap, close); else close(); };
}

const livesHTML = (n) => Array.from({ length: LIVES }, (_, i) => `<span class="${i < n ? '' : 'gone'}">${ico('heart')}</span>`).join('');

function start(wrap, close) {
  if (catchPlaysLeft() <= 0) { intro(wrap, close); return; }
  stop();
  // The game counts as soon as it starts, so closing early doesn't give extra tries.
  const g0 = G.state.games;
  if (g0[KEY.day] !== dayKey()) { g0[KEY.day] = dayKey(); g0[KEY.plays] = 0; }
  g0[KEY.plays] = (g0[KEY.plays] || 0) + 1;
  save();
  const field = wrap.querySelector('#tcField');
  field.querySelectorAll('.tc-item, .tc-pop').forEach((x) => x.remove());
  wrap.querySelector('#tcMsg').innerHTML = '';
  wrap.querySelector('#tcScore').textContent = '0';
  const W = field.clientWidth || 360; const H = field.clientHeight || 600;
  const chest = wrap.querySelector('#tcChest');
  const cw = Math.max(70, W * 0.26);
  chest.style.width = cw + 'px';
  game = { W, H, cw, x: W / 2, tx: W / 2, items: [], next: 0.6, t: 0, score: 0, caught: 0, lives: LIVES, over: false, raf: 0, last: performance.now(), wrap, close, field, chest, streak: 0 };
  wrap.querySelector('#tcLives').innerHTML = livesHTML(LIVES);
  const aim = (e) => { if (!game || game.over) return; const r = field.getBoundingClientRect(); game.tx = (e.clientX - r.left) || game.tx; };
  field.onpointerdown = (e) => { if (e.target.closest('button')) return; e.preventDefault(); aim(e); };
  field.onpointermove = aim;
  game.key = (e) => { if (!game || game.over) return; if (e.key === 'ArrowLeft') game.tx -= W * 0.12; if (e.key === 'ArrowRight') game.tx += W * 0.12; };
  window.addEventListener('keydown', game.key);
  placeChest();
  const loop = (t) => {
    if (!game) return;
    const dt = Math.min(0.05, (t - game.last) / 1000);
    game.last = t;
    if (!game.over) step(dt);
    game.raf = requestAnimationFrame(loop);
  };
  game.raf = requestAnimationFrame(loop);
}

function placeChest() {
  const c = game;
  c.x = Math.max(c.cw / 2, Math.min(c.W - c.cw / 2, c.x));
  c.chest.style.left = (c.x - c.cw / 2) + 'px';
}

// How hard it is right now: things come faster and more often as you catch more.
export const spawnGap = (caught) => Math.max(0.42, 1.05 - caught * 0.012);
export const fallSpeed = (caught) => Math.min(0.85, 0.3 + caught * 0.006);

function spawn() {
  const c = game;
  const roll = Math.random();
  const kind = c.caught >= 5 && roll < 0.12 ? 'bunny' : roll > 0.95 ? 'star' : 'toy';
  const size = Math.max(40, c.W * 0.13);
  const el = document.createElement('div');
  el.className = `tc-item tc-${kind}`;
  el.style.width = size + 'px'; el.style.height = size + 'px';
  el.innerHTML = kind === 'star' ? STAR : kind === 'bunny' ? BUNNY : toySVG(TOY_IDS[Math.floor(Math.random() * Math.min(TOY_IDS.length, 4 + Math.floor(c.caught / 6)))]);
  const x = size / 2 + Math.random() * (c.W - size);
  const it = { el, kind, x, y: c.H * 0.12, size, spin: (Math.random() - 0.5) * 220, rot: 0, vx: (Math.random() - 0.5) * c.W * 0.04 };
  c.field.insertBefore(el, c.field.querySelector('#tcMsg'));
  c.items.push(it);
  draw(it);
}
const draw = (it) => { it.el.style.transform = `translate(${it.x - it.size / 2}px, ${it.y - it.size / 2}px) rotate(${it.rot}deg)`; };

function step(dt) {
  const c = game;
  // The chest glides toward your finger.
  c.x += (c.tx - c.x) * Math.min(1, dt * 14);
  placeChest();
  c.next -= dt;
  if (c.next <= 0) { spawn(); c.next = spawnGap(c.caught) * (0.75 + Math.random() * 0.5); }
  const v = fallSpeed(c.caught) * c.H;
  const lip = c.H - c.chest.offsetHeight * 0.9 - c.H * 0.03;
  for (const it of [...c.items]) {
    it.y += v * dt; it.rot += it.spin * dt; it.x = Math.max(it.size / 2, Math.min(c.W - it.size / 2, it.x + it.vx * dt));
    draw(it);
    if (it.y >= lip && it.y < lip + it.size * 0.6 && Math.abs(it.x - c.x) < c.cw / 2 + it.size * 0.15) { caught(it); continue; }
    if (it.y > c.H + it.size) missed(it);
  }
}

function remove(it) { game.items = game.items.filter((x) => x !== it); it.el.remove(); }
function pop(text, x, y, cls = '') {
  const f = document.createElement('div');
  f.className = `tc-pop ${cls}`; f.textContent = text;
  f.style.left = x + 'px'; f.style.top = y + 'px';
  game.field.appendChild(f); setTimeout(() => f.remove(), 800);
}

function caught(it) {
  const c = game;
  remove(it);
  c.chest.classList.remove('bump'); void c.chest.offsetWidth; c.chest.classList.add('bump');
  if (it.kind === 'bunny') { pop('Achoo!', it.x, it.y - 30, 'bad'); play('tap'); loseLife(); return; }
  const pts = it.kind === 'star' ? 3 : 1;
  c.score += pts; c.caught += 1; c.streak += 1;
  c.wrap.querySelector('#tcScore').textContent = c.score;
  pop(`+${pts}`, it.x, it.y - 30, it.kind === 'star' ? 'star' : '');
  play(it.kind === 'star' ? 'yay' : 'pat');
  if (c.streak && c.streak % 15 === 0) pop('Super tidy!', c.W / 2, c.H * 0.35, 'big');
}

function missed(it) {
  remove(it);
  if (it.kind !== 'toy') return;
  pop('Oops!', it.x, game.H - 40, 'bad');
  play('tap');
  loseLife();
}

function loseLife() {
  const c = game;
  c.lives -= 1; c.streak = 0;
  c.wrap.querySelector('#tcLives').innerHTML = livesHTML(c.lives);
  if (c.lives <= 0) finish();
}

function finish() {
  const c = game; c.over = true;
  for (const it of [...c.items]) it.el.classList.add('tc-fade');
  const s = G.state; const g = s.games;
  const score = c.score;
  const best = score > (g[KEY.best] || 0) && g[KEY.best] > 0;
  if (score > (g[KEY.best] || 0)) g[KEY.best] = score;
  let rewardHTML = '';
  if (score > 0) {
    const r = catchReward(score);
    if (best) { r.hearts += BEST_BONUS.hearts; r.money = Math.round(r.money * BEST_BONUS.moneyMult); }
    earn(r.money); s.hearts += r.hearts;
    c.reward = r;
    rewardHTML = `<div class="big-reward"><span>${ico('coin')} ${money(r.money)}</span><span>${ico('heart')} ${r.hearts}</span></div>${best ? `<p class="small">Includes your new-best bonus: +${BEST_BONUS.hearts} hearts and 25% more coins!</p>` : ''}`;
    if (score >= 25 || best) confetti(40);
  }
  save(); changed('money');
  const { wrap, close } = c;
  wrap.querySelector('#tcBest').textContent = g[KEY.best];
  setTimeout(() => {
    if (!wrap.isConnected) return;
    const left = catchPlaysLeft();
    wrap.querySelector('#tcMsg').innerHTML = `<div class="stack-card"><h2>${score} ${score === 1 ? 'toy' : 'toys'}!</h2>
      ${best ? '<p><b>New best!</b></p>' : ''}${rewardHTML}
      <p class="small">${left ? `${left} daily ${left === 1 ? 'game' : 'games'} left.` : 'That was your last daily game. Come back tomorrow!'}</p>
      <div class="btns"><button class="pill" id="tcDone">Close</button>${left ? '<button class="pill go" id="tcAgain">Play again</button>' : ''}</div></div>`;
    if (wrap.querySelector('#tcAgain')) wrap.querySelector('#tcAgain').onclick = (e) => { e.stopPropagation(); start(wrap, close); };
    wrap.querySelector('#tcDone').onclick = close;
  }, 700);
}

// For tests: the running game.
export const _game = () => game;
