// Book Stack: a mini game. A book slides back and forth; tap to drop it on the pile.
// Only the part that lands on the book below stays, so the pile gets narrower as it grows.
// Three games a day, each giving hearts and money. Beating your best score adds a little bonus.
import { G, earn, save, changed, dayKey, E } from './game.js?v=202612090149';
import { BOOKS } from './data.js?v=202612090149';
import { money, ico, esc, confetti } from './ui.js?v=202612090149';
import { play } from './audio.js?v=202612090149';
import { addHelp } from './gamehelp.js?v=202612090149';
const BLOCK_COLORS = ['#ff8fa3', '#ffd36e', '#9fdc8a', '#7cc8f0', '#b49af0', '#ffb36b'];

// Two versions of the game: Book Stack, and Block Tower (unlocked by the Toy Shelf).
const MODES = {
  books: { day: 'stackDay', plays: 'stackPlays', best: 'stackBest', title: 'Book Stack', unit: 'books', one: 'book', what: 'book', help: 'stack' },
  blocks: { day: 'blockDay', plays: 'blockPlays', best: 'blockBest', title: 'Block Tower', unit: 'blocks', one: 'block', what: 'toy block', help: 'stack' },
};
let M = MODES.books;

export const REWARDED_PLAYS = 3;
const BOOK_H = 28;

export function playsLeft(mode) {
  const m = mode ? MODES[mode] : M;
  const g = G.state.games;
  return g[m.day] === dayKey() ? Math.max(0, REWARDED_PLAYS - (g[m.plays] || 0)) : REWARDED_PLAYS;
}

// Bonus for a new best score: a few extra hearts and 25% more coins.
export const BEST_BONUS = { hearts: 3, moneyMult: 1.25 };

export function stackReward(score) {
  return { hearts: Math.min(12, Math.floor(score / 2)), money: Math.round(score * E.activeMoneyPerMinute(G.state) * 0.5) };
}

let game = null;

export function openBookStack(onClose, mode = 'books') {
  M = MODES[mode] || MODES.books;
  if (G.state.games[M.best] == null) G.state.games[M.best] = 0;
  const wrap = document.createElement('div');
  wrap.className = 'stack-wrap' + (M.unit === 'blocks' ? ' blocks' : '');
  wrap.innerHTML = `<div class="stack-top"><button class="pill small" id="stackClose">Close</button>
      <div class="stack-score"><span id="stackScore">0</span><small>${M.unit}</small></div>
      <div class="stack-best">Best<br><b id="stackBest">${G.state.games[M.best]}</b></div></div>
    <div class="stack-field" id="stackField"><div class="stack-pile" id="stackPile"></div><div class="stack-msg" id="stackMsg"></div></div>
    <div class="stack-foot" id="stackFoot"></div>`;
  document.body.appendChild(wrap);
  const close = () => { cancelAnimationFrame(game && game.raf); wrap.remove(); game = null; onClose && onClose(); };
  wrap.querySelector('#stackClose').onclick = close;
  showIntro(wrap, close);
  addHelp(wrap, 'stack');
}

function showIntro(wrap, close) {
  const left = playsLeft();
  wrap.querySelector('#stackMsg').innerHTML = `<div class="stack-card"><h2>${M.title}</h2>
    <p>Tap anywhere to drop the sliding ${M.what} onto the pile. Line it up neatly: any part that hangs over the edge falls off!</p>
    <p class="small">${left ? `${left} of ${REWARDED_PLAYS} daily games left. Beat your best for a bonus!` : `No daily games left. Come back tomorrow!`}</p>
    ${left ? '<button class="pill go big-go" id="stackGo">Start</button>' : '<button class="pill big-go" id="stackGo">Close</button>'}</div>`;
  wrap.querySelector('#stackFoot').textContent = '';
  wrap.querySelector('#stackGo').onclick = (e) => { e.stopPropagation(); if (left) start(wrap, close); else close(); };
}

function bookEl(b, i) {
  const book = BOOKS[i % BOOKS.length];
  const el = document.createElement('div');
  el.className = 'sbook';
  if (M.unit === 'blocks') {
    el.className = 'sbook sblock';
    el.style.background = BLOCK_COLORS[i % BLOCK_COLORS.length];
    el.style.width = b.w + 'px'; el.style.left = b.x + 'px'; el.style.bottom = i * BOOK_H + 'px';
    el.innerHTML = `<span>${'ABCDEFGHIJKLMNOPQRSTUVWXYZ'[i % 26]}</span>`;
    return el;
  }
  el.style.background = book.cover;
  el.style.width = b.w + 'px';
  el.style.left = b.x + 'px';
  el.style.bottom = i * BOOK_H + 'px';
  el.innerHTML = `<span>${esc(book.title)}</span>`;
  return el;
}

function start(wrap, close) {
  if (playsLeft() <= 0) { showIntro(wrap, close); return; }
  // The game counts as soon as it starts, so closing early doesn't give extra tries.
  const g0 = G.state.games;
  if (g0[M.day] !== dayKey()) { g0[M.day] = dayKey(); g0[M.plays] = 0; }
  g0[M.plays] += 1;
  save();
  const field = wrap.querySelector('#stackField');
  const pile = wrap.querySelector('#stackPile');
  wrap.querySelector('#stackMsg').innerHTML = '';
  pile.innerHTML = '';
  pile.style.transform = '';
  const W = field.clientWidth;
  const base = { x: W * 0.2, w: W * 0.6 };
  const stack = [base];
  pile.appendChild(bookEl(base, 0));
  game = { stack, W, x: 0, dir: 1, mover: null, over: false, raf: 0, last: performance.now(), score: 0 };
  newMover(pile);
  const tap = (e) => {
    if (!game || game.over || e.target.closest('button')) return;
    e.preventDefault();
    drop(wrap, pile, close);
  };
  field.onpointerdown = tap;
  const loop = (t) => {
    if (!game) return;
    const dt = Math.min(0.05, (t - game.last) / 1000);
    game.last = t;
    if (!game.over && game.mover) {
      const speed = 130 + game.score * 11;
      game.x += game.dir * speed * dt;
      const maxX = game.W - game.mw;
      if (game.x > maxX) { game.x = maxX; game.dir = -1; }
      if (game.x < 0) { game.x = 0; game.dir = 1; }
      game.mover.style.left = game.x + 'px';
    }
    game.raf = requestAnimationFrame(loop);
  };
  game.raf = requestAnimationFrame(loop);
}

function newMover(pile) {
  const top = game.stack[game.stack.length - 1];
  game.mw = top.w;
  game.dir = game.stack.length % 2 ? 1 : -1;
  game.x = game.dir === 1 ? 0 : game.W - top.w;
  game.mover = bookEl({ x: game.x, w: top.w }, game.stack.length);
  game.mover.classList.add('moving');
  pile.appendChild(game.mover);
  // Keep the top of the pile in view.
  const lift = Math.max(0, (game.stack.length - 6) * BOOK_H);
  pile.style.transform = `translateY(${lift}px)`;
}

function drop(wrap, pile, close) {
  const top = game.stack[game.stack.length - 1];
  let x = game.x;
  let w = game.mw;
  const left = Math.max(x, top.x);
  const right = Math.min(x + w, top.x + top.w);
  const overlap = right - left;
  const el = game.mover;
  el.classList.remove('moving');
  if (overlap < 6) {
    el.classList.add('falling');
    play('tap');
    return finish(wrap, close);
  }
  let perfect = false;
  if (Math.abs(x - top.x) < 5) { perfect = true; x = top.x; w = top.w; }
  else {
    // The overhanging bit tumbles away.
    const cut = document.createElement('div');
    cut.className = 'sbook cut falling';
    cut.style.background = el.style.background;
    cut.style.bottom = el.style.bottom;
    cut.style.width = (w - overlap) + 'px';
    cut.style.left = (x < top.x ? x : right) + 'px';
    pile.appendChild(cut);
    setTimeout(() => cut.remove(), 900);
    x = left; w = overlap;
  }
  el.style.left = x + 'px';
  el.style.width = w + 'px';
  game.stack.push({ x, w });
  game.score += 1;
  wrap.querySelector('#stackScore').textContent = game.score;
  play(perfect ? 'yay' : 'pat');
  if (perfect) flash(wrap, 'Perfect!');
  newMover(pile);
}

function flash(wrap, text) {
  const f = document.createElement('div');
  f.className = 'stack-flash';
  f.textContent = text;
  wrap.querySelector('#stackField').appendChild(f);
  setTimeout(() => f.remove(), 800);
}

function finish(wrap, close) {
  game.over = true;
  const s = G.state;
  const g = s.games;
  const score = game.score;
  const best = score > g[M.best] && g[M.best] > 0;
  if (score > g[M.best]) g[M.best] = score;
  let rewardHTML = '';
  if (score > 0) {
    const r = stackReward(score);
    if (best) { r.hearts += BEST_BONUS.hearts; r.money = Math.round(r.money * BEST_BONUS.moneyMult); }
    earn(r.money);
    s.hearts += r.hearts;
    rewardHTML = `<div class="big-reward"><span>${ico('coin')} ${money(r.money)}</span><span>${ico('heart')} ${r.hearts}</span></div>${best ? `<p class="small">Includes your new-best bonus: +${BEST_BONUS.hearts} hearts and 25% more coins!</p>` : ''}`;
    if (score >= 10 || best) confetti(40);
  }
  save();
  changed('money');
  wrap.querySelector('#stackBest').textContent = g[M.best];
  setTimeout(() => {
    if (!wrap.isConnected) return;
    wrap.querySelector('#stackMsg').innerHTML = `<div class="stack-card"><h2>${score} ${score === 1 ? M.one : M.unit}!</h2>
      ${best && score > 0 ? '<p><b>New best!</b></p>' : ''}${rewardHTML}
      <p class="small">${playsLeft() ? `${playsLeft()} daily ${playsLeft() === 1 ? 'game' : 'games'} left.` : 'That was your last daily game. Come back tomorrow!'}</p>
      <div class="btns"><button class="pill" id="stackDone">Close</button>${playsLeft() ? '<button class="pill go" id="stackAgain">Play again</button>' : ''}</div></div>`;
    if (wrap.querySelector('#stackAgain')) wrap.querySelector('#stackAgain').onclick = (e) => { e.stopPropagation(); start(wrap, close); };
    wrap.querySelector('#stackDone').onclick = close;
  }, 700);
}
