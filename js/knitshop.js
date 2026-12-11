// The Woolly Nook: a little knitting shop that opens once the tea house is built.
// Purl and her knitting circle knit all day (even while you are away), and the coins from what they
// sell collect in the yarn basket until you tap it. Cows also pin custom orders on the board: knit
// each one stripe by stripe in the colours they asked for, for coins, a heart and friendship.
import { G, save, changed, earn, E, dayKey } from './game.js?v=202612111516';
import { COWS } from './data.js?v=202612111516';
import { cowSVG } from './art.js?v=202612111516';
import { esc, money, ico, openModal, closeModal, toast, confetti } from './ui.js?v=202612111516';
import { play } from './audio.js?v=202612111516';
import { teaOpen } from './teahouse.js?v=202612111516';
import { friendPat, isRegular } from './friends.js?v=202612111516';

export const KNIT_OPEN_COST = 80000;
export const PURL = { id: 'purl', name: 'Purl', base: '#fffaf6', spot: '#c6a8f0', snout: '#ffd0dc', acc: '' };
const H = 3600000;
const O = '#6b4a3f';
const st = (w = 2) => `stroke="${O}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`;

// ---------- yarns and knits ----------
export const YARNS = [
  { id: 'pink', name: 'Strawberry pink', c: '#ff9fbf' },
  { id: 'cream', name: 'Milky cream', c: '#fff4dc' },
  { id: 'mint', name: 'Mint', c: '#9fdcc4' },
  { id: 'butter', name: 'Butter yellow', c: '#ffd86b' },
  { id: 'lilac', name: 'Lilac', c: '#c6a8f0' },
  { id: 'sky', name: 'Sky blue', c: '#a9c8f5' },
];
const yc = (id) => (YARNS.find((y) => y.id === id) || YARNS[1]).c;
export const KNITS = {
  mittens: { name: 'mittens', stripes: 3 },
  hat: { name: 'bobble hat', stripes: 4 },
  scarf: { name: 'scarf', stripes: 5 },
};

let clipN = 0;
// A striped knit. cols: one yarn id per stripe, or null for a stripe that is not knitted yet.
export function knitSVG(item, cols) {
  const id = `kn${++clipN}`;
  const n = cols.length;
  const band = (x, y, w, h, i, vertical = false) => {
    const c = cols[i];
    const r = vertical ? `<rect x="${x + (w / n) * i}" y="${y}" width="${w / n + 0.4}" height="${h}"` : `<rect x="${x}" y="${y + (h / n) * i}" width="${w}" height="${h / n + 0.4}"`;
    return `${r} fill="${c ? yc(c) : '#fff'}"/>${c ? '' : `${r} fill="url(#${id}d)"/>`}`;
  };
  const ribs = (x, y, w, h, gap = 5) => Array.from({ length: Math.floor(w / gap) }, (_, i) => `<path d="M${x + gap / 2 + i * gap} ${y + 1} v${h - 2}" stroke="rgba(107,74,63,.16)" stroke-width="1.2"/>`).join('');
  const defs = `<defs><pattern id="${id}d" width="6" height="6" patternUnits="userSpaceOnUse"><circle cx="3" cy="3" r="1" fill="rgba(107,74,63,.22)"/></pattern>`;
  if (item === 'mittens') {
    const shape = 'M8 50 V26 Q8 10 22 10 Q34 10 34 24 V30 Q40 22 44 28 Q46 32 38 40 V50Z';
    const one = (dx, flip) => `<g transform="translate(${dx} 0)${flip ? ' translate(52 0) scale(-1 1)' : ''}"><g clip-path="url(#${id})">${band(0, 8, 48, 42, 0)}${band(0, 8, 48, 42, 1)}${band(0, 8, 48, 42, 2)}${ribs(0, 8, 48, 42)}</g><path d="${shape}" fill="none" ${st(2.2)}/><rect x="6" y="48" width="34" height="9" rx="3" fill="${cols[0] ? yc(cols[0]) : '#fff'}" ${st(2)}/></g>`;
    return `<svg viewBox="0 0 108 62">${defs}<clipPath id="${id}"><path d="${shape}"/></clipPath></defs>${one(2, false)}${one(54, true)}</svg>`;
  }
  if (item === 'hat') {
    const shape = 'M12 54 V40 Q12 12 46 12 Q80 12 80 40 V54Z';
    return `<svg viewBox="0 0 92 70">${defs}<clipPath id="${id}"><path d="${shape}"/></clipPath></defs>
      <circle cx="46" cy="10" r="8" fill="${cols[n - 1] ? yc(cols[n - 1]) : '#fff'}" ${st(2)}/>
      <g clip-path="url(#${id})">${cols.map((_, i) => band(10, 12, 72, 42, i)).join('')}${ribs(10, 12, 72, 42)}</g><path d="${shape}" fill="none" ${st(2.2)}/>
      <rect x="8" y="52" width="76" height="12" rx="5" fill="${cols[0] ? yc(cols[0]) : '#fff'}" ${st(2)}/>${ribs(8, 52, 76, 12, 4)}</svg>`;
  }
  // scarf: a long band with fringe at both ends, stripes running across it
  const shape = 'M14 16 H108 Q112 16 112 20 V34 Q112 38 108 38 H14 Q10 38 10 34 V20 Q10 16 14 16Z';
  const fringe = (x) => Array.from({ length: 5 }, (_, i) => `<path d="M${x} ${19 + i * 4} h${x < 50 ? -7 : 7}" stroke="${O}" stroke-width="1.6" stroke-linecap="round"/>`).join('');
  return `<svg viewBox="0 0 122 54">${defs}<clipPath id="${id}"><path d="${shape}"/></clipPath></defs>${fringe(10)}${fringe(112)}
    <g clip-path="url(#${id})">${cols.map((_, i) => band(10, 16, 102, 22, i, true)).join('')}${Array.from({ length: 10 }, (_, i) => `<path d="M10 ${18 + i * 2.2} H112" stroke="rgba(107,74,63,.09)" stroke-width="1"/>`).join('')}</g><path d="${shape}" fill="none" ${st(2.2)}/></svg>`;
}
const ballSVG = (c) => `<svg viewBox="0 0 40 40"><circle cx="20" cy="21" r="15" fill="${c}" ${st(2)}/><path d="M8 16 Q20 22 32 12 M7 24 Q20 30 34 20 M12 33 Q22 34 31 29 M16 7 Q12 20 18 35" stroke="rgba(107,74,63,.35)" stroke-width="1.5" fill="none"/><path d="M33 26 q6 4 2 10" stroke="${O}" stroke-width="1.6" fill="none" stroke-linecap="round"/></svg>`;

// ---------- money ----------
export const KNIT_UPS = [
  { id: 'circle', name: 'Knitting circle', what: (l) => `${2 + l} cows knitting: ${perHourAt(l)} pieces an hour`, max: 4, base: 9000, mult: 1.8 },
  { id: 'wool', name: 'Softer wool', what: (l) => (l ? `Knits sell for ${20 * l}% more` : 'Plain sheep\'s wool'), max: 3, base: 11000, mult: 1.9 },
  { id: 'basket', name: 'Bigger yarn basket', what: (l) => `The basket holds ${8 + 4 * l} hours of sales`, max: 3, base: 6000, mult: 1.8 },
  { id: 'board', name: 'Bigger order board', what: (l) => `Room for ${3 + l} custom orders, a new one every ${orderMinsAt(l)} minutes`, max: 2, base: 12000, mult: 2 },
];
const ys = (s = G.state) => { if (!s.yarn || typeof s.yarn !== 'object') s.yarn = {}; const y = s.yarn; y.up = y.up || {}; y.orders = y.orders || []; return y; };
const lvl = (s, id) => (ys(s).up[id]) || 0;
export const knitUpCost = (u, l) => Math.round(u.base * Math.pow(u.mult, l) / 100) * 100;
const perHourAt = (l) => 6 + 3 * l;
const orderMinsAt = (l) => 20 - 4 * l;
export const knitUnlocked = (s = G.state) => teaOpen(s);
export const knitOpen = (s = G.state) => !!(s.yarn && s.yarn.open);
// Prices grow with the bookshop, like the tea house, so the Nook stays worth running.
const shopScale = (s) => Math.max(1, (E.activeMoneyPerMinute(s) * 60 * 0.2) / 200);
export const knitFast = (s) => !!(s.buffs && s.buffs.knitFast > Date.now());
export const piecesPerHour = (s = G.state) => perHourAt(lvl(s, 'circle')) * (knitFast(s) ? 2 : 1);
export const piecePrice = (s = G.state) => 30 * shopScale(s) * (1 + 0.2 * lvl(s, 'wool')) * E.townSales(s, 'yarn');
export const hourlyTake = (s = G.state) => piecesPerHour(s) * piecePrice(s);
const basketHours = (s) => 8 + 4 * lvl(s, 'basket');
export const basketCap = (s = G.state) => perHourAt(lvl(s, 'circle')) * piecePrice(s) * basketHours(s);
const maxOrders = (s) => 3 + lvl(s, 'board');

// Fill the basket and the order board for the time since the last tick (works for time away too).
export function tickKnit(now = Date.now()) {
  const s = G.state; if (!knitOpen(s)) return 0;
  const y = ys(s);
  const dt = Math.max(0, now - (y.t || now)) / H;
  y.t = now;
  const before = y.basket || 0;
  y.basket = Math.min(basketCap(s), before + hourlyTake(s) * dt);
  y.knitted = (y.knitted || 0) + piecesPerHour(s) * dt;
  // A new custom order every 20 minutes (less with the bigger board), up to the board's room.
  const gap = orderMinsAt(lvl(s, 'board')) * 60000;
  if (!y.orderAt) y.orderAt = now;
  while (y.orders.length < maxOrders(s) && y.orderAt <= now) { y.orders.push(newOrder(s)); y.orderAt += gap; }
  if (y.orders.length >= maxOrders(s) && y.orderAt < now) y.orderAt = now + gap;
  return y.basket - before;
}
export const basketFull = (s = G.state) => knitOpen(s) && (s.yarn.basket || 0) >= basketCap(s) - 0.5;
export const ordersWaiting = (s = G.state) => (knitOpen(s) ? ys(s).orders.length : 0);

export function collectBasket() {
  const s = G.state; tickKnit();
  const y = ys(s); const n = y.basket || 0;
  if (n < 1) return 0;
  earn(n); y.basket = 0; y.earned = (y.earned || 0) + n;
  play('coin'); save(); changed('money');
  return n;
}

// ---------- custom orders ----------
const pick = (a) => a[Math.floor(Math.random() * a.length)];
const WISH_NOTES = ['Any order is fine, as long as it is cosy!', 'Surprise me with the stripes.', 'Mix them however you like.'];
const EXACT_NOTES = ['Just like the picture, please!', 'Exactly these stripes, in this order.', 'It is a present, so it has to be just right.'];
let nextOrderId = 1;
function newOrder(s) {
  const recent = ys(s).orders.map((o) => o.cow);
  const pool = COWS.filter((c) => !recent.includes(c.id));
  const cow = (pick(pool.length ? pool : COWS)).id;
  const item = pick(Object.keys(KNITS));
  const n = KNITS[item].stripes;
  const id = `${Date.now().toString(36)}${nextOrderId++}`;
  if (Math.random() < 0.3) {
    const a = pick(YARNS).id; let b = pick(YARNS).id; while (b === a) b = pick(YARNS).id;
    return { id, cow, item, kind: 'wish', cols: [a, b], note: pick(WISH_NOTES) };
  }
  // Exact patterns: no two stripes the same colour side by side, so each stripe shows.
  const pat = [];
  for (let i = 0; i < n; i++) { let c = pick(YARNS).id; while (pat[i - 1] === c) c = pick(YARNS).id; pat.push(c); }
  return { id, cow, item, kind: 'exact', pat, note: pick(EXACT_NOTES) };
}
const orderMatches = (o, knit) => (o.kind === 'exact' ? o.pat.every((c, i) => knit[i] === c) : knit.every((c) => o.cols.includes(c)) && o.cols.every((c) => knit.includes(c)));
export const orderPay = (s, o) => hourlyTake(s) * (0.2 + 0.06 * KNITS[o.item].stripes) / (knitFast(s) ? 2 : 1);
export const DAILY_GOAL = 5;
function dayOf(s) { const y = ys(s); const k = dayKey(); if (!y.day || y.day.key !== k) y.day = { key: k, n: 0 }; return y.day; }
const cowName = (id) => (COWS.find((c) => c.id === id) || COWS[0]).name;
const orderWords = (o) => (o.kind === 'exact' ? `${KNITS[o.item].name} in these stripes` : `${KNITS[o.item].name} in ${YARNS.find((y) => y.id === o.cols[0]).name.toLowerCase()} and ${YARNS.find((y) => y.id === o.cols[1]).name.toLowerCase()}`);
const targetHTML = (o) => (o.kind === 'exact' ? `<span class="kn-sw">${o.pat.map((c) => `<i style="background:${yc(c)}"></i>`).join('')}</span>` : `<span class="kn-sw wish">${o.cols.map((c) => `<i style="background:${yc(c)}"></i>`).join('<b>+</b>')}</span>`);

// The knitting needles: tap balls of yarn to knit each stripe. Undo unpicks the last stripe.
function openKnit(orderId) {
  const s = G.state; const y = ys(s); const o = y.orders.find((x) => x.id === orderId);
  if (!o) { openKnitShop(); return; }
  const n = KNITS[o.item].stripes; const cow = COWS.find((c) => c.id === o.cow) || COWS[0];
  const knit = [];
  const m = openModal(`<h2>🧶 Knitting</h2>
    <div class="kn-order big"><div class="kn-cow">${cowSVG(cow, 'happy')}</div><div class="grow"><b>${esc(cow.name)}</b> would like a ${esc(orderWords(o))}.<div class="kn-target">${targetHTML(o)}</div><small>${esc(o.note)}</small></div></div>
    <div class="kn-work" id="knWork"></div>
    <p class="hint" id="knHint" style="text-align:center"></p>
    <div class="kn-balls">${YARNS.map((x) => `<button class="kn-ball" data-yarn="${x.id}" aria-label="${esc(x.name)}">${ballSVG(x.c)}</button>`).join('')}</div>
    <div class="btns"><button class="pill" id="knUndo">↶ Unpick</button><button class="pill" id="knBack">Back</button></div>`);
  const draw = () => {
    const cols = Array.from({ length: n }, (_, i) => knit[i] || null);
    m.querySelector('#knWork').innerHTML = `<div class="kn-item kn-${o.item}">${knitSVG(o.item, cols)}</div><div class="kn-count">${knit.length}/${n} stripes</div>`;
    m.querySelector('#knHint').textContent = o.kind === 'exact' ? (o.item === 'scarf' ? 'Knit the stripes left to right.' : 'Knit the stripes top to bottom.') : `Use only these two colours, and both of them at least once.`;
  };
  draw();
  m.querySelector('#knBack').onclick = () => openKnitShop();
  m.querySelector('#knUndo').onclick = () => { if (knit.length) { knit.pop(); play('pat'); draw(); } };
  m.querySelectorAll('[data-yarn]').forEach((b) => { b.onclick = () => {
    if (knit.length >= n) return;
    knit.push(b.dataset.yarn); play('pat'); draw();
    if (knit.length < n) return;
    if (!orderMatches(o, knit)) {
      const w = m.querySelector('.kn-item'); if (w) w.classList.add('wobble');
      setTimeout(() => { knit.length = 0; draw(); toast(o.kind === 'exact' ? 'Not quite their stripes! Purl helps you unpick it. Try again.' : 'Not quite! Use only their two colours, and both of them.', 3000); }, 650);
      return;
    }
    finishOrder(o);
  }; });
}

function finishOrder(o) {
  const s = G.state; const y = ys(s);
  const i = y.orders.findIndex((x) => x.id === o.id); if (i < 0) return;
  y.orders.splice(i, 1);
  if (y.orders.length < maxOrders(s) && (!y.orderAt || y.orderAt > Date.now() + orderMinsAt(lvl(s, 'board')) * 60000)) y.orderAt = Date.now() + orderMinsAt(lvl(s, 'board')) * 60000;
  const pay = orderPay(s, o);
  earn(pay); y.earned = (y.earned || 0) + pay; y.done = (y.done || 0) + 1;
  s.hearts += 1;
  const friend = isRegular(o.cow); if (friend) friendPat(o.cow);
  const d = dayOf(s); d.n += 1;
  let extra = '';
  if (d.n === DAILY_GOAL) {
    const bonus = hourlyTake(s) / (knitFast(s) ? 2 : 1); earn(bonus); y.earned += bonus; s.hearts += 5;
    extra = `<br>🧶 Daily goal done! Purl adds <b>${money(bonus)}</b> and 5 ${ico('heart')}.`;
  }
  play('yay'); confetti(d.n === DAILY_GOAL ? 60 : 30);
  save(); changed('money'); changed('hearts');
  const cow = COWS.find((c) => c.id === o.cow) || COWS[0];
  const m = openModal(`<div class="kn-done"><div class="kn-cow">${cowSVG(cow, 'happy')}</div><div class="kn-item kn-${o.item}">${knitSVG(o.item, o.kind === 'exact' ? o.pat : Array.from({ length: KNITS[o.item].stripes }, (_, j) => o.cols[j % 2]))}</div></div>
    <h2>Perfect!</h2><p style="text-align:center"><b>${esc(cow.name)}</b> loves the ${esc(KNITS[o.item].name)}! +<b>${money(pay)}</b> and 1 ${ico('heart')}${friend ? '. Your friendship grows.' : '.'}${extra}</p>
    <div class="btns"><button class="pill go" id="knOk">Back to the Nook</button></div>`);
  m.querySelector('#knOk').onclick = () => openKnitShop();
}

// ---------- the shop ----------
function scene(s) {
  const y = ys(s); const full = basketFull(s);
  const purl = cowSVG(PURL, 'happy').replace(/^<svg[^>]*>|<\/svg>$/g, '');
  const cubby = (x, yy, cols) => `<rect x="${x}" y="${yy}" width="34" height="26" rx="3" fill="#f3d9b8" ${st(1.6)}/>${cols.map((c, i) => `<circle cx="${x + 9 + (i % 2) * 15}" cy="${yy + 17 - Math.floor(i / 2) * 9}" r="7" fill="${c}" ${st(1.3)}/>`).join('')}`;
  const knitters = Math.min(4, 2 + lvl(s, 'circle'));
  return `<div class="kn-scene"><svg viewBox="0 0 360 200" aria-hidden="true">
    <rect width="360" height="200" fill="#f7efff"/>${Array.from({ length: 13 }, (_, i) => `<path d="M${i * 30 + 15} 0 V140" stroke="#ecdffb" stroke-width="10"/>`).join('')}
    <rect y="140" width="360" height="60" fill="#e9c9a3"/><path d="M0 140 H360" ${st(2.4)}/>${Array.from({ length: 9 }, (_, i) => `<path d="M${i * 44} 140 V200" stroke="#d3ad84" stroke-width="2"/>`).join('')}
    <ellipse cx="130" cy="176" rx="70" ry="14" fill="#ffc9dc" ${st(2)}/><ellipse cx="130" cy="176" rx="54" ry="9" fill="none" stroke="#fff" stroke-width="2" stroke-dasharray="5 5"/>
    <rect x="214" y="18" width="134" height="114" rx="6" fill="#e3b47c" ${st()}/>
    ${cubby(220, 24, ['#ff9fbf', '#fff4dc', '#c6a8f0'])}${cubby(258, 24, ['#9fdcc4', '#ffd86b', '#a9c8f5'])}${cubby(296, 24, ['#ffb48a', '#ff9fbf', '#9fdcc4'])}
    ${cubby(220, 60, ['#a9c8f5', '#c6a8f0', '#ffd86b'])}${cubby(258, 60, ['#fff4dc', '#ff9fbf', '#ffb48a'])}${cubby(296, 60, ['#c6a8f0', '#9fdcc4', '#fff4dc'])}
    ${cubby(220, 96, ['#ffd86b', '#9fdcc4', '#ff9fbf'])}${cubby(258, 96, ['#ff9fbf', '#a9c8f5', '#c6a8f0'])}${cubby(296, 96, ['#9fdcc4', '#ffd86b', '#a9c8f5'])}
    <rect x="18" y="14" width="120" height="30" rx="10" fill="#9a7fd1" ${st()}/><text x="78" y="34" font-family="Cherry Bomb One, Sour Gummy, sans-serif" font-size="14" fill="#fff" text-anchor="middle">Woolly Nook</text>
    <path d="M20 60 H200" stroke="${O}" stroke-width="1.6"/>${[['#ff9fbf', 34], ['#9fdcc4', 78], ['#ffd86b', 122], ['#a9c8f5', 166]].map(([c, x]) => `<path d="M${x} 60 v4" ${st(1.2)}/><path d="M${x - 12} 64 h24 v18 l-4 4 l-4 -4 l-4 4 l-4 -4 l-4 4 l-4 -4Z" fill="${c}" ${st(1.4)}/><path d="M${x - 12} 70 h24" stroke="#fff" stroke-width="2"/>`).join('')}
    <g transform="translate(40 86)"><path d="M8 84 V30 Q8 8 46 8 Q84 8 84 30 V84" fill="#c6a8f0" ${st()}/><rect x="0" y="62" width="92" height="26" rx="10" fill="#b392e3" ${st()}/></g>
    <svg x="52" y="78" width="70" height="80" viewBox="0 0 100 112">${purl}</svg>
    <g class="kn-needles"><path d="M70 136 L104 116 M78 140 L108 124" stroke="#b4835a" stroke-width="3" stroke-linecap="round"/><circle cx="104" cy="116" r="2.6" fill="#ff8fb1"/><circle cx="108" cy="124" r="2.6" fill="#ff8fb1"/><path d="M76 132 q8 8 20 -2 v10 q-10 8 -20 2Z" fill="#ff9fbf" ${st(1.4)}/></g>
    <path d="M96 150 Q120 170 160 160" stroke="#ff9fbf" stroke-width="2" fill="none"/>
    <g class="kn-roll"><circle cx="166" cy="160" r="9" fill="#ff9fbf" ${st(1.6)}/><path d="M159 156 Q166 162 173 154 M158 163 Q166 168 174 161" stroke="rgba(107,74,63,.35)" stroke-width="1.3" fill="none"/></g>
    <g transform="translate(176 150)"><ellipse cx="12" cy="20" rx="13" ry="7" fill="#fff4dc" ${st(1.6)}/><circle cx="4" cy="10" r="8" fill="#fff4dc" ${st(1.6)}/><path d="M-3 5 l1 -7 l5 4 M7 3 l4 -6 l1 8" fill="#fff4dc" ${st(1.4)}/><circle cx="1" cy="10" r="1.2" fill="${O}"/><circle cx="7" cy="10" r="1.2" fill="${O}"/><path d="M24 18 q8 -2 6 -10" ${st(1.6)} fill="none"/></g>
    ${knitters > 2 ? `<text x="232" y="170" font-size="16">🧶</text>` : ''}${knitters > 3 ? `<text x="300" y="172" font-size="16">🧣</text>` : ''}
  </svg>
  <button class="kn-basket ${full ? 'full' : ''}" id="knBasket">🧺<b>${money(y.basket || 0)}</b><i class="reg-bar"><span style="width:${Math.min(100, Math.round((100 * (y.basket || 0)) / Math.max(1, basketCap(s))))}%"></span></i></button></div>`;
}

function openingCard(s) {
  const ok = knitUnlocked(s);
  const m = openModal(`<h2>🧶 The Woolly Nook</h2>
    <div class="kn-scene locked">${'<svg viewBox="0 0 360 120" aria-hidden="true"><rect width="360" height="120" fill="#f7efff"/>'}<svg x="140" y="10" width="86" height="100" viewBox="0 0 100 112">${cowSVG(PURL, 'happy').replace(/^<svg[^>]*>|<\/svg>$/g, '')}</svg><text x="70" y="70" font-size="34">🧶</text><text x="260" y="70" font-size="34">🧣</text></svg></div>
    <p style="text-align:center"><b>Purl</b> the knitting cow wants to open a little wool shop on the corner of the new street.</p>
    <ul class="kn-pitch"><li>🧺 Her knitting circle knits and sells all day, even while you are away. Collect the coins from the yarn basket.</li><li>📌 Cows pin custom orders on the board. Knit their stripes for a tip, a heart and friendship.</li><li>✨ Knit ${DAILY_GOAL} orders in a day for a bonus.</li></ul>
    ${ok ? '' : '<p class="hint" style="text-align:center">🔒 The Woolly Nook opens once the tea house is built (Town projects).</p>'}
    <div class="btns">${ok ? `<button class="pill go" id="knOpen" ${s.money < KNIT_OPEN_COST ? 'disabled' : ''}>Open for ${ico('coin')} ${money(KNIT_OPEN_COST)}</button>` : ''}<button class="pill" id="knClose">Close</button></div>`);
  m.querySelector('#knClose').onclick = closeModal;
  const b = m.querySelector('#knOpen');
  if (b) b.onclick = () => {
    if (G.state.money < KNIT_OPEN_COST) return;
    G.state.money -= KNIT_OPEN_COST;
    const y = ys(G.state); y.open = true; y.openedAt = Date.now(); y.t = Date.now(); y.orderAt = Date.now() + orderMinsAt(lvl(G.state, 'board')) * 60000;
    y.orders = [newOrder(G.state)]; y.orders.push(newOrder(G.state));
    play('yay'); confetti(90); save(); changed('money'); changed('all');
    openKnitShop();
    toast('🧶 <b>The Woolly Nook</b> is open! Two cows have already pinned up orders.', 3600);
  };
}

export function openKnitShop() {
  const s = G.state;
  if (!knitOpen(s)) { openingCard(s); return; }
  tickKnit();
  const y = ys(s); const d = dayOf(s);
  const nextIn = y.orders.length < maxOrders(s) ? Math.max(1, Math.ceil((y.orderAt - Date.now()) / 60000)) : 0;
  const m = openModal(`<h2>🧶 The Woolly Nook</h2>${scene(s)}
    <p class="small" style="text-align:center">${Math.round(piecesPerHour(s))} pieces an hour · ${money(hourlyTake(s))} an hour · the basket holds ${basketHours(s)} hours${knitFast(s) ? ' · <b>Cocoa knots: double speed!</b>' : ''}</p>
    <div class="swatch-head">📌 Order board <small>${y.orders.length}/${maxOrders(s)}</small></div>
    <div class="kn-goal"><span>Today</span><span class="kn-goal-row">${Array.from({ length: DAILY_GOAL }, (_, i) => `<i class="${i < d.n ? 'on' : ''}">${i < d.n ? '🧶' : ''}</i>`).join('')}</span><small>${d.n >= DAILY_GOAL ? 'Daily goal done!' : `${d.n}/${DAILY_GOAL} for a bonus`}</small></div>
    ${y.orders.length ? y.orders.map((o) => { const c = COWS.find((x) => x.id === o.cow) || COWS[0]; return `<button class="kn-order" data-knit="${o.id}"><div class="kn-cow">${cowSVG(c, 'normal')}</div><div class="grow"><b>${esc(c.name)}</b><span>${esc(orderWords(o))}</span>${targetHTML(o)}</div><div class="kn-pay"><div class="kn-mini">${knitSVG(o.item, o.kind === 'exact' ? o.pat : Array.from({ length: KNITS[o.item].stripes }, () => null))}</div><small>${money(orderPay(s, o))}</small></div></button>`; }).join('') : '<p class="hint" style="text-align:center">No orders right now. Cows pin new ones up all day.</p>'}
    <p class="hint" style="text-align:center">${nextIn ? `Next order in about ${nextIn} minute${nextIn === 1 ? '' : 's'}.` : 'The board is full. Knit an order to make room.'} ${y.done ? `${y.done} order${y.done === 1 ? '' : 's'} knitted so far.` : ''}</p>
    <div class="swatch-head">Upgrades</div>
    ${KNIT_UPS.map((u) => { const l = lvl(s, u.id); const c = l < u.max ? knitUpCost(u, l) : null; return `<div class="row"><div class="grow"><div class="name">${esc(u.name)} <small>${l}/${u.max}</small></div><div class="sub">${esc(u.what(l))}</div></div>${c ? `<button class="buy" data-kup="${u.id}" ${s.money < c ? 'disabled' : ''}>${ico('coin')} ${money(c)}</button>` : '<span class="secret-tag">Max</span>'}</div>`; }).join('')}
    <div class="btns"><button class="pill" id="knClose">Close</button></div>`);
  m.querySelector('#knClose').onclick = closeModal;
  m.querySelector('#knBasket').onclick = () => { const n = collectBasket(); if (n) { confetti(20); toast(`Collected <b>${money(n)}</b> from the yarn basket!`); } else toast('The basket is filling up. The knitting circle sells all day, even while you are away.'); openKnitShop(); };
  m.querySelectorAll('[data-knit]').forEach((b) => { b.onclick = () => openKnit(b.dataset.knit); });
  m.querySelectorAll('[data-kup]').forEach((b) => { b.onclick = () => {
    const u = KNIT_UPS.find((x) => x.id === b.dataset.kup); const l = lvl(s, u.id); if (l >= u.max) return;
    const c = knitUpCost(u, l); if (s.money < c) return;
    tickKnit(); s.money -= c; y.up[u.id] = l + 1;
    if (u.id === 'board') y.orderAt = Math.min(y.orderAt || Date.now(), Date.now() + orderMinsAt(l + 1) * 60000);
    play('yay'); save(); changed('money'); openKnitShop();
  }; });
}
