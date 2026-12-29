// The Buttercup Bay aquarium: a cosy aquarium to run in Shell Cove. Buy eggs and watch them hatch and grow, give
// each tank the food it loves, wipe the glass, toss snacks to the otters, help visitors find a fish, and look after
// turtles until they are ready to go back to the sea. The ticket box fills while you are away.
// Nothing ever goes wrong for an animal: a hungry tank only means fewer visitors.
import { G, save, changed, earn, dayKey } from './game.js?v=202612290234';
import { COWS } from './data.js?v=202612290234';
import { cowSVG } from './art.js?v=202612290234';
import { esc, money, ico, toast, confetti, burstAt, openModal, closeModal } from './ui.js?v=202612290234';
import { play } from './audio.js?v=202612290234';
import { friendClub, isRegular } from './friends.js?v=202612290234';
import { bs, lvlOf, bldRate, bldStarPay } from './bay.js?v=202612290234';
import { openBayGame, playsLeft } from './baygames.js?v=202612290234';
import { O, st, svg, word, plaque, rnd, pick, shuffle, clamp, plural, makeShell, drag, frames, hold, levelInfo, levelBar, tab, stageH, fitView } from './simshell.js?v=202612290234';
import { SPECIES, speciesOf, GROW_MINS, TANK_ROOM, TANKS, FOODS, HUNGRY_HOURS, DIRTY_HOURS, DECOR, OTTERS, OTTER_FOODS, OTTER_PLAYS, OTTER_TOSSES, TURTLE_STEPS, SHELLS, shellOf, TURTLE_EVERY, REST_MINS, TURTLE_HEARTS, TEAM, ASK_EVERY, ASK_MAX, MAX_LEVEL, xpFor, LEVEL_HEARTS } from './aquadata.js?v=202612290234';
import { animal, animalSVG, eggSVG, swimmer, foodSVG, snackSVG, snackArt, decorArt, decorSVG, otter, turtleTop, turtleSide, turtleSVG } from './aquaart.js?v=202612290234';

const MIN = 60000; const sh = makeShell('aqw');
const cowOf = (id) => COWS.find((c) => c.id === id) || COWS[0];
const cowPic = (c, mood = 'happy') => `<div class="hsp-face">${cowSVG(c, mood)}</div>`;

// ---------- state: s.bay.aqua ----------
export function aq(s = G.state) {
  const b = bs(s); const a = b.aqua || (b.aqua = {}); const now = Date.now();
  a.xp = a.xp || 0; a.tanks = a.tanks || {}; a.log = a.log || {}; a.staff = a.staff || {}; a.asks = a.asks || []; a.box = a.box || 0; a.turtles = a.turtles || {}; a.freed = a.freed || 0; a.rest = a.rest || []; a.decor = a.decor || { none: 1 };
  if (!a.tanks.reef) {
    a.tanks.reef = { food: 60, clean: 70, a: [{ k: 'clown', t: 0 }, { k: 'clown', t: 0 }, { k: 'tang', t: 0 }], d: 'none' }; a.log.clown = a.log.tang = 1;
    // Fish already on show in the old big tank move in.
    for (const k of Object.keys((b.games && b.games.tank) || {})) { const sp = speciesOf(k); if (sp && !a.log[k]) { a.log[k] = 1; if (sp.tank === 'reef') a.tanks.reef.a.push({ k, t: 0 }); else (a.guests = a.guests || []).push(k); } }
  }
  a.t = a.t || now; if (!a.turtleAt) a.turtleAt = now; if (!a.askAt) a.askAt = now;
  if (!a.day || a.day.key !== dayKey()) a.day = { key: dayKey(), otter: 0, asked: 0, fed: 0 };
  return a;
}
const info = (a) => levelInfo(a.xp, xpFor, MAX_LEVEL);
const open = (a) => TANKS.filter((t) => a.tanks[t.id]);
const grown = (x, now = Date.now()) => now - x.t >= GROW_MINS * MIN;
export const speciesSeen = (s = G.state) => { const l = ((s.bay || {}).aqua || {}).log || {}; return SPECIES.filter((x) => l[x.id]); };
export const turtlesFreed = (s = G.state) => (((s.bay || {}).aqua) || {}).turtles || {};
const happy = (t) => (Math.min(100, t.food * 1.5) + Math.min(100, t.clean * 1.5)) / 2;
export function stars(a) {
  const T = open(a); const care = T.reduce((n, t) => n + happy(a.tanks[t.id]), 0) / T.length; const many = Object.keys(a.log).length / SPECIES.length;
  return Math.round((1 + (care / 100) * 2 + many * 1.5 + Math.min(0.5, a.freed * 0.1)) * 2) / 2;
}
const boxRate = (s, a) => bldRate(s, 'aquarium') * 0.3 * (0.4 + stars(a) * 0.16) * (a.staff.finn ? 1.25 : 1);
const boxCap = (s, a) => boxRate(s, a) * 60 * (a.staff.finn ? 24 : 12);

// Everything catches up from the last time it was looked at.
export function tickAqua(s = G.state, now = Date.now()) {
  if (!lvlOf(s, 'aquarium')) return; const a = aq(s); const mins = Math.max(0, (now - a.t) / MIN);
  if (a.t > now) a.t = now;
  if (mins > 0) {
    a.box = Math.max(a.box, Math.min(boxCap(s, a), a.box + boxRate(s, a) * mins));
    for (const t of open(a)) { const T = a.tanks[t.id]; T.food = Math.max(a.staff.coral ? Math.min(T.food, 55) : 0, T.food - (mins / (HUNGRY_HOURS * 60)) * 100); T.clean = Math.max(a.staff.suds ? Math.min(T.clean, 55) : 0, T.clean - (mins / (DIRTY_HOURS * 60)) * 100); if (a.staff.coral) T.food = Math.max(55, T.food); if (a.staff.suds) T.clean = Math.max(55, T.clean); }
    a.t = now;
  }
  if (a.guests && a.guests.length) a.guests = a.guests.filter((k) => { const T = a.tanks[speciesOf(k).tank]; if (T && T.a.length < TANK_ROOM) { T.a.push({ k, t: 0 }); return false; } return true; });
  if (!a.turtle && now >= a.turtleAt) a.turtle = newTurtle(a);
  while (a.asks.length < ASK_MAX && now >= a.askAt) { a.asks.push(newAsk(a)); a.askAt = Math.max(a.askAt + ASK_EVERY * MIN, now - ASK_EVERY * MIN * ASK_MAX); }
  if (a.asks.length >= ASK_MAX && a.askAt < now) a.askAt = now + ASK_EVERY * MIN;
}
function newTurtle(a) { const left = SHELLS.filter((x) => !a.turtles[x.id]); const steps = shuffle(['net', 'barnacle', 'scrub', 'plaster']).slice(0, 2); return { shell: pick(left.length ? left : SHELLS).id, steps: [...steps, pick(['warm', 'snack'])], at: 0, sc: [] }; }
function newAsk(a) { const here = SPECIES.filter((x) => open(a).some((t) => a.tanks[t.id].a.some((q) => q.k === x.id))); const busy = a.asks.map((x) => x.cow); return { cow: pick(COWS.filter((c) => !c.rare && !busy.includes(c.id))).id, k: pick(here).id }; }
const rested = (r, now = Date.now()) => now >= r.end;
export function aquaNeeds(s = G.state) {
  if (!lvlOf(s, 'aquarium')) return 0; tickAqua(s); const a = aq(s);
  return a.asks.length + (a.turtle ? 1 : 0) + a.rest.filter((r) => rested(r)).length + open(a).filter((t) => a.tanks[t.id].food < 30).length;
}
export const otterFed = (s = G.state) => aq(s).day.otter;
function addXP(n) {
  const s = G.state; const a = aq(s); const was = info(a).l; a.xp += n; const l = info(a).l;
  if (l > was) { s.hearts += LEVEL_HEARTS * (l - was); changed('hearts'); confetti(60); const t = TANKS.filter((x) => x.lvl > was && x.lvl <= l); setTimeout(() => toast(`<b>Aquarium level ${l}!</b> +${LEVEL_HEARTS * (l - was)} ${ico('heart')}${t.length ? ` You can now build the <b>${esc(t[0].name)}</b>.` : ''}`, 3800), 500); }
}
function pay(coins, hearts, xp) { const s = G.state; coins = Math.round(coins / 100) * 100; if (coins) earn(coins); s.hearts += hearts; addXP(xp); save(); changed('money'); changed('hearts'); sh.purse(); return coins; }

// ---------- the building ----------
const W = 360; const TH = 132; const TOP = 176;
const WATER = { reef: ['#a9e4f7', '#6cc3e8'], kelp: ['#b5ead2', '#69bfa0'], jelly: ['#6a62b0', '#3d3a78'], lagoon: ['#c4f3ee', '#76d3d6'], deep: ['#4a73b5', '#28407c'], ice: ['#e0f3ff', '#9fcdf0'] };
const weed = (x, y, h, c, i) => `<path class="aqm-weed" style="animation-delay:-${i * 0.7}s" d="M${x} ${y} q-8 -${h * 0.25} 0 -${h * 0.5} t0 -${h * 0.5}" fill="none" stroke="${O}" stroke-width="7.5" stroke-linecap="round"/><path class="aqm-weed" style="animation-delay:-${i * 0.7}s" d="M${x} ${y} q-8 -${h * 0.25} 0 -${h * 0.5} t0 -${h * 0.5}" fill="none" stroke="${c}" stroke-width="4" stroke-linecap="round"/>`;
const coral = (x, y, c, s = 1) => `<path transform="translate(${x} ${y}) scale(${s})" d="M-3 0 V-12 Q-14 -12 -14 -24 Q-14 -28 -10.5 -28 Q-8 -28 -8 -23 Q-8 -18 -3 -18 V-34 Q-3 -38 0 -38 Q4 -38 4 -34 V-22 Q10 -22 10 -29 Q10 -33 13 -33 Q17 -33 16 -28 Q16 -15 4 -14 V0Z" fill="${c}" ${st(1.8)}/>`;
// What grows at the back and the bottom of each tank, on a 0-w by 0-h box.
function scenery(id, w, h) {
  const b = h - 12; const [c1, c2] = WATER[id]; let g = `<linearGradient id="aqg${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${c1}"/><stop offset="1" stop-color="${c2}"/></linearGradient><rect width="${w}" height="${h}" fill="url(#aqg${id})"/>`;
  const rays = id === 'jelly' || id === 'deep' ? 0.1 : 0.32; g += [0.1, 0.38, 0.7].map((f) => `<path d="M${w * f} 0 h${w * 0.09} l${w * 0.08} ${h} h${-w * 0.17}Z" fill="#fff" opacity="${rays}"/>`).join('');
  const sand = { reef: '#ffe9bd', kelp: '#e9dcae', jelly: '#57529a', lagoon: '#fff0c9', deep: '#37528f', ice: '#fff' }[id];
  if (id === 'ice') { const k = Math.min(h, w * 0.55); g += `<path d="M0 ${b} L${w * 0.1} ${b - k * 0.52} L${w * 0.2} ${b} L${w * 0.32} ${b - k * 0.36} L${w * 0.44} ${b} M${w * 0.68} ${b} L${w * 0.83} ${b - k * 0.6} L${w} ${b}" fill="#f4fbff" ${st(1.6)}/>`; }
  if (id === 'deep') g += [[0.12, 0.3], [0.3, 0.55], [0.55, 0.22], [0.78, 0.5], [0.92, 0.25]].map(([x, y], i) => `<circle class="hsp-tw" style="animation-delay:-${i * 0.5}s" cx="${w * x}" cy="${h * y}" r="2.2" fill="#fff3b0"/>`).join('');
  if (id === 'kelp') g += [0.05, 0.13, 0.3, 0.62, 0.86, 0.95].map((f, i) => weed(w * f, b + 2, h * (0.55 + (i % 3) * 0.15), i % 2 ? '#5fae72' : '#86cf86', i)).join('');
  if (id === 'reef') g += coral(w * 0.1, b + 3, '#ff9fb8', 1.1) + coral(w * 0.19, b + 4, '#ffb86b', 0.75) + coral(w * 0.9, b + 3, '#c6a8f0', 1.1) + coral(w * 0.8, b + 4, '#ff8f8f', 0.7);
  if (id === 'lagoon') g += weed(w * 0.08, b + 2, h * 0.35, '#8fd38a', 1) + weed(w * 0.13, b + 2, h * 0.25, '#5fbf8f', 2) + coral(w * 0.9, b + 3, '#ffe08a', 0.9) + weed(w * 0.82, b + 2, h * 0.3, '#8fd38a', 3);
  if (id === 'jelly') g += [0.08, 0.9].map((f, i) => `<path d="M${w * f - 16} ${b + 3} q4 -30 16 -34 q12 4 16 34Z" fill="${i ? '#8f7fd6' : '#d08fc9'}" ${st(1.6)}/>`).join('');
  g += `<path d="M0 ${b - 1} q${w / 8} -7 ${w / 4} 0 t${w / 4} 0 t${w / 4} 0 t${w / 4} 0 V${h} H0Z" fill="${sand}" ${st(1.5)}/>`;
  return g;
}
const bubbles = (w, h, n = 7) => Array.from({ length: n }, (_, i) => `<circle class="aqm-bubble" style="animation-delay:-${(i * 1.37) % 5}s;--h:${h}px" cx="${(w * (0.07 + ((i * 0.39) % 0.88))).toFixed(1)}" cy="${h}" r="${2 + (i % 3)}" fill="#fff" fill-opacity=".55" stroke="#fff" stroke-width=".8"/>`).join('');
const grime = (w, h, clean) => (clean >= 60 ? '' : `<g fill="#7aa85a" opacity="${((60 - clean) / 110).toFixed(2)}">${[[0.06, 0.2, 22], [0.93, 0.35, 26], [0.3, 0.1, 18], [0.7, 0.85, 26], [0.15, 0.85, 20], [0.52, 0.3, 14]].map(([x, y, r]) => `<ellipse cx="${w * x}" cy="${h * y}" rx="${r * 1.4}" ry="${r}"/>`).join('')}</g>`);
const PLACE = [[0.72, 0.3], [0.45, 0.55], [0.86, 0.62], [0.36, 0.26], [0.62, 0.74], [0.95, 0.42]];
function animalsIn(T, w, h, size, now) {
  return T.a.map((x, i) => { const [fx, fy] = PLACE[i]; const low = ['crab', 'bunny'].includes(speciesOf(x.k).art[0]) || now - x.t < GROW_MINS * MIN * 0.12; return swimmer(x, w * fx, low ? h - 22 : h * fy, size, w * (0.16 + (i % 3) * 0.07), i, now, GROW_MINS); }).join('');
}
const meter = (x, y, v, c) => `<rect x="${x}" y="${y}" width="38" height="8" rx="4" fill="#fff" ${st(1.3)}/><rect x="${x + 1.5}" y="${y + 1.5}" width="${(35 * clamp(v, 4, 100)) / 100}" height="5" rx="2.5" fill="${v < 30 ? '#ff8f8f' : c}"/>`;
const bubble = (x, y, inner, c = '#fff') => `<g class="hsp-bub"><path d="M${x - 13} ${y - 27} h26 q7 0 7 7 v12 q0 7 -7 7 h-10 l-3 6 l-3 -6 h-10 q-7 0 -7 -7 v-12 q0 -7 7 -7Z" fill="${c}" ${st(1.6)}/>${inner}</g>`;
const cowAt = (c, x, y, w, mood = 'happy') => `<svg x="${x}" y="${y}" width="${w}" height="${w * 1.12}" viewBox="0 0 100 112" overflow="visible">${cowSVG(c, mood).replace(/^<svg[^>]*>|<\/svg>\s*$/g, '')}</svg>`;
function houseSVG(s, a, now) {
  const L = info(a).l; const T = open(a); const next = TANKS.find((t) => !a.tanks[t.id]); const rows = T.length + (next ? 1 : 0); const hour = new Date().getHours(); const night = hour >= 20 || hour < 6;
  const hallY = TOP + rows * (TH + 8); const otterY = hallY + 128; const beachY = otterY + 126; const H = beachY + 176;
  let g = `<linearGradient id="aqSky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${night ? '#2f3a70' : '#bfe8fa'}"/><stop offset="1" stop-color="${night ? '#8182c4' : '#fff3e6'}"/></linearGradient><rect width="${W}" height="${H}" fill="url(#aqSky)"/>`;
  g += night ? [[30, 30], [80, 60], [300, 24], [334, 70], [250, 40]].map(([x, y], i) => `<circle class="hsp-tw" style="animation-delay:-${i * 0.4}s" cx="${x}" cy="${y}" r="2" fill="#fff3b0"/>`).join('') : [[34, 50, 1], [300, 34, 0.8]].map(([x, y, k]) => `<path transform="translate(${x} ${y}) scale(${k})" d="M-24 8 q-10 -12 6 -14 q4 -14 18 -8 q14 -4 14 8 q12 4 4 14Z" fill="#fff"/>`).join('');
  // The glass dome, with a whale on the weathervane and gulls going by.
  g += `<path d="M40 ${TOP} V130 Q44 32 180 28 Q316 32 320 130 V${TOP}Z" fill="#d9f3fc" fill-opacity=".92" ${st(3)}/><path d="M180 28 V${TOP} M110 42 Q92 100 92 ${TOP} M250 42 Q268 100 268 ${TOP} M44 108 H316" stroke="#fff" stroke-width="4" fill="none"/><path d="M66 118 Q74 72 108 54" stroke="#fff" stroke-width="7" stroke-linecap="round" fill="none"/>
    <path d="M180 28 V12" ${st(3)}/><g transform="translate(180 6)"><path d="M-18 2 Q-16 -8 0 -8 Q12 -8 16 0 Q20 -2 22 -8 Q28 -2 22 4 Q14 10 0 9 Q-16 9 -18 2Z" fill="#8fc9f0" ${st(1.8)}/><circle cx="-10" cy="0" r="1.5" fill="${O}"/><path d="M-4 -9 q-1 -6 -6 -6 M-4 -9 q1 -6 6 -6" fill="none" stroke="#8fc9f0" stroke-width="2.4" stroke-linecap="round"/></g>
    <rect x="86" y="100" width="188" height="38" rx="19" fill="#fffdf9" ${st(2.6)}/><text x="180" y="126" font-family="Cherry Bomb One, Sour Gummy, sans-serif" font-size="21" fill="#3f86b8" text-anchor="middle">Aquarium</text>
    <g class="aqm-swim" style="--d:-130px;animation-duration:17s"><svg x="236" y="142" width="34" height="30" viewBox="-3 -7 68 62">${animal('ray')}</svg></g><g class="aqm-swim" style="--d:-90px;animation-duration:13s;animation-delay:-5s"><svg x="150" y="146" width="26" height="24" viewBox="-3 -7 68 62">${animal('mint')}</svg></g>`;
  g += `<rect x="10" y="${TOP - 6}" width="340" height="${otterY - TOP + 6}" rx="8" fill="#fffaf3" ${st(3)}/>`;
  T.forEach((t, i) => {
    const y = TOP + 4 + i * (TH + 8); const Q = a.tanks[t.id]; const w = 324;
    g += `<g data-tank="${t.id}" role="button" tabindex="0" aria-label="${t.name}"><svg x="18" y="${y}" width="${w}" height="${TH}" viewBox="0 0 ${w} ${TH}">${scenery(t.id, w, TH)}<svg x="${w * 0.5 - 27}" y="${TH - 60}" width="54" height="50" viewBox="-2 -14 54 48">${decorArt(Q.d)}</svg>${animalsIn(Q, w, TH, 52, now)}${bubbles(w, TH)}${grime(w, TH, Q.clean)}</svg>
      <rect x="18" y="${y}" width="${w}" height="${TH}" rx="14" fill="none" stroke="#fffaf3" stroke-width="12"/><rect x="22" y="${y + 4}" width="${w - 8}" height="${TH - 8}" rx="13" fill="none" ${st(2.6)}/><path d="M34 ${y + 18} q2 -6 9 -7" stroke="#fff" stroke-width="3.4" fill="none" stroke-linecap="round" opacity=".9"/>
      ${plaque(180, y - 2, t.name)}<g>${meter(268, y + 11, Q.food, '#ffb86b')}${meter(268, y + 22, Q.clean, '#7fcbe8')}<svg x="308" y="${y + 8}" width="13" height="13" viewBox="0 0 48 48">${foodSVG(t.loves).replace(/^<svg[^>]*>|<\/svg>$/g, '')}</svg><path d="M314.5 ${y + 21.5} q-6 7 0 9 q6 -2 0 -9Z" fill="#7fcbe8" ${st(1)}/></g>
      ${Q.food < 30 ? bubble(60, y + 52, `<svg x="49" y="${y + 27}" width="22" height="22" viewBox="0 0 48 48">${foodSVG(t.loves).replace(/^<svg[^>]*>|<\/svg>$/g, '')}</svg>`) : ''}</g>`;
  });
  if (next) { const y = TOP + 4 + T.length * (TH + 8); g += `<g data-build="${next.id}" role="button" tabindex="0" aria-label="Build the ${next.name}"><rect x="22" y="${y + 4}" width="316" height="${TH - 8}" rx="13" fill="#e9f6fb" stroke="${O}" stroke-width="2" stroke-dasharray="7 6"/><circle cx="180" cy="${y + 48}" r="18" fill="#bfe8f8" ${st(2)}/><path d="M180 ${y + 39} v18 M171 ${y + 48} h18" ${st(3.4)}/>${word(180, y + 86, next.name, 15)}${word(180, y + 104, L >= next.lvl ? money(next.cost) : `Opens at level ${next.lvl}`, 12, '#3f86b8')}</g>`; }
  // The ticket hall, with visitors who have a question.
  const hy = hallY; g += `<path d="M12 ${hy} H348 V${otterY - 2} H12Z" fill="#ffe9ef"/><path d="M12 ${hy} H348" ${st(2)}/>${Array.from({ length: 21 }, (_, i) => `<path d="M${20 + i * 16} ${hy + 2} V${hy + 92}" stroke="#fbd5e0" stroke-width="3"/>`).join('')}<rect x="12" y="${hy + 94}" width="336" height="32" fill="#e3bd94"/><path d="M12 ${hy + 94} H348" ${st(1.6)}/>${plaque(180, hy + 7, 'Ticket hall')}
    <rect x="24" y="${hy + 34}" width="66" height="78" rx="6" fill="#8fc9f0" ${st(2.2)}/><path d="M18 ${hy + 36} h78 l-6 -14 h-66Z" fill="#fff" ${st(2)}/><path d="M30 ${hy + 22} l-4 14 M44 ${hy + 22} l-2 14 M58 ${hy + 22} v14 M72 ${hy + 22} l3 14" stroke="#ff8fb1" stroke-width="5"/><rect x="32" y="${hy + 44}" width="50" height="34" rx="5" fill="#fff6e8" ${st(1.8)}/><svg x="34" y="${hy + 42}" width="46" height="35.5" viewBox="0 0 100 78">${cowSVG(a.staff.finn ? { ...TEAM[2], id: 'aqm-finn' } : cowOf('blueberry'), 'happy').replace(/^<svg[^>]*>|<\/svg>\s*$/g, '')}</svg><rect x="28" y="${hy + 78}" width="58" height="9" rx="3" fill="#e3b47c" ${st(1.8)}/>${word(57, hy + 102, 'TICKETS', 10, '#fff')}
    <g transform="translate(306 ${hy + 74})"><path d="M-14 38 Q-18 6 0 4 Q18 6 14 38Z" fill="#ffd36e" ${st(2)}/>${[0, 72, 144, 216, 288].map((r) => `<path d="M0 0 Q-6 -9 0 -17 Q6 -9 0 0Z" transform="rotate(${r})" fill="#ff9f6b" ${st(1.6)}/>`).join('')}<circle r="4" fill="#fff3b0" ${st(1.4)}/></g>`;
  a.asks.forEach((q, i) => { const x = 112 + i * 56; g += `<g data-ask="${i}" role="button" tabindex="0" aria-label="${esc(cowOf(q.cow).name)} has a question"><rect x="${x - 4}" y="${hy + 30}" width="54" height="92" fill="transparent"/>${cowAt(cowOf(q.cow), x, hy + 64, 48, 'normal')}${bubble(x + 24, hy + 62, word(x + 24, hy + 56, '?', 18, '#3f86b8'))}</g>`; });
  // The otter cove.
  const oy = otterY; g += `<rect x="0" y="${oy}" width="${W}" height="126" fill="#c9ecb8"/><path d="M0 ${oy} H${W}" ${st(2.6)}/><g data-otter="1" role="button" tabindex="0" aria-label="The otter cove"><path d="M10 ${oy + 70} Q6 ${oy + 26} 70 ${oy + 28} Q180 ${oy + 12} 300 ${oy + 28} Q356 ${oy + 32} 350 ${oy + 74} Q346 ${oy + 114} 180 ${oy + 116} Q16 ${oy + 114} 10 ${oy + 70}Z" fill="#cfc9d6" ${st(2.4)}/><path d="M22 ${oy + 70} Q20 ${oy + 38} 76 ${oy + 38} Q180 ${oy + 24} 294 ${oy + 38} Q342 ${oy + 42} 338 ${oy + 74} Q334 ${oy + 104} 180 ${oy + 106} Q28 ${oy + 104} 22 ${oy + 70}Z" fill="#8fd6ee" ${st(1.8)}/><path d="M50 ${oy + 54} q10 -5 20 0 t20 0 M250 ${oy + 92} q10 -5 20 0 t20 0 M150 ${oy + 96} q10 -5 20 0" stroke="#fff" stroke-width="2.6" fill="none" stroke-linecap="round"/>
    ${OTTERS.map((o, i) => { const x = [40, 140, 236][i]; const y = oy + [50, 38, 50][i]; return `<g class="hsp-float" style="animation-delay:-${i * 0.8}s"><svg x="${x}" y="${y}" width="80" height="59" viewBox="0 0 100 74">${otter(o.id, a.day.otter >= OTTER_PLAYS ? 'yum' : 'float', a.day.otter >= OTTER_PLAYS ? 'clam' : '')}</svg></g>`; }).join('')}${plaque(180, oy + 6, 'Otter cove')}${a.day.otter < OTTER_PLAYS ? bubble(186, oy + 50, `<svg x="176" y="${oy + 27}" width="20" height="19" viewBox="2 0 54 52">${snackArt('clam')}</svg>`) : ''}</g>`;
  // Turtle bay: the rescue pool, the beach and the sea.
  const by = beachY; const seaY = by + 124; g += `<rect x="0" y="${by}" width="${W}" height="176" fill="#ffeec4"/><path d="M0 ${by} H${W}" ${st(2.4)}/>${[[30, 40], [120, 112], [330, 66], [200, 104], [70, 96]].map(([x, y]) => `<circle cx="${x}" cy="${by + y}" r="1.8" fill="#e6c98c"/>`).join('')}${plaque(180, by + 6, 'Turtle rescue')}
    <g data-turtle="1" role="button" tabindex="0" aria-label="Turtle rescue"><rect x="14" y="${by + 24}" width="108" height="84" fill="transparent"/><path d="M20 ${by + 52} L68 ${by + 26} L116 ${by + 52}Z" fill="#ff9fb8" ${st(2.2)}/><rect x="28" y="${by + 50}" width="80" height="56" rx="4" fill="#fffaf3" ${st(2.2)}/><path d="M68 ${by + 47} c-9 -6 -5 -12 0 -8 c5 -4 9 2 0 8Z" fill="#fff" ${st(1.4)}/><path d="M34 ${by + 92} h68 v8 h-68Z" fill="#e3b47c" ${st(1.6)}/>${a.turtle ? `<svg x="40" y="${by + 54}" width="54" height="42" viewBox="-1 4 60 46">${turtleSide(a.turtle.shell)}</svg>${bubble(112, by + 58, `<path d="M${112} ${by + 51} c-10 -6 -6 -14 0 -9 c6 -5 10 3 0 9Z" fill="#ff7d9c" ${st(1.4)}/>`, '#fff3b0')}` : word(68, by + 78, 'All quiet', 11)}</g>
    <ellipse cx="234" cy="${by + 76}" rx="102" ry="35" fill="#cfc9d6" ${st(2.2)}/><ellipse cx="234" cy="${by + 75}" rx="92" ry="27" fill="#9fe3ec" ${st(1.6)}/><path d="M176 ${by + 66} q8 -4 16 0 M270 ${by + 88} q8 -4 16 0" stroke="#fff" stroke-width="2.4" fill="none" stroke-linecap="round"/>`;
  [0, 1].forEach((i) => { const r = a.rest[i]; if (!r) return; const x = 164 + i * 82; const done = rested(r, now); g += `<g data-rest="${i}" role="button" tabindex="0" aria-label="${shellOf(r.shell).name}, resting"><g class="hsp-float" style="animation-delay:-${i}s"><svg x="${x}" y="${by + 48}" width="62" height="48" viewBox="-1 4 60 46">${turtleSide(r.shell)}</svg></g>${done ? bubble(x + 40, by + 52, `<path d="M${x + 30} ${by + 38} q5 -6 10 0 t10 0" fill="none" stroke="#4fa6d8" stroke-width="3" stroke-linecap="round"/>`, '#d5f2dc') : `<rect x="${x + 12}" y="${by + 97}" width="40" height="7" rx="3.5" fill="#fff" ${st(1.2)}/><rect x="${x + 13}" y="${by + 98}" width="${38 * (1 - (r.end - now) / (REST_MINS * MIN))}" height="5" rx="2.5" fill="#6cc48b"/>`}</g>`; });
  g += `<path d="M0 ${seaY + 6} q15 -9 30 0 t30 0 t30 0 t30 0 t30 0 t30 0 t30 0 t30 0 t30 0 t30 0 t30 0 t30 0 V${H} H0Z" fill="#7fcbe8" ${st(1.8)}/><path d="M20 ${seaY + 24} q8 -5 16 0 t16 0 M150 ${seaY + 32} q8 -5 16 0 t16 0 M280 ${seaY + 22} q8 -5 16 0 t16 0" stroke="#fff" stroke-width="2.4" fill="none" stroke-linecap="round"/>`;
  g += Object.keys(a.turtles).slice(0, 4).map((k, i) => `<g class="aqm-swim" style="--d:-40px;animation-duration:${14 + i * 3}s;animation-delay:-${i * 4}s"><svg x="${60 + i * 78}" y="${seaY + 18}" width="30" height="23" viewBox="-1 4 60 46" opacity=".9">${turtleSide(k)}</svg></g>`).join('');
  return `<svg class="hsp-svg" viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg">${g}</svg>`;
}

// ---------- the first page ----------
let sig = ''; let homeAt = 0;
const starRow = (n) => `<span class="aqm-stars" aria-label="${n} of 5 stars">${[1, 2, 3, 4, 5].map((i) => `<i style="--f:${clamp(n - i + 1, 0, 1) * 100}%">★</i>`).join('')}</span>`;
const turtleIcon = svg(`<g transform="translate(-1 -1) scale(.84)">${turtleSide('leaf')}</g>`);
export function openAqua(leave) {
  const s = G.state; if (!lvlOf(s, 'aquarium') || !sh.open(leave, () => { tickAqua(); drawHouse(); })) return; tickAqua(s); homeAt = 0; home();
  const a = aq(s); if (!a.seen) { a.seen = 1; save(); hello(); }
}
export const closeAqua = () => sh.close();
function hello() {
  const m = openModal(`<h2>Welcome to the aquarium!</h2><div class="aqm-hello">${svg(otter('pip', 'yum', 'clam'), '0 0 100 74')}</div><ol class="hsp-how"><li><i>${eggSVG('clown')}</i><span><b>Raise the animals.</b> Buy eggs, and watch them hatch and grow up.</span></li><li><i>${foodSVG('flakes')}</i><span><b>Look after the tanks.</b> Find the food each tank loves, and wipe the glass.</span></li><li><i>${turtleIcon}</i><span><b>Rescue turtles.</b> Patch them up, let them rest, then walk them back to the sea.</span></li></ol><p class="hint" style="text-align:center">Happy tanks bring visitors, and the ticket box fills while you are away.</p><div class="btns"><button class="pill go" id="aqGo">Let's go!</button></div>`);
  m.querySelector('#aqGo').onclick = closeModal;
}
function home() {
  sig = ''; const body = sh.page('Aquarium', '‹ Bay', () => sh.close(), 'home');
  body.innerHTML = '<div class="hsp-stat"><button class="hsp-lvl" id="aqLvl"></button><button class="hsp-jar" id="aqBox"></button></div><div class="hsp-house" id="aqHouse"></div><nav class="hsp-nav five" id="aqNav"></nav>';
  sh.$('#aqNav').onclick = (e) => { const b = e.target.closest('[data-tab]'); if (!b) return; play('tap'); ({ tanks: tanksCard, book: bookCard, otter: otterPage, team: teamCard, game: () => openBayGame('aquarium') })[b.dataset.tab](); };
  sh.$('#aqLvl').onclick = () => { play('tap'); starCard(); };
  sh.$('#aqBox').onclick = () => { const a = aq(); const n = Math.floor(a.box); if (n < 1) { toast('The ticket box is empty for now.'); return; } a.box = 0; earn(n); play('coin'); burstAt(sh.$('#aqBox'), 'star', 8); save(); changed('money'); sh.purse(); sig = ''; drawHouse(); toast(`${ico('coin')} <b>${money(n)}</b> from the ticket box!`); };
  const H = sh.$('#aqHouse'); H.onscroll = () => { homeAt = H.scrollTop; };
  H.onclick = (e) => {
    const el = e.target.closest('[data-tank], [data-build], [data-ask], [data-otter], [data-turtle], [data-rest]'); if (!el) return; const d = el.dataset; play('tap');
    if (d.tank) tankPage(d.tank); else if (d.build) buildCard(d.build); else if (d.ask) askCard(+d.ask); else if (d.otter) otterPage(); else if (d.turtle) turtleTap(); else restTap(+d.rest);
  };
  drawHouse(); H.scrollTop = homeAt;
}
function drawHouse() {
  const H = sh.$('#aqHouse'); if (!H) return; const s = G.state; const a = aq(s); const now = Date.now(); const L = info(a); const r = stars(a);
  sh.$('#aqBox').innerHTML = `${ico('coin')}<span><b>${money(a.box)}</b><small>Ticket box</small></span>`; sh.$('#aqBox').classList.toggle('full', a.box >= boxCap(s, a) * 0.98);
  const k = JSON.stringify([L, r, open(a).map((t) => { const T = a.tanks[t.id]; return [t.id, Math.round(T.food / 4), Math.round(T.clean / 4), T.d, T.a.map((x) => x.k + Math.floor(clamp((now - x.t) / (GROW_MINS * MIN), 0, 1) * 8))]; }), a.asks, a.turtle && a.turtle.shell, a.rest.map((x) => [x.shell, Math.floor((x.end - now) / 60000) < 0 ? 0 : Math.floor((x.end - now) / 60000)]), a.day.otter, a.staff, Object.keys(a.turtles).length, playsLeft('aquarium')]);
  if (k === sig) return; sig = k; const top = H.scrollTop; H.innerHTML = houseSVG(s, a, now); H.scrollTop = top;
  sh.$('#aqLvl').innerHTML = levelBar(L, `${starRow(r)} ${Object.keys(a.log).length} of ${SPECIES.length} kinds`);
  const hungry = open(a).filter((t) => a.tanks[t.id].food < 30).length;
  sh.$('#aqNav').innerHTML = tab('tanks', eggSVG('clown'), 'Tanks', hungry) + tab('otter', svg(otter('pip'), '0 0 56 56'), 'Otters', Math.max(0, OTTER_PLAYS - a.day.otter)) + tab('book', animalSVG('tang'), 'Fish book') + tab('team', cowSVG({ ...TEAM[0], id: 'aqm-coral' }, 'happy'), 'Team') + tab('game', animalSVG('golden'), 'Spotting', playsLeft('aquarium'));
}
const goHome = () => { play('tap'); save(); home(); };

// ---------- one tank ----------
function buildCard(id) {
  const s = G.state; const a = aq(s); const t = TANKS.find((x) => x.id === id); const ok = info(a).l >= t.lvl; const live = SPECIES.filter((x) => x.tank === id);
  const m = openModal(`<h2>${esc(t.name)}</h2><div class="aqm-kinds">${live.map((x) => `<div>${animalSVG(x.id)}<b>${esc(x.name)}</b></div>`).join('')}</div><p style="text-align:center">${ok ? 'A new tank, with room for six animals. The first egg is a present.' : `This tank opens at <b>level ${t.lvl}</b>. Feeding, cleaning, otters, turtles and visitors all help you level up.`}</p><div class="btns sim-stack">${ok ? `<button class="pill go" id="aqBuild" ${s.money < t.cost ? 'disabled' : ''}>Build it for ${ico('coin')} ${money(t.cost)}</button>` : ''}<button class="pill" id="aqNo">Not now</button></div>`);
  m.querySelector('#aqNo').onclick = closeModal; const b = m.querySelector('#aqBuild');
  if (b) b.onclick = () => { if (s.money < t.cost || a.tanks[id]) return; tickAqua(s); s.money -= t.cost; a.tanks[id] = { food: 100, clean: 100, d: 'none', a: [{ k: live[0].id, t: Date.now() }] }; a.log[live[0].id] = a.log[live[0].id] || Date.now(); closeModal(); play('yay'); confetti(80); pay(0, 5, 10); tankPage(id); toast(`The <b>${esc(t.name)}</b> is open! The first egg is in.`, 3000); };
}
const bigTank = (stage, t, T, now, front) => {
  const h = stageH(stage); stage.innerHTML = `<svg class="aqm-big" preserveAspectRatio="xMidYMid slice" viewBox="0 0 340 ${h}">${scenery(t.id, 340, h)}<svg x="126" y="${h - 92}" width="88" height="82" viewBox="-2 -14 54 48">${decorArt(T.d)}</svg><g id="aqAnimals">${animalsIn(T, 340, h, 74, now)}</g>${bubbles(340, h, 9)}${front ? front(h) : grime(340, h, T.clean)}</svg>`; return h;
};
function tankPage(id) {
  const s = G.state; tickAqua(s); const a = aq(s); const t = TANKS.find((x) => x.id === id); const T = a.tanks[id]; const body = sh.page(t.name, '‹ Aquarium', goHome); body.classList.add('fit'); const now = Date.now();
  const baby = T.a.filter((x) => !grown(x)); const soon = baby.length ? Math.ceil(Math.min(...baby.map((x) => GROW_MINS - (now - x.t) / MIN))) : 0;
  body.innerHTML = `<div class="hsp-stage aqm-stage"></div><div class="aqm-meters"><div><span>${foodSVG(t.loves)} Fed</span><i><b style="width:${T.food}%;background:${T.food < 30 ? '#ff8f8f' : '#ffb86b'}"></b></i></div><div><span>Sparkle</span><i><b style="width:${T.clean}%;background:${T.clean < 30 ? '#ff8f8f' : '#7fcbe8'}"></b></i></div></div>
    <p class="hsp-ask">${baby.length ? `${plural(baby.length, 'little one')} growing up. The next will be big in about ${plural(soon, 'minute')}.` : `${T.a.length} of ${TANK_ROOM} places taken.`}</p>
    <div class="aqm-acts"><button class="pill go" id="aqFeed">Feed</button><button class="pill go" id="aqWipe">Clean the glass</button><button class="pill" id="aqEggs">Eggs</button><button class="pill" id="aqDeco">Decorate</button></div>`;
  const q = (x) => body.querySelector(x); bigTank(q('.aqm-stage'), t, T, now);
  q('#aqFeed').onclick = () => { play('tap'); if (T.food > 85) { toast('They are lovely and full. Try again in a little while.'); return; } feedPage(t, T); };
  q('#aqWipe').onclick = () => { play('tap'); if (T.clean > 85) { toast('The glass is sparkling already!'); return; } wipePage(t, T); };
  q('#aqEggs').onclick = () => { play('tap'); eggsCard(t, T); }; q('#aqDeco').onclick = () => { play('tap'); decorCard(t, T); };
}
// Feeding: find the food they love, then tap the water to drop a pinch. They swim over and gobble it up.
function feedPage(t, T) {
  const body = sh.page('Feeding time', '‹ Tank', () => tankPage(t.id)); body.classList.add('fit'); const start = T.food; let food = ''; let wrong = 0; let eaten = 0; const GOAL = 8; const bits = [];
  body.innerHTML = `<p class="hsp-ask">${esc(t.hint)} What will you bring?</p><div class="hsp-stage aqm-stage"></div><div class="hsp-panel"><div class="hsp-picks four">${Object.keys(FOODS).map((k) => `<button data-f="${k}">${foodSVG(k)}<b>${FOODS[k].name}</b></button>`).join('')}</div><div class="hsp-meter"><span>Full tummies</span><div class="hsp-bar big"><i id="aqFill" style="background:#ffb86b"></i></div></div></div>`;
  const H = bigTank(body.querySelector('.aqm-stage'), t, T, Date.now(), () => '<g id="aqBits"></g>'); const S = body.querySelector('.aqm-big'); const layer = S.querySelector('#aqBits'); const here = S; let over = false;
  body.querySelectorAll('[data-f]').forEach((b) => { b.onclick = () => { if (food === t.loves) return; food = b.dataset.f; if (food !== t.loves) { wrong++; b.classList.add('no'); play('moo'); toast('They had a sniff and swam off. Try something else!', 1600); return; } b.classList.add('yes'); play('chime'); body.querySelector('.hsp-ask').textContent = 'That is the one! Tap the water to drop a pinch.'; S.querySelector('#aqAnimals').innerHTML = ''; swimmers(); }; });
  const pals = [];
  function swimmers() {
    T.a.forEach((x, i) => { const [fx, fy] = PLACE[i]; const el = document.createElementNS('http://www.w3.org/2000/svg', 'g'); const k = 74 * (grown(x) ? 1 : 0.65); el.innerHTML = `<svg x="${-k / 2}" y="${-k * 0.45}" width="${k}" height="${k * 0.92}" viewBox="-3 -7 68 62" overflow="visible">${animal(x.k)}</svg>`; S.querySelector('#aqAnimals').appendChild(el); pals.push({ el, x: 340 * fx, y: H * fy, dir: 1, hx: 340 * fx, hy: H * fy, ph: i * 2 }); });
    let time = 0; frames(here, (dt) => {
      time += dt; for (const b of bits) { b.y = Math.min(H - 24, b.y + 34 * dt); b.el.setAttribute('transform', `translate(${b.x + Math.sin(time * 3 + b.x) * 3} ${b.y})`); }
      for (const p of pals) {
        const near = bits.slice().sort((m, n) => Math.hypot(m.x - p.x, m.y - p.y) - Math.hypot(n.x - p.x, n.y - p.y))[0]; const tx = near ? near.x : p.hx + Math.sin(time * 0.6 + p.ph) * 40; const ty = near ? near.y : p.hy + Math.sin(time + p.ph) * 8; const dx = tx - p.x; const dy = ty - p.y; const d = Math.hypot(dx, dy) || 1; const v = near ? 95 : 26;
        p.x += (dx / d) * Math.min(d, v * dt); p.y += (dy / d) * Math.min(d, v * dt); if (Math.abs(dx) > 3) p.dir = dx < 0 ? 1 : -1; p.el.setAttribute('transform', `translate(${p.x} ${p.y}) scale(${p.dir} 1)`);
        if (near && d < 20) { near.el.remove(); bits.splice(bits.indexOf(near), 1); eaten++; play('pop'); body.querySelector('#aqFill').style.width = `${Math.min(100, (eaten / GOAL) * 100)}%`; if (eaten >= GOAL && !over) { over = true; done(); } }
      } return true;
    });
  }
  drag(S, { down: (x, y) => { if (over) return; if (food !== t.loves) { toast('First find the food they love.', 1500); return; } if (bits.length > 5) return; const el = document.createElementNS('http://www.w3.org/2000/svg', 'g'); el.innerHTML = [[-6, 0], [5, -4], [2, 6]].map(([m, n]) => `<circle cx="${m}" cy="${n}" r="3.6" fill="${FOODS[food].c}" ${st(1.2)}/>`).join(''); layer.appendChild(el); bits.push({ x: clamp(x, 14, 326), y: clamp(y, 14, H - 30), el }); play('tap'); } });
  function done() {
    T.food = 100; const a = aq(); a.day.fed++; const worth = (100 - start) / 100; const c = pay(bldStarPay(G.state, 'aquarium') * worth * (wrong ? 0.7 : 1), worth > 0.4 ? 2 : 1, Math.round(4 + 8 * worth)); play('yay'); burstAt(S, 'heart', 10); toast(`Everyone is full and happy! ${ico('coin')} <b>+${money(c)}</b>${wrong ? '' : ' First guess, too!'}`, 2600); setTimeout(() => { if (here.isConnected) tankPage(t.id); }, 1500);
  }
}
// Cleaning: rub the green off the glass with the sponge.
function wipePage(t, T) {
  const body = sh.page('Clean the glass', '‹ Tank', () => tankPage(t.id)); body.classList.add('fit'); const start = T.clean; const N = 26;
  body.innerHTML = '<p class="hsp-ask">Rub the green away with the sponge.</p><div class="hsp-stage aqm-stage"></div><div class="hsp-panel"><div class="hsp-meter"><span>Sparkle</span><div class="hsp-bar big"><i id="aqFill" style="background:#7fcbe8"></i></div></div></div>'; let blobs = [];
  bigTank(body.querySelector('.aqm-stage'), t, T, Date.now(), (h) => { blobs = Array.from({ length: N }, (_, i) => ({ x: 28 + ((i * 97) % 288), y: 26 + (((i * 61) % 200) / 200) * (h - 52), r: 22 + ((i * 7) % 14), v: 1 })); return `<g id="aqGrime">${blobs.map((b, i) => `<path data-i="${i}" d="M${b.x - b.r} ${b.y} q0 -${b.r} ${b.r} -${b.r * 0.9} q${b.r * 1.2} 0 ${b.r} ${b.r} q0 ${b.r * 0.9} -${b.r} ${b.r * 0.8} q-${b.r * 1.1} 0 -${b.r} -${b.r}Z" fill="#7aa85a" opacity=".62"/>`).join('')}</g><g id="aqSponge" transform="translate(290 210)"><rect x="-26" y="-17" width="52" height="34" rx="9" fill="#ffe08a" ${st(2.4)}/><circle cx="-12" cy="-5" r="3" fill="#f2c14e"/><circle cx="6" cy="4" r="4" fill="#f2c14e"/><circle cx="14" cy="-7" r="2.5" fill="#f2c14e"/><path d="M-26 8 H26" stroke="#ff9fb8" stroke-width="9"/></g>`; });
  const S = body.querySelector('.aqm-big'); const sponge = S.querySelector('#aqSponge'); const els = [...S.querySelectorAll('[data-i]')]; let over = false; let n = 0;
  const rub = (x, y) => { sponge.setAttribute('transform', `translate(${x} ${y})`); if (over) return; blobs.forEach((b, i) => { if (b.v > 0 && Math.hypot(b.x - x, b.y - y) < b.r + 20) { b.v -= 0.2; els[i].setAttribute('opacity', Math.max(0, b.v * 0.62)); if (b.v <= 0) { n++; if (n % 5 === 0) play('pop'); } } }); body.querySelector('#aqFill').style.width = `${(n / N) * 100}%`; if (n >= N) { over = true; T.clean = 100; const worth = (100 - start) / 100; const c = pay(bldStarPay(G.state, 'aquarium') * 0.8 * worth, 1, Math.round(4 + 6 * worth)); play('yay'); burstAt(S, 'sparkle', 14); toast(`Sparkling! ${ico('coin')} <b>+${money(c)}</b>`); setTimeout(() => { if (S.isConnected) tankPage(t.id); }, 1300); } };
  drag(S, { down: rub, move: rub });
}
function eggsCard(t, T) {
  const s = G.state; const a = aq(s); const full = T.a.length >= TANK_ROOM; const live = SPECIES.filter((x) => x.tank === t.id);
  const m = openModal(`<h2>${esc(t.name)}</h2><p style="text-align:center">${full ? 'This tank is full. Everyone here has found a home.' : `Room for ${TANK_ROOM - T.a.length} more. An egg takes ${GROW_MINS} minutes to grow up.`}</p>${live.map((x) => { const n = T.a.filter((q) => q.k === x.id).length; return `<div class="row"><div class="hsp-rowpic">${a.log[x.id] ? animalSVG(x.id) : eggSVG(x.id)}</div><div class="grow"><div class="name">${esc(x.name)} <small>${n ? `${n} here` : ''}</small></div><div class="sub">${a.log[x.id] ? esc(x.fact) : 'You have not met this one yet.'}</div></div><button class="buy" data-egg="${x.id}" ${full || s.money < t.egg ? 'disabled' : ''}>${ico('coin')} ${money(t.egg)}</button></div>`; }).join('')}<div class="btns"><button class="pill" id="aqNo">Close</button></div>`);
  m.querySelector('#aqNo').onclick = closeModal;
  m.querySelectorAll('[data-egg]').forEach((b) => { b.onclick = () => { if (s.money < t.egg || T.a.length >= TANK_ROOM) return; const k = b.dataset.egg; const first = !a.log[k]; s.money -= t.egg; T.a.push({ k, t: Date.now() }); a.log[k] = a.log[k] || Date.now(); closeModal(); play(first ? 'yay' : 'pop'); pay(0, first ? 6 : 0, first ? 10 : 3); tankPage(t.id); toast(first ? `A new kind for the fish book: <b>${esc(speciesOf(k).name)}</b>! +6 ${ico('heart')}` : 'Plop! The egg is in the tank.'); }; });
}
function decorCard(t, T) {
  const s = G.state; const a = aq(s); const m = openModal(`<h2>Decorate</h2><p style="text-align:center">Something for them to swim around. Buy it once and use it in any tank.</p><div class="hsp-picks">${DECOR.map((d) => `<button data-d="${d.id}" class="${T.d === d.id ? 'yes' : ''}" ${!a.decor[d.id] && s.money < d.cost ? 'disabled' : ''}>${decorSVG(d.id)}<b>${esc(d.name)}</b><em>${a.decor[d.id] ? (T.d === d.id ? 'Here' : 'Yours') : money(d.cost)}</em></button>`).join('')}</div><div class="btns"><button class="pill" id="aqNo">Close</button></div>`);
  m.querySelector('#aqNo').onclick = closeModal; m.querySelectorAll('[data-d]').forEach((b) => { b.onclick = () => { const d = DECOR.find((x) => x.id === b.dataset.d); if (!a.decor[d.id]) { if (s.money < d.cost) return; s.money -= d.cost; a.decor[d.id] = 1; play('yay'); } else play('pop'); T.d = d.id; save(); changed('money'); closeModal(); tankPage(t.id); }; });
}
function tanksCard() {
  const a = aq(); const m = openModal(`<h2>Your tanks</h2>${TANKS.map((t) => { const T = a.tanks[t.id]; return T ? `<div class="row"><div class="hsp-rowpic">${animalSVG(T.a[0].k)}</div><div class="grow"><div class="name">${esc(t.name)}</div><div class="sub">Fed ${Math.round(T.food)}%, sparkle ${Math.round(T.clean)}%, ${T.a.length} of ${TANK_ROOM} animals</div></div><button class="buy" data-t="${t.id}">Visit</button></div>` : `<div class="row dim"><div class="hsp-rowpic">${eggSVG(SPECIES.find((x) => x.tank === t.id).id)}</div><div class="grow"><div class="name">${esc(t.name)}</div><div class="sub">${info(a).l >= t.lvl ? money(t.cost) : `Opens at level ${t.lvl}`}</div></div><button class="buy" data-n="${t.id}">Look</button></div>`; }).join('')}<div class="btns"><button class="pill" id="aqNo">Close</button></div>`);
  m.querySelector('#aqNo').onclick = closeModal; m.querySelectorAll('[data-t]').forEach((b) => { b.onclick = () => { closeModal(); tankPage(b.dataset.t); }; }); m.querySelectorAll('[data-n]').forEach((b) => { b.onclick = () => buildCard(b.dataset.n); });
}

// ---------- visitors with a question ----------
function askCard(i) {
  const s = G.state; const a = aq(s); const q = a.asks[i]; if (!q) return; const c = cowOf(q.cow); const sp = speciesOf(q.k); const others = shuffle(SPECIES.filter((x) => x.id !== q.k)).slice(0, 3); let slips = 0; let done = false;
  const m = openModal(`<h2>Which one is it?</h2><div class="aqm-asker">${cowPic(c, 'normal')}<p><b>${esc(c.name)}:</b> "I am looking for one I saw earlier. ${esc(sp.clue)}"</p></div><div class="hsp-picks aqm-two">${shuffle([sp, ...others]).map((x) => `<button data-k="${x.id}">${animalSVG(x.id)}<b>${esc(x.name)}</b></button>`).join('')}</div><div class="btns"><button class="pill" id="aqNo">Not now</button></div>`);
  m.querySelector('#aqNo').onclick = closeModal;
  m.querySelectorAll('[data-k]').forEach((b) => { b.onclick = () => {
    if (done) return; if (b.dataset.k !== q.k) { slips++; b.classList.add('no'); play('tap'); return; }
    done = true; b.classList.add('yes'); play('yay'); burstAt(b, 'heart', 8); a.asks.splice(a.asks.indexOf(q), 1); a.day.asked++; if (isRegular(q.cow)) friendClub(q.cow, 4); const n = pay(bldStarPay(s, 'aquarium') * (slips ? 0.5 : 1), slips ? 1 : 2, slips ? 4 : 8); m.querySelector('.aqm-asker p').innerHTML = `<b>${esc(c.name)}:</b> "That's the one! Thank you!"<br>${ico('coin')} +${money(n)} and ${slips ? 1 : 2} ${ico('heart')}<br><small>${esc(sp.fact)}</small>`; m.querySelector('#aqNo').textContent = 'Lovely'; sig = ''; drawHouse();
  }; });
}

// ---------- the otters ----------
// An otter holds up what she would like. Pick it from the bucket, then toss it when the ring is over her paws.
function otterPage() {
  const a = aq(); const paid = a.day.otter < OTTER_PLAYS; const body = sh.page('Otter snacks', '‹ Aquarium', goHome); body.classList.add('fit'); let n = 0; let caught = 0; let first = 0; let want = ''; let who = ''; let held = ''; let mark = 0; let live = true; let slip = false;
  body.innerHTML = `<p class="hsp-ask"></p><div class="hsp-stage aqm-stage"><svg class="aqm-big" preserveAspectRatio="xMidYMid slice" viewBox="0 0 340 250"><rect y="-400" width="340" height="700" fill="#bfe8fa"/><g fill="#fff"><ellipse cx="70" cy="-60" rx="34" ry="13"/><ellipse cx="84" cy="-70" rx="18" ry="13"/><ellipse cx="270" cy="-110" rx="30" ry="12"/></g><path d="M0 96 Q60 60 120 84 Q200 50 260 80 Q310 64 340 84 V130 H0Z" fill="#c9ecb8" ${st(2)}/><path d="M0 110 q14 -7 28 0 t28 0 t28 0 t28 0 t28 0 t28 0 t28 0 t28 0 t28 0 t28 0 t28 0 t28 0 t28 0 V700 H0Z" fill="#8fd6ee" ${st(2)}/><path d="M40 150 q12 -6 24 0 M270 160 q12 -6 24 0 M60 226 q12 -6 24 0 M240 230 q12 -6 24 0" stroke="#fff" stroke-width="4" fill="none" stroke-linecap="round"/><g id="otBig"></g><g id="otWish"></g><g id="otFly"></g><g id="otBar"></g></svg></div><div class="hsp-panel" id="otPanel"></div>`;
  const q = (x) => body.querySelector(x); const S = q('.aqm-big'); fitView(S, 250);
  const drawOtter = (mood, h = '') => { q('#otBig').innerHTML = `<g class="hsp-float"><svg x="62" y="88" width="216" height="160" viewBox="0 0 100 74">${otter(who, mood, h)}</svg></g>`; };
  const wish = (on) => { q('#otWish').innerHTML = on ? `<g class="hsp-bub"><path d="M212 12 h68 q14 0 14 14 v42 q0 14 -14 14 h-42 l-16 16 l0 -16 h-10 q-14 0 -14 -14 v-42 q0 -14 14 -14Z" fill="#fff" ${st(3)}/><svg x="222" y="20" width="50" height="48" viewBox="2 0 54 52">${snackArt(want)}</svg></g>` : ''; };
  const dots = () => `<div class="hsp-dots">${Array.from({ length: OTTER_TOSSES }, (_, i) => `<i class="${i < caught ? 'a' : i < n ? 'b' : ''}"></i>`).join('')}</div>`;
  function round() {
    if (n >= OTTER_TOSSES) { finish(); return; } who = OTTERS[n % 3].id; want = pick(Object.keys(OTTER_FOODS).filter((k) => k !== want)); held = ''; slip = false; drawOtter('ask'); wish(true); q('#otBar').innerHTML = ''; q('.hsp-ask').innerHTML = `<b>${OTTERS[n % 3].name}</b> would like ${OTTER_FOODS[want]}, please.`;
    q('#otPanel').innerHTML = `${dots()}<div class="hsp-picks four">${shuffle(Object.keys(OTTER_FOODS)).map((k) => `<button data-s="${k}" aria-label="${OTTER_FOODS[k]}">${snackSVG(k)}</button>`).join('')}</div>`;
    q('#otPanel').querySelectorAll('[data-s]').forEach((b) => { b.onclick = () => { if (held) return; if (b.dataset.s !== want) { slip = true; b.classList.add('no'); play('tap'); return; } held = want; play('pop'); b.classList.add('yes'); setTimeout(toss, 350); }; });
  }
  function toss() {
    if (!S.isConnected) return; wish(false); q('.hsp-ask').textContent = 'Toss it when the marker is in the green!'; q('#otPanel').innerHTML = `${dots()}<button class="pill go hsp-big" id="otToss">Toss!</button>`;
    q('#otBar').innerHTML = `<rect x="40" y="22" width="260" height="22" rx="11" fill="#fff" ${st(3)}/><rect x="136" y="25" width="68" height="16" rx="8" fill="#9fe0ae"/><g id="otMark"><path d="M0 18 L-9 6 H9Z" fill="#ff7d9c" ${st(2)}/><path d="M0 24 V42" ${st(3)}/></g>`; let go = true; let t = Math.random() * 3; const mk = q('#otMark'); frames(mk, (dt) => { t += dt * (1.9 + n * 0.12); mark = 170 + Math.sin(t) * 118; mk.setAttribute('transform', `translate(${mark} 0)`); return go; });
    q('#otToss').onclick = () => {
      if (!go) return; go = false; const good = Math.abs(mark - 170) < 36; const f = q('#otFly'); let k = 0; f.innerHTML = `<svg width="46" height="44" viewBox="2 0 54 52">${snackArt(held)}</svg>`; const ex = good ? 162 : (mark < 170 ? 20 : 280);
      frames(f, (dt) => { k = Math.min(1, k + dt * 1.7); f.setAttribute('transform', `translate(${300 + (ex - 300) * k} ${230 - Math.sin(k * Math.PI) * 170 - 60 * k})`); if (k < 1) return true; f.innerHTML = ''; n++; if (good) { caught++; if (!slip) first++; drawOtter('yum', held); play('yay'); burstAt(S, 'heart', 6); } else { play('pop'); drawOtter('float'); toast('Splash! She will dive for that one later.', 1300); } setTimeout(() => { if (S.isConnected && live) round(); }, 1050); return false; });
    };
  }
  function finish() {
    live = false; const worth = caught / OTTER_TOSSES; let c = 0; let h = 0; if (paid) { a.day.otter++; h = 1 + caught; c = pay(bldStarPay(G.state, 'aquarium') * 2.5 * worth, h, 6 + caught * 2); } who = 'pip'; drawOtter('yum', 'clam'); q('#otBar').innerHTML = ''; q('.hsp-ask').innerHTML = `<b>${caught} of ${OTTER_TOSSES} snacks caught!</b> ${caught === OTTER_TOSSES ? 'What a team.' : 'The otters are very pleased.'}`; if (caught === OTTER_TOSSES) confetti(60);
    q('#otPanel').innerHTML = `${paid ? `<div class="van-haul"><span>${ico('coin')} <b>+${money(c)}</b></span><span>${ico('heart')} <b>+${h}</b></span></div>` : '<p class="hsp-small">Just for fun this time. The otters are paid in snacks again tomorrow.</p>'}<div class="hsp-btns"><button class="pill go" id="otAgain">Again${a.day.otter < OTTER_PLAYS ? ` (${OTTER_PLAYS - a.day.otter} left)` : ' for fun'}</button><button class="pill" id="otHome">Aquarium</button></div>`; q('#otAgain').onclick = otterPage; q('#otHome').onclick = goHome;
  }
  round();
}

// ---------- turtle rescue ----------
function turtleTap() {
  const a = aq(); if (a.turtle) { if (a.rest.length >= 2) { toast('Both places in the pool are taken. Walk a rested turtle to the sea first.', 2800); return; } turtlePage(); return; }
  const mins = Math.max(1, Math.ceil((a.turtleAt - Date.now()) / MIN)); toast(`No one needs help right now. The rescue boat is due back in about ${mins > 90 ? plural(Math.round(mins / 60), 'hour') : plural(mins, 'minute')}.`, 2800);
}
function turtlePage() {
  const a = aq(); const T = a.turtle; if (!T) { home(); return; } const sl = shellOf(T.shell); if (T.at >= T.steps.length) { tuckIn(); return; } const kind = T.steps[T.at]; const step = TURTLE_STEPS[kind]; const body = sh.page(`Helping ${sl.name}`, '‹ Aquarium', goHome); body.classList.add('fit');
  body.innerHTML = `<div class="hsp-steps">${T.steps.map((x, i) => `<span class="${i < T.at ? 'done' : i === T.at ? 'on' : ''}">${i < T.at ? '✓' : TURTLE_STEPS[x].name}</span>`).join('')}</div><p class="hsp-ask">${step.how}</p><div class="hsp-stage aqm-stage"><svg class="aqm-big" preserveAspectRatio="xMidYMid slice" viewBox="0 0 340 260"><rect y="-400" width="340" height="1100" fill="#ffeec4"/>${[[40, -40], [280, -70], [150, -110], [60, 330], [300, 300], [190, 380], [90, -150]].map(([x, y], i) => (i % 2 ? `<circle cx="${x}" cy="${y}" r="4" fill="#e6c98c"/>` : `<path transform="translate(${x} ${y})" d="M0 9 Q-13 3 -10 -6 Q0 -14 10 -6 Q13 3 0 9Z M0 9 V-10 M0 9 L-7 -7 M0 9 L7 -7" fill="#ffc4d8" ${st(1.8)}/>`)).join('')}<ellipse cx="170" cy="138" rx="158" ry="112" fill="#fff8e6" ${st(2.4)}/><path d="M34 140 q8 -5 16 0 M280 92 q8 -5 16 0 M270 200 q8 -5 16 0" stroke="#ecd6a4" stroke-width="4" fill="none" stroke-linecap="round"/><g id="tuBody" transform="translate(50 36) scale(1.2)"></g><g id="tuTop"></g></svg></div><div class="hsp-panel" id="tuPanel"></div>`;
  const q = (x) => body.querySelector(x); const S = q('.aqm-big'); fitView(S, 260); const top = q('#tuTop'); let over = false;
  const show = (o) => { q('#tuBody').innerHTML = turtleTop(T.shell, o); }; show(kind === 'warm' ? { cold: true } : {});
  const bar = (label, c = '#6cc48b') => { q('#tuPanel').innerHTML = `<div class="hsp-meter"><span>${label}</span><div class="hsp-bar big"><i id="tuFill" style="background:${c}"></i></div></div>`; }; const fill = (f) => { const el = q('#tuFill'); if (el) el.style.width = `${clamp(f, 0, 1) * 100}%`; };
  const done = (sc = 1) => { if (over) return; over = true; T.at++; T.sc.push(sc); save(); show({ mood: 'happy' }); play('chime'); burstAt(S, 'heart', 9); setTimeout(() => { if (S.isConnected) turtlePage(); }, 1200); };
  const spots = (n, r = 40) => Array.from({ length: n }, (_, i) => { const an = (i / n) * Math.PI * 2 + 0.6; return [170 + Math.cos(an) * r * (0.75 + (i % 2) * 0.45), 152 + Math.sin(an) * r * (0.8 + (i % 3) * 0.25)]; });
  ({
    net() {
      bar('String'); const L = [[60, 70, 280, 190], [70, 210, 270, 80], [170, 34, 176, 246], [58, 140, 290, 150]]; top.innerHTML = L.map(([x, y, m, n], i) => `<g data-n="${i}" class="aqm-grab"><path d="M${x} ${y} Q${(x + m) / 2 + 20} ${(y + n) / 2 - 30} ${m} ${n}" fill="none" stroke="transparent" stroke-width="38"/><path d="M${x} ${y} Q${(x + m) / 2 + 20} ${(y + n) / 2 - 30} ${m} ${n}" fill="none" ${st(7)}/><path d="M${x} ${y} Q${(x + m) / 2 + 20} ${(y + n) / 2 - 30} ${m} ${n}" fill="none" stroke="${['#8fc9f0', '#9fdcc4', '#ffb86b', '#c6a8f0'][i]}" stroke-width="3.6" stroke-linecap="round" stroke-dasharray="9 5"/></g>`).join('');
      let g = null; let x = 0; let y = 0; let off = 0; drag(S, { down: () => {}, move: (px, py, dx, dy) => { if (!g) return; x += dx; y += dy; g.setAttribute('transform', `translate(${x} ${y})`); if (Math.hypot(x, y) > 95) { g.classList.add('gone'); const e = g; setTimeout(() => e.remove(), 300); g = null; off++; fill(off / L.length); play('pop'); if (off === L.length) done(); } }, up: () => { if (g) { g.setAttribute('transform', ''); g = null; } } });
      S.addEventListener('pointerdown', (e) => { const el = document.elementsFromPoint(e.clientX, e.clientY).map((n) => n.closest && n.closest('[data-n]')).find((n) => n && !n.classList.contains('gone')); if (el) { g = el; x = y = 0; } });
    },
    barnacle() {
      bar('Barnacles'); const P = spots(7); let off = 0; top.innerHTML = P.map(([x, y], i) => `<g data-b="${i}" class="aqm-tap" transform="translate(${x} ${y})"><circle r="21" fill="transparent"/><g><path d="M-15 11 L-6 -9 H6 L15 11Z" fill="#e6e0ea" ${st(2.2)}/><ellipse cy="-9" rx="6" ry="3" fill="#8d8499" ${st(1.6)}/><path d="M-7 8 L-3 -5 M7 8 L3 -5" stroke="#b3aabd" stroke-width="2"/></g></g>`).join('');
      top.querySelectorAll('[data-b]').forEach((g) => { let hp = 3; g.onpointerdown = () => { if (hp < 1) return; hp--; play('tap'); g.lastChild.setAttribute('transform', `rotate(${(3 - hp) * (hp % 2 ? 14 : -14)}) translate(0 ${-(3 - hp) * 2})`); if (!hp) { g.classList.add('gone'); play('pop'); off++; fill(off / P.length); if (off === P.length) done(); } }; });
    },
    scrub() {
      bar('Shell', '#7fcbe8'); const P = [...spots(9, 46), [170, 152], [150, 120], [192, 180]].map(([x, y]) => ({ x, y, v: 1 })); top.innerHTML = `${P.map((p, i) => `<ellipse data-g="${i}" cx="${p.x}" cy="${p.y}" rx="25" ry="21" fill="#6fae62" opacity=".75"/>`).join('')}<g id="tuSp" transform="translate(292 226)"><rect x="-24" y="-15" width="48" height="30" rx="8" fill="#ffe08a" ${st(2.4)}/><path d="M-24 7 H24" stroke="#ff9fb8" stroke-width="8"/></g>`; const els = [...top.querySelectorAll('[data-g]')]; let n = 0;
      const rub = (x, y) => { q('#tuSp').setAttribute('transform', `translate(${x} ${y})`); P.forEach((p, i) => { if (p.v > 0 && Math.hypot(p.x - x, p.y - y) < 34) { p.v -= 0.12; els[i].setAttribute('opacity', Math.max(0, p.v * 0.75)); if (p.v <= 0) { n++; if (n % 3 === 0) play('pop'); } } }); fill(n / P.length); if (n === P.length) done(); }; drag(S, { down: rub, move: rub });
    },
    plaster() {
      bar('Plasters', '#ff9fb8'); const P = [[92, 98], [248, 98], [128, 212], [214, 214], [170, 60]]; let n = 0; top.innerHTML = P.map(([x, y], i) => `<g data-p="${i}" class="aqm-tap" transform="translate(${x} ${y})"><circle r="24" fill="#ffd6de" opacity=".7" class="hsp-ring"/><path d="M-7 -5 L7 5 M-7 3 L3 9 M-2 -9 L8 -2" stroke="#e0475a" stroke-width="3" stroke-linecap="round"/></g>`).join('');
      top.querySelectorAll('[data-p]').forEach((g, i) => { g.onpointerdown = () => { if (g.dataset.ok) return; g.dataset.ok = 1; g.innerHTML = `<g transform="rotate(${i % 2 ? 28 : -28})"><rect x="-19" y="-7.5" width="38" height="15" rx="7.5" fill="${['#ffd0a8', '#ffc4d8', '#c4ecd9', '#d9ccf8', '#fff0a8'][i]}" ${st(2)}/><path d="M0 4 c-7 -5 -4 -9 0 -6 c4 -3 7 1 0 6Z" fill="#ff7d9c"/></g>`; play('pop'); n++; fill(n / P.length); if (n === P.length) done(); }; });
    },
    warm() {
      top.innerHTML = `<g id="tuLamp"><path d="M170 -40 V6" ${st(5)}/><path d="M132 40 Q134 4 170 4 Q206 4 208 40Z" fill="#ff9f6b" ${st(3)}/><ellipse cx="170" cy="40" rx="38" ry="7" fill="#fff3b0" ${st(2.4)}/></g><path id="tuGlow" d="M134 44 L70 250 H270 L206 44Z" fill="#ffd36e" opacity="0"/>`; q('#tuPanel').innerHTML = '<div class="spa-temp"><span>Chilly</span><div class="aqm-temp"><b></b><i id="tuDot"></i></div><span>Toasty</span></div><button class="pill go hsp-big" id="tuHold">Hold to warm her</button>';
      let heat = 0; let on = false; const btn = q('#tuHold'); hold(btn, () => { on = true; }, () => { on = false; if (heat > 0.6 && heat < 0.86) done(); else if (heat >= 0.86) toast('A bit too toasty. Let it cool, then try again.', 1700); }); frames(S, (dt) => { heat = clamp(heat + (on ? 0.34 : -0.12) * dt, 0, 1); const d = q('#tuDot'); if (!d) return false; d.style.left = `${heat * 100}%`; top.querySelector('#tuGlow').setAttribute('opacity', on ? 0.45 : 0); btn.classList.toggle('inzone', heat > 0.6 && heat < 0.86); return !over; });
    },
    snack() {
      bar('Lunch', '#8fd38a'); const P = [[44, 60], [296, 62], [40, 220], [300, 218], [66, 146]]; let n = 0; top.innerHTML = P.map(([x, y], i) => `<g data-l="${i}" class="aqm-grab" transform="translate(${x} ${y})"><circle r="26" fill="transparent"/><svg x="-22" y="-22" width="44" height="44" viewBox="0 0 48 48">${foodSVG('greens').replace(/^<svg[^>]*>|<\/svg>$/g, '')}</svg></g>`).join(''); let g = null; let p = null;
      drag(S, { move: (x, y) => { if (!g) return; g.setAttribute('transform', `translate(${x} ${y})`); if (Math.hypot(x - 170, y - 74) < 30) { g.remove(); g = null; n++; play('pop'); fill(n / P.length); show({ mood: 'happy' }); if (n === P.length) done(); } }, up: () => { if (g) { g.setAttribute('transform', `translate(${p[0]} ${p[1]})`); g = null; } } });
      S.addEventListener('pointerdown', (e) => { const el = document.elementsFromPoint(e.clientX, e.clientY).map((m) => m.closest && m.closest('[data-l]')).find(Boolean); if (el) { g = el; p = P[+el.dataset.l]; } });
    },
  })[kind]();
}
function tuckIn() {
  const a = aq(); const T = a.turtle; const c = pay(bldStarPay(G.state, 'aquarium') * 3, 3, 15); a.rest.push({ shell: T.shell, end: Date.now() + REST_MINS * MIN }); a.turtle = null; a.turtleAt = Date.now() + TURTLE_EVERY * MIN; save(); const sl = shellOf(T.shell);
  const body = sh.page('All better', '‹ Aquarium', goHome); body.innerHTML = `<div class="hsp-stage res aqm-pool"><div class="hsp-float">${turtleSVG(T.shell)}</div></div><p class="hsp-ask"><b>${sl.name}</b> is having a rest in the warm pool. In ${REST_MINS} minutes she will be ready to go home to the sea.</p><div class="van-haul"><span>${ico('coin')} <b>+${money(c)}</b></span><span>${ico('heart')} <b>+3</b></span></div><div class="hsp-btns"><button class="pill go" id="tuOk">Sleep tight, ${sl.name}</button></div>`; play('yay'); body.querySelector('#tuOk').onclick = goHome;
}
function restTap(i) { const r = aq().rest[i]; if (!r) return; if (!rested(r)) { toast(`<b>${shellOf(r.shell).name}</b> is dozing. She will be ready in about ${plural(Math.max(1, Math.ceil((r.end - Date.now()) / MIN)), 'minute')}.`); return; } walkPage(i); }
// The walk to the sea: left flipper, right flipper, left flipper…
function walkPage(i) {
  const a = aq(); const r = a.rest[i]; const sl = shellOf(r.shell); const body = sh.page('Back to the sea', '‹ Aquarium', goHome); body.classList.add('fit'); let p = 0; let next = 'L'; const N = 14; let over = false;
  body.innerHTML = `<p class="hsp-ask">Help <b>${sl.name}</b> across the sand. Left, right, left, right!</p><div class="hsp-stage aqm-stage"><svg class="aqm-big" preserveAspectRatio="xMidYMid slice" viewBox="0 0 340 300"><rect width="340" height="900" fill="#ffeec4"/><rect y="-400" width="340" height="472" fill="#7fcbe8"/><path class="aqm-wave" d="M-40 66 q20 -10 40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0 V88 q-20 10 -40 0 t-40 0 t-40 0 t-40 0 t-40 0 t-40 0 t-40 0 t-40 0 t-40 0 t-40 0Z" fill="#c9effa" ${st(1.6)}/><path d="M40 28 q12 -7 24 0 M150 40 q12 -7 24 0 M260 24 q12 -7 24 0" stroke="#fff" stroke-width="4" fill="none" stroke-linecap="round"/>${[[50, 140, '#ffb3c7'], [286, 176, '#ffd36e'], [66, 244, '#c6a8f0'], [270, 262, '#ff9f8f']].map(([x, y, c]) => `<path transform="translate(${x} ${y})" d="M0 9 Q-13 3 -10 -6 Q0 -14 10 -6 Q13 3 0 9Z M0 9 V-10 M0 9 L-7 -7 M0 9 L7 -7" fill="${c}" ${st(1.8)}/>`).join('')}<g id="wkTrail"></g><g id="wkT"></g></svg></div><div class="hsp-panel"><div class="hsp-lr"><button class="pill go" id="wkL">Left flipper</button><button class="pill go" id="wkR">Right flipper</button></div></div>`;
  const q = (x) => body.querySelector(x); const S = q('.aqm-big'); fitView(S, 300, 0.4);
  const draw = (rot = 0) => { const y = 214 - (p / N) * 208; q('#wkT').innerHTML = `<g class="aqm-step" transform="translate(120 ${y}) rotate(${rot} 50 42) scale(.5)">${turtleTop(r.shell, { mood: 'happy' })}</g>`; q('#wkL').classList.toggle('off', next !== 'L'); q('#wkR').classList.toggle('off', next !== 'R'); }; draw();
  const go = (side) => { if (over) return; if (side !== next) { toast('Other flipper!', 700); return; } const y = 214 - (p / N) * 208; if (y > 60) q('#wkTrail').insertAdjacentHTML('beforeend', `<path d="M${side === 'L' ? 134 : 194} ${y + 66} q6 8 12 0" fill="none" stroke="#dcbb80" stroke-width="5" stroke-linecap="round"/>`); p++; next = side === 'L' ? 'R' : 'L'; play('tap'); draw(side === 'L' ? -8 : 8); if (p >= N) { over = true; setTimeout(home2, 500); } }; q('#wkL').onclick = () => go('L'); q('#wkR').onclick = () => go('R');
  function home2() { if (!S.isConnected) return; const first = !a.turtles[r.shell]; a.rest.splice(a.rest.indexOf(r), 1); a.turtles[r.shell] = (a.turtles[r.shell] || 0) + 1; a.freed++; const h = TURTLE_HEARTS + (first ? 6 : 0); const c = pay(bldStarPay(G.state, 'aquarium') * 3, h, 15); play('yay'); confetti(80); burstAt(S, 'heart', 14); q('#wkT').innerHTML = `<g class="aqm-off"><svg x="130" y="4" width="80" height="62" viewBox="-1 4 60 46">${turtleSide(r.shell)}</svg></g>`; q('.hsp-ask').innerHTML = `<b>${sl.name}</b> looked back once, and waved.`; q('.hsp-panel').innerHTML = `<div class="van-haul"><span>${ico('coin')} <b>+${money(c)}</b></span><span>${ico('heart')} <b>+${h}</b></span></div><p class="hsp-small">${first ? 'A new name in the turtle log.' : 'She remembered you!'} ${Object.keys(a.turtles).length} of ${SHELLS.length} turtle friends.</p><button class="pill go hsp-big" id="wkOk">Bye-bye, ${sl.name}!</button>`; q('#wkOk').onclick = goHome; }
}

// ---------- cards ----------
function bookCard() {
  const a = aq(); const m = openModal(`<h2>The fish book</h2><p style="text-align:center">${Object.keys(a.log).length} of ${SPECIES.length} kinds met, ${Object.keys(a.turtles).length} of ${SHELLS.length} turtle friends.</p>${TANKS.map((t) => `<div class="swatch-head">${esc(t.name)}</div><div class="hsp-pages">${SPECIES.filter((x) => x.tank === t.id).map((x) => (a.log[x.id] ? `<div><div class="aqm-bookpic">${animalSVG(x.id)}</div><b>${esc(x.name)}</b><small>${esc(x.fact)}</small></div>` : `<div class="un"><span>?</span><small>${esc(x.clue)}</small></div>`)).join('')}</div>`).join('')}<div class="swatch-head">Turtle friends</div><div class="aqm-kinds five">${SHELLS.map((x) => (a.turtles[x.id] ? `<div>${turtleSVG(x.id)}<b>${x.name}</b></div>` : '<div class="un"><span>?</span></div>')).join('')}</div><div class="btns"><button class="pill" id="aqNo">Close</button></div>`); m.querySelector('#aqNo').onclick = closeModal;
}
function starCard() {
  const s = G.state; const a = aq(s); const L = info(a); const next = TANKS.find((t) => !a.tanks[t.id]); const m = openModal(`<h2>Aquarium level ${L.l}</h2><p style="text-align:center" class="aqm-bigstars">${starRow(stars(a))}</p><ul class="kn-pitch"><li>Well fed, sparkling tanks bring the most visitors.</li><li>Every new kind of animal and every turtle sent home adds to your stars.</li><li>The ticket box earns ${ico('coin')} ${money(boxRate(s, a) * 60)} an hour right now, and holds ${a.staff.finn ? 24 : 12} hours.</li>${next ? `<li>Next tank: <b>${esc(next.name)}</b>${L.l < next.lvl ? ` at level ${next.lvl}` : ', ready to build'}.</li>` : '<li>Every tank is open. What an aquarium!</li>'}</ul><div class="btns"><button class="pill" id="aqNo">Close</button></div>`); m.querySelector('#aqNo').onclick = closeModal;
}
function teamCard() {
  const s = G.state; const a = aq(s); const m = openModal(`<h2>The team</h2>${TEAM.map((t) => `<div class="row"><div class="hsp-rowpic moo">${cowSVG({ ...t, id: `aqm-${t.id}` }, 'happy')}</div><div class="grow"><div class="name">${t.name} <small>${t.job}</small></div><div class="sub">${t.what}</div></div>${a.staff[t.id] ? '<span class="secret-tag">On the team</span>' : `<button class="buy" data-h="${t.id}" ${s.money < t.cost ? 'disabled' : ''}>${ico('coin')} ${money(t.cost)}</button>`}</div>`).join('')}<div class="btns"><button class="pill" id="aqNo">Close</button></div>`);
  m.querySelector('#aqNo').onclick = closeModal; m.querySelectorAll('[data-h]').forEach((b) => { b.onclick = () => { const t = TEAM.find((x) => x.id === b.dataset.h); if (a.staff[t.id] || s.money < t.cost) return; tickAqua(s); s.money -= t.cost; a.staff[t.id] = Date.now(); play('yay'); save(); changed('money'); sh.purse(); sig = ''; tickAqua(s); drawHouse(); teamCard(); toast(`<b>${t.name}</b> has joined the team!`); }; });
}
