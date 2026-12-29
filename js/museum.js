// The town museum. Things you have found all over town go on show here: dust each one, put it in its case, choose
// three for the front hall, and take calves round on tours. Visiting cows leave donations while you are away.
// Nothing is used up: an exhibit never leaves the place it came from.
import { G, E, save, changed, earn, dayKey } from './game.js?v=202612290234';
import { COWS } from './data.js?v=202612290234';
import { cowSVG } from './art.js?v=202612290234';
import { esc, money, ico, toast, confetti, burstAt, openModal, closeModal } from './ui.js?v=202612290234';
import { play } from './audio.js?v=202612290234';
import { O, st, svg, word, plaque, pick, shuffle, plural, makeShell, drag, tab, fitView } from './simshell.js?v=202612290234';
import { WINGS, ITEMS, itemOf, wingOf, found, MUSEUM_COST, TOURS_A_DAY, TOUR_STOPS, CURATOR, HELPERS } from './museumdata.js?v=202612290234';
import { itemPic, place, MUSEUM_ART } from './museumart.js?v=202612290234';
import { isBuilt } from './town.js?v=202612290234';

const MIN = 60000; const sh = makeShell('muw');
const inner = (c, mood = 'happy') => cowSVG(c, mood).replace(/^<svg[^>]*>|<\/svg>\s*$/g, '');
const cowAt = (c, x, y, w, mood = 'happy') => `<svg x="${x}" y="${y}" width="${w}" height="${w * 1.12}" viewBox="0 0 100 112" overflow="visible">${inner(c, mood)}</svg>`;
const cowOf = (id) => COWS.find((c) => c.id === id) || COWS[0];

// ---------- state: s.museum ----------
export function mu(s = G.state) {
  const m = s.museum && typeof s.museum === 'object' ? s.museum : (s.museum = {});
  m.on = m.on || {}; m.wings = m.wings || {}; m.staff = m.staff || {}; m.star = m.star || []; m.full = m.full || {}; m.box = m.box || 0; m.tours = m.tours || 0; m.t = m.t || Date.now();
  if (!m.day || m.day.key !== dayKey()) m.day = { key: dayKey(), tours: 0 };
  return m;
}
export const museumUnlocked = () => isBuilt('library');
export const museumOpen = (s = G.state) => !!(s.museum && s.museum.open);
export const shown = (s = G.state) => { const on = (s.museum || {}).on || {}; return ITEMS.filter((x) => on[x.key]); };
const wingOpen = (s, w) => (w.story ? !!(((s.story || {}).read || {})[w.story]) : !w.cost || !!mu(s).wings[w.id]);
const fresh = (s, w) => w.items.filter((x) => !mu(s).on[x.key] && found(s, x));
export const waitingItems = (s = G.state) => (museumOpen(s) ? WINGS.filter((w) => wingOpen(s, w)).reduce((n, w) => n + fresh(s, w).length, 0) : 0);
const fullWings = (s) => Object.keys(mu(s).full).length;
const rate = (s) => E.activeMoneyPerMinute(s) * 0.002 * shown(s).length * (1 + fullWings(s) * 0.1) * (mu(s).staff.otis ? 1.2 : 1);
const cap = (s) => rate(s) * 60 * (mu(s).staff.otis ? 24 : 12);
export function tickMuseum(s = G.state, now = Date.now()) { if (!museumOpen(s)) return; const m = mu(s); const mins = Math.max(0, (now - m.t) / MIN); m.box = Math.max(m.box, Math.min(cap(s), m.box + rate(s) * mins)); m.t = now; }
export const donations = (s = G.state) => { tickMuseum(s); return museumOpen(s) ? mu(s).box : 0; };
export function collectDonations(s = G.state) { tickMuseum(s); if (!museumOpen(s)) return 0; const n = Math.floor(mu(s).box); if (n < 1) return 0; mu(s).box = 0; earn(n); return n; }
export const toursToday = (s = G.state) => mu(s).day.tours; export const TOUR_GOAL = 1;
export const canTour = (s = G.state) => museumOpen(s) && shown(s).length >= TOUR_STOPS;
export function museumPlace(s = G.state) {
  if (!museumUnlocked()) return null;
  if (!museumOpen(s)) return { id: 'museum', icon: '🏛️', name: 'Museum', ready: s.money >= MUSEUM_COST, text: s.money >= MUSEUM_COST ? 'Ready for its grand opening!' : `Grand opening: ${money(MUSEUM_COST)}` };
  const n = waitingItems(s); const d = donations(s); const full = d >= cap(s) * 0.98 && d >= 1;
  return { id: 'museum', icon: '🏛️', name: 'Museum', ready: n > 0 || full, text: n ? `${plural(n, 'new find')} to put on show` : full ? 'The donation box is full' : `${money(d)} in the donation box` };
}

// ---------- opening day ----------
export function openMuseum(leave) {
  const s = G.state; if (!museumOpen(s)) { grandOpening(leave); return; }
  if (!sh.open(leave, () => { tickMuseum(); draw(); })) return; tickMuseum(s); homeAt = 0; home(); if (!mu(s).seen) { mu(s).seen = 1; save(); hello(); }
}
export const closeMuseum = () => sh.close();
function grandOpening(leave) {
  const s = G.state; const n = ITEMS.filter((x) => found(s, x)).length;
  const m = openModal(`<h2>The town museum</h2><div class="mum-open">${svg(MUSEUM_ART(), '-6 -12 122 112')}${cowSVG(CURATOR, 'happy')}</div><p style="text-align:center"><b>Thimble:</b> "This old hall has stood empty for years. All it needs is something wonderful to look at, and I hear you have pockets full of wonderful."</p><p style="text-align:center">Put your fish, shells, rare flowers, souvenirs and treasures on show. You keep everything, and visitors leave donations even while you are away.${n ? ` You have already found <b>${plural(n, 'thing')}</b> that belong here!` : ''}</p><div class="btns sim-stack"><button class="pill go" id="muYes" ${s.money < MUSEUM_COST ? 'disabled' : ''}>Open it for ${ico('coin')} ${money(MUSEUM_COST)}</button><button class="pill" id="muNo">Not yet</button></div>`);
  m.querySelector('#muNo').onclick = closeModal; m.querySelector('#muYes').onclick = () => { if (s.money < MUSEUM_COST || museumOpen(s)) return; s.money -= MUSEUM_COST; const q = mu(s); q.open = true; q.openedAt = Date.now(); q.t = Date.now(); s.hearts += 25; save(); changed('money'); changed('hearts'); closeModal(); play('yay'); confetti(120); openMuseum(leave); };
}
function hello() {
  const m = openModal(`<h2>Welcome to the museum!</h2><ol class="hsp-how"><li><i>${svg(BRUSH)}</i><span><b>Dust off your finds.</b> Anything you have found in town can go in its case.</span></li><li><i>${svg(PLINTH)}</i><span><b>Pick three stars</b> for the front hall, for everyone to see first.</span></li><li><i>${svg(FLAG)}</i><span><b>Give tours.</b> The calves describe something, and you show them where it is.</span></li><li><i>${ico('coin')}</i><span><b>Come back for donations.</b> The more there is to see, the faster the box fills.</span></li></ol><div class="btns"><button class="pill go" id="muGo">Let's look around!</button></div>`); m.querySelector('#muGo').onclick = closeModal;
}
const BRUSH = `<path d="M8 40 L22 24" ${st(6)}/><path d="M8 40 L22 24" stroke="#e3b47c" stroke-width="3"/><path d="M19 20 L27 28 Q42 22 42 6 Q26 6 19 20Z" fill="#c6a8f0" ${st()}/><path d="M26 22 L37 11 M23 19 L32 9 M30 26 L39 17" ${st(1.3)}/>`;
const PLINTH = `<path d="M13 28 H35 V42 H13Z" fill="#fffaf0" ${st()}/><path d="M9 24 H39 V29 H9Z M9 41 H39 V45 H9Z" fill="#efe3d2" ${st()}/><path d="M24 3 l3.2 6.5 7.2 1 -5.2 5 1.3 7.1 -6.5 -3.4 -6.5 3.4 1.3 -7.1 -5.2 -5 7.2 -1Z" fill="#ffd36e" ${st()}/>`;
const FLAG = `<path d="M13 44 V5" ${st(3.6)}/><path d="M14 7 Q24 2 31 8 Q37 12 42 8 V25 Q35 29 29 24 Q22 19 14 24Z" fill="#ff9fb8" ${st()}/><path d="M28 19 c-6 -4 -4 -9 0 -6 c4 -3 6 2 0 6Z" fill="#fff"/>`;
const DOOR = `<path d="M8 42 V20 Q8 6 24 6 Q40 6 40 20 V42Z" fill="#c6a8f0" ${st()}/><path d="M24 6 V42 M16 14 V36 M32 14 V36" ${st(1.5)}/><circle cx="20.5" cy="26" r="1.7" fill="#ffd36e" ${st(1)}/><circle cx="27.5" cy="26" r="1.7" fill="#ffd36e" ${st(1)}/>`;

// ---------- the building ----------
let sig = ''; let homeAt = 0; const W = 360;
const caseAt = (x, y, w, h, pic, state) => `<path d="M${x} ${y + 5} q0 -5 5 -5 h${w - 10} q5 0 5 5 v${h - 5} h-${w}Z" fill="${state === 'on' ? '#fffdf9' : '#fff'}" fill-opacity="${state === 'on' ? 0.95 : 0.5}" ${st(1.5)}/>${state === 'on' ? place(pic, x + 3, y + 3, w - 6, h - 6) : state === 'new' ? `<g class="hsp-tw"><path d="M${x + w / 2} ${y + 6} l2.5 6.5 6.5 2.5 -6.5 2.5 -2.5 6.5 -2.5 -6.5 -6.5 -2.5 6.5 -2.5Z" fill="#ffd36e" ${st(1.2)}/></g>` : word(x + w / 2, y + h / 2 + 5, '?', 14, '#cbb3a6')}<path d="M${x + 4} ${y + 10} v7" stroke="#fff" stroke-width="2" stroke-linecap="round"/>`;
function houseSVG(s, m) {
  const hour = new Date().getHours(); const night = hour >= 20 || hour < 6; const wings = [...WINGS.filter((w) => wingOpen(s, w)), ...WINGS.filter((w) => !wingOpen(s, w))]; const n = shown(s).length;
  const hallY = 176; let y = hallY + 172; let body = '';
  for (const w of wings) {
    if (!wingOpen(s, w)) { body += `<g data-wing="${w.id}" role="button" tabindex="0" aria-label="${esc(w.name)}, not open yet"><rect x="14" y="${y + 5}" width="332" height="58" rx="12" fill="#f6f0ea" stroke="${O}" stroke-width="2" stroke-dasharray="7 6"/>${place(svg(DOOR), 26, y + 13, 40)}${word(200, y + 32, w.name, 15)}${word(200, y + 50, w.cost ? money(w.cost) : 'Opens with chapter 15 of the story', 12, '#8a6fb5')}</g>`; y += 70; continue; }
    const per = w.items.length > 12 ? 8 : 6; const rows = Math.ceil(w.items.length / per); const cw = per === 8 ? 36 : 46; const ch = per === 8 ? 48 : 46; const gap = (324 - per * cw) / (per - 1); const h = 30 + rows * (ch + 13); const done = m.full[w.id];
    body += `<g data-wing="${w.id}" role="button" tabindex="0" aria-label="${esc(w.name)}"><rect x="10" y="${y}" width="340" height="${h}" rx="6" fill="${w.c[0]}" ${st(2.4)}/>${Array.from({ length: 17 }, (_, i) => `<path d="M${20 + i * 20} ${y + 3} V${y + h - 3}" stroke="${w.c[1]}" stroke-width="5" opacity=".35"/>`).join('')}${w.items.map((x, i) => { const r = Math.floor(i / per); const cx = 18 + (i % per) * (cw + gap); const cy = y + 25 + r * (ch + 13); return caseAt(cx, cy, cw, ch, itemPic(x), m.on[x.key] ? 'on' : found(s, x) ? 'new' : ''); }).join('')}${Array.from({ length: rows }, (_, r) => `<rect x="12" y="${y + 25 + r * (ch + 13) + ch}" width="336" height="7" rx="2" fill="#c98f6b" ${st(1.6)}/>`).join('')}${plaque(180, y + 4, `${w.name} ${w.items.filter((x) => m.on[x.key]).length}/${w.items.length}`, done ? '#ffe9a8' : '#fffdf9')}</g>`; y += h + 6;
  }
  const H = y + 26; const vis = visitors(s); const c = night ? ['#343a72', '#9a86c9'] : ['#c6e8f8', '#fff0e0'];
  let g = `<linearGradient id="muSky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${c[0]}"/><stop offset="1" stop-color="${c[1]}"/></linearGradient><rect width="${W}" height="${H}" fill="url(#muSky)"/><rect y="${H - 20}" width="${W}" height="20" fill="#cdeabf"/><path d="M0 ${H - 20} H${W}" ${st(2)}/>
    <path d="M122 70 Q126 22 180 18 Q234 22 238 70Z" fill="#9fd8c4" ${st(3)}/><path d="M152 66 Q154 32 180 18 M208 66 Q206 32 180 18" fill="none" stroke="#7dbda6" stroke-width="3"/><path d="M180 18 V4" ${st(3)}/><path class="hsp-wigg" d="M180 3 h20 l-6 6 l6 6 h-20Z" fill="#ff8fb1" ${st(2)}/><path d="M4 122 L180 58 L356 122Z" fill="#ffe3b8" ${st(3)}/><path d="M46 114 L180 68 L314 114Z" fill="#fffaf0" ${st(1.8)}/><path d="M180 90 c-11 -8 -7 -17 0 -11 c7 -6 11 3 0 11Z" fill="#ff8fb1" ${st(1.8)}/><path d="M150 108 q15 -9 30 0 q15 -9 30 0" fill="none" ${st(2)}/><rect x="4" y="120" width="352" height="34" rx="4" fill="#fffaf0" ${st(3)}/><text x="180" y="145" font-family="Cherry Bomb One, Sour Gummy, sans-serif" font-size="22" fill="#8a6fb5" text-anchor="middle">Town Museum</text>
    <rect x="6" y="154" width="348" height="${H - 174}" fill="#fff4e4" ${st(3)}/>`;
  // The front hall: three plinths, Thimble at the desk and whoever is visiting.
  g += `<rect x="9" y="156" width="342" height="156" fill="#fde9ef"/><path d="M20 156 V300 M340 156 V300" stroke="#fffaf0" stroke-width="16"/><path d="M12 156 V312 M28 156 V312 M332 156 V312 M348 156 V312" ${st(1.6)}/><rect x="9" y="300" width="342" height="42" fill="#e9d6f2"/>${[0, 1, 2, 3, 4, 5, 6, 7, 8].map((i) => `<path d="M${28 + i * 38} 321 l12 -8 l12 8 l-12 8Z" fill="#fff" opacity=".7"/>`).join('')}<path d="M9 300 H351 M9 342 H351" ${st(2)}/>${plaque(180, 160, 'Front hall')}`;
  g += [0, 1, 2].map((i) => { const k = m.star[i]; const x = 74 + i * 78; const it = k && itemOf(k); return `<g data-star="${i}" role="button" tabindex="0" aria-label="${it ? esc(it.name) : 'An empty plinth'}"><path d="M${x - 14} 180 L${x + 38} 252 H${x + 18 - 52}Z" fill="#fff3b0" opacity="${it ? 0.55 : 0.15}"/><rect x="${x - 8}" y="190" width="68" height="110" fill="transparent"/>${it && m.on[k] ? `<g class="hsp-float" style="animation-delay:-${i}s">${place(itemPic(it), x, 196, 50, 50)}</g>` : word(x + 25, 232, '+', 26, '#b79ad6')}<path d="M${x + 3} 256 H${x + 47} V292 H${x + 3}Z" fill="#fffaf0" ${st(2)}/><path d="M${x - 3} 249 H${x + 53} V257 H${x - 3}Z M${x - 3} 291 H${x + 53} V299 H${x - 3}Z" fill="#efe3d2" ${st(2)}/></g>`; }).join('');
  g += `<g data-desk="1" role="button" tabindex="0" aria-label="Thimble, the curator">${cowAt(CURATOR, 283, 238, 54)}<rect x="278" y="284" width="66" height="28" rx="4" fill="#d9a877" ${st(2)}/><path d="M284 298 h54" ${st(1.2)}/>${canTour(s) && m.day.tours < TOURS_A_DAY ? `<g class="hsp-bub"><path d="M288 205 h44 q7 0 7 7 v13 q0 7 -7 7 h-18 l-4 6 l-4 -6 h-18 q-7 0 -7 -7 v-13 q0 -7 7 -7Z" fill="#fff3b0" ${st(1.6)}/>${word(310, 223, 'Tour?', 13)}</g>` : ''}</g>`;
  g += vis.map((v, i) => `<g data-vis="${i}" role="button" tabindex="0" aria-label="${esc(v.name)}">${cowAt(v, 22 + i * 80 + (i % 2) * 8, 286, 44)}</g>`).join('');
  return { svg: `<svg class="hsp-svg" viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg">${g}${body}</svg>`, n };
}
// Who is looking round just now: changes every ten minutes, and more cows come when there is more to see.
function visitors(s) { const n = Math.min(3, Math.floor(shown(s).length / 3)); const t = Math.floor(Date.now() / (10 * MIN)); const l = COWS.filter((c) => !c.rare); return Array.from({ length: n }, (_, i) => l[(t * 7 + i * 5) % l.length]); }

function home() {
  sig = ''; const body = sh.page('Museum', '‹ Town', () => sh.close(), 'home');
  body.innerHTML = '<div class="hsp-stat"><button class="hsp-lvl" id="muLvl"></button><button class="hsp-jar" id="muBox"></button></div><div class="hsp-house" id="muHouse"></div><nav class="hsp-nav" id="muNav"></nav>';
  sh.$('#muNav').onclick = (e) => { const b = e.target.closest('[data-tab]'); if (!b) return; play('tap'); ({ finds: newPage, tour: startTour, guide: guideCard, team: teamCard })[b.dataset.tab](); };
  sh.$('#muLvl').onclick = () => { play('tap'); guideCard(); };
  sh.$('#muBox').onclick = () => { const n = collectDonations(); if (!n) { toast(shown().length ? 'The donation box is empty for now.' : 'Put something on show, and visitors will start leaving donations.'); return; } play('coin'); burstAt(sh.$('#muBox'), 'star', 8); save(); changed('money'); sh.purse(); draw(); toast(`${ico('coin')} <b>${money(n)}</b> in kind donations!`); };
  const H = sh.$('#muHouse'); H.onscroll = () => { homeAt = H.scrollTop; };
  H.onclick = (e) => { const el = e.target.closest('[data-wing], [data-star], [data-desk], [data-vis]'); if (!el) return; const d = el.dataset; play('tap'); if (d.wing) wingTap(d.wing); else if (d.star) starCard(+d.star); else if (d.desk) startTour(); else visitorSays(+d.vis); };
  draw(); H.scrollTop = homeAt;
}
function draw() {
  const H = sh.$('#muHouse'); if (!H) return; const s = G.state; const m = mu(s); const n = shown(s).length;
  sh.$('#muBox').innerHTML = `${ico('coin')}<span><b>${money(m.box)}</b><small>Donations</small></span>`; sh.$('#muBox').classList.toggle('full', m.box >= 1 && m.box >= cap(s) * 0.98);
  const wait = waitingItems(s); const k = JSON.stringify([m.on, m.star, m.wings, m.day.tours, m.staff, wait, Math.floor(Date.now() / (10 * MIN)), WINGS.map((w) => wingOpen(s, w))]); if (k === sig) return; sig = k;
  const top = H.scrollTop; H.innerHTML = houseSVG(s, m).svg; H.scrollTop = top;
  sh.$('#muLvl').innerHTML = `<b>${n} on show</b><span class="hsp-bar"><i style="width:${(n / ITEMS.length) * 100}%"></i></span><small>${ITEMS.length} things to find, ${fullWings(s)} of ${WINGS.length} wings full</small>`;
  sh.$('#muNav').innerHTML = tab('finds', svg(BRUSH), 'New finds', wait) + tab('tour', svg(FLAG), 'Tours', canTour(s) ? TOURS_A_DAY - m.day.tours : 0) + tab('guide', svg(DOOR), 'Wings') + tab('team', cowSVG(CURATOR, 'happy'), 'Team');
}
const goHome = () => { play('tap'); save(); home(); };
function visitorSays(i) {
  const s = G.state; const v = visitors(s)[i]; const x = pick(shown(s)); if (!v || !x) return; const m = openModal(`<div class="aqm-asker"><div class="hsp-face">${cowSVG(v, 'happy')}</div><p><b>${esc(v.name)}:</b> "${pick(['I came all this way for one thing:', 'My favourite is', 'I could look all day at', 'Have you seen', 'My calf will not leave without another look at'])} the <b>${esc(x.name)}</b>${x.wing === 'screen' ? ' poster' : ''}!"</p></div><div class="mum-one">${itemPic(x)}</div><p style="text-align:center">${esc(x.note)}</p><div class="btns"><button class="pill" id="muNo">Enjoy your visit!</button></div>`); m.querySelector('#muNo').onclick = closeModal;
}

// ---------- wings ----------
function wingTap(id) {
  const s = G.state; const w = wingOf(id); if (wingOpen(s, w)) { wingPage(id); return; }
  if (w.story) { toast('This door has a clover on it, and no handle. Perhaps the story knows why. It opens with chapter 15.', 3400); return; }
  const n = w.items.filter((x) => found(s, x)).length; const m = openModal(`<h2>${esc(w.name)}</h2><p style="text-align:center">A new wing with ${w.items.length} cases. ${n ? `You have already found <b>${n}</b> of the things that go here!` : esc(w.how)}</p><div class="btns sim-stack"><button class="pill go" id="muYes" ${s.money < w.cost ? 'disabled' : ''}>Open it for ${ico('coin')} ${money(w.cost)}</button><button class="pill" id="muNo">Not now</button></div>`); m.querySelector('#muNo').onclick = closeModal;
  m.querySelector('#muYes').onclick = () => { const q = mu(s); if (q.wings[id] || s.money < w.cost) return; s.money -= w.cost; q.wings[id] = Date.now(); s.hearts += 5; save(); changed('money'); changed('hearts'); closeModal(); play('yay'); confetti(70); wingPage(id); };
}
function wingPage(id) {
  const s = G.state; const m = mu(s); const w = wingOf(id); const body = sh.page(w.name, '‹ Museum', goHome); const n = w.items.filter((x) => m.on[x.key]).length; const wait = fresh(s, w);
  body.innerHTML = `<p class="hsp-ask">${n === w.items.length ? 'Every case is full. What a wing!' : `${n} of ${w.items.length} on show. ${esc(w.how)}`}</p>${wait.length > 1 && m.staff.fern ? `<button class="pill go" id="muAll">Fern can put out all ${wait.length}</button>` : ''}<div class="mum-wing" style="--c:${w.c[0]}">${w.items.map((x) => { const on = m.on[x.key]; const isNew = !on && found(s, x); return `<button data-k="${x.key}" class="${on ? 'on' : isNew ? 'new' : 'un'}"><i>${on || isNew ? itemPic(x) : '?'}</i><b>${on || isNew ? esc(x.name) : 'Not found yet'}</b>${isNew ? '<em>Tap to dust</em>' : ''}${m.star.includes(x.key) ? '<u>★</u>' : ''}</button>`; }).join('')}</div>`;
  body.querySelectorAll('[data-k]').forEach((b) => { b.onclick = () => { const x = itemOf(b.dataset.k); play('tap'); if (m.on[x.key]) itemCard(x, id); else if (found(s, x)) (m.staff.fern ? () => { putOn([x]); wingPage(id); } : () => dustPage(x, () => wingPage(id)))(); else toast(`${esc(w.how)} One day this case will be full.`, 2600); }; });
  const all = body.querySelector('#muAll'); if (all) all.onclick = () => { putOn(wait); wingPage(id); };
}
function itemCard(x, wing) {
  const m = mu(); const at = m.star.indexOf(x.key); const md = openModal(`<h2>${esc(x.name)}</h2><div class="mum-one">${itemPic(x)}</div><p style="text-align:center">${esc(x.note)}</p><div class="btns"><button class="pill go" id="muStar">${at >= 0 ? 'Take it out of the front hall' : 'Show it in the front hall'}</button><button class="pill" id="muNo">Close</button></div>`); md.querySelector('#muNo').onclick = closeModal;
  md.querySelector('#muStar').onclick = () => { if (at >= 0) m.star[at] = null; else { const f = [0, 1, 2].find((i) => !m.star[i]); m.star[f === undefined ? 0 : f] = x.key; toast(`The <b>${esc(x.name)}</b> has pride of place.`); } play('pop'); save(); closeModal(); wingPage(wing); };
}
// Put finds on show: hearts for each, more for a full wing.
function putOn(list) {
  const s = G.state; const m = mu(s); tickMuseum(s); let h = 0; for (const x of list) { if (m.on[x.key] || !found(s, x)) continue; m.on[x.key] = Date.now(); h += 3; const f = [0, 1, 2].find((i) => !m.star[i]); if (f !== undefined && !m.star.includes(x.key)) m.star[f] = x.key; } if (!h) return 0;
  for (const w of WINGS) if (!m.full[w.id] && w.items.every((x) => m.on[x.key])) { m.full[w.id] = Date.now(); h += 40; confetti(120); setTimeout(() => toast(`<b>${esc(w.name)}</b> is full! +40 ${ico('heart')}, and donations go up 10%.`, 4200), 700); }
  s.hearts += h; save(); changed('hearts'); play('yay'); toast(`${list.length > 1 ? `${list.length} finds are` : `The <b>${esc(list[0].name)}</b> is`} on show! +${h} ${ico('heart')}`, 2400); return h;
}
function newPage() {
  const s = G.state; const l = WINGS.filter((w) => wingOpen(s, w)).flatMap((w) => fresh(s, w)); const shut = WINGS.filter((w) => !wingOpen(s, w) && w.cost && w.items.some((x) => found(s, x)));
  if (!l.length) { const m = openModal(`<h2>New finds</h2><p style="text-align:center">Everything you have found is on show.${shut.length ? ` There are more finds waiting for <b>${esc(shut[0].name)}</b>, once that wing is open.` : ' Here is where to look for more:'}</p><ul class="kn-pitch">${WINGS.filter((w) => !mu(s).full[w.id]).slice(0, 5).map((w) => `<li><b>${esc(w.name)}:</b> ${esc(w.how)}</li>`).join('')}</ul><div class="btns"><button class="pill" id="muNo">Close</button></div>`); m.querySelector('#muNo').onclick = closeModal; return; }
  if (mu(s).staff.fern) { putOn(l); home(); return; } dustPage(l[0], () => (WINGS.some((w) => wingOpen(s, w) && fresh(s, w).length) ? newPage() : home()));
}
// Dusting: rub the brush over the find until it shines, then it goes into its case.
function dustPage(x, next) {
  const s = G.state; const body = sh.page('Dust it off', '‹ Museum', goHome); body.classList.add('fit'); const N = 20; const dust = Array.from({ length: N }, (_, i) => ({ x: 92 + ((i * 67) % 160), y: 52 + ((i * 41) % 150), r: 21 + ((i * 7) % 10), v: 1 })); let n = 0; let over = false; const w = wingOf(x.wing);
  body.innerHTML = `<p class="hsp-ask">Brush away the dust. What could it be?</p><div class="hsp-stage aqm-stage"><svg class="aqm-big" viewBox="0 0 340 260" preserveAspectRatio="xMidYMid slice"><rect y="-400" width="340" height="1100" fill="${w.c[0]}"/>${Array.from({ length: 9 }, (_, i) => `<path d="M${i * 42 + 4} -400 V700" stroke="${w.c[1]}" stroke-width="12" opacity=".35"/>`).join('')}<rect x="-10" y="222" width="360" height="600" fill="#d9a877" ${st(3)}/><path d="M50 226 Q170 206 290 226 Q170 246 50 226Z" fill="#ff9fb8" ${st(3)}/><g id="muIt">${place(itemPic(x), 88, 46, 164, 172)}</g><g id="muShine"></g><g>${dust.map((d, i) => `<path data-d="${i}" d="M${d.x - d.r} ${d.y} q-3 -${d.r} ${d.r * 0.8} -${d.r * 0.9} q${d.r} -6 ${d.r * 1.2} ${d.r * 0.7} q4 ${d.r} -${d.r * 0.8} ${d.r} q-${d.r} 6 -${d.r * 1.2} -${d.r * 0.8}Z" fill="#b3a79f" opacity=".86"/>`).join('')}</g><g id="muBrush" transform="translate(286 196) scale(1.5)"><g transform="translate(-34 -10)">${BRUSH}</g></g></svg></div><div class="hsp-panel"><div class="hsp-meter"><span>Shine</span><div class="hsp-bar big"><i id="muFill" style="background:#ffd36e"></i></div></div></div>`;
  const S = body.querySelector('.aqm-big'); fitView(S, 260, 0.7); const els = [...S.querySelectorAll('[data-d]')]; const br = S.querySelector('#muBrush');
  const rub = (px, py) => { br.setAttribute('transform', `translate(${px} ${py}) scale(1.5)`); if (over) return; dust.forEach((d, i) => { if (d.v > 0 && Math.hypot(d.x - px, d.y - py) < d.r + 18) { d.v -= 0.17; els[i].setAttribute('opacity', Math.max(0, d.v * 0.86)); if (d.v <= 0) { n++; if (n % 4 === 0) play('pop'); } } }); body.querySelector('#muFill').style.width = `${(n / N) * 100}%`; if (n === N) { over = true; done(); } }; drag(S, { down: rub, move: rub });
  function done() {
    br.remove(); S.querySelector('#muShine').innerHTML = [[80, 60], [262, 80], [74, 180], [256, 196], [170, 36]].map(([a, b], i) => `<g class="hsp-tw" style="animation-delay:-${i * 0.3}s"><path d="M${a} ${b - 14} l4 10 10 4 -10 4 -4 10 -4 -10 -10 -4 10 -4Z" fill="#fff3b0" ${st(1.8)}/></g>`).join(''); burstAt(S, 'star', 12); putOn([x]);
    body.querySelector('.hsp-ask').innerHTML = `<b>${esc(x.name)}</b>`; const left = waitingItems(s); body.querySelector('.hsp-panel').innerHTML = `<p class="hsp-small mum-note">${esc(x.note)}</p><button class="pill go hsp-big" id="muNext">${left ? `Next find (${left} to go)` : 'Into its case it goes'}</button>`; body.querySelector('#muNext').onclick = () => { play('tap'); next(); };
  }
}
function starCard(i) {
  const s = G.state; const m = mu(s); const l = shown(s); if (!l.length) { toast('Put a find on show first, and then choose your stars.'); return; }
  const md = openModal(`<h2>Star of the front hall</h2><div class="hsp-picks four">${l.map((x) => `<button data-k="${x.key}" class="${m.star[i] === x.key ? 'yes' : ''}">${itemPic(x)}<b>${esc(x.name)}</b></button>`).join('')}</div><div class="btns"><button class="pill" id="muNo">Close</button></div>`); md.querySelector('#muNo').onclick = closeModal;
  md.querySelectorAll('[data-k]').forEach((b) => { b.onclick = () => { const k = b.dataset.k; const was = m.star.indexOf(k); if (was >= 0) m.star[was] = m.star[i] || null; m.star[i] = k; play('pop'); save(); closeModal(); draw(); }; });
}

// ---------- tours ----------
function startTour() {
  const s = G.state; const m = mu(s); if (!canTour(s)) { toast(`<b>Thimble:</b> "Put ${TOUR_STOPS} things on show, and I will bring the calves in for a tour."`, 3000); return; }
  const paid = m.day.tours < TOURS_A_DAY; const calves = shuffle(COWS.filter((c) => !c.rare)).slice(0, 4); const all = shown(s); const stops = shuffle(all).slice(0, TOUR_STOPS); let i = 0; let right = 0; const happy = [];
  const ask = () => {
    const x = stops[i]; const body = sh.page('Museum tour', '‹ Museum', goHome); const same = all.filter((y) => y !== x && y.name !== x.name); const opts = shuffle([x, ...shuffle(same).slice(0, 3)]); let slip = false; let done = false;
    body.innerHTML = `<div class="hsp-dots">${stops.map((_, k) => `<i class="${k < i ? (happy[k] ? 'a' : 'b') : ''}"></i>`).join('')}</div><div class="mum-tour">${calves.map((c, k) => `<div class="${k === i ? 'on' : ''}">${cowSVG(c, happy[k] !== undefined || k !== i ? 'happy' : 'normal')}</div>`).join('')}</div><div class="cnm-say"><b>${esc(calves[i].name)}:</b> "Where is the one that goes like this? <b>${esc(x.note)}</b>"</div><div class="hsp-picks aqm-two mum-opts">${opts.map((y) => `<button data-k="${y.key}">${itemPic(y)}<b>${esc(y.name)}</b></button>`).join('')}</div><div id="muNx"></div>`;
    body.querySelectorAll('[data-k]').forEach((b) => { b.onclick = () => { if (done) return; if (b.dataset.k !== x.key) { slip = true; b.classList.add('no'); play('tap'); return; } done = true; b.classList.add('yes'); happy[i] = !slip; if (!slip) right++; play('chime'); burstAt(b, slip ? 'star' : 'heart', 8); i++; body.querySelector('#muNx').innerHTML = `<button class="pill go hsp-big" id="muOn">${i < stops.length ? 'This way, everyone!' : 'Back to the front hall'}</button>`; body.querySelector('#muOn').onclick = () => { play('tap'); if (i < stops.length) ask(); else end(); }; body.querySelector('#muNx').scrollIntoView({ block: 'nearest' }); }; });
  };
  const end = () => {
    let c = 0; let h = 0; if (paid) { m.day.tours++; h = 3 + right * 2; c = Math.round((E.activeMoneyPerMinute(s) * (2 + right * 1.5)) / 10) * 10; earn(c); s.hearts += h; } m.tours++; save(); changed('money'); changed('hearts');
    const body = sh.page('Thank you!', '‹ Museum', goHome); body.innerHTML = `<div class="hsp-stage res mum-bye"><div class="mum-tour big">${calves.map((q) => `<div>${cowSVG(q, 'happy')}</div>`).join('')}</div></div><p class="hsp-ask"><b>${right} of ${TOUR_STOPS} found first time.</b> ${right === TOUR_STOPS ? 'Thimble says you could do this job in your sleep.' : 'The calves want to come back tomorrow.'}</p>${paid ? `<div class="van-haul"><span>${ico('coin')} <b>+${money(c)}</b></span><span>${ico('heart')} <b>+${h}</b></span></div>` : '<p class="hsp-small">That tour was just for fun. There are three paid tours a day.</p>'}<div class="hsp-btns"><button class="pill go" id="muAg">Another tour${m.day.tours < TOURS_A_DAY ? ` (${TOURS_A_DAY - m.day.tours} left)` : ' for fun'}</button><button class="pill" id="muHm">Museum</button></div>`; play('yay'); if (right === TOUR_STOPS) confetti(60); body.querySelector('#muAg').onclick = startTour; body.querySelector('#muHm').onclick = goHome;
  };
  ask();
}

// ---------- cards ----------
function guideCard() {
  const s = G.state; const m = mu(s); const md = openModal(`<h2>The wings</h2><p style="text-align:center">${shown(s).length} of ${ITEMS.length} things on show. Donations: about ${ico('coin')} <b>${money(rate(s) * 60)}</b> an hour.</p>${WINGS.map((w) => { const n = w.items.filter((x) => m.on[x.key]).length; const op = wingOpen(s, w); return `<div class="row ${op ? '' : 'dim'}"><div class="hsp-rowpic">${op ? itemPic(w.items.find((x) => m.on[x.key]) || w.items[0]) : svg(DOOR)}</div><div class="grow"><div class="name">${esc(w.name)} <small>${n}/${w.items.length}</small></div><div class="sub">${m.full[w.id] ? 'Full! Donations are 10% higher.' : esc(w.how)}</div></div><button class="buy" data-w="${w.id}">${op ? 'Visit' : 'Look'}</button></div>`; }).join('')}<div class="btns"><button class="pill" id="muNo">Close</button></div>`); md.querySelector('#muNo').onclick = closeModal; md.querySelectorAll('[data-w]').forEach((b) => { b.onclick = () => { closeModal(); wingTap(b.dataset.w); }; });
}
function teamCard() {
  const s = G.state; const m = mu(s); const md = openModal(`<h2>The team</h2><div class="row"><div class="hsp-rowpic moo">${cowSVG(CURATOR, 'happy')}</div><div class="grow"><div class="name">Thimble <small>Curator</small></div><div class="sub">Knows the story behind everything, and tells it whether you ask or not.</div></div><span class="secret-tag">On the team</span></div>${HELPERS.map((t) => `<div class="row"><div class="hsp-rowpic moo">${cowSVG({ ...t, id: `mu-${t.id}` }, 'happy')}</div><div class="grow"><div class="name">${t.name} <small>${t.job}</small></div><div class="sub">${t.what}</div></div>${m.staff[t.id] ? '<span class="secret-tag">On the team</span>' : `<button class="buy" data-h="${t.id}" ${s.money < t.cost ? 'disabled' : ''}>${ico('coin')} ${money(t.cost)}</button>`}</div>`).join('')}<div class="btns"><button class="pill" id="muNo">Close</button></div>`); md.querySelector('#muNo').onclick = closeModal;
  md.querySelectorAll('[data-h]').forEach((b) => { b.onclick = () => { const t = HELPERS.find((x) => x.id === b.dataset.h); if (m.staff[t.id] || s.money < t.cost) return; tickMuseum(s); s.money -= t.cost; m.staff[t.id] = Date.now(); play('yay'); save(); changed('money'); sh.purse(); draw(); teamCard(); toast(`<b>${t.name}</b> has joined the museum!`); }; });
}
