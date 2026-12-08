// A little town map: every place on one page, with a dot where something is ready.
import { G, E } from './game.js?v=202612082253';
import { $, money, openModal, closeModal } from './ui.js?v=202612082253';
import { play } from './audio.js?v=202612082253';
import { readyBlooms } from './patio.js?v=202612082253';
import { tillCap } from './flowershop.js?v=202612082253';
import { UNLOCK_AT, flowersSold } from './petshop.js?v=202612082253';
import { basketHearts } from './park.js?v=202612082253';
import { myPets, feedsLeft } from './petlife.js?v=202612082253';
import { totalPlaysLeft } from './minigames.js?v=202612082253';
import { dayKey } from './game.js?v=202612082253';
import { showcase, showcaseNew } from './store.js?v=202612082253';
import { teaOpen, potFull, tickTea } from './teahouse.js?v=202612082253';
import { PROJECTS, activeProject, projectsOpen, isBuilt, progress, openProjects } from './town.js?v=202612082253';

const plural = (n, one, many = `${one}s`) => `${n} ${n === 1 ? one : many}`;

// Each place: what is happening there, and whether it wants you (ready = a dot on the map).
export function places() {
  const s = G.state;
  tickTea();
  const c = s.churn;
  const capFrac = Math.min(1, c.secs / E.churnCap(s));
  const blooms = readyBlooms();
  const f = s.fshop; const till = f.till || 0;
  const p = s.pshop;
  const pets = myPets();
  const feeds = pets.length ? feedsLeft() : 0;
  const basket = s.park && s.park.pets && s.park.pets.length ? basketHearts() : 0;
  const games = totalPlaysLeft();
  return [
    { id: 'shop', icon: '📚', name: 'Bookshop', ready: capFrac >= 0.999 || s.curious.waiting,
      text: s.curious.waiting ? 'A Curious Cow is waiting' : capFrac >= 0.999 ? `Milk Churn is full: ${money(c.money)}` : c.money >= 1 ? `${money(c.money)} in the churn` : 'Cows are browsing' },
    { id: 'games', icon: '🎮', name: 'Games corner', ready: games > 0, quiet: true, text: games ? `${plural(games, 'daily game')} left` : 'All played today' },
    { id: 'patio', icon: '🌱', name: 'Back patio', ready: blooms > 0, text: blooms ? `${plural(blooms, 'flower')} ready to pick` : 'Flowers are growing' },
    { id: 'flowers', icon: '🌷', name: 'Flower Shop', ready: till >= tillCap(s) || (!f.slots.some(Boolean) && (Object.values(s.garden.inv).some((n) => n > 0) || f.bqInv.length > 0)),
      text: !f.slots.some(Boolean) ? 'The stands are empty' : till >= tillCap(s) ? 'The register is full' : till >= 1 ? `${money(till)} in the register` : 'Open and selling' },
    { id: 'pets', icon: '🐾', name: 'Pet Shop', locked: !p.unlocked, ready: p.unlocked && (!p.opened || !!p.stray),
      text: !p.unlocked ? `Sell ${Math.max(0, UNLOCK_AT - flowersSold(s))} more flowers to open` : !p.opened ? 'Ready to open!' : p.stray ? 'A stray is at the door' : plural(p.pets.length, 'pet') + ' looked after' },
    { id: 'apt', icon: '🏠', name: 'Apartment', ready: feeds > 0, text: feeds ? 'Your pets would love a treat' : 'Home sweet home' },
    { id: 'bakery', icon: '🥐', name: 'Bakery', ready: !(s.bakery && s.bakery.day === dayKey() && s.bakery.bought.length), text: 'Fresh bakes today' },
    { id: 'store', icon: '🛋️', name: 'Home Store', ready: showcaseNew() && !(s.store && s.store.seen === dayKey()), text: `Today: ${showcase().name} collection` },
    ...(teaOpen(s) ? [{ id: 'tea', icon: '🍵', name: 'Tea house', ready: potFull(s) || !s.tea.menu.length, text: potFull(s) ? 'The teapot is full' : `${money(s.tea.pot || 0)} in the teapot` }] : []),
    { id: 'park', icon: '🌳', name: 'Park', ready: basket > 0, text: basket ? `${basket} hearts in the toy basket` : s.park.pets.length ? `${plural(s.park.pets.length, 'pet')} playing` : 'Bring a pet to play' },
  ];
}

// The games corner has its own bell, so it doesn't light the map button.
export const anyReady = () => places().some((x) => x.ready && !x.locked && !x.quiet);

// ---------- the illustrated map ----------
const O = '#6b4a3f';
const st = (w = 2.2) => `stroke="${O}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`;
const tree = (x, y, sc = 1, c = '#8fd16f') => `<g transform="translate(${x} ${y}) scale(${sc})"><rect x="-3" y="0" width="6" height="14" fill="#b4835a" ${st(1.6)}/><circle cx="0" cy="-6" r="13" fill="${c}" ${st(2)}/><circle cx="-5" cy="-9" r="2.5" fill="#fff" opacity=".5"/></g>`;
function house({ x, y, w, h, wall, roof, awning, sign, door = '#ff8fb1', floors = 1 }) {
  const rh = h * 0.32; let g = `<g transform="translate(${x} ${y})"><ellipse cx="${w / 2}" cy="${h + 3}" rx="${w * 0.55}" ry="4" fill="rgba(107,74,63,.15)"/>`;
  g += `<rect x="0" y="${rh - 4}" width="${w}" height="${h - rh + 4}" rx="4" fill="${wall}" ${st()}/><path d="M-6 ${rh} L${w / 2} 0 L${w + 6} ${rh}Z" fill="${roof}" ${st()}/>`;
  if (floors > 1) { const fy = rh + 6; for (const wx of [w * 0.18, w * 0.62]) g += `<rect x="${wx}" y="${fy}" width="${w * 0.2}" height="${h * 0.14}" rx="3" fill="#fff3b0" ${st(1.6)}/>`; g += `<path d="M2 ${fy + h * 0.2} H${w - 2}" ${st(1.4)}/>`; }
  const ay = h * (floors > 1 ? 0.62 : 0.5);
  if (awning) { const n = 6; const aw = w / n; g += Array.from({ length: n }, (_, i) => `<path d="M${i * aw} ${ay} h${aw} v8 q-${aw / 2} 6 -${aw} 0Z" fill="${i % 2 ? '#fff' : awning}" ${st(1.4)}/>`).join(''); }
  g += `<rect x="${w * 0.38}" y="${h - h * 0.3}" width="${w * 0.24}" height="${h * 0.3}" rx="${(w * 0.12).toFixed(1)}" fill="${door}" ${st(1.8)}/>`;
  g += `<rect x="${w * 0.08}" y="${ay + 13}" width="${w * 0.24}" height="${h * 0.18}" rx="3" fill="#cfe9f7" ${st(1.6)}/><rect x="${w * 0.68}" y="${ay + 13}" width="${w * 0.24}" height="${h * 0.18}" rx="3" fill="#cfe9f7" ${st(1.6)}/>`;
  if (sign) g += `<text x="${w / 2}" y="${rh * 0.85}" font-size="${Math.min(18, w * 0.22)}" text-anchor="middle">${sign}</text>`;
  return g + '</g>';
}
function scaffold(x, y, w, h, frac) {
  let g = `<g transform="translate(${x} ${y})"><rect width="${w}" height="${h}" rx="6" fill="#fff" opacity=".4" stroke="${O}" stroke-width="1.6" stroke-dasharray="5 4"/>`;
  for (let i = 0; i <= 3; i++) g += `<path d="M${(i * w) / 3} 0 V${h}" stroke="#c48b55" stroke-width="3"/>`;
  for (let j = 1; j < 3; j++) g += `<path d="M0 ${(j * h) / 3} H${w}" stroke="#c48b55" stroke-width="3"/>`;
  g += `<rect x="6" y="${h - 9}" width="${w - 12}" height="6" rx="3" fill="#fff" ${st(1.2)}/><rect x="6" y="${h - 9}" width="${(w - 12) * frac}" height="6" rx="3" fill="#f48fb1"/>`;
  return g + `<text x="${w / 2}" y="${h / 2}" font-size="16" text-anchor="middle">🚧</text></g>`;
}
const lot = (x, y, w, h) => `<g transform="translate(${x} ${y})"><rect width="${w}" height="${h}" rx="10" fill="#c4e6a8" stroke="${O}" stroke-width="1.4" stroke-dasharray="4 4"/><text x="${w / 2}" y="${h / 2 + 5}" font-size="13" text-anchor="middle" opacity=".7">🌱</text></g>`;
const ART = {
  fountain: (x, y) => `<g transform="translate(${x + 46} ${y + 34})"><ellipse cx="0" cy="14" rx="40" ry="13" fill="#cfe9f7" ${st()}/><ellipse cx="0" cy="12" rx="28" ry="7" fill="#a9d8f0"/><rect x="-5" y="-12" width="10" height="26" fill="#e8e0f0" ${st(1.8)}/><ellipse cx="0" cy="-12" rx="15" ry="5" fill="#cfe9f7" ${st(1.8)}/><path d="M0 -16 q-10 -14 -16 0 M0 -16 q10 -14 16 0" stroke="#7fc6ea" stroke-width="2.4" fill="none"/><text x="26" y="4" font-size="12">🦆</text></g>`,
  tea: (x, y) => house({ x, y, w: 92, h: 80, wall: '#e8f5e0', roof: '#6fa86a', awning: '#9fd8c4', sign: '🍵', door: '#ffd6e5' }),
  library: (x, y) => house({ x, y, w: 92, h: 84, wall: '#f3ecff', roof: '#9d88d8', awning: '#ffc9dc', sign: '📖', door: '#a9c8f5' }),
  bandstand: (x, y) => `<g transform="translate(${x} ${y})"><path d="M2 20 L31 2 L60 20Z" fill="#ff8fb1" ${st()}/><rect x="6" y="20" width="4" height="22" fill="#fff" ${st(1.4)}/><rect x="52" y="20" width="4" height="22" fill="#fff" ${st(1.4)}/><rect x="29" y="20" width="4" height="22" fill="#fff" ${st(1.4)}/><rect x="0" y="40" width="62" height="8" rx="2" fill="#e3b47c" ${st(1.8)}/><text x="18" y="36" font-size="11">🎶</text></g>`,
  clock: (x, y) => `<g transform="translate(${x} ${y})"><ellipse cx="34" cy="98" rx="30" ry="4" fill="rgba(107,74,63,.15)"/><rect x="16" y="24" width="36" height="72" rx="3" fill="#f3e2c6" ${st()}/><path d="M10 26 L34 0 L58 26Z" fill="#9d88d8" ${st()}/><circle cx="34" cy="42" r="12" fill="#fff" ${st(1.8)}/><path d="M34 42 V34 M34 42 L40 45" ${st(1.6)}/><rect x="27" y="74" width="14" height="22" rx="7" fill="#ffd36e" ${st(1.6)}/><text x="34" y="64" font-size="10" text-anchor="middle">🔔</text></g>`,
};
const label = (x, y, t, ready) => `<g transform="translate(${x} ${y})"><rect x="${-t.length * 3.5 - 8}" y="-10" width="${t.length * 7 + 16}" height="20" rx="10" fill="#fffdf9" ${st(2)}/><text x="0" y="5" font-family="Cherry Bomb One, Sour Gummy, sans-serif" font-size="12" fill="#e0709a" text-anchor="middle">${t}</text>${ready ? `<circle cx="${t.length * 3.5 + 6}" cy="-9" r="6" fill="#f48fb1" ${st(1.8)}/>` : ''}</g>`;

function mapSVG(list) {
  const s = G.state; const R = Object.fromEntries(list.map((x) => [x.id, x]));
  const act = activeProject(s); const open = projectsOpen(s);
  const tap = (id, inner) => `<g class="tm-spot" data-go="${id}" role="button" tabindex="0" aria-label="${(R[id] && R[id].name) || id}">${inner}</g>`;
  const spot = (p, x, y, w, h, lx, ly) => {
    if (isBuilt(p.id)) return tap(p.id === 'tea' ? 'tea' : 'projects', ART[p.id](x, y) + label(lx, ly, p.id === 'tea' ? 'Tea house' : p.name.replace('Park ', '').replace(' square', ''), p.id === 'tea' && R.tea && R.tea.ready));
    if (open && act === p) return tap('projects', scaffold(x, y, w, h, progress(p)) + label(lx, ly, p.name.replace('Park ', '').replace(' square', ''), false));
    return tap('projects', lot(x, y, w, h));
  };
  const P = Object.fromEntries(PROJECTS.map((p) => [p.id, p]));
  let g = `<defs><pattern id="tmGrass" width="24" height="24" patternUnits="userSpaceOnUse"><rect width="24" height="24" fill="#d4f0c4"/><path d="M4 8 l2 -4 l2 4 M16 20 l2 -4 l2 4" stroke="#a9d88f" stroke-width="1.4" fill="none"/></pattern></defs>
    <rect width="360" height="600" fill="url(#tmGrass)"/>
    <path d="M-10 300 C80 285 280 315 370 298" stroke="#f3e2c6" stroke-width="34" fill="none"/><path d="M-10 300 C80 285 280 315 370 298" stroke="#fff" stroke-width="2.4" fill="none" stroke-dasharray="8 8"/>
    <path d="M-10 452 C100 440 260 462 370 448" stroke="#f3e2c6" stroke-width="26" fill="none"/><path d="M180 290 C182 230 170 180 175 140" stroke="#f3e2c6" stroke-width="20" fill="none"/><path d="M180 310 V448" stroke="#f3e2c6" stroke-width="18"/>`;
  g += tap('park', `<rect x="12" y="14" width="336" height="128" rx="26" fill="#bfe8a8" ${st(2.4)}/><g transform="translate(108 82)"><ellipse rx="42" ry="17" fill="#a9d8f0" ${st()}/><g transform="translate(16 -6)"><ellipse rx="7" ry="4.5" fill="#fff" ${st(1.4)}/><circle cx="5" cy="-4" r="3.4" fill="#fff" ${st(1.4)}/><path d="M8 -4 l4 1 -4 1.5Z" fill="#ff9f43"/></g></g>${tree(40, 60, 1.1)}${tree(300, 52, 1.2)}${tree(250, 104, 1, '#ffc9dc')}${tree(330, 112, 0.9)}${tree(46, 118, 0.9, '#ffc9dc')}${s.park.pets.length ? '<text x="160" y="60" font-size="16">🐶</text><text x="140" y="122" font-size="14">🐱</text>' : ''}${label(70, 30, 'Park', R.park.ready)}`);
  g += spot(P.bandstand, 196, 34, 62, 48, 228, 100);
  g += tap('bakery', house({ x: 12, y: 196, w: 74, h: 82, wall: '#fff3d6', roof: '#e3ad74', awning: '#ffb86b', sign: '🥐', door: '#ffd36e' }) + label(49, 186, 'Bakery', R.bakery.ready));
  g += tap('shop', house({ x: 98, y: 150, w: 96, h: 128, wall: '#ffe3ec', roof: '#f48fb1', awning: '#f48fb1', sign: '📚', floors: 2 }) + label(146, 140, 'Bookshop', R.shop.ready));
  g += tap('apt', `<g transform="translate(146 172)"><rect x="-32" y="-8" width="64" height="16" rx="8" fill="#fff" ${st(1.4)}/><text x="0" y="4" font-family="Sour Gummy, sans-serif" font-weight="800" font-size="9.5" fill="${O}" text-anchor="middle">⌂ Apartment</text>${R.apt.ready ? `<circle cx="32" cy="-7" r="5" fill="#f48fb1" ${st(1.6)}/>` : ''}</g>`);
  g += tap('flowers', house({ x: 206, y: 198, w: 70, h: 80, wall: '#e8f7ea', roof: '#8fcf98', awning: '#ff8fb1', sign: '🌷', door: '#9fd8c4' }) + label(241, 188, 'Flowers', R.flowers.ready));
  g += tap('pets', `<g ${R.pets.locked ? 'opacity=".55"' : ''}>${house({ x: 286, y: 196, w: 66, h: 82, wall: '#eef3ff', roof: '#a9c8f5', awning: '#a9c8f5', sign: R.pets.locked ? '🔒' : '🐾', door: '#c6a8f0' })}</g>${label(319, 186, 'Pet Shop', R.pets.ready)}`);
  g += tap('store', house({ x: 16, y: 336, w: 92, h: 84, wall: '#f3ecff', roof: '#9d88d8', awning: '#c6a8f0', sign: '🛋️', door: '#ffc9d9' }) + label(62, 434, 'Home Store', R.store.ready));
  g += tap('patio', `<g transform="translate(132 352)"><rect width="90" height="46" rx="8" fill="#e8d1b0" ${st()}/>${[0, 1, 2, 3].map((i) => { const px = 12 + i * 22; return `<path d="M${px - 7} 30 h14 l-2 12 h-10Z" fill="#e3ad74" ${st(1.4)}/><path d="M${px} 30 V18" stroke="#6cbf5c" stroke-width="2"/><circle cx="${px}" cy="15" r="5" fill="${['#ff8fb1', '#ffd86b', '#c6a8f0', '#ff8fb1'][i]}" ${st(1.2)}/>`; }).join('')}${Array.from({ length: 10 }, (_, i) => `<rect x="${i * 9.5}" y="-8" width="5" height="12" rx="2" fill="#fff" ${st(1.2)}/>`).join('')}</g>${label(177, 418, 'Back patio', R.patio.ready)}`);
  g += spot(P.fountain, 250, 340, 92, 66, 296, 418);
  g += spot(P.tea, 14, 482, 92, 80, 60, 576);
  g += spot(P.library, 134, 478, 92, 84, 180, 576);
  g += spot(P.clock, 262, 462, 68, 100, 296, 576);
  g += '<text x="200" y="312" font-size="18">🐮</text><text x="70" y="302" font-size="15">🐄</text>';
  return `<svg class="town-svg" viewBox="0 0 360 600" xmlns="http://www.w3.org/2000/svg">${g}</svg>`;
}

export function openMap(go) {
  play('pat');
  const list = places();
  const waiting = list.filter((x) => x.ready && !x.locked && !x.quiet);
  const m = openModal(`<h2>Around town</h2>
    <p class="small" style="text-align:center;margin-top:-4px">Tap a place to go there. A pink dot means something is waiting for you.</p>
    <div class="town-wrap">${mapSVG(list)}</div>
    ${waiting.length ? `<div class="town-chips">${waiting.map((x) => `<button class="town-chip" data-go="${x.id}">${x.icon} ${x.text}</button>`).join('')}</div>` : ''}
    <div class="btns"><button class="pill" id="mapProjects">🏗️ Town projects</button><button class="pill" id="mapClose">Close</button></div>`, { onClose: () => $('#modal').classList.remove('town-modal') });
  m.classList.add('town-modal');
  m.querySelector('#mapClose').onclick = closeModal;
  m.querySelector('#mapProjects').onclick = () => { closeModal(); openProjects(); };
  m.querySelectorAll('[data-go]').forEach((b) => { b.addEventListener('click', () => { const id = b.dataset.go; closeModal(); go(id); }); });
}

export function renderMapDot() {
  const r = anyReady();
  const b = $('#mapBtn'); if (b) b.classList.toggle('ready', r);
  document.querySelectorAll('[data-town]').forEach((x) => x.classList.toggle('ready', r));
}
