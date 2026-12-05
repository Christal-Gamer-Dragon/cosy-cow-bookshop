// The games corner: Book Stack plus Cake Match, Coffee Rush and Shelf Sort.
// Each game has a few daily games (3, or 25 for Cake Match) that give hearts and money. Then it's back tomorrow.
import { G, earn, save, changed, dayKey, E } from './game.js?v=202612051627';
import { COWS, SHELVES } from './data.js?v=202612051627';
import { cowSVG } from './art.js?v=202612051627';
import { heart } from './cowstyles.js?v=202612051627';
import { money, ico, esc, confetti, openModal, closeModal } from './ui.js?v=202612051627';
import { play } from './audio.js?v=202612051627';
import { openBookStack, playsLeft as stackPlaysLeft, REWARDED_PLAYS } from './bookstack.js?v=202612051627';

const OUT = '#6b4a3f';

// ---------- daily plays ----------
// Reward games per day. Cake Match has lots of levels, so it allows more (each pays less).
const CAPS = { match: 25 };
export const capFor = (key) => CAPS[key] || REWARDED_PLAYS;
export function playsLeftFor(key) {
  const g = G.state.games;
  const cap = capFor(key);
  return g[key + 'Day'] === dayKey() ? Math.max(0, cap - (g[key + 'Plays'] || 0)) : cap;
}

export function totalPlaysLeft() {
  return stackPlaysLeft() + playsLeftFor('match') + playsLeftFor('coffee') + playsLeftFor('sort');
}

// score is on the same scale as Book Stack (about 10 to 25 for a good game).
function reward(key, score, mult = 1) {
  const s = G.state;
  const g = s.games;
  const best = score > (g[key + 'Best'] || 0);
  if (best) g[key + 'Best'] = score;
  let html = '';
  // The daily game was already counted when it started (see usePlay).
  if (score > 0) {
    const r = { hearts: Math.max(1, Math.round(Math.min(12, Math.floor(score / 2)) * mult)), money: Math.round(score * E.activeMoneyPerMinute(s) * 0.5 * mult) };
    earn(r.money);
    s.hearts += r.hearts;
    html = `<div class="big-reward"><span>${ico('coin')} ${money(r.money)}</span><span>${ico('heart')} ${r.hearts}</span></div>`;
    if (score >= 14) confetti(40);
  }
  save();
  changed('money');
  return { best, html };
}

// Uses up one of today's games as it starts, so closing early doesn't give extra tries.
// With none left, it shows a "come back tomorrow" card instead and returns false.
function usePlay(api, key) {
  const g = G.state.games;
  if (playsLeftFor(key) <= 0) {
    api.msg.innerHTML = `<div class="stack-card"><h2>All done for today!</h2><p>You've played all ${capFor(key)} of today's games. Come back tomorrow for more!</p><div class="btns"><button class="pill go" data-done>Close</button></div></div>`;
    api.msg.querySelector('[data-done]').onclick = api.close;
    return false;
  }
  if (g[key + 'Day'] !== dayKey()) { g[key + 'Day'] = dayKey(); g[key + 'Plays'] = 0; }
  g[key + 'Plays'] += 1;
  save();
  return true;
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
  return left ? `${left} of ${capFor(key)} daily games left.` : 'No daily games left. Come back tomorrow!';
}

// ---------- Cake Match ----------
export const CAKES = [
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

// Cake Match is a swap-and-match puzzle with levels. Swap two cakes next to each other to line up
// three or more of the same cake. Four in a line makes a cream-stripe cake, an L or T shape makes a
// cherry bomb cake, and five in a line makes a sprinkle donut that clears every cake of one kind.
const COLS = 7;
const ROWS = 8;

// 30 original levels. Some just need points; the rest ask you to collect certain cakes.
export const LEVELS = Array.from({ length: 30 }, (_, k) => {
  const i = k + 1;
  const types = i < 4 ? 4 : i < 11 ? 5 : 6;
  if (i % 3 === 1) {
    const score = 700 + i * 140;
    return { n: i, types, moves: Math.max(14, 20 - Math.floor(i / 6)), score, collect: [], stars: [score, Math.round(score * 1.45), Math.round(score * 2)] };
  }
  const goals = i < 8 ? 1 : i < 18 ? 2 : 3;
  const collect = Array.from({ length: goals }, (_, g) => ({ t: (i * 2 + g * 3) % types, n: 10 + Math.floor(i * 0.9) + g * 2 }));
  const base = collect.reduce((a, c) => a + c.n, 0) * 22;
  return { n: i, types, moves: Math.max(15, 16 + goals * 4 - Math.floor(i / 6)), score: 0, collect, stars: [0, Math.round(base * 1.3), Math.round(base * 1.9)] };
});


// Match pieces: each fruit treat has its own colour AND its own shape, so they are easy to tell apart.
const S = `stroke="${OUT}" stroke-width="2.2" stroke-linejoin="round"`;
export const TREATS = [
  { name: 'strawberry slice', svg: `<path d="M8 44 L30 10 L52 44 Q30 52 8 44Z" fill="#ffc9d9" ${S}/><path d="M12 38 Q30 44 48 38" stroke="#fff" stroke-width="4" fill="none"/><path d="M30 6 C24 6 23 13 30 18 C37 13 36 6 30 6Z" fill="#ff4d6d" ${S}/><path d="M27 6 L30 3 L33 6Z" fill="#6cc46c"/>` },
  { name: 'blueberry cupcake', svg: `<path d="M14 32 H46 L41 52 H19Z" fill="#fff3d6" ${S}/><path d="M20 34 V50 M27 34 V51 M34 34 V51 M41 34 V50" stroke="#e8c98f" stroke-width="2"/><path d="M10 34 Q8 22 20 20 Q22 8 32 10 Q44 10 44 20 Q54 24 50 34Z" fill="#7d93e8" ${S}/><circle cx="24" cy="22" r="3.2" fill="#3b4aa0"/><circle cx="36" cy="18" r="3.2" fill="#3b4aa0"/><circle cx="40" cy="28" r="3" fill="#3b4aa0"/>` },
  { name: 'lemon tart', svg: `<ellipse cx="30" cy="38" rx="24" ry="13" fill="#e8b27a" ${S}/><ellipse cx="30" cy="34" rx="19" ry="9" fill="#ffe24a" ${S}/><path d="M18 33 A12 6 0 0 1 42 33" stroke="#fff6a8" stroke-width="3" fill="none"/><circle cx="30" cy="24" r="6" fill="#fff" ${S}/><path d="M30 18 V30 M24 24 H36" stroke="#ffe24a" stroke-width="1.5"/>` },
  { name: 'kiwi macaron', svg: `<path d="M8 26 Q8 12 30 12 Q52 12 52 26Z" fill="#8fd16f" ${S}/><rect x="9" y="26" width="42" height="8" rx="4" fill="#fff6e6" ${S}/><path d="M8 34 Q8 48 30 48 Q52 48 52 34Z" fill="#8fd16f" ${S}/><circle cx="22" cy="30" r="1.3" fill="${OUT}"/><circle cx="30" cy="30" r="1.3" fill="${OUT}"/><circle cx="38" cy="30" r="1.3" fill="${OUT}"/>` },
  { name: 'peach pudding', svg: `<ellipse cx="30" cy="50" rx="22" ry="4" fill="#fff" ${S}/><path d="M12 48 Q10 20 30 18 Q50 20 48 48Z" fill="#ffa86b" ${S}/><path d="M16 30 Q30 36 44 30" stroke="#ffd0a8" stroke-width="3" fill="none"/><circle cx="30" cy="14" r="7" fill="#ffb38f" ${S}/><path d="M30 7 C34 2 40 4 38 6Z" fill="#6cc46c" ${S}/>` },
  { name: 'grape roll', svg: `<circle cx="30" cy="31" r="21" fill="#b48ae6" ${S}/><path d="M30 31 m0 -4 a4 4 0 1 1 -4 4 a8 8 0 1 1 8 8 a12 12 0 1 1 -12 -12 a16 16 0 1 1 16 16" stroke="#fff" stroke-width="3.2" fill="none" stroke-linecap="round"/>` },
];
const treatSVG = (t) => `<svg viewBox="0 0 60 60" aria-hidden="true">${TREATS[t].svg}</svg>`;

function donutSVG() {
  const sprinkles = [[18, 20, '#ff5c7a', 20], [40, 18, '#7fd3ff', -30], [46, 34, '#ffd86b', 60], [14, 38, '#9fd88a', -10], [30, 46, '#b79ad6', 40], [24, 12, '#ffd86b', 80], [44, 46, '#ff8fb1', -60]];
  return `<svg viewBox="0 0 60 60" aria-hidden="true"><circle cx="30" cy="31" r="24" fill="#e8b27a" stroke="${OUT}" stroke-width="2.2"/>
    <path d="M30 9 C44 9 52 18 52 29 C52 33 48 32 47 36 C45 41 40 37 37 42 C34 47 28 42 24 45 C19 48 16 42 12 40 C8 38 8 33 8 29 C8 18 16 9 30 9Z" fill="#ff9fc0" stroke="${OUT}" stroke-width="2"/>
    <circle cx="30" cy="30" r="7" fill="#fff6ee" stroke="${OUT}" stroke-width="2"/>
    ${sprinkles.map(([x, y, c, r]) => `<rect x="${x - 3}" y="${y - 1.2}" width="6" height="2.4" rx="1.2" fill="${c}" transform="rotate(${r} ${x} ${y})"/>`).join('')}</svg>`;
}

function pieceHTML(p) {
  if (p.sp === 'rainbow') return donutSVG();
  const extra = p.sp === 'row' ? `<span class="m3-stripe row"></span>` : p.sp === 'col' ? `<span class="m3-stripe col"></span>` : p.sp === 'bomb' ? `<span class="m3-bomb"></span>` : '';
  return treatSVG(p.t) + extra;
}

export function openCakeMatch(onClose) {
  const api = shell('Cake Match', 'points', 'matchBest', onClose);
  const g = G.state.games;
  if (!g.matchLevel) g.matchLevel = 1;
  if (!g.matchStars) g.matchStars = {};
  api.wrap.querySelector('.stack-best').innerHTML = `Level<br><b data-best>${g.matchLevel}</b>`;

  const map = () => {
    const top = Math.min(g.matchLevel, LEVELS.length);
    card(api, `<h2>Cake Match</h2><div class="mg-cakes">${[0, 1, 2, 3].map(treatSVG).join('')}${donutSVG()}</div>
      <p>Swap two cakes next to each other to make a line of three or more. Make four in a line, an L shape or five in a line for special cakes!</p>
      <div class="m3-map">${LEVELS.map((L) => {
        const st = g.matchStars[L.n] || 0;
        const open = L.n <= top;
        return `<button class="m3-lvl ${open ? '' : 'locked'} ${L.n === top ? 'next' : ''}" data-lvl="${L.n}" ${open ? '' : 'disabled'}><b>${L.n}</b><span>${open ? '★'.repeat(st) + '☆'.repeat(3 - st) : '🔒'}</span></button>`;
      }).join('')}</div>
      <p class="small">${playsLine('match')}</p>`, () => play_(top), `Play level ${top}`);
    api.msg.querySelectorAll('[data-lvl]').forEach((b) => { b.onclick = (e) => { e.stopPropagation(); api.msg.innerHTML = ''; play_(+b.dataset.lvl); }; });
    const nx = api.msg.querySelector('.m3-lvl.next');
    if (nx) nx.scrollIntoView({ block: 'center' });
  };

  const play_ = (n) => {
    if (!usePlay(api, 'match')) return;
    const L = LEVELS[n - 1];
    let score = 0;
    let moves = L.moves;
    let busy = false;
    let over = false;
    let uid = 0;
    const need = L.collect.map((c) => ({ ...c, got: 0 }));
    api.setScore(0);
    api.field.innerHTML = `<div class="m3-goals"><div class="m3-moves"><b data-moves>${moves}</b><small>moves</small></div>
        <div class="m3-need" data-need></div><div class="m3-lv">Level ${n}</div></div>
      <div class="m3-starbar"><div data-sb></div>${[1, 2].map((k) => `<i style="left:${(L.stars[k] / L.stars[2]) * 100}%"></i>`).join('')}</div>
      <div class="m3-board" data-board></div>`;
    const boardEl = api.field.querySelector('[data-board]');
    const size = Math.floor(Math.min(api.field.clientWidth - 30, (api.field.clientHeight - 120) * (COLS / ROWS)) / COLS);
    boardEl.style.width = size * COLS + 'px';
    boardEl.style.height = size * ROWS + 'px';
    boardEl.style.setProperty('--s', size + 'px');
    const grid = Array.from({ length: ROWS }, () => Array(COLS).fill(null));

    const drawNeed = () => {
      api.field.querySelector('[data-need]').innerHTML = need.length
        ? need.map((c) => `<span class="${c.got >= c.n ? 'done' : ''}">${treatSVG(c.t)}<b>${c.got >= c.n ? '✓' : c.n - c.got}</b></span>`).join('')
        : `<span class="pts">Get <b>${L.score.toLocaleString()}</b> points</span>`;
      api.field.querySelector('[data-moves]').textContent = moves;
      api.field.querySelector('[data-sb]').style.width = Math.min(100, (score / L.stars[2]) * 100) + '%';
      api.setScore(score.toLocaleString());
    };

    const place = (p, r, c) => { p.r = r; p.c = c; p.el.style.transform = `translate(${c * size}px, ${r * size}px)`; };
    const make = (r, c, t, sp = null, fromRow = r) => {
      const el = document.createElement('div');
      el.className = 'm3-piece';
      const p = { id: ++uid, t, sp, el, r, c };
      el.innerHTML = pieceHTML(p);
      el.style.transform = `translate(${c * size}px, ${fromRow * size}px)`;
      boardEl.appendChild(el);
      grid[r][c] = p;
      return p;
    };
    const rnd = () => Math.floor(Math.random() * L.types);
    // Fill without any ready-made lines.
    for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) {
      let t;
      do { t = rnd(); } while ((c >= 2 && grid[r][c - 1].t === t && grid[r][c - 2].t === t) || (r >= 2 && grid[r - 1][c].t === t && grid[r - 2][c].t === t));
      make(r, c, t);
    }
    requestAnimationFrame(() => grid.flat().forEach((p) => place(p, p.r, p.c)));
    drawNeed();

    const same = (a, b) => a && b && a.sp !== 'rainbow' && b.sp !== 'rainbow' && a.t === b.t;
    const findRuns = () => {
      const runs = [];
      for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS;) {
        let e = c + 1; while (e < COLS && same(grid[r][c], grid[r][e])) e++;
        if (e - c >= 3) runs.push({ dir: 'row', cells: Array.from({ length: e - c }, (_, k) => grid[r][c + k]) });
        c = e;
      }
      for (let c = 0; c < COLS; c++) for (let r = 0; r < ROWS;) {
        let e = r + 1; while (e < ROWS && same(grid[r][c], grid[e][c])) e++;
        if (e - r >= 3) runs.push({ dir: 'col', cells: Array.from({ length: e - r }, (_, k) => grid[r + k][c]) });
        r = e;
      }
      return runs;
    };
    const hasMove = () => {
      for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) {
        if (grid[r][c].sp) return true;
        for (const [dr, dc] of [[0, 1], [1, 0]]) {
          const r2 = r + dr; const c2 = c + dc;
          if (r2 >= ROWS || c2 >= COLS) continue;
          swapCells(grid[r][c], grid[r2][c2], false);
          const ok = findRuns().length > 0;
          swapCells(grid[r][c], grid[r2][c2], false);
          if (ok) return true;
        }
      }
      return false;
    };
    const swapCells = (a, b, move = true) => {
      const ar = a.r; const ac = a.c;
      grid[b.r][b.c] = a; grid[ar][ac] = b;
      if (move) { place(a, b.r, b.c); place(b, ar, ac); } else { a.r = b.r; a.c = b.c; b.r = ar; b.c = ac; }
    };
    const wait = (ms) => new Promise((res) => setTimeout(res, ms));

    // Clear a set of pieces, setting off any special cakes caught in it.
    const blast = async (set, mult) => {
      const queue = [...set];
      const all = new Set(set);
      const addCell = (r, c) => { if (r >= 0 && r < ROWS && c >= 0 && c < COLS && grid[r][c] && !all.has(grid[r][c])) { all.add(grid[r][c]); queue.push(grid[r][c]); } };
      while (queue.length) {
        const p = queue.shift();
        if (p.sp === 'row') for (let c = 0; c < COLS; c++) addCell(p.r, c);
        if (p.sp === 'col') for (let r = 0; r < ROWS; r++) addCell(r, p.c);
        if (p.sp === 'bomb') for (let dr = -1; dr <= 1; dr++) for (let dc = -1; dc <= 1; dc++) addCell(p.r + dr, p.c + dc);
        if (p.sp === 'rainbow') { const t = rnd(); grid.flat().forEach((q) => { if (q && q.t === t) addCell(q.r, q.c); }); }
      }
      for (const p of all) {
        if (p.keep) { p.keep = false; continue; }
        grid[p.r][p.c] = null;
        p.el.classList.add('pop');
        setTimeout(() => p.el.remove(), 260);
        if (p.sp !== 'rainbow') need.forEach((c) => { if (c.t === p.t && c.got < c.n) c.got++; });
      }
      score += all.size * 10 * mult;
      drawNeed();
      if (all.size >= 6) play('yay'); else play('pat');
      await wait(260);
    };

    const gravity = async () => {
      for (let c = 0; c < COLS; c++) {
        let w = ROWS - 1;
        for (let r = ROWS - 1; r >= 0; r--) if (grid[r][c]) { const p = grid[r][c]; grid[r][c] = null; grid[w][c] = p; place(p, w, c); w--; }
        for (let r = w, k = 1; r >= 0; r--, k++) { const p = make(r, c, rnd(), null, -k); requestAnimationFrame(() => requestAnimationFrame(() => place(p, r, c))); }
      }
      await wait(300);
    };

    const resolve = async (swapped = []) => {
      let mult = 1;
      for (;;) {
        const runs = findRuns();
        if (!runs.length) break;
        const clear = new Set();
        const count = new Map();
        runs.forEach((run) => run.cells.forEach((p) => { clear.add(p); count.set(p, (count.get(p) || 0) + 1); }));
        // Special cakes from big lines.
        const makes = [];
        for (const run of runs) {
          const origin = run.cells.find((p) => swapped.includes(p)) || run.cells[Math.floor(run.cells.length / 2)];
          const cross = run.cells.find((p) => count.get(p) > 1);
          if (run.cells.length >= 5) makes.push([origin, 'rainbow']);
          else if (cross) makes.push([cross, 'bomb']);
          else if (run.cells.length === 4) makes.push([origin, run.dir]);
        }
        const done = new Set();
        const keepers = [];
        for (const [p, sp] of makes) {
          if (done.has(p) || p.sp) continue;
          done.add(p);
          keepers.push([p, sp]);
        }
        keepers.forEach(([p]) => { p.keep = true; });
        await blast(clear, mult);
        keepers.forEach(([p, sp]) => { p.sp = sp; p.el.innerHTML = pieceHTML(p); p.el.classList.add('born'); grid[p.r][p.c] = p; });
        await gravity();
        mult += 1;
        swapped = [];
        if (mult > 2) floatText(mult > 4 ? 'Delicious!' : 'Sweet!');
      }
      if (!hasMove()) await shuffle();
    };

    const shuffle = async () => {
      floatText('Shuffle!');
      do {
        const ps = grid.flat();
        const ts = ps.map((p) => p.t).sort(() => Math.random() - 0.5);
        ps.forEach((p, i) => { p.t = ts[i]; p.el.innerHTML = pieceHTML(p); });
      } while (findRuns().length || !hasMove());
      await wait(300);
    };

    const floatText = (t) => { const f = document.createElement('div'); f.className = 'stack-flash'; f.textContent = t; api.field.appendChild(f); setTimeout(() => f.remove(), 800); };

    const won = () => need.length ? need.every((c) => c.got >= c.n) : score >= L.score;

    const finish = async (win) => {
      over = true;
      if (win && moves > 0) { floatText('Sugar rush!'); score += moves * 60; moves = 0; drawNeed(); await wait(500); }
      const stars = win ? 1 + (score >= L.stars[1] ? 1 : 0) + (score >= L.stars[2] ? 1 : 0) : 0;
      if (win) {
        g.matchStars[n] = Math.max(g.matchStars[n] || 0, stars);
        if (n === g.matchLevel && n < LEVELS.length) g.matchLevel = n + 1;
        api.wrap.querySelector('[data-best]').textContent = g.matchLevel;
      }
      const left = need.reduce((a, c) => a + Math.min(c.got, c.n), 0) / Math.max(1, need.reduce((a, c) => a + c.n, 0));
      const pts = win ? 6 + stars * 4 : Math.floor((need.length ? left : score / L.score) * 6);
      // Cake Match pays less per game than the others (it has 25 reward games a day),
      // but higher levels pay more, so progress feels rewarding over time.
      const r = reward('match', pts, 0.15 + 0.02 * n);
      if (win) play('yay');
      setTimeout(() => {
        card(api, win
          ? `<h2>Level ${n} done!</h2><div class="m3-stars">${[1, 2, 3].map((k) => `<span class="${k <= stars ? 'on' : ''}">★</span>`).join('')}</div><p>${score.toLocaleString()} points</p>${r.html}<p class="small">${playsLine('match')}</p>`
          : `<h2>Out of moves!</h2><p>So close. Have another go at level ${n}.</p>${r.html}<p class="small">${playsLine('match')}</p>`,
        () => play_(win && n < LEVELS.length ? n + 1 : n), win && n < LEVELS.length ? `Level ${n + 1}` : 'Try again');
        const btns = api.msg.querySelector('.btns');
        const mapBtn = document.createElement('button');
        mapBtn.className = 'pill'; mapBtn.textContent = 'Levels';
        mapBtn.onclick = (e) => { e.stopPropagation(); map(); };
        btns.prepend(mapBtn);
      }, 400);
    };

    const trySwap = async (a, b) => {
      if (busy || over || !a || !b || Math.abs(a.r - b.r) + Math.abs(a.c - b.c) !== 1) return;
      busy = true;
      sel = null; boardEl.querySelectorAll('.sel').forEach((x) => x.classList.remove('sel'));
      swapCells(a, b);
      play('tap');
      await wait(200);
      const rain = [a, b].find((p) => p.sp === 'rainbow');
      if (rain) {
        const other = rain === a ? b : a;
        const set = new Set([rain]);
        if (other.sp === 'rainbow') grid.flat().forEach((p) => set.add(p));
        else grid.flat().forEach((p) => { if (p.t === other.t) { if (other.sp && p !== other) p.sp = other.sp === 'bomb' ? 'bomb' : Math.random() < 0.5 ? 'row' : 'col'; set.add(p); } });
        rain.sp = null;
        moves--;
        await blast(set, 2);
        await gravity();
        await resolve();
      } else if (a.sp && b.sp) {
        moves--;
        await blast(new Set([a, b]), 2);
        await gravity();
        await resolve();
      } else if (findRuns().length) {
        moves--;
        await resolve([a, b]);
      } else {
        swapCells(a, b);
        await wait(200);
        busy = false;
        return;
      }
      drawNeed();
      busy = false;
      if (won()) finish(true);
      else if (moves <= 0) finish(false);
    };

    let sel = null;
    let start = null;
    const cellAt = (e) => {
      const rect = boardEl.getBoundingClientRect();
      const c = Math.floor((e.clientX - rect.left) / size);
      const r = Math.floor((e.clientY - rect.top) / size);
      return r >= 0 && r < ROWS && c >= 0 && c < COLS ? grid[r][c] : null;
    };
    boardEl.onpointerdown = (e) => {
      if (busy || over) return;
      e.preventDefault();
      const p = cellAt(e);
      if (!p) return;
      start = { x: e.clientX, y: e.clientY, p };
      if (sel && sel !== p && Math.abs(sel.r - p.r) + Math.abs(sel.c - p.c) === 1) { const a = sel; start = null; trySwap(a, p); return; }
      boardEl.querySelectorAll('.sel').forEach((x) => x.classList.remove('sel'));
      sel = p; p.el.classList.add('sel');
    };
    boardEl.onpointermove = (e) => {
      if (!start) return;
      const dx = e.clientX - start.x; const dy = e.clientY - start.y;
      if (Math.max(Math.abs(dx), Math.abs(dy)) < size * 0.35) return;
      const p = start.p; start = null;
      const [dr, dc] = Math.abs(dx) > Math.abs(dy) ? [0, Math.sign(dx)] : [Math.sign(dy), 0];
      const q = grid[p.r + dr] && grid[p.r + dr][p.c + dc];
      if (q) trySwap(p, q);
    };
    boardEl.onpointerup = () => { start = null; };
    boardEl.style.touchAction = 'none';
    // For testing: lets a script play a move.
    api.wrap._m3 = { grid, trySwap, LEVEL: L, need };
  };
  map();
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

// Café ingredients added for the bigger Coffee Rush.
Object.assign(ING, {
  caramel: { name: 'Caramel', color: '#d99a4e', icon: `<svg viewBox="0 0 24 24"><path d="M8 4 H16 L15 8 Q19 10 19 15 Q19 21 12 21 Q5 21 5 15 Q5 10 9 8Z" fill="#e8a85a" stroke="${OUT}" stroke-width="1.5" stroke-linejoin="round"/><path d="M8 14 Q12 17 16 14" stroke="#fff3d6" stroke-width="1.6" fill="none"/></svg>` },
  pumpkin: { name: 'Pumpkin', color: '#f29a4a', icon: `<svg viewBox="0 0 24 24"><path d="M12 7 C5 7 4 12 5 16 C6 20 10 20 12 19 C14 20 18 20 19 16 C20 12 19 7 12 7Z" fill="#ffa53d" stroke="${OUT}" stroke-width="1.5"/><path d="M12 8 V19 M8.5 9 Q7.5 14 9 19 M15.5 9 Q16.5 14 15 19" stroke="#d9772a" stroke-width="1.1" fill="none"/><path d="M12 7 Q12 4 14 3" stroke="#6cbf5c" stroke-width="1.8" fill="none"/></svg>` },
  velvet: { name: 'Velvet', color: '#2b2236', icon: `<svg viewBox="0 0 24 24"><path d="M12 3 C7 10 6 13 6 15 a6 6 0 0 0 12 0 C18 13 17 10 12 3Z" fill="#2b2236" stroke="${OUT}" stroke-width="1.5"/><path d="M9 14 q2 -2.5 3 0 q1 -2.5 3 0 q-1.5 .6 -3 2 q-1.5 -1.4 -3 -2Z" fill="#b79ad6"/></svg>` },
  pastry: { name: 'Pastry', color: '#e8b27a', icon: `<svg viewBox="0 0 24 24"><path d="M3 15 Q4 8 12 7 Q20 8 21 15 Q17 13 12 17 Q7 13 3 15Z" fill="#f2c27a" stroke="${OUT}" stroke-width="1.5" stroke-linejoin="round"/><path d="M8 10 Q9 13 8 15 M12 8.5 V16 M16 10 Q15 13 16 15" stroke="#c98a3e" stroke-width="1.1" fill="none"/></svg>` },
  vanilla: { name: 'Vanilla', color: '#fff1c2', icon: `<svg viewBox="0 0 24 24"><path d="M6 20 Q10 12 18 4" stroke="#6b4a3f" stroke-width="2.4" stroke-linecap="round"/><path d="M16 5 C20 4 21 7 18 9" fill="#fff1c2" stroke="${OUT}" stroke-width="1.4"/><circle cx="9" cy="10" r="3.2" fill="#fff1c2" stroke="${OUT}" stroke-width="1.3"/><circle cx="14" cy="15" r="2.6" fill="#fff1c2" stroke="${OUT}" stroke-width="1.3"/></svg>` },
});

// Recipes, in the order you build them. "day" is the café day they first appear.
const DRINKS = [
  { id: 'espresso', name: 'Espresso', parts: ['espresso'], day: 1 },
  { id: 'latte', name: 'Latte', parts: ['espresso', 'milk'], day: 1 },
  { id: 'mocha', name: 'Mocha', parts: ['espresso', 'chocolate', 'milk'], day: 2 },
  { id: 'matcha', name: 'Matcha latte', parts: ['matcha', 'milk'], day: 3 },
  { id: 'berry', name: 'Strawberry latte', parts: ['espresso', 'strawberry', 'milk'], day: 4 },
  { id: 'cocoa', name: 'Hot chocolate', parts: ['chocolate', 'milk', 'cream'], day: 5 },
  { id: 'caramel', name: 'Caramel latte', parts: ['espresso', 'caramel', 'milk'], day: 6 },
  { id: 'pumpkin', name: 'Pumpkin spice latte', parts: ['espresso', 'pumpkin', 'milk', 'cream'], day: 7 },
  { id: 'vanilla', name: 'Vanilla matcha', parts: ['matcha', 'vanilla', 'milk'], day: 8 },
  { id: 'velvet', name: 'Katrina black-velvet mocha', parts: ['espresso', 'velvet', 'chocolate', 'milk', 'cream'], day: 9 },
  { id: 'berrymilk', name: 'Strawberry milk', parts: ['strawberry', 'milk', 'cream'], day: 10 },
];

// Regulars: cows with a favourite order. Serve one three times to earn their Cowlection card.
export const REGULARS = [
  { cow: 'strawberry', drink: 'berry', art: 'heart' },
  { cow: 'cocoa', drink: 'mocha', art: 'spots' },
  { cow: 'matcha', drink: 'matcha', art: 'heart' },
  { cow: 'banana', drink: 'caramel', art: 'spots' },
  { cow: 'peach', drink: 'pumpkin', art: 'heart' },
  { cow: 'blueberry', drink: 'velvet', art: 'spots' },
  { cow: 'eevee', drink: 'vanilla', art: 'heart' },
];
export const REGULAR_CARD_AT = 3;

export const CAFE_UPGRADES = [
  { id: 'machine', name: 'Faster espresso machine', what: '+6 seconds every day', costs: [20, 50, 100] },
  { id: 'frother', name: 'Milk frother', what: 'Cows wait 20% longer and milk drinks tip +1', costs: [40, 90] },
  { id: 'station', name: 'Second station', what: 'Serve two cows at once', costs: [80] },
  { id: 'syrups', name: 'Syrup rack', what: 'Drinks with a flavour syrup tip +1', costs: [60] },
  { id: 'pastry', name: 'Pastry case', what: 'Some cows also want a pastry for +3 tips', costs: [120] },
  { id: 'lights', name: 'Fairy lights', what: 'Regulars visit more often', costs: [70, 140] },
  { id: 'jar', name: 'Café tip jar', what: '+10% tips', costs: [50, 110, 200] },
];

// Cups you can collect for the café. Just for looks.
export const CUPS = [
  { id: 'classic', name: 'Classic white', cost: 0, body: '#ffffff', deco: '' },
  { id: 'pink', name: 'Strawberry pink', cost: 40, body: '#ffd6e2', deco: 'hearts' },
  { id: 'cow', name: 'Cow print', cost: 60, body: '#ffffff', deco: 'spots' },
  { id: 'mint', name: 'Mint gingham', cost: 60, body: '#d8f3e8', deco: 'stripes' },
  { id: 'katrina', name: 'Katrina midnight', cost: 100, body: '#26304f', deco: 'stars' },
  { id: 'peach', name: 'Peachy', cost: 80, body: '#ffd1b8', deco: 'hearts' },
];
let cupSkin = CUPS[0];

const ART_SVG = {
  heart: heart(30, 25, 12, '#fff', '#c9a27a'),
  spots: `<ellipse cx="24" cy="24" rx="4" ry="3" fill="#6b3f2a"/><ellipse cx="35" cy="26" rx="3" ry="2.4" fill="#6b3f2a"/><circle cx="30" cy="21" r="1.8" fill="#6b3f2a"/>`,
};

function cupDeco(d) {
  if (d === 'hearts') return [[20, 43], [30, 43], [40, 43]].map(([x, y]) => heart(x, y, 6, '#ff8fb1')).join('');
  if (d === 'spots') return `<ellipse cx="20" cy="41" rx="4" ry="3" fill="${OUT}"/><ellipse cx="38" cy="46" rx="4" ry="3" fill="${OUT}"/><circle cx="29" cy="44" r="1.8" fill="${OUT}"/>`;
  if (d === 'stripes') return [16, 24, 32, 40].map((x) => `<rect x="${x}" y="36" width="4" height="14" fill="#9fd8c4"/>`).join('');
  if (d === 'stars') return [[20, 43], [30, 42], [40, 44]].map(([x, y]) => `<path d="M${x} ${y - 3} L${x + 1} ${y - 1} L${x + 3} ${y} L${x + 1} ${y + 1} L${x} ${y + 3} L${x - 1} ${y + 1} L${x - 3} ${y} L${x - 1} ${y - 1}Z" fill="#fff3b0"/>`).join('');
  return '';
}

export function cupSVG(parts, art = null) {
  const layers = parts.filter((p) => p !== 'cream');
  const h = 30 / Math.max(1, layers.length);
  const fill = layers.map((p, i) => `<rect x="14" y="${54 - (i + 1) * h}" width="32" height="${h + 0.5}" fill="${ING[p].color}"/>`).join('');
  const cream = parts.includes('cream') ? `<path d="M14 22 Q14 14 22 15 Q24 8 30 9 Q36 8 38 15 Q46 14 46 22Z" fill="#fff" stroke="${OUT}" stroke-width="1.8"/>` : '';
  const foam = art && !parts.includes('cream') ? `<ellipse cx="30" cy="24" rx="15" ry="4.5" fill="#f2dcc0" stroke="${OUT}" stroke-width="1.4"/>${ART_SVG[art]}` : '';
  return `<svg viewBox="0 0 60 64" aria-hidden="true"><defs><clipPath id="cupclip"><path d="M12 22 H48 L44 56 Q30 60 16 56Z"/></clipPath><clipPath id="cupsleeve"><rect x="0" y="37" width="60" height="12"/></clipPath></defs>
    <g clip-path="url(#cupclip)"><rect x="0" y="0" width="60" height="64" fill="#fff"/>${fill}${cupSkin.deco ? `<rect x="0" y="36" width="60" height="14" fill="${cupSkin.body}" stroke="${OUT}" stroke-width="1.6"/><g clip-path="url(#cupsleeve)">${cupDeco(cupSkin.deco)}</g>` : ''}</g>
    <path d="M12 22 H48 L44 56 Q30 60 16 56Z" fill="none" stroke="${OUT}" stroke-width="2.4" stroke-linejoin="round"/>
    <path d="M47 28 Q56 28 55 36 Q54 43 45 42" stroke="${OUT}" stroke-width="2.4" fill="none"/>
    ${cream}${foam}${parts.length ? '' : heart(30, 40, 12, '#ffc9d9')}</svg>`;
}

function cafe() {
  const g = G.state.games;
  if (!g.cafe) g.cafe = {};
  const c = g.cafe;
  c.day = c.day || 1;
  c.tips = c.tips || 0;
  c.up = c.up || {};
  c.regulars = c.regulars || {};
  c.relaxed = !!c.relaxed;
  c.cups = c.cups || ['classic'];
  c.cup = c.cup || 'classic';
  c.bestStreak = c.bestStreak || 0;
  return c;
}

export function regularsMet() { return cafe().regulars; }

const COFFEE_BASE_SECS = 60;

export function openCoffeeRush(onClose) {
  const api = shell('Coffee Rush', 'served', 'coffeeBest', onClose);
  const C = cafe();
  api.wrap.querySelector('.stack-best').innerHTML = `Day<br><b data-best>${C.day}</b>`;

  const lvl = (id) => C.up[id] || 0;
  const recipesFor = (day) => DRINKS.filter((d) => d.day <= day);
  const ingsFor = (day) => [...new Set(recipesFor(day).flatMap((d) => d.parts))];
  const goalFor = (day) => 4 + Math.min(10, day);

  const special = () => { const pool = recipesFor(C.day); return pool[(C.day * 7 + new Date().getDate()) % pool.length]; };
  const home = () => {
    cupSkin = CUPS.find((x) => x.id === C.cup) || CUPS[0];
    const newOnes = DRINKS.filter((d) => d.day === C.day);
    card(api, `<h2>Coffee Rush</h2><div class="mg-cakes">${cupSVG(['espresso', 'milk'], 'heart')}${cupSVG(['strawberry', 'milk', 'cream'])}${cupSVG(['matcha', 'milk'], 'spots')}</div>
      <p><b>Day ${C.day}</b>: serve <b>${goalFor(C.day)}</b> cows to open tomorrow.${newOnes.length ? ` New today: <b>${newOnes.map((d) => esc(d.name)).join(', ')}</b>!` : ''}</p>
      <p class="small">Tap the ingredients in order, add latte art for extra tips, then Serve. Regulars with a favourite order tip double.</p>
      <div class="cf-mode"><button class="${C.relaxed ? '' : 'on'}" data-mode="0">Rush (timer)</button><button class="${C.relaxed ? 'on' : ''}" data-mode="1">Relaxed (no timer)</button></div>
      <div class="cf-special">Today's special: <b>${esc(special().name)}</b> (double tips!)</div>
      <div class="cf-tipline">${ico('coin')} <b>${C.tips}</b> tips saved${C.bestStreak ? ` &middot; best streak ${C.bestStreak}` : ''}</div>
      <p class="small">${playsLine('coffee')}</p>`, () => startDay(), `Open day ${C.day}`);
    const btns = api.msg.querySelector('.btns');
    const up = document.createElement('button');
    up.className = 'pill'; up.textContent = 'Upgrades';
    up.onclick = (e) => { e.stopPropagation(); upgrades(); };
    btns.prepend(up);
    const cups = document.createElement('button');
    cups.className = 'pill'; cups.textContent = 'Cups';
    cups.onclick = (e) => { e.stopPropagation(); cupShop(); };
    btns.prepend(cups);
    api.msg.querySelectorAll('[data-mode]').forEach((b) => { b.onclick = (e) => { e.stopPropagation(); C.relaxed = b.dataset.mode === '1'; save(); home(); }; });
  };

  const upgrades = () => {
    card(api, `<h2>Café upgrades</h2><p class="small">Spend the tips cows leave you. You have ${ico('coin')} <b>${C.tips}</b> tips.</p>
      <div class="cf-ups">${CAFE_UPGRADES.map((u) => {
        const l = lvl(u.id);
        const cost = u.costs[l];
        return `<div class="cf-up"><div><b>${esc(u.name)}</b><small>${esc(u.what)}</small><small>${'●'.repeat(l)}${'○'.repeat(u.costs.length - l)}</small></div>
          ${cost == null ? '<span class="cf-max">Done!</span>' : `<button class="pill small ${C.tips >= cost ? 'go' : ''}" data-buyup="${u.id}" ${C.tips >= cost ? '' : 'disabled'}>${cost} tips</button>`}</div>`;
      }).join('')}</div>`, () => home(), 'Back');
    api.msg.querySelectorAll('[data-buyup]').forEach((b) => { b.onclick = (e) => {
      e.stopPropagation();
      const u = CAFE_UPGRADES.find((x) => x.id === b.dataset.buyup);
      const cost = u.costs[lvl(u.id)];
      if (cost == null || C.tips < cost) return;
      C.tips -= cost; C.up[u.id] = lvl(u.id) + 1; save(); play('coin'); upgrades();
    }; });
  };

  const cupShop = () => {
    card(api, `<h2>Cup collection</h2><p class="small">Collect cute cups for your café. You have ${ico('coin')} <b>${C.tips}</b> tips.</p>
      <div class="cf-cups">${CUPS.map((cp) => {
        const has = C.cups.includes(cp.id);
        const prev = cupSkin; cupSkin = cp; const art = cupSVG(['espresso', 'milk'], 'heart'); cupSkin = prev;
        return `<button class="cf-cupopt ${C.cup === cp.id ? 'on' : ''}" data-cup="${cp.id}" ${!has && C.tips < cp.cost ? 'disabled' : ''}>${art}<span>${esc(cp.name)}</span><em>${has ? (C.cup === cp.id ? 'Using' : 'Owned') : `${cp.cost} tips`}</em></button>`;
      }).join('')}</div>`, () => home(), 'Back');
    api.msg.querySelectorAll('[data-cup]').forEach((b) => { b.onclick = (e) => {
      e.stopPropagation();
      const cp = CUPS.find((x) => x.id === b.dataset.cup);
      if (!C.cups.includes(cp.id)) { if (C.tips < cp.cost) return; C.tips -= cp.cost; C.cups.push(cp.id); play('coin'); }
      C.cup = cp.id; cupSkin = cp; save(); cupShop();
    }; });
  };

  const startDay = () => {
    if (!usePlay(api, 'coffee')) return;
    const day = C.day;
    const goal = goalFor(day);
    const relaxed = C.relaxed;
    const total = COFFEE_BASE_SECS + lvl('machine') * 6;
    const stations = lvl('station') ? 2 : 1;
    const pool = recipesFor(day);
    const ings = [...ingsFor(day), ...(lvl('pastry') ? ['pastry'] : [])];
    const todays = special();
    let streak = 0;
    let served = 0;
    let tipsToday = 0;
    let left = total;
    let cup = [];
    let art = null;
    let over = false;
    const slots = [];
    api.setScore(0);
    api.field.innerHTML = `${relaxed ? '<div class="cf-relax">Relaxed mode: take your time</div>' : '<div class="mg-timer"><div data-bar></div></div>'}
      <div class="cf-goal">Served <b data-served>0</b> / ${goal} &middot; ${ico('coin')} <b data-tips>0</b> tips</div>
      <div class="cf-stage2 n${stations}" data-stage></div>
      <div class="cf-bar"><div class="cf-cup" data-cup></div>
        <div class="cf-btns"><div class="cf-art"><button class="pill small" data-art="heart">${'♥'} Heart art</button><button class="pill small" data-art="spots">Cow spots</button></div>
        <div class="cf-row"><button class="pill small" data-toss>Start over</button><button class="pill go" data-serve>Serve</button></div></div></div>
      <div class="cf-ings n${ings.length > 6 ? 4 : 3}">${ings.map((k) => `<button class="cf-ing" data-ing="${k}">${ING[k].icon}<span>${ING[k].name}</span></button>`).join('')}</div>`;
    const $f = (q) => api.field.querySelector(q);
    const bar = $f('[data-bar]');
    const stage = $f('[data-stage]');
    const flash = (t) => { const f = document.createElement('div'); f.className = 'stack-flash'; f.textContent = t; api.field.appendChild(f); setTimeout(() => f.remove(), 900); };
    const drawCup = () => {
      $f('[data-cup]').innerHTML = cupSVG(cup, art);
      $f('.cf-art').classList.toggle('show', cup.includes('milk') && !cup.includes('cream'));
    };
    const steam = () => {
      const s = document.createElement('div');
      s.className = 'cf-steam'; s.innerHTML = '<i></i><i></i><i></i>';
      $f('[data-cup]').appendChild(s);
      setTimeout(() => s.remove(), 1200);
    };

    const newCow = (i) => {
      const regs = REGULARS.filter((r) => pool.some((d) => d.id === r.drink));
      let d; let cow; let want = null; let regular = null;
      if (regs.length && Math.random() < 0.3 + 0.1 * lvl('lights')) {
        regular = regs[Math.floor(Math.random() * regs.length)];
        d = DRINKS.find((x) => x.id === regular.drink);
        cow = COWS.find((x) => x.id === regular.cow);
        want = d.parts.includes('cream') ? null : regular.art;
      } else {
        // Newer recipes turn up a bit more often so you get to practise them.
        const weighted = pool.flatMap((x) => (x.day >= day - 1 ? [x, x] : [x]));
        d = weighted[Math.floor(Math.random() * weighted.length)];
        cow = COWS[Math.floor(Math.random() * COWS.length)];
        if (d.parts.includes('milk') && !d.parts.includes('cream') && Math.random() < 0.35) want = Math.random() < 0.5 ? 'heart' : 'spots';
      }
      const pastry = lvl('pastry') && Math.random() < 0.3;
      if (pastry) d = { ...d, parts: [...d.parts, 'pastry'], name: d.name + ' + pastry' };
      const max = Math.max(9, 18 - day * 0.7) * (1 + 0.2 * lvl('frother')) * (regular ? 1.2 : 1);
      slots[i] = { d, cow, want, regular, max, pat: max };
      const el = stage.children[i];
      el.innerHTML = `<div class="cf-bubble2">${regular ? '<em>Regular!</em>' : ''}${d.id === todays.id ? '<em class="sp">Special x2</em>' : ''}<b>${esc(d.name)}</b>
          <div class="cf-recipe">${d.parts.map((p) => ING[p].icon).join('<i>›</i>')}${want ? `<i>+</i><span class="cf-want">${want === 'heart' ? '♥' : 'spots'}</span>` : ''}</div></div>
        <div class="cf-cow2 in">${cowSVG(cow, 'happy')}</div>${relaxed ? '' : '<div class="cf-patience"><div></div></div>'}`;
    };
    stage.innerHTML = Array.from({ length: stations }, () => '<div class="cf-slot"></div>').join('');
    for (let i = 0; i < stations; i++) newCow(i);
    drawCup();

    const finishDay = () => {
      if (over) return;
      over = true;
      api.timers.forEach(clearInterval);
      const passed = served >= goal;
      C.tips += tipsToday;
      if (passed) { C.day += 1; api.wrap.querySelector('[data-best]').textContent = C.day; }
      const r = reward('coffee', Math.min(30, served * 2));
      if (passed) { play('yay'); confetti(30); }
      setTimeout(() => {
        card(api, `<h2>${passed ? `Day ${day} done!` : 'Closing time!'}</h2>
          <p>You served <b>${served}</b> ${served === 1 ? 'cow' : 'cows'} and earned ${ico('coin')} <b>${tipsToday}</b> tips.</p>
          ${passed ? `<p>Day ${C.day} is open tomorrow${DRINKS.some((x) => x.day === C.day) ? ' with a new recipe' : ''}!</p>` : `<p>You needed ${goal}. Have another go!</p>`}
          ${r.html}<p class="small">${playsLine('coffee')}</p>`, () => home(), 'Café');
      }, 500);
    };

    const sameOrder = (a, b) => a.length === b.length && a.every((x, i) => x === b[i]);
    $f('.cf-ings').onclick = (e) => {
      const b = e.target.closest('[data-ing]');
      if (!b || over || cup.length >= 6) return;
      cup.push(b.dataset.ing);
      if (b.dataset.ing === 'espresso' || b.dataset.ing === 'milk') steam();
      play('tap');
      drawCup();
    };
    api.field.querySelectorAll('[data-art]').forEach((b) => { b.onclick = () => { art = art === b.dataset.art ? null : b.dataset.art; play('tap'); drawCup(); }; });
    $f('[data-toss]').onclick = () => { cup = []; art = null; drawCup(); };
    $f('[data-serve]').onclick = () => {
      if (over || !cup.length) return;
      const i = slots.findIndex((s) => s && sameOrder(cup, s.d.parts));
      if (i < 0) {
        play('tap');
        flash(slots.some((s) => s && [...cup].sort().join() === [...s.d.parts].sort().join()) ? 'Right things, wrong order!' : 'Oops, not quite!');
        streak = 0;
        cup = []; art = null; drawCup();
        return;
      }
      const s = slots[i];
      let tip = 2 + (relaxed ? 0 : s.pat > s.max * 0.6 ? 2 : s.pat > s.max * 0.3 ? 1 : 0);
      if (art) tip += art === s.want ? 3 : 1;
      if (cup.includes('milk') && lvl('frother')) tip += 1;
      if (lvl('syrups') && cup.some((x) => ['caramel', 'vanilla', 'pumpkin', 'strawberry', 'velvet'].includes(x))) tip += 1;
      if (cup.includes('pastry')) tip += 3;
      if (s.d.id === todays.id) tip *= 2;
      streak += 1;
      if (streak > C.bestStreak) C.bestStreak = streak;
      if (streak >= 3) tip += Math.min(5, streak - 2);
      tip = Math.round(tip * (1 + 0.1 * lvl('jar')));
      if (s.regular) {
        tip *= 2;
        const n = (C.regulars[s.cow.id] || 0) + 1;
        C.regulars[s.cow.id] = n;
        if (n === REGULAR_CARD_AT) setTimeout(() => flash(`${s.cow.name} card unlocked!`), 600);
      }
      served += 1;
      tipsToday += tip;
      api.setScore(served);
      $f('[data-served]').textContent = served;
      $f('[data-tips]').textContent = tipsToday;
      play('moo');
      flash(streak >= 3 ? `${streak} in a row! +${tip}` : art && art === s.want ? `Perfect art! +${tip}` : `Thank you! +${tip}`);
      cup = []; art = null; drawCup();
      save();
      if (relaxed && served >= goal) return finishDay();
      newCow(i);
    };
    api.timers.push(setInterval(() => {
      if (over || relaxed) return;
      left -= 0.25;
      bar.style.width = Math.max(0, (left / total) * 100) + '%';
      bar.classList.toggle('low', left < 10);
      slots.forEach((s, i) => {
        s.pat -= 0.25;
        const pb = stage.children[i].querySelector('.cf-patience > div');
        if (pb) pb.style.width = Math.max(0, (s.pat / s.max) * 100) + '%';
        if (s.pat <= 0) { flash('Moo... they left'); streak = 0; newCow(i); }
      });
      if (left <= 0) finishDay();
    }, 250));
    api.wrap._cf = { slots, served: () => served };
  };
  home();
}

// ---------- the games menu ----------
// ---------- Shelf Sort ----------
// Books pile up on the cart. Tap the right shelf (or drag the book onto it) before the cows arrive.
// Each shelf has its own colour and a little symbol, so it works without telling colours apart.
const SORT_SECONDS = 45;
const SORT_MARKS = ['heart', 'star', 'moon', 'drop', 'leaf', 'note'];
// Six clearly different colours, so no two shelves look alike.
const SORT_COLORS = ['#ff8fb1', '#ffd36e', '#7a6fb0', '#7cc4a0', '#6fb8e8', '#ff9e5e'];
function sortMark(kind, x, y, r, fill = '#fff') {
  if (kind === 'heart') return heart(x, y + r * 0.1, r * 2, fill, OUT);
  if (kind === 'star') return `<path d="${Array.from({ length: 10 }, (_, i) => { const a = (Math.PI / 5) * i - Math.PI / 2; const rr = i % 2 ? r * 0.45 : r; return `${i ? 'L' : 'M'}${(x + rr * Math.cos(a)).toFixed(1)} ${(y + rr * Math.sin(a)).toFixed(1)}`; }).join(' ')}Z" fill="${fill}" stroke="${OUT}" stroke-width="1.2" stroke-linejoin="round"/>`;
  if (kind === 'moon') return `<path d="M${x + r * 0.3} ${y - r} A${r} ${r} 0 1 0 ${x + r * 0.3} ${y + r} A${r * 0.75} ${r * 0.75} 0 1 1 ${x + r * 0.3} ${y - r}Z" fill="${fill}" stroke="${OUT}" stroke-width="1.2"/>`;
  if (kind === 'drop') return `<path d="M${x} ${y - r} Q${x + r} ${y + r * 0.2} ${x} ${y + r} Q${x - r} ${y + r * 0.2} ${x} ${y - r}Z" fill="${fill}" stroke="${OUT}" stroke-width="1.2"/>`;
  if (kind === 'leaf') return `<path d="M${x - r} ${y + r} Q${x - r} ${y - r} ${x + r} ${y - r} Q${x + r} ${y + r} ${x - r} ${y + r}Z" fill="${fill}" stroke="${OUT}" stroke-width="1.2"/>`;
  return `<circle cx="${x - r * 0.3}" cy="${y + r * 0.55}" r="${r * 0.42}" fill="${fill}" stroke="${OUT}" stroke-width="1.2"/><path d="M${x + r * 0.1} ${y + r * 0.55} V${y - r} L${x + r} ${y - r * 0.6}" stroke="${OUT}" stroke-width="1.6" fill="none"/>`;
}
function sortBookSVG(k, tilt = 0) {
  return `<svg viewBox="0 0 40 56" aria-hidden="true"><g transform="rotate(${tilt} 20 28)"><rect x="6" y="4" width="28" height="48" rx="3" fill="${k.color}" stroke="${OUT}" stroke-width="2.2"/>
    <rect x="6" y="10" width="28" height="4" fill="rgba(255,255,255,.55)"/><rect x="6" y="42" width="28" height="4" fill="rgba(255,255,255,.55)"/>${sortMark(k.mark, 20, 28, 8)}</g></svg>`;
}
function sortShelfSVG(k) {
  const books = [0, 1, 2].map((i) => `<rect x="${10 + i * 11}" y="${8 + (i % 2) * 2}" width="9" height="${22 - (i % 2) * 2}" rx="1.5" fill="${k.color}" stroke="${OUT}" stroke-width="1.4"/>`).join('');
  return `<svg viewBox="0 0 60 44" aria-hidden="true"><rect x="2" y="2" width="56" height="40" rx="5" fill="#e8c193" stroke="${OUT}" stroke-width="2.2"/><rect x="6" y="6" width="48" height="26" rx="3" fill="#c9965f"/>${books}<rect x="42" y="10" width="10" height="20" rx="3" fill="#fff" stroke="${OUT}" stroke-width="1.2"/>${sortMark(k.mark, 47, 20, 4, k.color)}<rect x="2" y="32" width="56" height="10" rx="3" fill="#d9a873" stroke="${OUT}" stroke-width="2"/></svg>`;
}

export function openShelfSort(onClose) {
  const s = G.state;
  const g = s.games;
  const api = shell('Shelf Sort', 'points', 'sortBest', onClose);
  api.wrap.classList.add('_ss');
  // Use the shop's own shelves (unlocked first), so the game grows with the shop.
  const order = [...SHELVES.filter((sh) => E.isUnlocked(s, sh.id)), ...SHELVES.filter((sh) => !E.isUnlocked(s, sh.id))];
  const kinds = order.slice(0, 6).map((sh, i) => ({ id: sh.id, name: sh.name, color: SORT_COLORS[i], mark: SORT_MARKS[i] }));

  const start = () => {
    if (!usePlay(api, 'sort')) return;
    let score = 0, combo = 0, time = SORT_SECONDS, over = false, open = 3, queue = [];
    const pick = () => kinds[Math.floor(Math.random() * open)];
    const fill = () => { while (queue.length < 4) queue.push(pick()); };
    api.setScore(0);
    api.field.innerHTML = `<div class="ss-bar"><div class="ss-time"><div></div></div><span class="ss-combo"></span></div>
      <div class="ss-shelves"></div><div class="ss-cart"><div class="ss-next"></div><div class="ss-queue"></div><div class="ss-hint">Tap the shelf with the same colour and symbol</div></div>`;
    const shelvesEl = api.field.querySelector('.ss-shelves');
    const nextEl = api.field.querySelector('.ss-next');
    const queueEl = api.field.querySelector('.ss-queue');
    const timeEl = api.field.querySelector('.ss-time > div');
    const comboEl = api.field.querySelector('.ss-combo');
    const drawShelves = () => {
      shelvesEl.innerHTML = kinds.slice(0, open).map((k, i) => `<button class="ss-shelf" data-i="${i}" style="--c:${k.color}">${sortShelfSVG(k)}<span>${esc(k.name)}</span></button>`).join('');
      shelvesEl.dataset.n = open;
    };
    const drawCart = () => {
      fill();
      nextEl.innerHTML = sortBookSVG(queue[0], -4);
      queueEl.innerHTML = queue.slice(1).map((k) => `<span>${sortBookSVG(k)}</span>`).join('');
    };
    drawShelves(); drawCart();
    const flash = (t, x, y, bad) => { const f = document.createElement('div'); f.className = 'ss-pop' + (bad ? ' bad' : ''); f.textContent = t; f.style.left = x + 'px'; f.style.top = y + 'px'; api.field.appendChild(f); setTimeout(() => f.remove(), 700); };
    const place = (i, el) => {
      if (over) return;
      const want = queue[0];
      const r = el.getBoundingClientRect(), fr = api.field.getBoundingClientRect();
      const x = r.left - fr.left + r.width / 2, y = r.top - fr.top + 10;
      if (kinds[i] === want) {
        combo += 1;
        const pts = combo >= 10 ? 3 : combo >= 5 ? 2 : 1;
        score += pts;
        api.setScore(score);
        flash('+' + pts, x, y);
        el.classList.remove('ok'); void el.offsetWidth; el.classList.add('ok');
        play('tap');
        queue.shift();
        // More shelves open as you get going: 4 at 8 points, 5 at 20, 6 at 36.
        const want_ = score >= 36 ? 6 : score >= 20 ? 5 : score >= 8 ? 4 : 3;
        if (want_ > open) { open = want_; drawShelves(); flash('New shelf!', fr.width / 2 - 40, 60); play('coin'); }
        drawCart();
      } else {
        combo = 0;
        time = Math.max(0, time - 2);
        flash('-2s', x, y, true);
        el.classList.remove('no'); void el.offsetWidth; el.classList.add('no');
        nextEl.classList.remove('no'); void nextEl.offsetWidth; nextEl.classList.add('no');
        play('pat');
      }
      comboEl.textContent = combo >= 3 ? `Combo x${combo}` : '';
    };
    shelvesEl.addEventListener('click', (e) => { const b = e.target.closest('.ss-shelf'); if (b) place(+b.dataset.i, b); });
    // Drag the top book onto a shelf, for anyone who likes dragging.
    let drag = null;
    nextEl.addEventListener('pointerdown', (e) => {
      if (over) return;
      drag = nextEl.cloneNode(true); drag.className = 'ss-drag';
      api.field.appendChild(drag);
      const move = (ev) => { const fr = api.field.getBoundingClientRect(); drag.style.left = ev.clientX - fr.left - 28 + 'px'; drag.style.top = ev.clientY - fr.top - 40 + 'px'; };
      move(e);
      const up = (ev) => {
        window.removeEventListener('pointermove', move); window.removeEventListener('pointerup', up);
        drag.remove(); drag = null;
        const hit = document.elementFromPoint(ev.clientX, ev.clientY);
        const b = hit && hit.closest('.ss-shelf');
        if (b) place(+b.dataset.i, b);
      };
      window.addEventListener('pointermove', move); window.addEventListener('pointerup', up);
    });
    const tick = setInterval(() => {
      if (over) return;
      time -= 0.1;
      timeEl.style.width = Math.max(0, (100 * time) / SORT_SECONDS) + '%';
      timeEl.classList.toggle('low', time < 10);
      if (time <= 0) finish();
    }, 100);
    api.timers.push(tick);
    const finish = () => {
      over = true;
      clearInterval(tick);
      // With combos a tidy game scores 60 to 100, so divide by 5 to match the other games' reward scale.
      const prevBest = g.sortBest || 0;
      const r = reward('sort', Math.round(score / 5));
      g.sortBest = Math.max(prevBest, score);
      r.best = score > prevBest;
      save();
      api.setBest(g.sortBest);
      if (score >= 40) play('yay');
      card(api, `<h2>${score >= 80 ? 'Perfectly tidy!' : score >= 40 ? 'Lovely shelves!' : 'Time for tea!'}</h2><p>You scored <b>${score}</b> points.${r.best ? ' New best!' : ''}</p>${r.html}<p class="small">${playsLine('sort')}</p>`, start, 'Play again');
    };
  };
  card(api, `<h2>Shelf Sort</h2><p>A big delivery just arrived! Put each book on the shelf with the <b>same colour and symbol</b>. Tap the shelf, or drag the book onto it.</p>
    <p class="small">You have ${SORT_SECONDS} seconds. Sorting in a row builds a combo, and a wrong shelf costs 2 seconds. More shelves open as you go.</p><p class="small">${playsLine('sort')}</p>`, start);
}

export function openGames(onClose) {
  const row = (key, title, what, art, best, bestLabel = 'Best') => {
    const left = key === 'stack' ? stackPlaysLeft() : playsLeftFor(key);
    return `<button class="game-card" data-game="${key}"><span class="game-art">${art}</span>
      <span class="game-txt"><b>${title}</b><small>${what}</small><small>${bestLabel}: ${best || 0}</small></span>
      <span class="game-left ${left ? '' : 'none'}">${left ? `${left} daily ${left === 1 ? 'game' : 'games'} left` : 'Come back tomorrow'}</span></button>`;
  };
  const g = G.state.games;
  const m = openModal(`<h2>Games corner</h2><p class="hint">Every game gives hearts and coins. You get ${REWARDED_PLAYS} daily games of each (Cake Match gets ${capFor('match')}, and higher levels pay more). Beat your Book Stack best for a bonus!</p>
    <div class="game-list">
      ${row('stack', 'Book Stack', 'Drop books into a tidy pile.', `<svg viewBox="0 0 24 24"><rect x="3" y="16" width="18" height="5" rx="1.5" fill="#9fd8c4" stroke="${OUT}" stroke-width="1.6"/><rect x="5" y="11" width="15" height="5" rx="1.5" fill="#ffd86b" stroke="${OUT}" stroke-width="1.6"/><rect x="4" y="6" width="14" height="5" rx="1.5" fill="#ff8fb1" stroke="${OUT}" stroke-width="1.6" transform="rotate(-6 11 8)"/></svg>`, g.stackBest)}
      ${row('match', 'Cake Match', 'Swap and match fruit cakes, level by level.', cakeSVG(CAKES[0]), g.matchLevel || 1, 'Level')}
      ${row('coffee', 'Coffee Rush', 'Run a little café, day by day.', cupSVG(['espresso', 'milk'], 'heart'), (g.cafe && g.cafe.day) || 1, 'Day')}
      ${row('sort', 'Shelf Sort', 'Sort a big delivery onto the right shelves.', sortBookSVG({ color: '#b9a3ec', mark: 'star' }, -6), g.sortBest)}
    </div><div class="btns"><button class="pill" data-x>Close</button></div>`, { onClose });
  const root = m;
  root.querySelector('[data-x]').onclick = () => closeModal();
  root.querySelectorAll('[data-game]').forEach((b) => {
    b.onclick = () => {
      closeModal();
      const k = b.dataset.game;
      if (k === 'stack') openBookStack(onClose);
      else if (k === 'match') openCakeMatch(onClose);
      else if (k === 'sort') openShelfSort(onClose);
      else openCoffeeRush(onClose);
    };
  });
}
