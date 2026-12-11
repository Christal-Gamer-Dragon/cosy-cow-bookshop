// Gift Wrap: a cow tells you a riddle about what they love. Pick the right book, pack it,
// choose the wrapping paper they hint at, and add the bow they want. 5 cows a game.
import { G, save } from './game.js?v=202612111659';
import { COWS, BOOKS, REQUESTS } from './data.js?v=202612111659';
import { cowSVG, bookCoverSVG } from './art.js?v=202612111659';
import { heart } from './cowstyles.js?v=202612111659';
import { ico, esc, confetti } from './ui.js?v=202612111659';
import { play } from './audio.js?v=202612111659';
import { shell, card, reward, usePlay, playsLine } from './minigames.js?v=202612111659';

const OUT = '#6b4a3f';
const st = (w = 2) => `stroke="${OUT}" stroke-width="${w}" stroke-linejoin="round"`;

// ---------- papers and bows ----------
// pattern(id) returns an SVG <pattern> so the paper can fill a box shape.
export const PAPERS = [
  { id: 'dots', name: 'Pink dots', cost: 0, hint: 'pink with little white dots', pat: (id) => `<pattern id="${id}" width="10" height="10" patternUnits="userSpaceOnUse"><rect width="10" height="10" fill="#ff9fbd"/><circle cx="3" cy="3" r="1.6" fill="#fff"/><circle cx="8" cy="8" r="1.6" fill="#fff"/></pattern>` },
  { id: 'stripes', name: 'Mint stripes', cost: 0, hint: 'minty green stripes', pat: (id) => `<pattern id="${id}" width="10" height="10" patternUnits="userSpaceOnUse"><rect width="10" height="10" fill="#c9f0dc"/><rect width="4" height="10" fill="#7cc4a0"/></pattern>` },
  { id: 'kraft', name: 'Brown kraft', cost: 0, hint: 'plain brown paper, simple and natural', pat: (id) => `<pattern id="${id}" width="10" height="10" patternUnits="userSpaceOnUse"><rect width="10" height="10" fill="#d2a679"/><path d="M0 7 L4 6" stroke="#b98a5c" stroke-width=".8"/></pattern>` },
  { id: 'gingham', name: 'Blue gingham', cost: 40, fancy: true, hint: 'blue checks, like a picnic blanket', pat: (id) => `<pattern id="${id}" width="10" height="10" patternUnits="userSpaceOnUse"><rect width="10" height="10" fill="#eef5ff"/><rect width="5" height="10" fill="#a9c8f5" fill-opacity=".6"/><rect width="10" height="5" fill="#a9c8f5" fill-opacity=".6"/></pattern>` },
  { id: 'cowprint', name: 'Cow print', cost: 55, fancy: true, hint: 'black and white spots, just like me', pat: (id) => `<pattern id="${id}" width="16" height="16" patternUnits="userSpaceOnUse"><rect width="16" height="16" fill="#fff"/><path d="M2 3 Q6 0 8 4 Q7 8 3 7Z" fill="#4a3a35"/><path d="M10 10 Q14 9 15 12 Q13 16 10 14Z" fill="#4a3a35"/></pattern>` },
  { id: 'strawberry', name: 'Strawberry', cost: 70, fancy: true, hint: 'covered in strawberries', pat: (id) => `<pattern id="${id}" width="14" height="14" patternUnits="userSpaceOnUse"><rect width="14" height="14" fill="#fff0f4"/><path d="M4 3 Q1 3 2 7 Q3 10 4 10 Q5 10 6 7 Q7 3 4 3Z" fill="#ff5c7a"/><path d="M2.6 3 L4 1.6 L5.4 3Z" fill="#6cc46c"/><path d="M11 9 Q8 9 9 13 Q10 15 11 15 Q12 15 13 13 Q14 9 11 9Z" fill="#ff5c7a"/></pattern>` },
  { id: 'lace', name: 'Katrina lace', cost: 90, fancy: true, hint: 'dark purple lace, a little bit spooky', pat: (id) => `<pattern id="${id}" width="12" height="12" patternUnits="userSpaceOnUse"><rect width="12" height="12" fill="#4b3d6e"/><circle cx="6" cy="6" r="3.4" fill="none" stroke="#c9b8f5" stroke-width=".9"/><circle cx="0" cy="0" r="2" fill="none" stroke="#c9b8f5" stroke-width=".8"/><circle cx="12" cy="12" r="2" fill="none" stroke="#c9b8f5" stroke-width=".8"/></pattern>` },
  { id: 'starry', name: 'Starry night', cost: 110, fancy: true, hint: 'deep blue with golden stars', pat: (id) => `<pattern id="${id}" width="14" height="14" patternUnits="userSpaceOnUse"><rect width="14" height="14" fill="#2f3a6b"/><path d="M4 2 L5 4.5 L7.5 5 L5 5.6 L4 8 L3 5.6 L0.5 5 L3 4.5Z" fill="#ffd36e"/><circle cx="11" cy="11" r=".9" fill="#fff"/></pattern>` },
  { id: 'hearts', name: 'Candy hearts', cost: 60, fancy: true, hint: 'pink with little red hearts', pat: (id) => `<pattern id="${id}" width="12" height="12" patternUnits="userSpaceOnUse"><rect width="12" height="12" fill="#ffe3ec"/><path d="M3 4 a1.5 1.5 0 0 1 3 0 a1.5 1.5 0 0 1 3 0 q0 2 -3 4 q-3 -2 -3 -4Z" fill="#ff5c8a" transform="translate(-1.5 -1)"/><path d="M3 4 a1.2 1.2 0 0 1 2.4 0 a1.2 1.2 0 0 1 2.4 0 q0 1.6 -2.4 3.2 q-2.4 -1.6 -2.4 -3.2Z" fill="#ff9fbd" transform="translate(4 5)"/></pattern>` },
  { id: 'lemon', name: 'Lemon slices', cost: 75, fancy: true, hint: 'sunny yellow with lemon slices', pat: (id) => `<pattern id="${id}" width="14" height="14" patternUnits="userSpaceOnUse"><rect width="14" height="14" fill="#fff8c9"/><circle cx="4" cy="4" r="3" fill="#ffe14d" stroke="#f2c21a" stroke-width=".8"/><path d="M4 1.4 V6.6 M1.4 4 H6.6 M2.2 2.2 L5.8 5.8 M5.8 2.2 L2.2 5.8" stroke="#fff6b0" stroke-width=".5"/><circle cx="11" cy="11" r="2.2" fill="#ffe14d" stroke="#f2c21a" stroke-width=".7"/></pattern>` },
  { id: 'cloud', name: 'Cloudy sky', cost: 85, fancy: true, hint: 'soft blue sky with fluffy clouds', pat: (id) => `<pattern id="${id}" width="18" height="14" patternUnits="userSpaceOnUse"><rect width="18" height="14" fill="#bfe3ff"/><path d="M2 6 a2 2 0 0 1 3 -2 a2.6 2.6 0 0 1 5 1 a1.8 1.8 0 0 1 0 3.4 H3 a1.7 1.7 0 0 1 -1 -2.4Z" fill="#fff"/><path d="M11 12 a1.5 1.5 0 0 1 2.4 -1.4 a2 2 0 0 1 3.6 .8 a1.3 1.3 0 0 1 0 2.4 H12 Z" fill="#fff"/></pattern>` },
  { id: 'confetti', name: 'Party confetti', cost: 100, fancy: true, hint: 'white with party confetti, like a birthday', pat: (id) => `<pattern id="${id}" width="14" height="14" patternUnits="userSpaceOnUse"><rect width="14" height="14" fill="#fffdf8"/><rect x="1" y="2" width="3" height="1.4" fill="#ff6b8b" transform="rotate(30 2 3)"/><rect x="8" y="1" width="3" height="1.4" fill="#6fb8e8" transform="rotate(-25 9 2)"/><rect x="4" y="9" width="3" height="1.4" fill="#ffd36e" transform="rotate(-40 5 10)"/><rect x="10" y="9" width="3" height="1.4" fill="#7cc4a0" transform="rotate(20 11 10)"/><circle cx="7" cy="6" r=".9" fill="#b9a3ec"/></pattern>` },
  { id: 'plaid', name: 'Cosy plaid', cost: 120, fancy: true, hint: 'warm red plaid, like a cosy blanket', pat: (id) => `<pattern id="${id}" width="12" height="12" patternUnits="userSpaceOnUse"><rect width="12" height="12" fill="#e57373"/><rect y="4" width="12" height="4" fill="#c94f4f" fill-opacity=".7"/><rect x="4" width="4" height="12" fill="#c94f4f" fill-opacity=".7"/><path d="M0 1 H12 M0 11 H12 M1 0 V12 M11 0 V12" stroke="#ffe0c2" stroke-width=".5"/></pattern>` },
  { id: 'rainbow', name: 'Secret rainbow', cost: 0, unlock: 21, secret: true, fancy: true, hint: 'every colour of the rainbow', pat: (id) => `<pattern id="${id}" width="24" height="24" patternUnits="userSpaceOnUse" patternTransform="rotate(35)">${['#ff6b6b', '#ffa94d', '#ffe066', '#69db7c', '#74c0fc', '#b197fc'].map((c, i) => `<rect x="${i * 4}" width="4" height="24" fill="${c}"/>`).join('')}</pattern>` },
];
export const BOWS = [
  { id: 'red', name: 'Red ribbon', cost: 0, hint: 'a classic red bow', c: '#e0325a', c2: '#ff6f8a' },
  { id: 'pink', name: 'Pink ribbon', cost: 0, hint: 'a soft pink bow', c: '#ff8fb1', c2: '#ffc9d9' },
  { id: 'blue', name: 'Sky ribbon', cost: 0, hint: 'a sky blue bow', c: '#6fb8e8', c2: '#a9d8f5' },
  { id: 'satin', name: 'Gold satin', cost: 45, fancy: true, hint: 'something shiny and golden', c: '#e8b04a', c2: '#ffe08a', shine: true },
  { id: 'polka', name: 'Polka dot', cost: 60, fancy: true, hint: 'a bow with dots on it', c: '#ffd36e', c2: '#fff1b8', dots: true },
  { id: 'glitter', name: 'Glitter', cost: 0, unlock: 6, fancy: true, hint: 'something super sparkly', c: '#b9a3ec', c2: '#e6dcff', sparkle: true },
  { id: 'velvet', name: 'Black velvet', cost: 90, fancy: true, hint: 'dark and fancy, like Katrina', c: '#2b2440', c2: '#4b3d6e' },
  { id: 'mint', name: 'Mint lace', cost: 50, fancy: true, hint: 'a fresh minty green bow', c: '#5fbf9a', c2: '#c4f2dd', shine: true },
  { id: 'heart', name: 'Sweetheart', cost: 80, fancy: true, hint: 'a bright pink bow with dots of love', c: '#ff4f86', c2: '#ffb3c9', dots: true },
  { id: 'pearl', name: 'Pearl bow', cost: 110, fancy: true, hint: 'creamy white and elegant, like pearls', c: '#cfc4b6', c2: '#fffaf2', shine: true, dots: true },
];
export const GIFT_UPGRADES = [
  { id: 'tags', name: 'Gift tags', what: '+1 tip on every gift', costs: [20, 40, 70] },
  { id: 'curler', name: 'Ribbon curler', what: 'Perfect gifts score +2 more points', costs: [30, 60] },
  { id: 'table', name: 'Bigger wrapping table', what: 'One more cow comes to each game', costs: [40, 90] },
  { id: 'clock', name: 'Cosy wall clock', what: '+3 seconds for each speed bonus', costs: [25, 50] },
];

let uid = 0;
export function paperSwatch(p) { const id = 'gp' + (uid++); return `<svg viewBox="0 0 40 40" aria-hidden="true"><defs>${p.pat(id)}</defs><rect x="3" y="3" width="34" height="34" rx="6" fill="url(#${id})" ${st()}/></svg>`; }
export function bowSVG(b, x = 20, y = 20, s = 1) {
  const dots = b.dots ? `<circle cx="-9" cy="-1" r="1.4" fill="#fff"/><circle cx="9" cy="-1" r="1.4" fill="#fff"/><circle cx="-6" cy="3" r="1.2" fill="#fff"/><circle cx="6" cy="3" r="1.2" fill="#fff"/>` : '';
  const spk = b.sparkle ? [[-10, -6], [10, -5], [0, 8], [-4, -9]].map(([a, c]) => `<path d="M${a} ${c - 2} L${a + .6} ${c} L${a} ${c + 2} L${a - .6} ${c}Z M${a - 2} ${c} L${a} ${c + .6} L${a + 2} ${c} L${a} ${c - .6}Z" fill="#fff"/>`).join('') : '';
  const shine = b.shine ? '<path d="M-11 -3 Q-8 -6 -5 -4 M5 -4 Q8 -6 11 -3" stroke="#fff" stroke-width="1.2" fill="none"/>' : '';
  return `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-2 2 L-8 12 L-4 11 L-2 14Z M2 2 L8 12 L4 11 L2 14Z" fill="${b.c}" ${st(1.6)}/><path d="M0 0 C-6 -10 -16 -6 -14 0 C-16 6 -6 8 0 0Z" fill="${b.c2}" ${st(1.6)}/><path d="M0 0 C6 -10 16 -6 14 0 C16 6 6 8 0 0Z" fill="${b.c2}" ${st(1.6)}/><path d="M-3 -1 C-6 -5 -11 -3 -10 0 M3 -1 C6 -5 11 -3 10 0" stroke="${b.c}" stroke-width="1.6" fill="none"/>${dots}${shine}<circle r="3.4" fill="${b.c}" ${st(1.6)}/>${spk}</g>`;
}
export function bowIcon(b) { return `<svg viewBox="0 0 40 40" aria-hidden="true">${bowSVG(b, 20, 18, 1.1)}</svg>`; }
// The gift box at each stage: 0 empty, 1 book in, 2 tissue, 3 lid on, 4 wrapped, 5 bow on.
export function boxSVG(stage, book, paper, bow) {
  const id = 'gb' + (uid++);
  const defs = paper ? `<defs>${paper.pat(id)}</defs>` : '';
  const fill = stage >= 4 && paper ? `url(#${id})` : '#fff6ea';
  let inside = '';
  if (stage >= 1 && stage < 3 && book) inside += `<g transform="translate(34 10) rotate(-6 16 20)"><svg width="32" height="42" viewBox="0 0 40 52">${bookCoverSVG(book).replace(/^<svg[^>]*>/, '').replace(/<\/svg>$/, '')}</svg></g>`;
  if (stage === 2) inside += `<path d="M16 34 L28 12 L40 30 L52 8 L62 28 L74 10 L84 34Z" fill="#ffe1ec" fill-opacity=".95" ${st(1.6)}/>`;
  const lid = stage >= 3 ? `<g class="gw-lid"><rect x="10" y="26" width="80" height="14" rx="3" fill="${fill}" ${st()}/></g>` : '';
  const ribbon = stage >= 4 && bow ? `<g class="gw-ribbon"><rect x="46" y="26" width="8" height="58" fill="${bow.c}" ${st(1.4)}/><rect x="14" y="52" width="72" height="7" fill="${bow.c}" ${st(1.4)}/></g>` : '';
  const bowTop = stage >= 5 && bow ? `<g class="gw-bowtop">${bowSVG(bow, 50, 24, 1.5)}</g>` : '';
  const flaps = stage < 3 ? `<path d="M14 34 L2 24 L14 22Z M86 34 L98 24 L86 22Z" fill="#f3e4cc" ${st(1.8)}/>` : '';
  return `<svg viewBox="0 0 100 92" aria-hidden="true">${defs}<ellipse cx="50" cy="88" rx="40" ry="4" fill="rgba(107,74,63,.15)"/>${flaps}${inside}<rect x="14" y="34" width="72" height="50" rx="4" fill="${fill}" ${st()}/>${lid}${ribbon}${bowTop}</svg>`;
}

function wrapState() {
  const g = G.state.games;
  if (!g.wrap) g.wrap = {};
  const w = g.wrap;
  w.level = w.level || 1; w.tips = w.tips || 0; w.played = w.played || 0; w.up = w.up || {}; w.perfect = w.perfect || 0;
  w.papers = w.papers || ['dots', 'stripes', 'kraft']; w.bows = w.bows || ['red', 'pink', 'blue'];
  return w;
}
export const giftPerfects = (s) => (s.games.wrap && s.games.wrap.perfect) || 0;

const shuffle = (a) => { const b = [...a]; for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };
const pickN = (arr, n, not = []) => shuffle(arr.filter((x) => !not.includes(x))).slice(0, n);

export function openGiftWrap(onClose) {
  const W = wrapState();
  const api = shell('Gift Wrap', 'points', 'giftBest', onClose);
  api.wrap.classList.add('_gw');
  const lvl = (id) => W.up[id] || 0;

  const home = () => {
    const b = BOWS[0], p = PAPERS[0];
    card(api, `<h2>Gift Wrap</h2><div class="gw-hero">${boxSVG(5, null, p, b)}</div>
      <p>Cows come in wanting a gift. Solve their <b>riddle</b> and drag the right book into the box. Tuck in tissue, tap to close the lid, then drag on the <b>paper</b> and <b>bow</b> they hint at.</p>
      <p class="small">Each right step scores a point. Be quick for a speed bonus. All four right is a <b>Perfect gift!</b> Fancy papers and bows earn double tips.</p>
      <div class="cf-tipline">${ico('coin')} <b>${W.tips}</b> tips saved &middot; Level ${W.level}</div>
      <p class="small">${playsLine('gift')}</p>`, start, 'Open the wrapping table');
    const btns = api.msg.querySelector('.btns');
    for (const [label, fn] of [['Upgrades', upgrades], ['Papers and bows', supplies]]) {
      const x = document.createElement('button'); x.className = 'pill'; x.textContent = label;
      x.onclick = (e) => { e.stopPropagation(); fn(); }; btns.prepend(x);
    }
  };

  const supplies = () => {
    const row = (list, owned, key, icon) => list.map((it) => {
      const has = owned.includes(it.id);
      if (!has && it.unlock) {
        const art = it.secret ? '<svg viewBox="0 0 40 40" aria-hidden="true"><rect x="3" y="3" width="34" height="34" rx="6" fill="#f3e9f7" stroke="#6b4a3f" stroke-width="2" stroke-dasharray="4 3"/><text x="20" y="27" text-anchor="middle" font-size="20" font-weight="800" fill="#b39ccf" font-family="sans-serif">?</text></svg>' : icon(it);
        return `<button class="gw-sup locked" disabled>${art}<span>${it.secret ? 'Secret' : esc(it.name)}</span><em>Play ${it.unlock} games (${Math.min(W.played, it.unlock)}/${it.unlock})</em></button>`;
      }
      return `<button class="gw-sup ${has ? 'on' : ''}" data-${key}="${it.id}" ${!has && W.tips < it.cost ? 'disabled' : ''}>${icon(it)}<span>${esc(it.name)}</span><em>${has ? 'Owned' : `${it.cost} tips`}</em></button>`;
    }).join('');
    card(api, `<h2>Papers and bows</h2><p class="small">New papers and bows mean cows can ask for them, and fancy ones earn <b>double tips</b>. You have ${ico('coin')} <b>${W.tips}</b> tips.</p>
      <div class="gw-sups">${row(PAPERS, W.papers, 'paper', paperSwatch)}</div><div class="gw-sups">${row(BOWS, W.bows, 'bow', bowIcon)}</div>`, home, 'Back');
    api.msg.querySelectorAll('[data-paper],[data-bow]').forEach((b) => { b.onclick = (e) => {
      e.stopPropagation();
      const isP = !!b.dataset.paper; const list = isP ? PAPERS : BOWS; const owned = isP ? W.papers : W.bows;
      const it = list.find((x) => x.id === (b.dataset.paper || b.dataset.bow));
      if (owned.includes(it.id) || it.unlock || W.tips < it.cost) return;
      W.tips -= it.cost; owned.push(it.id); save(); play('coin'); supplies();
    }; });
  };

  const upgrades = () => {
    card(api, `<h2>Wrapping table upgrades</h2><p class="small">You have ${ico('coin')} <b>${W.tips}</b> tips.</p>
      <div class="cf-ups">${GIFT_UPGRADES.map((u) => { const l = lvl(u.id); const cost = u.costs[l];
        return `<div class="cf-up"><div><b>${esc(u.name)}</b><small>${esc(u.what)}</small><small>${'●'.repeat(l)}${'○'.repeat(u.costs.length - l)}</small></div>
          ${cost == null ? '<span class="cf-max">Done!</span>' : `<button class="pill small ${W.tips >= cost ? 'go' : ''}" data-up="${u.id}" ${W.tips >= cost ? '' : 'disabled'}>${cost} tips</button>`}</div>`; }).join('')}</div>`, home, 'Back');
    api.msg.querySelectorAll('[data-up]').forEach((b) => { b.onclick = (e) => {
      e.stopPropagation(); const u = GIFT_UPGRADES.find((x) => x.id === b.dataset.up); const cost = u.costs[lvl(u.id)];
      if (cost == null || W.tips < cost) return; W.tips -= cost; W.up[u.id] = lvl(u.id) + 1; save(); play('coin'); upgrades();
    }; });
  };

  const start = () => {
    if (!usePlay(api, 'gift')) return;
    const cows = 5 + lvl('table');
    let n = 0, score = 0, tipsGot = 0, perfects = 0;
    api.setScore(0);
    const hard = W.level >= 4; // harder riddles: 4 books, one of them a close match
    const next = () => {
      if (n >= cows) return finish();
      n += 1;
      const cow = COWS[Math.floor(Math.random() * COWS.length)];
      const req = REQUESTS[Math.floor(Math.random() * REQUESTS.length)];
      const right = BOOKS.find((b) => b.id === req.perfect);
      const close = hard ? pickN((req.close || []).map((id) => BOOKS.find((b) => b.id === id)).filter(Boolean), 1) : [];
      const others = pickN(BOOKS, (hard ? 3 : 2) - close.length, [right, ...BOOKS.filter((b) => (req.close || []).includes(b.id))]);
      const books = shuffle([right, ...close, ...others]);
      const papers = PAPERS.filter((p) => W.papers.includes(p.id));
      const bows = BOWS.filter((b) => W.bows.includes(b.id));
      const wantP = papers[Math.floor(Math.random() * papers.length)];
      const wantB = bows[Math.floor(Math.random() * bows.length)];
      const nOpts = hard ? 4 : 3;
      const pOpts = shuffle([wantP, ...pickN(papers, nOpts - 1, [wantP])]);
      const bOpts = shuffle([wantB, ...pickN(bows, nOpts - 1, [wantB])]);
      let right_ = 0, chosen = null, paper = null, bow = null;
      const t0 = performance.now();
      const fast = 20 + 3 * lvl('clock');

      const stage = (box, say, body) => {
        api.field.innerHTML = `<div class="gw-top"><span>Cow ${n} of ${cows}</span><span>${ico('coin')} ${tipsGot}</span></div>
          <div class="gw-stage"><div class="gw-cow">${cowSVG(cow, 'happy')}</div><div class="cf-bubble">${say}</div></div>
          <div class="gw-box">${box}</div><div class="gw-pick">${body}</div>`;
      };
      const flash = (ok) => { const f = document.createElement('div'); f.className = 'ss-pop' + (ok ? '' : ' bad'); f.textContent = ok ? '+1' : 'Oops!'; f.style.left = '45%'; f.style.top = '40%'; api.field.appendChild(f); setTimeout(() => f.remove(), 700); };
      const mark = (ok) => { if (ok) { right_ += 1; score += 1; api.setScore(score); play('tap'); } else play('pat'); flash(ok); };

      const box = () => api.field.querySelector('.gw-box');
      const burst = (n = 10, colors = ['#ff8fb1', '#ffd86b', '#8fd3ff', '#fff']) => {
        const bx = box(); if (!bx) return;
        for (let i = 0; i < n; i++) {
          const sp = document.createElement('span'); sp.className = 'gw-spark';
          const a = Math.random() * Math.PI * 2, d = 40 + Math.random() * 50;
          sp.style.setProperty('--dx', `${Math.cos(a) * d}px`); sp.style.setProperty('--dy', `${Math.sin(a) * d - 20}px`);
          sp.style.background = colors[i % colors.length];
          bx.appendChild(sp); setTimeout(() => sp.remove(), 800);
        }
      };
      const animate = (cls) => { const bx = box(); if (!bx) return; bx.classList.remove(cls); void bx.offsetWidth; bx.classList.add(cls); };
      // Drag an option onto the box. Tapping wiggles it and reminds you to drag.
      const draggable = (sel, onDrop, hint) => {
        api.field.querySelectorAll(sel).forEach((el) => {
          el.addEventListener('pointerdown', (e) => {
            e.preventDefault();
            const r = el.getBoundingClientRect();
            const ghost = el.cloneNode(true); ghost.classList.add('gw-ghost');
            Object.assign(ghost.style, { width: r.width + 'px', height: r.height + 'px', left: r.left + 'px', top: r.top + 'px' });
            document.body.appendChild(ghost);
            el.classList.add('gw-lifted');
            const ox = e.clientX - r.left, oy = e.clientY - r.top;
            let moved = false;
            const over = (x, y) => { const b = box().getBoundingClientRect(); return x > b.left - 20 && x < b.right + 20 && y > b.top - 30 && y < b.bottom + 20; };
            const move = (ev) => {
              moved = moved || Math.abs(ev.clientX - e.clientX) + Math.abs(ev.clientY - e.clientY) > 6;
              ghost.style.transform = `translate3d(${ev.clientX - ox - r.left}px, ${ev.clientY - oy - r.top}px, 0) scale(1.12) rotate(-4deg)`;
              box().classList.toggle('gw-hover', over(ev.clientX, ev.clientY));
            };
            const up = (ev) => {
              window.removeEventListener('pointermove', move); window.removeEventListener('pointerup', up); window.removeEventListener('pointercancel', up);
              box().classList.remove('gw-hover');
              el.classList.remove('gw-lifted');
              if (moved && over(ev.clientX, ev.clientY)) { ghost.remove(); onDrop(+el.dataset.i); return; }
              Object.assign(ghost.style, { transition: 'transform .25s, opacity .25s', transform: 'none', opacity: '0' });
              setTimeout(() => ghost.remove(), 260);
              if (!moved) { el.classList.remove('gw-wiggle'); void el.offsetWidth; el.classList.add('gw-wiggle'); toastHint(hint); }
            };
            window.addEventListener('pointermove', move); window.addEventListener('pointerup', up); window.addEventListener('pointercancel', up);
          });
        });
      };
      const toastHint = (t) => { const h = api.field.querySelector('.gw-drag-hint'); if (h) { h.textContent = t; h.classList.remove('pulse'); void h.offsetWidth; h.classList.add('pulse'); } };
      const hintRow = (t) => `<div class="gw-drag-hint">${t}</div>`;

      // 1. Riddle: drag the right book into the box.
      stage(boxSVG(0), `<b>${esc(cow.name)}</b>${esc(req.text)}`, `${hintRow('Drag the right book into the box')}<div class="gw-books">${books.map((b, i) => `<button class="gw-book" data-i="${i}">${bookCoverSVG(b)}<span>${esc(b.title)}</span></button>`).join('')}</div>`);
      draggable('.gw-book', (i) => {
        chosen = books[i]; mark(chosen === right);
        tissue();
      }, 'Drag the book into the box!');
      // 2. Tissue: drag the tissue paper in.
      const tissue = () => {
        stage(boxSVG(1, chosen), chosen === right ? 'Ooh, that sounds perfect!' : 'Hmm, not quite what I meant, but thank you!', `${hintRow('Drag tissue paper in to keep it cosy')}<div class="gw-opts one"><button class="gw-opt gw-tissue" data-i="0"><svg viewBox="0 0 40 40"><path d="M6 30 L12 10 L20 24 L28 8 L34 30Z" fill="#ffe1ec" stroke="#6b4a3f" stroke-width="2" stroke-linejoin="round"/></svg><span>Tissue paper</span></button></div>`);
        animate('gw-drop'); burst(8); play('tap');
        draggable('.gw-tissue', () => { play('pat'); closeIt(); }, 'Drag the tissue into the box!');
      };
      // 3. Tap the box to close the lid.
      const closeIt = () => {
        stage(boxSVG(2, chosen), 'Now pop the lid on!', hintRow('Tap the box to close it'));
        animate('gw-puff');
        box().classList.add('gw-tappable');
        box().onclick = () => {
          box().onclick = null;
          score += 1; right_ += 1; api.setScore(score);
          stage(boxSVG(3, chosen), 'Lovely and snug!', hintRow(''));
          animate('gw-lidfall'); play('tap'); flash(true);
          setTimeout(wrapIt, 450);
        };
      };
      // 4. Drag the matching paper onto the box: it sweeps around the box.
      const wrapIt = () => {
        stage(boxSVG(3, chosen), `Could you wrap it in something <b class="gw-hint">${esc(wantP.hint)}</b>?`, `${hintRow('Drag the paper onto the box')}<div class="gw-opts">${pOpts.map((p, i) => `<button class="gw-opt" data-i="${i}">${paperSwatch(p)}<span>${esc(p.name)}</span></button>`).join('')}</div>`);
        draggable('.gw-opt', (i) => {
          paper = pOpts[i]; mark(paper === wantP);
          const bx = box();
          bx.innerHTML = `<div class="gw-layer">${boxSVG(3, chosen)}</div><div class="gw-layer gw-wrapping">${boxSVG(4, chosen, paper)}</div>`;
          play('pat'); setTimeout(() => play('tap'), 180); setTimeout(() => play('tap'), 360);
          setTimeout(() => { burst(10); bowIt(); }, 750);
        }, 'Drag the paper onto the box!');
      };
      // 5. Drag the bow on top.
      const bowIt = () => {
        stage(boxSVG(4, chosen, paper), `And on top, ${esc(wantB.hint)}, please!`, `${hintRow('Drag a bow onto the gift')}<div class="gw-opts">${bOpts.map((b, i) => `<button class="gw-opt" data-i="${i}">${bowIcon(b)}<span>${esc(b.name)}</span></button>`).join('')}</div>`);
        draggable('.gw-opt', (i) => { bow = bOpts[i]; mark(bow === wantB); done(); }, 'Drag the bow onto the gift!');
      };
      const done = () => {
        const secs = (performance.now() - t0) / 1000;
        const quick = secs <= fast;
        if (quick) { score += 1; }
        const perfect = right_ === 4;
        if (perfect) { perfects += 1; score += 2 * lvl('curler'); }
        api.setScore(score);
        let tip = right_ + (quick ? 1 : 0) + lvl('tags');
        if ((wantP.fancy && paper === wantP) || (wantB.fancy && bow === wantB)) tip *= 2;
        tipsGot += tip;
        const happy = right_ >= 3;
        stage(boxSVG(5, chosen, paper, bow), `<b>${perfect ? 'Perfect gift!' : happy ? 'Thank you!' : 'Oh! Thank you anyway.'}</b>${perfect ? 'Moo! I love it so much!' : `${right_} of 4 just right.`}${quick ? ' <em>Speedy!</em>' : ''}<br>+${tip} tips`, '');
        animate('gw-bowpop'); burst(perfect ? 18 : 10, perfect ? ['#ff8fb1', '#ffd86b', '#8fd3ff', '#b9a6ec', '#fff'] : undefined);
        if (perfect) { confetti(25); play('moo'); } else play('coin');
        setTimeout(next, perfect ? 1700 : 1400);
      };
    };
    const finish = () => {
      W.tips += tipsGot; W.perfect += perfects;
      W.played += 1;
      const unlocked = [...PAPERS.map((x) => [x, W.papers]), ...BOWS.map((x) => [x, W.bows])].filter(([x, own]) => x.unlock && W.played >= x.unlock && !own.includes(x.id));
      unlocked.forEach(([x, own]) => own.push(x.id));
      const levelUp = perfects >= Math.ceil(cows * 0.6);
      if (levelUp) W.level += 1;
      // A great game scores about 25, the same scale as the other games.
      const r = reward('gift', score, 0.8);
      api.setBest(G.state.games.giftBest || 0);
      save();
      card(api, `<h2>${perfects === cows ? 'Every gift perfect!' : 'All wrapped up!'}</h2><p>You scored <b>${score}</b> points with <b>${perfects}</b> perfect ${perfects === 1 ? 'gift' : 'gifts'}.${r.best ? ' New best!' : ''}</p>
        <p class="small">+${tipsGot} tips for upgrades.${levelUp ? ` <b>Level ${W.level}!</b>${W.level === 4 ? ' Riddles get trickier now.' : ''}` : ''}</p>${r.html}${unlocked.map(([x]) => `<p class="gw-unlock">${x.secret ? 'You found a secret!' : 'Unlocked!'} <b>${esc(x.name)}</b> ${PAPERS.includes(x) ? 'paper' : 'bow'} is yours.</p>`).join('')}<p class="small">${playsLine('gift')}</p>`, home, 'Wrapping table');
    };
    next();
  };
  home();
}
