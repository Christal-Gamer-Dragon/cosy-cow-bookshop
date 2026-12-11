// The games corner: Book Stack, Gift Wrap, Cake Match and Coffee Rush.
// Each game has a few daily games (3, or 15 for Cake Match) that give hearts and money. Then it's back tomorrow.
import { G, earn, save, changed, dayKey, E } from './game.js?v=202612111707';
import { COWS, SHELVES, FURNITURE } from './data.js?v=202612111707';
import { cowSVG, furnitureSVG } from './art.js?v=202612111707';
import { heart } from './cowstyles.js?v=202612111707';
import { money, ico, esc, confetti, openModal, closeModal } from './ui.js?v=202612111707';
import { play } from './audio.js?v=202612111707';
import { openGiftWrap, boxSVG, PAPERS, BOWS } from './giftwrap.js?v=202612111707';
import { addHelp } from './gamehelp.js?v=202612111707';
import { CAFE_MILESTONES } from './cafeprizes.js?v=202612111707';
import { PROP_ICON } from './shopprops.js?v=202612111707';
import { openBookStack, playsLeft as stackPlaysLeft } from './bookstack.js?v=202612111707';
import { openToyCatch, catchPlaysLeft } from './toycatch.js?v=202612111707';
import { openRoomDesigner, designCap } from './designer.js?v=202612111707';
export const REWARDED_PLAYS = 3;

const OUT = '#6b4a3f';

// ---------- daily plays ----------
// Reward games per day. Cake Match has lots of levels, so it allows more (each pays less).
const CAPS = { match: 15 };
export const capFor = (key) => key === 'design' ? designCap(G.state) : CAPS[key] || REWARDED_PLAYS;
export function playsLeftFor(key) {
  const g = G.state.games;
  const cap = capFor(key);
  return g[key + 'Day'] === dayKey() ? Math.max(0, cap - (g[key + 'Plays'] || 0)) : cap;
}

export function totalPlaysLeft() {
  return stackPlaysLeft('books') + playsLeftFor('gift') + playsLeftFor('match') + playsLeftFor('coffee') + playsLeftFor('design');
}

// score is about 10 to 25 for a good game.
export function reward(key, score, mult = 1) {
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
export function usePlay(api, key) {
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

export function shell(title, unit, bestKey, onClose) {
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
  addHelp(wrap, bestKey.replace('Best', ''));
  // Keep cards below the top bar so Close, points and Best stay visible.
  const tb = wrap.querySelector('.stack-top');
  api.msg.style.top = (tb.offsetTop + tb.offsetHeight + 2) + 'px';
  return api;
}

export function card(api, html, onGo, goLabel = 'Start') {
  // One big main button, then a tidy row for any extra buttons (the top bar already has Close).
  api.msg.innerHTML = `<div class="stack-card">${html}<button class="pill go big-go" data-go>${goLabel}</button><div class="btns sub-row"></div></div>`;
  api.msg.querySelector('[data-go]').onclick = (e) => { e.stopPropagation(); api.msg.innerHTML = ''; onGo(); };
  const d = api.msg.querySelector('[data-done]');
  if (d) d.onclick = api.close;
}

export function playsLine(key) {
  const left = key === 'stack' ? stackPlaysLeft('books') : playsLeftFor(key);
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

// 120 levels. The first 30 teach the basics; later chapters add new treats (31+), frosting
// blockers (31+), ribbon-tied cakes (41+), double frosting (61+) and a boss cake every 10 levels.
export const BOSSES = [
  { name: 'Big Strawberry Shortcake', a: '#ffc9d9', b: '#ff5c7a' },
  { name: 'Blueberry Tower', a: '#d6deff', b: '#5e72c4' },
  { name: 'Lemon Drizzle Duchess', a: '#fff1a8', b: '#ffd23c' },
  { name: 'Kiwi Castle Cake', a: '#d8f2c4', b: '#7cc35a' },
  { name: 'Peach Melba Queen', a: '#ffe0cc', b: '#ff9f6b' },
  { name: 'Grape Galaxy Gateau', a: '#e7d9fb', b: '#9a6fd6' },
  { name: 'Cherry Pie Giant', a: '#ffd6de', b: '#d9324f' },
  { name: 'Watermelon Wobble', a: '#ffd1da', b: '#5fbf6a' },
  { name: 'Marmalade Mountain', a: '#ffe3b8', b: '#ff9f2e' },
  { name: 'Berry Blizzard Bombe', a: '#eef3ff', b: '#7f6fd6' },
  { name: 'Rainbow Royale', a: '#fff0f6', b: '#ff8fb1' },
  { name: 'The Grand Dairy Cake', a: '#fff6e6', b: '#e8b27a' },
];
const NEW_TREATS = 31;
function palette(i) {
  if (i < 4) return [0, 1, 2, 3];
  if (i < 11) return [0, 1, 2, 3, 4];
  if (i < NEW_TREATS) return [0, 1, 2, 3, 4, 5];
  if (i < 61) return [0, 1, 2, 3, 6, 7];
  // Later levels rotate through all eight treats, six at a time.
  const all = [0, 1, 2, 3, 4, 5, 6, 7];
  const skip = [(i * 3) % 8, (i * 5 + 1) % 8 === (i * 3) % 8 ? (i * 3 + 4) % 8 : (i * 5 + 1) % 8];
  return all.filter((t) => !skip.includes(t));
}
export const LEVEL_COUNT = 120;
export const LEVELS = Array.from({ length: LEVEL_COUNT }, (_, k) => {
  const i = k + 1;
  const pal = palette(i);
  const types = pal.length;
  const L = { n: i, types, pal, score: 0, collect: [], frost: [], locks: [], frostGoal: false, lockGoal: false, boss: null };
  const grow = Math.min(1, (i - 1) / 119); // 0 → 1 across all levels
  if (i % 10 === 0) {
    const bi = i / 10 - 1;
    L.boss = { ...BOSSES[bi], hp: Math.round(45 + bi * 10), throws: i >= 30 };
    L.moves = 22 + Math.min(4, bi >> 1);
    if (i >= 50) L.frost = frostLayout(i, 4 + (bi >> 1), i >= 70);
    L.stars = [0, L.moves * 70, L.moves * 115];
    return L;
  }
  if (i <= 30) {
    if (i % 3 === 1) {
      const score = 700 + i * 140;
      return { ...L, moves: Math.max(14, 20 - Math.floor(i / 6)), score, stars: [score, Math.round(score * 1.45), Math.round(score * 2)] };
    }
    const goals = i < 8 ? 1 : i < 18 ? 2 : 3;
    const collect = Array.from({ length: goals }, (_, g) => ({ t: pal[(i * 2 + g * 3) % types], n: 10 + Math.floor(i * 0.9) + g * 2 }));
    const base = collect.reduce((a, c) => a + c.n, 0) * 22;
    return { ...L, moves: Math.max(15, 16 + goals * 4 - Math.floor(i / 6)), collect, stars: [0, Math.round(base * 1.3), Math.round(base * 1.9)] };
  }
  // 31+: a rotating mix of goals.
  const kind = i % 5; // 0 boss (handled), 1 frost, 2 collect, 3 locks (41+) / score, 4 mix
  const doubles = i >= 61;
  if (kind === 1 || (kind === 3 && i < 41)) {
    L.frost = frostLayout(i, 8 + Math.round(grow * 10), doubles);
    L.frostGoal = true;
    L.moves = 20 + Math.round(grow * 4);
  } else if (kind === 2) {
    const goals = i < 60 ? 2 : 3;
    L.collect = Array.from({ length: goals }, (_, g) => ({ t: pal[(i * 2 + g * 3) % types], n: 16 + Math.round(grow * 14) + g * 2 }));
    if (i >= 45) L.frost = frostLayout(i, 4 + Math.round(grow * 4), doubles);
    L.moves = 20 + goals * 2;
  } else if (kind === 3) {
    L.locks = lockLayout(i, 6 + Math.round(grow * 8));
    L.lockGoal = true;
    L.moves = 22 + Math.round(grow * 4);
  } else {
    L.collect = [{ t: pal[i % types], n: 18 + Math.round(grow * 12) }];
    L.frost = frostLayout(i, 6 + Math.round(grow * 6), doubles);
    L.frostGoal = true;
    if (i >= 41) L.locks = lockLayout(i + 7, 4 + Math.round(grow * 4));
    L.moves = 24 + Math.round(grow * 3);
  }
  L.stars = [0, L.moves * 70, L.moves * 115];
  return L;
});
// Seeded, symmetric layouts so each level always looks the same.
function seeded(seed) { let x = seed * 9301 + 49297; return () => { x = (x * 9301 + 49297) % 233280; return x / 233280; }; }
function frostLayout(i, n, doubles) {
  const r = seeded(i * 7 + 3);
  const cells = new Map();
  let guard = 0;
  while (cells.size < n && guard++ < 200) {
    const row = 3 + Math.floor(r() * 5); const c = Math.floor(r() * 4);
    for (const cc of [c, 6 - c]) if (cells.size < n) cells.set(`${row},${cc}`, doubles && r() < 0.45 ? 2 : 1);
  }
  return [...cells].map(([k, hp]) => { const [row, c] = k.split(',').map(Number); return { r: row, c, hp }; });
}
function lockLayout(i, n) {
  const r = seeded(i * 13 + 5);
  const cells = new Set();
  let guard = 0;
  while (cells.size < n && guard++ < 200) {
    const row = 1 + Math.floor(r() * 6); const c = 1 + Math.floor(r() * 3);
    for (const cc of [c, 6 - c]) if (cells.size < n) cells.add(`${row},${cc}`);
  }
  return [...cells].map((k) => { const [row, c] = k.split(',').map(Number); return { r: row, c }; });
}

// Match pieces: each fruit treat has its own colour AND its own shape, so they are easy to tell apart.
const S = `stroke="${OUT}" stroke-width="2.2" stroke-linejoin="round"`;
const seeds = (pts) => pts.map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="1" ry="1.4" fill="#ffe8a8"/>`).join('');
const kawaii = (x, y, s = 1, dark = '#2a1f1c') => `<circle cx="${x - 5 * s}" cy="${y}" r="${2.3 * s}" fill="${dark}"/><circle cx="${x + 5 * s}" cy="${y}" r="${2.3 * s}" fill="${dark}"/><circle cx="${x - 4.2 * s}" cy="${y - .9 * s}" r="${.8 * s}" fill="#fff"/><circle cx="${x + 5.8 * s}" cy="${y - .9 * s}" r="${.8 * s}" fill="#fff"/>
  <ellipse cx="${x - 9 * s}" cy="${y + 3 * s}" rx="${2.6 * s}" ry="${1.5 * s}" fill="#ff8fb1" opacity=".6"/><ellipse cx="${x + 9 * s}" cy="${y + 3 * s}" rx="${2.6 * s}" ry="${1.5 * s}" fill="#ff8fb1" opacity=".6"/>
  <path d="M${x - 2 * s} ${y + 2.5 * s} Q${x} ${y + 4.5 * s} ${x + 2 * s} ${y + 2.5 * s}" stroke="${dark}" stroke-width="${1.3 * s}" fill="none" stroke-linecap="round"/>`;
export const TREATS = [
  { name: 'strawberry shortcake', svg: `<rect x="9" y="24" width="42" height="28" rx="4" fill="#fff1dc" ${S}/>
    <rect x="11" y="38" width="38" height="5" fill="#ff9fc0"/><rect x="11" y="31" width="38" height="3" fill="#fff"/>
    <path d="M17 40.5 a3.4 3.4 0 0 1 6.8 0Z M27 40.5 a3.4 3.4 0 0 1 6.8 0Z M37 40.5 a3.4 3.4 0 0 1 6.8 0Z" fill="#ff4d6d"/>
    <rect x="9" y="24" width="42" height="28" rx="4" fill="none" ${S}/>
    <path d="M7 26 Q7 19 14 19 H46 Q53 19 53 26 Q49 31 45 27 Q41 32 37 27 Q33 32 30 27 Q27 32 23 27 Q19 32 15 27 Q11 31 7 26Z" fill="#fff" ${S}/>
    <path d="M30 4 C21 4 20 14 30 20 C40 14 39 4 30 4Z" fill="#ff4d6d" ${S}/><path d="M26 5 L30 1.5 L34 5 L30 7Z" fill="#6cc46c" stroke="${OUT}" stroke-width="1.4" stroke-linejoin="round"/>${seeds([[27, 10], [33, 10], [30, 14]])}<circle cx="27" cy="8" r="1.5" fill="#fff" opacity=".6"/>` },
  { name: 'blueberry cupcake', svg: `<path d="M14 32 H46 L41 52 H19Z" fill="#fff3d6" ${S}/><path d="M20 34 V50 M27 34 V51 M34 34 V51 M41 34 V50" stroke="#e8c98f" stroke-width="2"/><path d="M10 34 Q8 22 20 20 Q22 8 32 10 Q44 10 44 20 Q54 24 50 34Z" fill="#7d93e8" ${S}/><circle cx="24" cy="22" r="3.2" fill="#3b4aa0"/><circle cx="36" cy="18" r="3.2" fill="#3b4aa0"/><circle cx="40" cy="28" r="3" fill="#3b4aa0"/>` },
  { name: 'lemon tart', svg: `<ellipse cx="30" cy="38" rx="24" ry="13" fill="#e8b27a" ${S}/><ellipse cx="30" cy="34" rx="19" ry="9" fill="#ffe24a" ${S}/><path d="M18 33 A12 6 0 0 1 42 33" stroke="#fff6a8" stroke-width="3" fill="none"/><circle cx="30" cy="24" r="6" fill="#fff" ${S}/><path d="M30 18 V30 M24 24 H36" stroke="#ffe24a" stroke-width="1.5"/>` },
  { name: 'kiwi macaron', svg: `<path d="M8 26 Q8 12 30 12 Q52 12 52 26Z" fill="#8fd16f" ${S}/><rect x="9" y="26" width="42" height="8" rx="4" fill="#fff6e6" ${S}/><path d="M8 34 Q8 48 30 48 Q52 48 52 34Z" fill="#8fd16f" ${S}/><circle cx="22" cy="30" r="1.3" fill="${OUT}"/><circle cx="30" cy="30" r="1.3" fill="${OUT}"/><circle cx="38" cy="30" r="1.3" fill="${OUT}"/>` },
  { name: 'peach pudding', svg: `<ellipse cx="30" cy="50" rx="22" ry="4" fill="#fff" ${S}/><path d="M12 48 Q10 20 30 18 Q50 20 48 48Z" fill="#ffa86b" ${S}/><path d="M16 30 Q30 36 44 30" stroke="#ffd0a8" stroke-width="3" fill="none"/><circle cx="30" cy="14" r="7" fill="#ffb38f" ${S}/><path d="M30 7 C34 2 40 4 38 6Z" fill="#6cc46c" ${S}/>` },
  { name: 'grape roll', svg: `<circle cx="30" cy="31" r="21" fill="#b48ae6" ${S}/><path d="M30 31 a3 3 0 1 1 3 3 a7 7 0 1 1 -7 -7 a11 11 0 1 1 11 11 a15 15 0 1 1 -15 -15" stroke="#fff" stroke-width="3" fill="none" stroke-linecap="round" opacity=".9"/>` },
  { name: 'cherry pie', svg: `<path d="M6 34 L30 50 L54 34 L30 20Z" fill="#e8b27a" ${S}/><path d="M11 33 L30 45 L49 33 L30 24Z" fill="#d9324f" ${S}/><path d="M18 29 L37 42 M24 25 L43 38 M42 29 L23 42 M36 25 L17 38" stroke="#f6cf96" stroke-width="2.6" stroke-linecap="round"/><circle cx="30" cy="14" r="5" fill="#e0325a" ${S}/><path d="M30 9 Q32 3 37 3" stroke="#6cc46c" stroke-width="2" fill="none"/>` },
  { name: 'watermelon jelly', svg: `<path d="M12 46 L16 18 Q30 12 44 18 L48 46 Q30 52 12 46Z" fill="#ff7f99" ${S}/><path d="M12 46 Q30 52 48 46 L47 40 Q30 46 13 40Z" fill="#5fbf6a" ${S}/><path d="M20 22 Q30 18 40 22" stroke="#ffc2cf" stroke-width="3" fill="none" stroke-linecap="round"/><ellipse cx="24" cy="30" rx="1.6" ry="2.4" fill="${OUT}"/><ellipse cx="36" cy="30" rx="1.6" ry="2.4" fill="${OUT}"/><ellipse cx="30" cy="36" rx="1.6" ry="2.4" fill="${OUT}"/>` },
];
// Kawaii bakery: every treat gets a little smiling face.
[[30, 44, 0.8], [30, 43, 0.8], [30, 37, 0.6], [30, 20, 0.7], [30, 38, 0.8], [30, 31, 0.7], [30, 14, 0.4], null].forEach((f, i) => { if (f) TREATS[i].svg += kawaii(...f); });
const treatSVG = (t) => `<svg viewBox="0 0 60 60" aria-hidden="true">${TREATS[t].svg}</svg>`;

function donutSVG() {
  const sprinkles = [[18, 20, '#ff5c7a', 20], [40, 18, '#7fd3ff', -30], [46, 34, '#ffd86b', 60], [14, 38, '#9fd88a', -10], [30, 46, '#b79ad6', 40], [24, 12, '#ffd86b', 80], [44, 46, '#ff8fb1', -60]];
  return `<svg viewBox="0 0 60 60" aria-hidden="true"><circle cx="30" cy="31" r="24" fill="#e8b27a" stroke="${OUT}" stroke-width="2.2"/>
    <path d="M30 9 C44 9 52 18 52 29 C52 33 48 32 47 36 C45 41 40 37 37 42 C34 47 28 42 24 45 C19 48 16 42 12 40 C8 38 8 33 8 29 C8 18 16 9 30 9Z" fill="#ff9fc0" stroke="${OUT}" stroke-width="2"/>
    <circle cx="30" cy="30" r="7" fill="#fff6ee" stroke="${OUT}" stroke-width="2"/>
    ${sprinkles.map(([x, y, c, r]) => `<rect x="${x - 3}" y="${y - 1.2}" width="6" height="2.4" rx="1.2" fill="${c}" transform="rotate(${r} ${x} ${y})"/>`).join('')}</svg>`;
}

export function frostSVG(hp) {
  const top = hp > 1 ? '#fff' : '#ffd6e5';
  return `<svg viewBox="0 0 60 60" aria-hidden="true"><rect x="5" y="5" width="50" height="50" rx="10" fill="${hp > 1 ? '#ffc0d6' : '#fff1f6'}" stroke="${OUT}" stroke-width="2.2"/>
    <path d="M5 22 Q5 6 20 6 H40 Q55 6 55 22 Q50 30 46 22 Q42 34 36 24 Q30 32 26 23 Q20 34 15 24 Q10 30 5 22Z" fill="${top}" stroke="${OUT}" stroke-width="2"/>
    ${hp > 1 ? [[16, 38, '#ff5c7a', 20], [30, 44, '#7fd3ff', -30], [42, 36, '#ffd86b', 60], [24, 30, '#9fd88a', -10]].map(([x, y, c, r]) => `<rect x="${x - 3}" y="${y - 1.2}" width="6" height="2.4" rx="1.2" fill="${c}" transform="rotate(${r} ${x} ${y})"/>`).join('') : '<circle cx="18" cy="38" r="2" fill="#ffc0d6"/><circle cx="38" cy="42" r="2" fill="#ffc0d6"/>'}</svg>`;
}
const LOCK = `<svg class="m3-lock" viewBox="0 0 60 60" aria-hidden="true"><path d="M2 26 H58 V34 H2Z M26 2 H34 V58 H26Z" fill="#b48ae6" stroke="${OUT}" stroke-width="1.6"/><path d="M30 28 C22 16 12 20 15 28 C12 36 22 36 30 30Z M30 28 C38 16 48 20 45 28 C48 36 38 36 30 30Z" fill="#d6b8ff" stroke="${OUT}" stroke-width="1.6"/><circle cx="30" cy="29" r="4" fill="#b48ae6" stroke="${OUT}" stroke-width="1.6"/></svg>`;
export function bossSVG(b, hurt = false) {
  return `<svg viewBox="0 0 100 90" aria-hidden="true"><ellipse cx="50" cy="84" rx="44" ry="5" fill="#fff" stroke="${OUT}" stroke-width="2"/>
    <path d="M10 56 H90 V80 Q50 88 10 80Z" fill="${b.a}" stroke="${OUT}" stroke-width="2.4"/><path d="M10 66 Q50 72 90 66" stroke="${b.b}" stroke-width="4" fill="none"/>
    <path d="M20 34 H80 V58 Q50 64 20 58Z" fill="${b.a}" stroke="${OUT}" stroke-width="2.4"/>
    <path d="M18 36 Q18 26 50 26 Q82 26 82 36 Q77 42 72 37 Q67 44 61 37 Q55 44 50 37 Q45 44 39 37 Q33 44 28 37 Q23 42 18 36Z" fill="${b.b}" stroke="${OUT}" stroke-width="2"/>
    <path d="M38 10 L42 20 L50 8 L58 20 L62 10 L64 26 H36Z" fill="#ffd86b" stroke="${OUT}" stroke-width="2" stroke-linejoin="round"/><circle cx="50" cy="16" r="2.4" fill="#ff5c7a"/>
    ${hurt ? '<path d="M37 45 l6 4 M43 45 l-6 4 M57 45 l6 4 M63 45 l-6 4" stroke="#5a3d33" stroke-width="2.4" stroke-linecap="round"/>' : '<circle cx="40" cy="47" r="3.6" fill="#2a1f1c"/><circle cx="60" cy="47" r="3.6" fill="#2a1f1c"/><circle cx="41.3" cy="45.6" r="1.3" fill="#fff"/><circle cx="61.3" cy="45.6" r="1.3" fill="#fff"/>'}
    <path d="M44 54 Q50 ${hurt ? 51 : 58} 56 54" stroke="#2a1f1c" stroke-width="2" fill="none" stroke-linecap="round"/><ellipse cx="32" cy="53" rx="4" ry="2.4" fill="#ff8fb1" opacity=".6"/><ellipse cx="68" cy="53" rx="4" ry="2.4" fill="#ff8fb1" opacity=".6"/></svg>`;
}

function pieceHTML(p) {
  if (p.block) return frostSVG(p.hp);
  if (p.sp === 'rainbow') return donutSVG();
  if (p.lock) return treatSVG(p.t) + LOCK;
  const extra = p.sp === 'row' ? `<span class="m3-stripe row"></span>` : p.sp === 'col' ? `<span class="m3-stripe col"></span>` : p.sp === 'bomb' ? `<span class="m3-bomb"></span>` : '';
  return treatSVG(p.t) + extra;
}

// Power-ups for Cake Match, bought with coins (a few a day) and used from the tray under the board.
export const POWERUPS = [
  { id: 'bomb', name: 'Cherry bomb', coins: 120, tip: 'Tap a spot to blast the cakes around it.', target: true,
    svg: `<svg viewBox="0 0 40 40"><circle cx="18" cy="24" r="12" fill="#e0325a" stroke="${OUT}" stroke-width="2"/><circle cx="14" cy="20" r="3" fill="#fff" opacity=".6"/><path d="M24 14 Q28 6 34 8" stroke="${OUT}" stroke-width="2" fill="none"/><path d="M34 4 L35 8 L39 9 L35 10 L34 14 L33 10 L29 9 L33 8Z" fill="#ffd86b" stroke="${OUT}" stroke-width="1"/></svg>` },
  { id: 'pin', name: 'Rolling pin', coins: 100, tip: 'Tap a row to flatten every cake in it.', target: true,
    svg: `<svg viewBox="0 0 40 40"><rect x="9" y="15" width="22" height="11" rx="5" fill="#f2c27e" stroke="${OUT}" stroke-width="2"/><rect x="2" y="18" width="8" height="5" rx="2.5" fill="#e09a5a" stroke="${OUT}" stroke-width="1.8"/><rect x="30" y="18" width="8" height="5" rx="2.5" fill="#e09a5a" stroke="${OUT}" stroke-width="1.8"/><path d="M13 18 Q20 16 27 18" stroke="#fff" stroke-width="1.6" fill="none" opacity=".7"/></svg>` },
  { id: 'whisk', name: 'Whisk', coins: 50, tip: 'Mixes up the whole board.', target: false,
    svg: `<svg viewBox="0 0 40 40"><path d="M20 4 V16" stroke="#b48ae6" stroke-width="4" stroke-linecap="round"/><path d="M20 16 C10 22 12 36 20 36 C28 36 30 22 20 16Z M20 16 C15 24 16 34 20 36 C24 34 25 24 20 16Z" fill="none" stroke="${OUT}" stroke-width="1.8"/><path d="M8 10 l3 2 M32 10 l-3 2 M6 22 h4 M34 22 h-4" stroke="#ff8fb1" stroke-width="2" stroke-linecap="round"/></svg>` },
  { id: 'moves', name: '+5 moves', coins: 150, tip: 'Five more moves for this level.', target: false,
    svg: `<svg viewBox="0 0 40 40"><ellipse cx="20" cy="28" rx="16" ry="6" fill="#fff" stroke="${OUT}" stroke-width="2"/><circle cx="20" cy="17" r="11" fill="#9fd88a" stroke="${OUT}" stroke-width="2"/><text x="20" y="21.5" text-anchor="middle" font-size="12" font-weight="800" fill="#fff" font-family="sans-serif">+5</text></svg>` },
];
export const PU_DAILY = 5;
function puState() {
  const g = G.state.games;
  if (!g.matchPU) g.matchPU = { bomb: 1, pin: 1, whisk: 0, moves: 0 }; // a little welcome gift
  if (g.matchPUDay !== dayKey()) { g.matchPUDay = dayKey(); g.matchPUBought = 0; }
  return g.matchPU;
}
const puBuysLeft = () => { puState(); return Math.max(0, PU_DAILY - (G.state.games.matchPUBought || 0)); };
function buyPU(id) {
  const pu = POWERUPS.find((x) => x.id === id); const s = G.state; const own = puState();
  if (!pu || puBuysLeft() <= 0 || s.money < pu.coins) return false;
  s.money -= pu.coins; own[id] = (own[id] || 0) + 1; s.games.matchPUBought += 1;
  play('coin'); save(); changed('money');
  return true;
}

export function openCakeMatch(onClose) {
  const api = shell('Cake Match', 'points', 'matchBest', onClose);
  const g = G.state.games;
  if (!g.matchLevel) g.matchLevel = 1;
  if (!g.matchStars) g.matchStars = {};
  // Players who had already beaten the old final level move straight on to the new chapters.
  while (g.matchStars[g.matchLevel] && g.matchLevel < LEVELS.length) g.matchLevel += 1;
  api.wrap.querySelector('.stack-best').innerHTML = `Level<br><b data-best>${g.matchLevel}</b>`;

  const map = () => {
    const top = Math.min(g.matchLevel, LEVELS.length);
    card(api, `<h2>Cake Match</h2><div class="mg-cakes">${[0, 1, 2, 3].map(treatSVG).join('')}${donutSVG()}</div>
      <p>Swap two cakes next to each other to make a line of three or more. Make four in a line, an L shape or five in a line for special cakes!</p>
      <p class="small">${LEVEL_COUNT} levels, with a boss cake every 10.${g.matchLevel > 30 ? ' Watch out for frosting and ribbon-tied cakes!' : ''}</p>
      <div class="m3-map">${LEVELS.map((L) => {
        const st = g.matchStars[L.n] || 0;
        const open = L.n <= top;
        return `<button class="m3-lvl ${open ? '' : 'locked'} ${L.n === top ? 'next' : ''} ${L.boss ? 'boss' : ''}" data-lvl="${L.n}" ${open ? '' : 'disabled'}><b>${L.boss ? '♛' : ''}${L.n}</b><span>${open ? '★'.repeat(st) + '☆'.repeat(3 - st) : '🔒'}</span></button>`;
      }).join('')}</div>
      <p class="small">${playsLine('match')}</p>`, () => play_(top), `Play level ${top}`);
    api.msg.querySelectorAll('[data-lvl]').forEach((b) => { b.onclick = (e) => { e.stopPropagation(); api.msg.innerHTML = ''; play_(+b.dataset.lvl); }; });
    const nx = api.msg.querySelector('.m3-lvl.next');
    const mp = api.msg.querySelector('.m3-map');
    if (nx && mp) mp.scrollTop = nx.offsetTop - mp.offsetTop - mp.clientHeight / 2 + nx.offsetHeight / 2;
    const pb = document.createElement('button'); pb.className = 'pill'; pb.textContent = 'Power-ups';
    pb.onclick = (e) => { e.stopPropagation(); puShop(); };
    api.msg.querySelector('.btns').prepend(pb);
  };
  const puShop = () => {
    const own = puState();
    card(api, `<h2>Power-ups</h2><p class="small">Buy with coins, then tap them in the tray under the board. You can buy <b>${puBuysLeft()} more</b> today. You have ${ico('coin')} <b>${money(G.state.money)}</b>.</p>
      <div class="pu-shop">${POWERUPS.map((p) => `<div class="pu-row"><div class="pu-ico">${p.svg}<i>${own[p.id] || 0}</i></div><div class="grow"><b>${p.name}</b><br><span>${p.tip}</span></div><button class="buy" data-pu="${p.id}" ${puBuysLeft() <= 0 || G.state.money < p.coins ? 'disabled' : ''}>${ico('coin')} ${p.coins}</button></div>`).join('')}</div>`, map, 'Back to levels');
    api.msg.querySelectorAll('[data-pu]').forEach((b) => { b.onclick = (e) => { e.stopPropagation(); if (buyPU(b.dataset.pu)) puShop(); }; });
  };

  const TIPS = {
    boss: { at: (L) => !!L.boss, h: 'Boss cake!', t: (L) => `<div class="m3-tipart">${bossSVG(L.boss)}</div><p>The <b>${L.boss.name}</b> wants a battle! Every cake you clear takes a bite out of it. Empty its health bar before you run out of moves.${L.boss.throws ? ' Careful: it flings frosting onto the board!' : ''}</p>` },
    treats: { at: (L) => L.n >= NEW_TREATS, h: 'New treats!', t: () => `<div class="mg-cakes">${treatSVG(6)}${treatSVG(7)}</div><p>Cherry pies and watermelon jellies have joined the bakery.</p>` },
    frost: { at: (L) => L.frost.length > 0, h: 'Frosting blocks', t: () => `<div class="mg-cakes">${frostSVG(1)}${frostSVG(2)}</div><p>Frosting can't be moved. Make matches <b>next to it</b> to scrape it away. Sprinkled frosting needs two hits.</p>` },
    locks: { at: (L) => L.locks.length > 0, h: 'Ribbon-tied cakes', t: () => `<div class="mg-cakes"><div class="m3-tipcake">${treatSVG(0)}${LOCK}</div></div><p>These cakes are tied up with ribbon and can't be swapped. Match them in a line to untie the ribbon.</p>` },
  };
  if (!g.matchTips) g.matchTips = {};
  const play_ = (n) => {
    const L0 = LEVELS[n - 1];
    const tipKey = Object.keys(TIPS).find((k) => !g.matchTips[k] && TIPS[k].at(L0));
    if (tipKey) {
      g.matchTips[tipKey] = true; save();
      card(api, `<h2>${TIPS[tipKey].h}</h2>${TIPS[tipKey].t(L0)}`, () => play_(n), "Let's go!");
      return;
    }
    if (!usePlay(api, 'match')) return;
    const L = LEVELS[n - 1];
    const boss = L.boss ? { ...L.boss, left: L.boss.hp } : null;
    let throwIn = 4;
    let score = 0;
    let moves = L.moves;
    let busy = false;
    let over = false;
    let uid = 0;
    const need = L.collect.map((c) => ({ ...c, got: 0 }));
    api.setScore(0);
    api.field.innerHTML = `<div class="m3-goals"><div class="m3-moves"><b data-moves>${moves}</b><small>moves</small></div>
        <div class="m3-need" data-need></div><div class="m3-lv">${boss ? 'Boss' : 'Level'} ${n}</div></div>
      <div class="m3-starbar"><div data-sb></div>${[1, 2].map((k) => `<i style="left:${(L.stars[k] / L.stars[2]) * 100}%"></i>`).join('')}</div>
      <div class="m3-board" data-board></div>
      <div class="m3-tray" data-tray></div>
      <div class="m3-legend"><span><i class="m3-lg stripe"></i>4 in a row: clears a line</span><span><i class="m3-lg bomb"></i>L or T: cherry bomb</span><span><i class="m3-lg donut"></i>5 in a row: sprinkle donut</span></div>`;
    const boardEl = api.field.querySelector('[data-board]');
    const size = Math.floor(Math.min(api.field.clientWidth - 30, (api.field.clientHeight - 210) * (COLS / ROWS)) / COLS);
    boardEl.style.width = size * COLS + 'px';
    boardEl.style.height = size * ROWS + 'px';
    boardEl.style.setProperty('--s', size + 'px');
    const grid = Array.from({ length: ROWS }, () => Array(COLS).fill(null));

    const frostLeft = () => grid.flat().filter((p) => p && p.block).length;
    const locksLeft = () => grid.flat().filter((p) => p && p.lock).length;
    const drawNeed = () => {
      const bits = need.map((c) => `<span class="${c.got >= c.n ? 'done' : ''}">${treatSVG(c.t)}<b>${c.got >= c.n ? '✓' : c.n - c.got}</b></span>`);
      if (L.frostGoal) { const f = frostLeft(); bits.push(`<span class="${f ? '' : 'done'}">${frostSVG(1)}<b>${f || '✓'}</b></span>`); }
      if (L.lockGoal) { const k = locksLeft(); bits.push(`<span class="${k ? '' : 'done'}"><i class="m3-tipcake">${treatSVG(L.pal[0])}${LOCK}</i><b>${k || '✓'}</b></span>`); }
      api.field.querySelector('[data-need]').innerHTML = boss
        ? `<span class="m3-boss" data-boss>${bossSVG(boss)}<span class="m3-hp"><i style="width:${(boss.left / boss.hp) * 100}%"></i></span><b>${boss.left}</b></span>`
        : bits.length ? bits.join('') : `<span class="pts">Get <b>${L.score.toLocaleString()}</b> points</span>`;
      api.field.querySelector('[data-moves]').textContent = moves;
      api.field.querySelector('[data-sb]').style.width = Math.min(100, (score / L.stars[2]) * 100) + '%';
      api.setScore(score.toLocaleString());
    };

    const place = (p, r, c) => { p.r = r; p.c = c; p.el.style.transform = `translate(${c * size}px, ${r * size}px)`; };
    const make = (r, c, t, sp = null, fromRow = r) => {
      const el = document.createElement('div');
      el.className = 'm3-piece';
      const p = { id: ++uid, t, sp, el, r, c };
      if (t < 0) { p.block = 'frost'; p.hp = 1; }
      el.innerHTML = pieceHTML(p);
      el.style.transform = `translate(${c * size}px, ${fromRow * size}px)`;
      boardEl.appendChild(el);
      grid[r][c] = p;
      return p;
    };
    const rnd = () => L.pal[Math.floor(Math.random() * L.pal.length)];
    const frostAt = new Map(L.frost.map((f) => [`${f.r},${f.c}`, f.hp]));
    const lockAt = new Set(L.locks.map((f) => `${f.r},${f.c}`));
    const fixed = (p) => p && (p.block || p.lock);
    // Fill without any ready-made lines.
    for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) {
      if (frostAt.has(`${r},${c}`)) { const p = make(r, c, -1); p.block = 'frost'; p.hp = frostAt.get(`${r},${c}`); p.el.innerHTML = pieceHTML(p); continue; }
      let t;
      do { t = rnd(); } while ((c >= 2 && grid[r][c - 1].t === t && grid[r][c - 2].t === t) || (r >= 2 && grid[r - 1][c].t === t && grid[r - 2][c].t === t));
      const p = make(r, c, t);
      if (lockAt.has(`${r},${c}`)) { p.lock = true; p.el.innerHTML = pieceHTML(p); }
    }
    requestAnimationFrame(() => grid.flat().forEach((p) => place(p, p.r, p.c)));
    let armed = null;
    const trayEl = api.field.querySelector('[data-tray]');
    const drawTray = () => {
      const own = puState();
      trayEl.innerHTML = POWERUPS.map((p) => `<button class="pu-btn ${armed === p.id ? 'on' : ''}" data-use="${p.id}">${p.svg}<i>${own[p.id] ? own[p.id] : `${ico('coin')}${p.coins}`}</i></button>`).join('')
        + `<div class="pu-tip">${armed ? POWERUPS.find((p) => p.id === armed).tip : 'Power-ups'}</div>`;
      trayEl.querySelectorAll('[data-use]').forEach((b) => { b.onclick = async (e) => {
        e.stopPropagation();
        if (busy || over) return;
        const id = b.dataset.use; const pu = POWERUPS.find((x) => x.id === id); const own = puState();
        if (!own[id]) {
          if (puBuysLeft() <= 0) { floatText('No more today!'); return; }
          if (!buyPU(id)) { floatText('Need more coins'); return; }
          floatText('Bought!'); drawTray(); return;
        }
        if (pu.target) { armed = armed === id ? null : id; drawTray(); return; }
        own[id] -= 1; save();
        busy = true;
        if (id === 'moves') { moves += 5; floatText('+5 moves!'); play('yay'); }
        if (id === 'whisk') { await shuffle(); }
        drawNeed(); drawTray(); busy = false;
      }; });
    };
    const firePU = async (id, at) => {
      const own = puState(); own[id] -= 1; save();
      armed = null; busy = true; hideHint();
      const set = new Set();
      if (id === 'bomb') for (let dr = -1; dr <= 1; dr++) for (let dc = -1; dc <= 1; dc++) { const q = grid[at.r + dr] && grid[at.r + dr][at.c + dc]; if (q) set.add(q); }
      if (id === 'pin') for (let c = 0; c < COLS; c++) set.add(grid[at.r][c]);
      play('yay'); floatText(id === 'bomb' ? 'Boom!' : 'Flattened!');
      await blast(set, 2); await gravity(); await resolve();
      drawNeed(); drawTray(); busy = false;
      if (won()) finish(true);
    };
    // First move hint: a little hand shows a swap on level 1.
    let hintEl = null;
    const hideHint = () => { if (hintEl) { hintEl.remove(); hintEl = null; } };
    const showHint = () => {
      for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS - 1; c++) {
        const a = grid[r][c]; const b = grid[r][c + 1];
        if (fixed(a) || fixed(b)) continue;
        swapCells(a, b, false); const ok = findRuns().length > 0; swapCells(a, b, false);
        if (ok) {
          hintEl = document.createElement('div'); hintEl.className = 'm3-hand';
          hintEl.style.setProperty('--x0', `${(c + 0.5) * size}px`); hintEl.style.setProperty('--x1', `${(c + 1.5) * size}px`); hintEl.style.top = `${(r + 0.55) * size}px`;
          hintEl.innerHTML = '<span>👆</span><b>Swipe to swap!</b>';
          boardEl.appendChild(hintEl);
          return;
        }
      }
    };
    drawNeed();
    drawTray();
    if (n <= 2 && !g.matchHinted) setTimeout(() => { if (!over) showHint(); }, 700);

    const same = (a, b) => a && b && !a.block && !b.block && a.sp !== 'rainbow' && b.sp !== 'rainbow' && a.t === b.t;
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
        if (fixed(grid[r][c])) continue;
        if (grid[r][c].sp) return true;
        for (const [dr, dc] of [[0, 1], [1, 0]]) {
          const r2 = r + dr; const c2 = c + dc;
          if (r2 >= ROWS || c2 >= COLS || fixed(grid[r2][c2])) continue;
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
      // Matches scrape any frosting right next to them (once per blast).
      const hit = new Set();
      for (const p of all) if (!p.block) for (const [dr, dc] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const q = grid[p.r + dr] && grid[p.r + dr][p.c + dc];
        if (q && q.block && !all.has(q)) hit.add(q);
      }
      hit.forEach((q) => all.add(q));
      let bites = 0;
      for (const p of all) {
        if (p.keep) { p.keep = false; continue; }
        if (p.block) {
          p.hp -= 1;
          if (p.hp > 0) { p.el.innerHTML = pieceHTML(p); p.el.classList.remove('born'); void p.el.offsetWidth; p.el.classList.add('born'); continue; }
          grid[p.r][p.c] = null; p.el.classList.add('pop'); setTimeout(() => p.el.remove(), 260); bites += 1;
          continue;
        }
        if (p.lock) { p.lock = false; p.el.innerHTML = pieceHTML(p); p.el.classList.add('born'); bites += 1; continue; }
        bites += 1;
        grid[p.r][p.c] = null;
        p.el.classList.add('pop');
        setTimeout(() => p.el.remove(), 260);
        if (p.sp !== 'rainbow') need.forEach((c) => { if (c.t === p.t && c.got < c.n) c.got++; });
      }
      score += all.size * 10 * mult;
      if (boss && bites) {
        boss.left = Math.max(0, boss.left - bites);
        const bEl = api.field.querySelector('[data-boss]');
        drawNeed();
        const nb = api.field.querySelector('[data-boss]');
        if (nb) { nb.innerHTML = nb.innerHTML.replace(bossSVG(boss), bossSVG(boss, true)); nb.classList.add('hit'); setTimeout(() => { if (nb.isConnected) { nb.classList.remove('hit'); drawNeed(); } }, 350); }
        if (!bEl) drawNeed();
      }
      drawNeed();
      if (all.size >= 6) play('yay'); else play('pat');
      await wait(260);
    };

    // Frosting and ribbon-tied cakes stay put; everything else falls past them.
    const gravity = async () => {
      for (let c = 0; c < COLS; c++) {
        const free = []; const movers = [];
        for (let r = ROWS - 1; r >= 0; r--) {
          const p = grid[r][c];
          if (fixed(p)) continue;
          free.push(r);
          if (p) { movers.push(p); grid[r][c] = null; }
        }
        movers.forEach((p, k) => { grid[free[k]][c] = p; place(p, free[k], c); });
        for (let k = movers.length, j = 1; k < free.length; k++, j++) { const r = free[k]; const p = make(r, c, rnd(), null, -j); requestAnimationFrame(() => requestAnimationFrame(() => place(p, r, c))); }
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
        const ps = grid.flat().filter((p) => !fixed(p) && !p.sp);
        const ts = ps.map((p) => p.t).sort(() => Math.random() - 0.5);
        ps.forEach((p, i) => { p.t = ts[i]; p.el.innerHTML = pieceHTML(p); });
      } while (findRuns().length || !hasMove());
      await wait(300);
    };

    const floatText = (t) => { const f = document.createElement('div'); f.className = 'stack-flash'; f.textContent = t; api.field.appendChild(f); setTimeout(() => f.remove(), 800); };

    const won = () => {
      if (boss) return boss.left <= 0;
      const goals = need.length || L.frostGoal || L.lockGoal;
      return goals ? need.every((c) => c.got >= c.n) && (!L.frostGoal || !frostLeft()) && (!L.lockGoal || !locksLeft()) : score >= L.score;
    };
    // Boss cakes from level 30 flick a blob of frosting onto the board every few moves.
    const bossThrow = async () => {
      if (!boss || !boss.throws || --throwIn > 0) return;
      throwIn = 4;
      const spots = grid.flat().filter((p) => p && !fixed(p) && !p.sp && p.r >= 2);
      if (!spots.length) return;
      const p = spots[Math.floor(Math.random() * spots.length)];
      p.block = 'frost'; p.hp = 1; p.t = -1; p.el.innerHTML = pieceHTML(p); p.el.classList.add('born');
      floatText('Splat!');
      play('pat');
      await wait(250);
      if (!hasMove()) await shuffle();
    };

    const finish = async (win) => {
      over = true;
      if (win && moves > 0) { floatText('Sugar rush!'); score += moves * 60; moves = 0; drawNeed(); await wait(500); }
      const stars = win ? 1 + (score >= L.stars[1] ? 1 : 0) + (score >= L.stars[2] ? 1 : 0) : 0;
      if (win) {
        g.matchStars[n] = Math.max(g.matchStars[n] || 0, stars);
        if (n === g.matchLevel && n < LEVELS.length) g.matchLevel = n + 1;
        api.wrap.querySelector('[data-best]').textContent = g.matchLevel;
      }
      const left = boss ? 1 - boss.left / boss.hp : need.length ? need.reduce((a, c) => a + Math.min(c.got, c.n), 0) / Math.max(1, need.reduce((a, c) => a + c.n, 0)) : L.score ? score / L.score : 0.5;
      const pts = win ? 6 + stars * 4 + (boss ? 6 : 0) : Math.floor(Math.min(1, left) * 6);
      // Cake Match pays less per game than the others (it has 15 reward games a day),
      // but higher levels pay more, so progress feels rewarding over time.
      const r = reward('match', pts, 0.15 + 0.02 * Math.min(n, 40) + 0.005 * Math.max(0, n - 40));
      if (win && boss) confetti(30);
      if (win) play('yay');
      setTimeout(() => {
        card(api, win
          ? `<h2>${boss ? `You beat the ${boss.name}!` : `Level ${n} done!`}</h2><div class="m3-stars">${[1, 2, 3].map((k) => `<span class="${k <= stars ? 'on' : ''}">★</span>`).join('')}</div><p>${score.toLocaleString()} points</p>${r.html}<p class="small">${playsLine('match')}</p>`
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
      if (fixed(a) || fixed(b)) { [a, b].filter(fixed).forEach((p) => { p.el.classList.remove('nope'); void p.el.offsetWidth; p.el.classList.add('nope'); }); sel = null; boardEl.querySelectorAll('.sel').forEach((x) => x.classList.remove('sel')); return; }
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
      if (!won() && moves > 0) await bossThrow();
      drawNeed();
      busy = false;
      if (won()) finish(true);
      else if (moves <= 0) outOfMoves();
    };

    // Out of moves: offer 5 more (use one you own, or buy one here) before the level ends.
    const outOfMoves = () => {
      busy = true;
      const own = puState(); const pu = POWERUPS.find((x) => x.id === 'moves');
      const have = own.moves || 0; const buys = puBuysLeft(); const cash = G.state.money;
      const canBuy = buys > 0 && cash >= pu.coins;
      const label = have ? `Use +5 moves (you have ${have})` : `Buy +5 moves for ${ico('coin')} ${money(pu.coins)}`;
      const note = have ? '' : buys <= 0 ? 'You\'ve bought all of today\'s power-ups.' : !canBuy ? `You have ${ico('coin')} ${money(cash)}. Not quite enough.` : `You can buy ${buys} more power-up${buys === 1 ? '' : 's'} today.`;
      api.msg.innerHTML = `<div class="stack-card"><h2>Out of moves!</h2><div class="m3-plus5">${pu.svg}</div><p>So close! Keep going with 5 more moves?</p>
        ${have || canBuy ? `<button class="pill go big-go" data-more>${label}</button>` : ''}${note ? `<p class="small">${note}</p>` : ''}
        <div class="btns sub-row"><button class="pill" data-giveup>${have || canBuy ? 'No thanks' : 'OK'}</button></div></div>`;
      const more = api.msg.querySelector('[data-more]');
      if (more) more.onclick = (e) => {
        e.stopPropagation();
        if (!(own.moves > 0) && !buyPU('moves')) return;
        own.moves -= 1; save();
        api.msg.innerHTML = '';
        moves += 5; floatText('+5 moves!'); play('yay'); drawNeed(); drawTray(); busy = false;
      };
      api.msg.querySelector('[data-giveup]').onclick = (e) => { e.stopPropagation(); api.msg.innerHTML = ''; finish(false); };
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
      if (hintEl) { hideHint(); g.matchHinted = true; save(); }
      if (armed) { const t = cellAt(e); if (t) firePU(armed, t); return; }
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

// Seasons ingredients (days 11 to 40). Ice, cinnamon and sprinkles are toppings: they draw on top, not as a layer.
Object.assign(ING, {
  ice: { name: 'Ice', color: '#cdeeff', icon: `<svg viewBox="0 0 24 24"><rect x="3" y="8" width="11" height="11" rx="2.5" fill="#eaf8ff" stroke="#5aa9d6" stroke-width="1.5" transform="rotate(-8 8 13)"/><rect x="11" y="4" width="10" height="10" rx="2.5" fill="#eaf8ff" stroke="#5aa9d6" stroke-width="1.5" transform="rotate(10 16 9)"/><path d="M6 11 H9 M14 7 H16" stroke="#fff" stroke-width="1.6" stroke-linecap="round"/></svg>` },
  honey: { name: 'Honey', color: '#f6c443', icon: `<svg viewBox="0 0 24 24"><path d="M6 9 Q6 6 12 6 Q18 6 18 9 V18 Q18 21 12 21 Q6 21 6 18Z" fill="#f6c443" stroke="${OUT}" stroke-width="1.5"/><rect x="7" y="3.5" width="10" height="3.5" rx="1.4" fill="#fff3d6" stroke="${OUT}" stroke-width="1.3"/><path d="M9 9.5 V13 Q9 14.5 10 13 V10" fill="#ffe08a"/><path d="M8 15 H16" stroke="#e8a43a" stroke-width="1.2"/></svg>` },
  cinnamon: { name: 'Cinnamon', color: '#b8683a', icon: `<svg viewBox="0 0 24 24"><path d="M4 17 L17 4 Q19.5 3.5 20 6 L7 19 Q4.5 19.5 4 17Z" fill="#c47a45" stroke="${OUT}" stroke-width="1.4"/><path d="M7 21 L20 8 Q22 8 21.5 10.5 L9.5 22 Q7 23 7 21Z" fill="#b8683a" stroke="${OUT}" stroke-width="1.4"/><circle cx="18.6" cy="5.4" r="1.2" fill="#8a4a2a"/></svg>` },
  lavender: { name: 'Lavender', color: '#c9b2f0', icon: `<svg viewBox="0 0 24 24"><path d="M12 22 V9" stroke="#6cbf5c" stroke-width="1.8"/><path d="M12 16 Q8 15 7 12" stroke="#6cbf5c" stroke-width="1.5" fill="none"/>${[[12, 4], [10, 6.5], [14, 6.5], [10.5, 9.5], [13.5, 9.5], [12, 12]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="2" ry="2.6" fill="#b49af0" stroke="${OUT}" stroke-width="1"/>`).join('')}</svg>` },
  mint: { name: 'Mint', color: '#9fe3c4', icon: `<svg viewBox="0 0 24 24"><path d="M12 21 C4 18 3 10 9 5 C12 10 13 15 12 21Z" fill="#6fd2a2" stroke="${OUT}" stroke-width="1.4"/><path d="M12 21 C20 18 21 10 15 5 C12 10 11 15 12 21Z" fill="#9fe3c4" stroke="${OUT}" stroke-width="1.4"/><path d="M12 20 Q9 14 9 8 M12 20 Q15 14 15 8" stroke="#3f9e70" stroke-width="1" fill="none"/></svg>` },
  sprinkles: { name: 'Sprinkles', color: '#fff', icon: `<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9" fill="#fff" stroke="${OUT}" stroke-width="1.5"/>${[[8, 8, '#ff8fb1', 30], [13, 7, '#7cc8f0', -30], [15, 12, '#ffe07a', 60], [9, 13, '#9fdc8a', -10], [12, 16, '#b49af0', 10], [16, 16, '#ff8fa3', -50]].map(([x, y, c, r]) => `<rect x="${x - 2}" y="${y - 0.9}" width="4" height="1.8" rx=".9" fill="${c}" transform="rotate(${r} ${x} ${y})"/>`).join('')}</svg>` },
});
const TOPPINGS = ['cream', 'ice', 'cinnamon', 'sprinkles'];

// Recipes, in the order you build them. "day" is the café day they first appear.
export const DRINKS = [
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
  // Cosy season
  { id: 'iced', name: 'Iced latte', parts: ['ice', 'espresso', 'milk'], day: 11 },
  { id: 'honey', name: 'Honey latte', parts: ['espresso', 'honey', 'milk'], day: 13 },
  { id: 'cinroll', name: 'Cinnamon roll latte', parts: ['espresso', 'caramel', 'milk', 'cinnamon'], day: 15 },
  { id: 'icedmatcha', name: 'Iced matcha', parts: ['ice', 'matcha', 'milk'], day: 17 },
  { id: 'honeycocoa', name: 'Honey cream cocoa', parts: ['chocolate', 'honey', 'milk', 'cream'], day: 19 },
  // Garden season
  { id: 'lavender', name: 'Lavender latte', parts: ['espresso', 'lavender', 'milk'], day: 21 },
  { id: 'mintmocha', name: 'Mint mocha', parts: ['espresso', 'mint', 'chocolate', 'milk', 'cream'], day: 23 },
  { id: 'icedberry', name: 'Iced strawberry matcha', parts: ['ice', 'strawberry', 'matcha', 'milk'], day: 25 },
  { id: 'lavhoney', name: 'Lavender honey milk', parts: ['lavender', 'honey', 'milk'], day: 27 },
  { id: 'mintcocoa', name: 'Mint cocoa', parts: ['chocolate', 'mint', 'milk', 'cream'], day: 29 },
  // Party season
  { id: 'bday', name: 'Birthday cake latte', parts: ['espresso', 'vanilla', 'milk', 'sprinkles'], day: 31 },
  { id: 'unicorn', name: 'Unicorn milk', parts: ['strawberry', 'lavender', 'milk', 'sprinkles'], day: 33 },
  { id: 'frappe', name: 'Caramel cinnamon frappé', parts: ['ice', 'espresso', 'caramel', 'cream', 'cinnamon'], day: 35 },
  { id: 'galaxy', name: 'Galaxy latte', parts: ['velvet', 'lavender', 'milk', 'cream'], day: 37 },
  { id: 'golden', name: 'Golden honey latte', parts: ['espresso', 'honey', 'vanilla', 'milk', 'cinnamon'], day: 39 },
];

// Café seasons up to day 50, then the endless café with a theme each day.
const SEASONS = [
  { to: 10, name: 'Opening week' },
  { to: 20, name: 'Cosy season' },
  { to: 30, name: 'Garden season' },
  { to: 40, name: 'Party season' },
  { to: 50, name: 'Master barista season' },
];
const has = (d, ...ks) => d.parts.some((p) => ks.includes(p));
export const CAFE_THEMES = [
  { id: 'iced', name: 'Iced day', blurb: 'Iced drinks are popular and tip double.', match: (d) => has(d, 'ice') },
  { id: 'sweet', name: 'Sweet tooth', blurb: 'Honey, caramel, vanilla and sprinkle drinks tip double.', match: (d) => has(d, 'honey', 'caramel', 'vanilla', 'sprinkles') },
  { id: 'rush', name: 'Rush hour', blurb: 'Three rush hours today, and 10 extra seconds.' },
  { id: 'garden', name: 'Garden party', blurb: 'Lavender, mint, matcha and berry drinks tip double.', match: (d) => has(d, 'lavender', 'mint', 'matcha', 'strawberry') },
  { id: 'critic', name: 'Critic day', blurb: 'Lots of food critics. They tip triple!' },
  { id: 'party', name: 'Party day', blurb: 'Lots of two-drink orders, and sprinkle drinks tip double.', match: (d) => has(d, 'sprinkles') },
  { id: 'cocoa', name: 'Cocoa day', blurb: 'Chocolate drinks are popular and tip double.', match: (d) => has(d, 'chocolate', 'velvet') },
];
const ROMAN = ['', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X'];
const roman = (n) => (n <= 10 ? ROMAN[n] : String(n));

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
  // Milestone cups: earned on café days 10 to 50, not bought.
  { id: 'honey', name: 'Honeycomb', cost: 0, prize: 10, body: '#ffe08a', deco: 'hex' },
  { id: 'lavender', name: 'Lavender field', cost: 0, prize: 20, body: '#e3d6fb', deco: 'flowers' },
  { id: 'party', name: 'Party sprinkles', cost: 0, prize: 30, body: '#fff', deco: 'sprinkles' },
  { id: 'galaxy', name: 'Galaxy', cost: 0, prize: 40, body: '#3b2d5c', deco: 'stars' },
  { id: 'gold', name: 'Golden master', cost: 0, prize: 50, body: '#f7c948', deco: 'shine' },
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
  if (d === 'hex') return [[20, 43], [30, 41], [40, 44], [25, 47]].map(([x, y]) => `<path d="M${x} ${y - 3.4} L${x + 3} ${y - 1.7} V${y + 1.7} L${x} ${y + 3.4} L${x - 3} ${y + 1.7} V${y - 1.7}Z" fill="#f6c443" stroke="#d9962a" stroke-width="1"/>`).join('');
  if (d === 'flowers') return [[19, 43], [30, 42], [41, 44]].map(([x, y]) => `<path d="M${x} ${y + 4} V${y - 1}" stroke="#6cbf5c" stroke-width="1.2"/>${[-3, -1, 1].map((k) => `<ellipse cx="${x}" cy="${y + k}" rx="1.4" ry="1.2" fill="#9b7fe0"/>`).join('')}`).join('');
  if (d === 'sprinkles') return [[18, 41, '#ff8fb1', 30], [24, 46, '#7cc8f0', -30], [30, 41, '#ffe07a', 60], [35, 46, '#9fdc8a', -10], [41, 42, '#b49af0', 10], [27, 44, '#ff8fa3', -50]].map(([x, y, c, r]) => `<rect x="${x - 2}" y="${y - 0.9}" width="4" height="1.8" rx=".9" fill="${c}" transform="rotate(${r} ${x} ${y})"/>`).join('');
  if (d === 'shine') return `<path d="M16 38 L22 48 M22 38 L28 48" stroke="#fff3a6" stroke-width="2.4"/>${[[36, 42], [43, 45]].map(([x, y]) => `<path d="M${x} ${y - 3} Q${x} ${y} ${x + 3} ${y} Q${x} ${y} ${x} ${y + 3} Q${x} ${y} ${x - 3} ${y} Q${x} ${y} ${x} ${y - 3}Z" fill="#fff"/>`).join('')}`;
  return '';
}

export function cupSVG(parts, art = null) {
  const layers = parts.filter((p) => !TOPPINGS.includes(p));
  const h = 30 / Math.max(1, layers.length);
  const fill = layers.map((p, i) => `<rect x="14" y="${54 - (i + 1) * h}" width="32" height="${h + 0.5}" fill="${ING[p].color}"/>`).join('');
  const creamy = parts.includes('cream') || parts.includes('sprinkles');
  const cream = creamy ? `<path d="M14 22 Q14 14 22 15 Q24 8 30 9 Q36 8 38 15 Q46 14 46 22Z" fill="#fff" stroke="${OUT}" stroke-width="1.8"/>` : '';
  const ice = parts.includes('ice') ? [[18, 28], [30, 31], [24, 38]].map(([x, y]) => `<rect x="${x}" y="${y}" width="8" height="8" rx="2" fill="#eaf8ff" fill-opacity=".85" stroke="#7cc8f0" stroke-width="1"/>`).join('') : '';
  const spr = parts.includes('sprinkles') ? [[22, 17, '#ff8fb1', 30], [28, 13, '#7cc8f0', -30], [34, 16, '#ffe07a', 60], [39, 19, '#9fdc8a', -10], [26, 20, '#b49af0', 10]].map(([x, y, c, r]) => `<rect x="${x}" y="${y}" width="4" height="1.6" rx=".8" fill="${c}" transform="rotate(${r} ${x} ${y})"/>`).join('') : '';
  const cin = parts.includes('cinnamon') ? `<path d="M44 14 L49 4" stroke="#b8683a" stroke-width="3" stroke-linecap="round"/>${[[20, creamy ? 19 : 22], [26, creamy ? 16 : 23], [33, creamy ? 18 : 22], [38, creamy ? 15 : 23]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="1" fill="#b8683a"/>`).join('')}` : '';
  const foam = art && !creamy ? `<ellipse cx="30" cy="24" rx="15" ry="4.5" fill="#f2dcc0" stroke="${OUT}" stroke-width="1.4"/>${ART_SVG[art]}` : '';
  return `<svg viewBox="0 0 60 64" aria-hidden="true"><defs><clipPath id="cupclip"><path d="M12 22 H48 L44 56 Q30 60 16 56Z"/></clipPath><clipPath id="cupsleeve"><rect x="0" y="37" width="60" height="12"/></clipPath></defs>
    <g clip-path="url(#cupclip)"><rect x="0" y="0" width="60" height="64" fill="#fff"/>${fill}${ice}${cupSkin.deco ? `<rect x="0" y="36" width="60" height="14" fill="${cupSkin.body}" stroke="${OUT}" stroke-width="1.6"/><g clip-path="url(#cupsleeve)">${cupDeco(cupSkin.deco)}</g>` : ''}</g>
    <path d="M12 22 H48 L44 56 Q30 60 16 56Z" fill="none" stroke="${OUT}" stroke-width="2.4" stroke-linejoin="round"/>
    <path d="M47 28 Q56 28 55 36 Q54 43 45 42" stroke="${OUT}" stroke-width="2.4" fill="none"/>
    ${cream}${spr}${foam}${cin}${parts.length ? '' : heart(30, 40, 12, '#ffc9d9')}</svg>`;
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
  c.stars = c.stars || 0;
  c.prizes = c.prizes || [];
  return c;
}

export function regularsMet() { return cafe().regulars; }

const COFFEE_BASE_SECS = 60;
const creamy = (p) => p.includes('cream') || p.includes('sprinkles');

export function openCoffeeRush(onClose) {
  const api = shell('Coffee Rush', 'served', 'coffeeBest', onClose);
  const C = cafe();
  api.wrap.querySelector('.stack-best').innerHTML = `Day<br><b data-best>${C.day}</b>`;

  const lvl = (id) => C.up[id] || 0;
  const recipesFor = (day) => DRINKS.filter((d) => d.day <= day);
  const ingsFor = (day) => [...new Set(recipesFor(day).flatMap((d) => d.parts))];
  // Up to day 10 the goal grows by one a day, then slowly to 24 by day 50, then very slowly after that.
  const goalFor = (day) => (day <= 10 ? 4 + day : day <= 50 ? 14 + Math.floor((day - 10) / 4) : Math.min(30, 24 + Math.floor((day - 50) / 10)));
  // Longer days later on, so bigger goals and longer recipes stay doable.
  const extraSecs = (day) => Math.min(40, Math.max(0, day - 10));
  const themeFor = (day) => (day > 50 ? CAFE_THEMES[(day * 5) % CAFE_THEMES.length] : null);
  const seasonFor = (day) => (SEASONS.find((x) => day <= x.to) || null);
  const masterRank = (day) => (day > 50 ? 1 + Math.floor((day - 51) / 10) : 0);
  const titleFor = (day) => {
    if (day > 50) return `Master barista ${roman(masterRank(day))}`;
    const m = [...CAFE_MILESTONES].reverse().find((x) => day > x.day && !x.shop);
    return m ? m.title : 'Barista in training';
  };

  // Gives any milestone prizes earned so far (also catches up players who were already past a milestone).
  const claimPrizes = () => {
    const s = G.state;
    const got = [];
    for (const m of CAFE_MILESTONES) {
      if (C.day <= m.day || C.prizes.includes(m.day)) continue;
      C.prizes.push(m.day);
      if (m.cup && !C.cups.includes(m.cup)) C.cups.push(m.cup);
      if (m.decor) {
        if (!s.secrets) s.secrets = {};
        s.secrets.cafe = s.secrets.cafe || Date.now();
        s.apartment.owned[m.decor] = Math.max(1, s.apartment.owned[m.decor] || 0);
      }
      s.hearts += m.hearts;
      got.push({ title: m.title, day: m.day, shop: m.shop, cup: CUPS.find((x) => x.id === m.cup), decor: FURNITURE.find((x) => x.id === m.decor), hearts: m.hearts });
    }
    // Endless café: a new Master rank every 10 days after day 50.
    for (let d = 60; d < C.day; d += 10) {
      if (C.prizes.includes(d)) continue;
      C.prizes.push(d);
      const rank = masterRank(d + 1);
      const h = 25 + 5 * Math.min(10, rank);
      s.hearts += h; C.tips += 50;
      got.push({ title: `Master barista ${roman(rank)}`, day: d, hearts: h, tips: 50 });
    }
    if (got.length) { save(); changed('money'); }
    return got;
  };
  const prizeHTML = (got) => got.map((p) => `<div class="cf-prize"><b>Day ${p.day} prize: ${esc(p.title)}!</b>
      <div class="cf-prize-row">${p.cup ? `<span>${(() => { const prev = cupSkin; cupSkin = p.cup; const a = cupSVG(['espresso', 'milk'], 'heart'); cupSkin = prev; return a; })()}<small>${esc(p.cup.name)} cup</small></span>` : ''}
      ${p.decor ? `<span>${furnitureSVG(p.decor.id, COWS)}<small>${esc(p.decor.name)}</small></span>` : ''}
      ${p.shop ? `<span>${PROP_ICON.bakery()}<small>+5% on every bookshop sale</small></span>` : ''}
      <span class="cf-prize-gift">${ico('heart')} ${p.hearts}${p.tips ? `<br>${ico('coin')} ${p.tips} tips` : ''}</span></div></div>`).join('')
    + (got.some((p) => p.decor) ? '<p class="small">Your café furniture is waiting in Storage upstairs.</p>' : '')
    + (got.some((p) => p.shop) ? '<p class="small">The bakery case is in your bookshop now. Move it with "Move things around".</p>' : '');

  const special = () => { const pool = recipesFor(C.day); return pool[(C.day * 7 + new Date().getDate()) % pool.length]; };
  const home = () => {
    cupSkin = CUPS.find((x) => x.id === C.cup) || CUPS[0];
    const caught = claimPrizes();
    if (caught.length) {
      play('yay'); confetti(40);
      card(api, `<h2>Café prizes!</h2>${prizeHTML(caught)}`, () => home(), 'Yay!');
      return;
    }
    const newOnes = DRINKS.filter((d) => d.day === C.day);
    const theme = themeFor(C.day);
    const season = seasonFor(C.day);
    const next = CAFE_MILESTONES.find((m) => C.day <= m.day);
    const nextLine = next ? (next.shop ? `Finish day ${next.day} to win a <b>Bakery display case</b> for your bookshop (+5% sales).` : `Finish day ${next.day} to become a <b>${esc(next.title)}</b>.`) : `Every 10 days you go up a Master rank. Next: day ${60 + Math.floor((C.day - 51) / 10) * 10}.`;
    card(api, `<h2>Coffee Rush</h2><div class="mg-cakes">${cupSVG(['espresso', 'milk'], 'heart')}${cupSVG(['strawberry', 'milk', 'cream'])}${cupSVG(['matcha', 'milk'], 'spots')}</div>
      <div class="cf-title">${esc(titleFor(C.day))}${C.stars ? ` &middot; <span class="cf-stars-n">★ ${C.stars}</span>` : ''}</div>
      <p><b>Day ${C.day}</b>${season ? ` &middot; ${esc(season.name)}` : ''}: serve <b>${goalFor(C.day)}</b> drinks to open tomorrow.${newOnes.length ? ` New today: <b>${newOnes.map((d) => esc(d.name)).join(', ')}</b>!` : ''}</p>
      ${theme ? `<div class="cf-theme"><b>Today: ${esc(theme.name)}</b><br>${esc(theme.blurb)}</div>` : ''}
      <p class="small">${nextLine}</p>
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
        return `<button class="cf-cupopt ${C.cup === cp.id ? 'on' : ''}" data-cup="${cp.id}" ${!has && (cp.prize || C.tips < cp.cost) ? 'disabled' : ''}>${art}<span>${esc(cp.name)}</span><em>${has ? (C.cup === cp.id ? 'Using' : 'Owned') : cp.prize ? `Day ${cp.prize} prize` : `${cp.cost} tips`}</em></button>`;
      }).join('')}</div>`, () => home(), 'Back');
    api.msg.querySelectorAll('[data-cup]').forEach((b) => { b.onclick = (e) => {
      e.stopPropagation();
      const cp = CUPS.find((x) => x.id === b.dataset.cup);
      if (!C.cups.includes(cp.id)) { if (cp.prize || C.tips < cp.cost) return; C.tips -= cp.cost; C.cups.push(cp.id); play('coin'); }
      C.cup = cp.id; cupSkin = cp; save(); cupShop();
    }; });
  };

  const startDay = () => {
    if (!usePlay(api, 'coffee')) return;
    const day = C.day;
    const goal = goalFor(day);
    const relaxed = C.relaxed;
    const theme = themeFor(day);
    const total = COFFEE_BASE_SECS + lvl('machine') * 6 + extraSecs(day) + (theme?.id === 'rush' ? 10 : 0);
    const stations = lvl('station') ? 2 : 1;
    const pool = recipesFor(day);
    const ings = [...ingsFor(day), ...(lvl('pastry') ? ['pastry'] : [])];
    const todays = special();
    // Rush hours from day 20: 10 seconds where cows get impatient faster but tip double.
    const rushAt = relaxed || day < 20 ? [] : theme?.id === 'rush' ? [0.85, 0.6, 0.3] : [0.66, 0.33];
    const twoChance = day < 31 ? 0 : theme?.id === 'party' ? 0.4 : 0.2;
    const criticChance = day < 41 ? 0 : theme?.id === 'critic' ? 0.35 : 0.12;
    const sigChance = day < 41 ? 0 : 0.2;
    let streak = 0;
    let served = 0;
    let tipsToday = 0;
    let mistakes = 0;
    let left = total;
    let rush = 0;
    let cup = [];
    let art = null;
    let over = false;
    const slots = [];
    api.setScore(0);
    api.field.innerHTML = `${relaxed ? '<div class="cf-relax">Relaxed mode: take your time</div>' : '<div class="mg-timer"><div data-bar></div></div>'}
      <div class="cf-goal">Served <b data-served>0</b> / ${goal} &middot; ${ico('coin')} <b data-tips>0</b> tips${theme ? ` &middot; <span class="cf-theme-tag">${esc(theme.name)}</span>` : ''}</div>
      <div class="cf-rush hidden" data-rush>Rush hour! Tips x2</div>
      <div class="cf-stage2 n${stations}" data-stage></div>
      <div class="cf-bar"><div class="cf-cup" data-cup></div>
        <div class="cf-btns"><div class="cf-art"><button class="pill small" data-art="heart">${'♥'} Heart art</button><button class="pill small" data-art="spots">Cow spots</button></div>
        <div class="cf-row"><button class="pill small" data-toss>Start over</button><button class="pill go" data-serve>Serve</button></div></div></div>
      <div class="cf-ings n${ings.length > 12 ? 5 : ings.length > 6 ? 4 : 3}">${ings.map((k) => `<button class="cf-ing" data-ing="${k}">${ING[k].icon}<span>${ING[k].name}</span></button>`).join('')}</div>`;
    const $f = (q) => api.field.querySelector(q);
    const bar = $f('[data-bar]');
    const stage = $f('[data-stage]');
    const rushEl = $f('[data-rush]');
    const flash = (t) => { const f = document.createElement('div'); f.className = 'stack-flash'; f.textContent = t; api.field.appendChild(f); setTimeout(() => f.remove(), 900); };
    const drawCup = () => {
      $f('[data-cup]').innerHTML = cupSVG(cup, art);
      $f('.cf-art').classList.toggle('show', cup.includes('milk') && !creamy(cup));
    };
    const steam = () => {
      const s = document.createElement('div');
      s.className = 'cf-steam'; s.innerHTML = '<i></i><i></i><i></i>';
      $f('[data-cup]').appendChild(s);
      setTimeout(() => s.remove(), 1200);
    };

    // A chef's signature: base, three flavours, milk. Five steps to remember!
    const signature = () => {
      const have = new Set(ings);
      const bases = ['espresso', 'matcha', 'chocolate'].filter((k) => have.has(k));
      const flav = ['caramel', 'vanilla', 'honey', 'lavender', 'mint', 'strawberry', 'pumpkin'].filter((k) => have.has(k)).sort(() => Math.random() - 0.5).slice(0, 3);
      return { id: 'sig', name: "Chef's signature", parts: [bases[Math.floor(Math.random() * bases.length)], ...flav, 'milk'], sig: true };
    };
    const pickDrink = () => {
      if (Math.random() < sigChance) return signature();
      // Newer recipes turn up a bit more often so you get to practise them. On theme days, theme drinks do too.
      const weighted = pool.flatMap((x) => (x.day >= day - 2 || theme?.match?.(x) ? [x, x, x] : [x]));
      return weighted[Math.floor(Math.random() * weighted.length)];
    };
    const withPastry = (d) => (lvl('pastry') && d.parts.length < 6 && Math.random() < 0.3 ? { ...d, parts: [...d.parts, 'pastry'], name: d.name + ' + pastry' } : d);

    const drawSlot = (i) => {
      const s = slots[i];
      const d = s.d;
      const el = stage.children[i];
      const tags = `${s.critic ? '<em class="cr">Food critic</em>' : ''}${s.regular ? '<em>Regular!</em>' : ''}${d.id === todays.id ? '<em class="sp">Special x2</em>' : ''}${theme?.match?.(d) ? `<em class="th">${esc(theme.name)} x2</em>` : ''}${s.of > 1 ? `<em class="two">Drink ${s.of - s.orders.length + 1} of ${s.of}</em>` : ''}`;
      el.innerHTML = `<div class="cf-bubble2">${tags}<b>${esc(d.name)}</b>
          <div class="cf-recipe">${d.parts.map((p) => ING[p].icon).join('<i>›</i>')}${s.want ? `<i>+</i><span class="cf-want">${s.want === 'heart' ? '♥' : 'spots'}</span>` : ''}</div></div>
        <div class="cf-cow2 in${s.critic ? ' critic' : ''}">${cowSVG(s.cow, 'happy')}${s.critic ? '<span class="cf-monocle"></span>' : ''}</div>${relaxed ? '' : '<div class="cf-patience"><div></div></div>'}`;
    };
    const wantFor = (d) => (d.parts.includes('milk') && !creamy(d.parts) && Math.random() < 0.35 ? (Math.random() < 0.5 ? 'heart' : 'spots') : null);
    const patienceFor = (d, regular, critic) => {
      const base = day <= 10 ? Math.max(9, 18 - day * 0.7) : Math.max(7.5, 11 - (day - 10) * 0.08);
      return (base + Math.max(0, d.parts.length - 3) * 1.5) * (1 + 0.2 * lvl('frother')) * (regular ? 1.2 : 1) * (critic ? 0.85 : 1);
    };

    const newCow = (i) => {
      const regs = REGULARS.filter((r) => pool.some((d) => d.id === r.drink));
      let d; let cow; let want = null; let regular = null; let critic = false; let orders;
      if (regs.length && Math.random() < 0.3 + 0.1 * lvl('lights')) {
        regular = regs[Math.floor(Math.random() * regs.length)];
        d = DRINKS.find((x) => x.id === regular.drink);
        cow = COWS.find((x) => x.id === regular.cow);
        want = creamy(d.parts) ? null : regular.art;
        orders = [withPastry(d)];
      } else {
        cow = COWS[Math.floor(Math.random() * COWS.length)];
        critic = Math.random() < criticChance;
        orders = [withPastry(pickDrink())];
        if (Math.random() < twoChance) orders.push(withPastry(pickDrink()));
        want = wantFor(orders[0]);
      }
      d = orders[0];
      const max = patienceFor(d, regular, critic);
      slots[i] = { d, cow, want, regular, critic, max, pat: max, orders, of: orders.length };
      drawSlot(i);
    };
    stage.innerHTML = Array.from({ length: stations }, () => '<div class="cf-slot"></div>').join('');
    for (let i = 0; i < stations; i++) newCow(i);
    drawCup();

    const starsFor = () => {
      if (served < goal) return 0;
      if (relaxed) return mistakes === 0 ? 3 : mistakes <= 2 ? 2 : 1;
      return served >= Math.ceil(goal * 1.4) ? 3 : served >= Math.ceil(goal * 1.2) ? 2 : 1;
    };

    const finishDay = () => {
      if (over) return;
      over = true;
      api.timers.forEach(clearInterval);
      const passed = served >= goal;
      const stars = starsFor();
      C.tips += tipsToday;
      C.stars += stars;
      if (passed) { C.day += 1; api.wrap.querySelector('[data-best]').textContent = C.day; }
      const prizes = passed ? claimPrizes() : [];
      const r = reward('coffee', Math.min(30, served * 2));
      if (passed) { play('yay'); confetti(prizes.length ? 70 : 30); }
      const nextNew = DRINKS.filter((x) => x.day === C.day);
      setTimeout(() => {
        card(api, `<h2>${passed ? `Day ${day} done!` : 'Closing time!'}</h2>
          ${passed ? `<div class="cf-starrow">${[1, 2, 3].map((k) => `<span class="${k <= stars ? 'on' : ''}">★</span>`).join('')}</div>` : ''}
          <p>You served <b>${served}</b> ${served === 1 ? 'drink' : 'drinks'} and earned ${ico('coin')} <b>${tipsToday}</b> tips.</p>
          ${passed ? `<p>Day ${C.day} is open tomorrow${nextNew.length ? ` with a new recipe: <b>${esc(nextNew[0].name)}</b>` : ''}!${C.day === 51 ? ' The <b>endless café</b> is open: a new theme every day!' : ''}</p>${stars < 3 ? `<p class="small">${relaxed ? 'Make no mistakes for 3 stars.' : `Serve ${Math.ceil(goal * (stars < 2 ? 1.2 : 1.4))} for ${stars + 1} stars.`}</p>` : ''}` : `<p>You needed ${goal}. Have another go!</p>`}
          ${prizeHTML(prizes)}${r.html}<p class="small">${playsLine('coffee')}</p>`, () => home(), 'Café');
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
        mistakes += 1;
        cup = []; art = null; drawCup();
        return;
      }
      const s = slots[i];
      let tip = 2 + (relaxed ? 0 : s.pat > s.max * 0.6 ? 2 : s.pat > s.max * 0.3 ? 1 : 0);
      if (art) tip += art === s.want ? 3 : 1;
      if (cup.includes('milk') && lvl('frother')) tip += 1;
      if (lvl('syrups') && cup.some((x) => ['caramel', 'vanilla', 'pumpkin', 'strawberry', 'velvet', 'honey', 'lavender', 'mint'].includes(x))) tip += 1;
      if (cup.includes('pastry')) tip += 3;
      if (s.d.sig) tip += 4;
      if (s.d.id === todays.id) tip *= 2;
      if (theme?.match?.(s.d)) tip *= 2;
      streak += 1;
      if (streak > C.bestStreak) C.bestStreak = streak;
      if (streak >= 3) tip += Math.min(5, streak - 2);
      const lastOfOrder = s.orders.length === 1;
      if (s.of > 1 && lastOfOrder) tip += 3;
      if (rush > 0) tip *= 2;
      if (s.critic) tip *= 3;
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
      flash(s.critic ? `The critic loved it! +${tip}` : !lastOfOrder ? `One more for this cow! +${tip}` : streak >= 3 ? `${streak} in a row! +${tip}` : art && art === s.want ? `Perfect art! +${tip}` : `Thank you! +${tip}`);
      cup = []; art = null; drawCup();
      save();
      if (relaxed && served >= goal) return finishDay();
      if (!lastOfOrder) {
        s.orders.shift();
        s.d = s.orders[0];
        s.want = wantFor(s.d);
        s.pat = Math.min(s.max, s.pat + s.max * 0.5);
        drawSlot(i);
        return;
      }
      newCow(i);
    };
    api.timers.push(setInterval(() => {
      if (over || relaxed) return;
      const before = left / total;
      left -= 0.25;
      const now = left / total;
      if (rushAt.some((t) => before > t && now <= t)) { rush = 10; rushEl.classList.remove('hidden'); flash('Rush hour!'); play('coin'); }
      if (rush > 0) { rush -= 0.25; if (rush <= 0) rushEl.classList.add('hidden'); }
      bar.style.width = Math.max(0, now * 100) + '%';
      bar.classList.toggle('low', left < 10);
      slots.forEach((s, i) => {
        s.pat -= rush > 0 ? 0.35 : 0.25;
        const pb = stage.children[i].querySelector('.cf-patience > div');
        if (pb) pb.style.width = Math.max(0, (s.pat / s.max) * 100) + '%';
        if (s.pat <= 0) { flash(s.critic ? 'The critic wandered off' : 'Moo... they left'); streak = 0; newCow(i); }
      });
      if (left <= 0) finishDay();
    }, 250));
    api.wrap._cf = { slots, served: () => served, finish: finishDay, cheat: (n) => { served = n; } };
  };
  home();
}

// ---------- the games menu ----------
export function openGames(onClose) {
  const row = (key, title, what, art, best, bestLabel = 'Best') => {
    const left = key === 'stack' ? stackPlaysLeft('books') : key === 'blocks' ? catchPlaysLeft() : playsLeftFor(key);
    return `<button class="game-card" data-game="${key}"><span class="game-art">${art}</span>
      <span class="game-txt"><b>${title}</b><small>${what}</small><small>${bestLabel}: ${best || 0}</small></span>
      <span class="game-left ${left ? '' : 'none'}">${left ? `${left} daily ${left === 1 ? 'game' : 'games'} left` : 'Come back tomorrow'}</span></button>`;
  };
  const g = G.state.games;
  const m = openModal(`<h2>Games corner</h2><p class="hint">Every game gives hearts and coins. You get ${REWARDED_PLAYS} daily games of each (Cake Match gets ${capFor('match')}, and higher levels pay more).</p>
    <div class="game-list">
      ${row('stack', 'Book Stack', 'Drop books into a tidy pile.', `<svg viewBox="0 0 24 24"><rect x="3" y="16" width="18" height="5" rx="1.5" fill="#9fd8c4" stroke="${OUT}" stroke-width="1.6"/><rect x="5" y="11" width="15" height="5" rx="1.5" fill="#ffd86b" stroke="${OUT}" stroke-width="1.6"/><rect x="4" y="6" width="14" height="5" rx="1.5" fill="#ff8fb1" stroke="${OUT}" stroke-width="1.6" transform="rotate(-6 11 8)"/></svg>`, g.stackBest)}
      ${G.state.toyShelf ? row('blocks', 'Toy Catch', 'Slide the toy chest to catch falling toys.', `<svg viewBox="0 0 24 24"><circle cx="7" cy="5" r="3" fill="#ff8fa3" stroke="${OUT}" stroke-width="1.3"/><path d="M16 2.5 l1.3 2.6 2.8.3 -2.1 1.9.6 2.8 -2.6 -1.4 -2.6 1.4.6 -2.8 -2.1 -1.9 2.8 -.3Z" fill="#ffd84a" stroke="${OUT}" stroke-width="1.1" stroke-linejoin="round"/><path d="M3 13 H21 L19.5 21 H4.5Z" fill="#ffb3c7" stroke="${OUT}" stroke-width="1.5" stroke-linejoin="round"/><rect x="2" y="11" width="20" height="3" rx="1" fill="#ff8fb1" stroke="${OUT}" stroke-width="1.4"/></svg>`, g.catchBest) : ''}
      ${row('gift', 'Gift Wrap', 'Solve a riddle, then pack and wrap the perfect gift.', boxSVG(5, null, PAPERS[0], BOWS[0]), (g.wrap && g.wrap.level) || 1, 'Level')}
      ${row('match', 'Cake Match', 'Swap and match fruit cakes, level by level.', cakeSVG(CAKES[0]), g.matchLevel || 1, 'Level')}
      ${row('coffee', 'Coffee Rush', 'Run a little café, day by day.', cupSVG(['espresso', 'milk'], 'heart'), (g.cafe && g.cafe.day) || 1, 'Day')}
      ${row('design', 'Room Designer', 'Decorate a room just the way a cow likes it.', furnitureSVG('banana-couch', COWS), g.designBest, 'Best')}
    </div><div class="btns"><button class="pill" data-x>Close</button></div>`, { onClose });
  const root = m;
  root.querySelector('[data-x]').onclick = () => closeModal();
  root.querySelectorAll('[data-game]').forEach((b) => {
    b.onclick = () => {
      closeModal();
      const k = b.dataset.game;
      if (k === 'stack') openBookStack(onClose);
      else if (k === 'blocks') openToyCatch(onClose);
      else if (k === 'gift') openGiftWrap(onClose);
      else if (k === 'match') openCakeMatch(onClose);
      else if (k === 'design') openRoomDesigner(onClose);
      else openCoffeeRush(onClose);
    };
  });
}
