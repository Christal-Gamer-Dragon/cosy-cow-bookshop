// Photos of your dishes at Sprinkle & Stack: pick a backdrop and a frame, choose who peeks in from
// behind the plate, and the picture goes into the photo album with all your others (snaps.js).
import { G } from './game.js?v=202612280034';
import { openModal, closeModal, toast, confetti, esc } from './ui.js?v=202612280034';
import { play } from './audio.js?v=202612280034';
import { cowSVG } from './art.js?v=202612280034';
import { myCowSVG } from './mycow.js?v=202612280034';
import { festivalNow } from './festcal.js?v=202612280034';
import { FILTERS, FRAMES, finishPhoto, frameUp, loadImg, viewPhoto } from './snaps.js?v=202612280034';
import { hotelSeason, HS } from './hotelseason.js?v=202612280034';
import { dishSVG, SWEET_DEFS } from './sweetart.js?v=202612280034';
import { SEASON_SPRINKLES } from './sweetseason.js?v=202612280034';

const W = 360; const H = 370;
const O = '#6b4a3f';
const st = (w = 2) => `stroke="${O}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`;
const many = (n, fn) => Array.from({ length: n }, (_, i) => fn(i)).join('');
// Spots spread over the wall without lining up.
const spot = (i, h = 300) => [Math.round((i * 137.5 + 24) % W), Math.round((i * 89.3 + 18) % h)];
const table = (top, c, c2) => `<rect y="${top}" width="${W}" height="${H - top}" fill="${c}"/><path d="M0 ${top} H${W}" ${st(3)}/>${many(4, (i) => `<path d="M0 ${top + 24 + i * 26} H${W}" stroke="${c2}" stroke-width="2.4"/>`)}`;
const seasonBit = { winter: 'k-snow', spring: 'k-blos', summer: 'k-sea', fall: 'k-leaf' };
const seasonWall = { winter: ['#cfe3f6', '#eef6ff'], spring: ['#dff3e4', '#fff3f7'], summer: ['#aee0f5', '#fff6cf'], fall: ['#ffe3bd', '#fff3df'] };
const grad = (id, a, b) => `<defs><linearGradient id="${id}" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient></defs><rect width="${W}" height="${H}" fill="url(#${id})"/>`;
export const BACKDROPS = [
  { id: 'cafe', name: 'Café', art: () => `<rect width="${W}" height="${H}" fill="#ffeaf1"/>${many(10, (i) => `<rect x="${i * 40}" width="20" height="${H}" fill="#ffdbe6"/>`)}${many(9, (i) => `<path d="M${i * 40} 0 h40 v30 a20 16 0 0 1 -40 0Z" fill="${i % 2 ? '#fff' : '#ff9fbf'}" ${st()}/>`)}${table(228, '#e6b98a', '#c99763')}` },
  { id: 'picnic', name: 'Picnic', art: () => `${grad('spg', '#bfe6fa', '#eef9ff')}<path d="M0 166 Q90 116 190 156 T360 136 V400 H0Z" fill="#a9dc8a" ${st()}/>${[[40, 60], [250, 44], [150, 96]].map(([x, y]) => `<path d="M${x} ${y} q4 -18 22 -14 q12 -14 26 0 q18 -2 18 14Z" fill="#fff"/>`).join('')}<g ${st(0)}><rect y="206" width="${W}" height="164" fill="#fff"/>${many(9, (i) => `<rect x="${i * 44}" y="206" width="22" height="164" fill="#ff8fa3" opacity=".5"/>`)}${many(4, (i) => `<rect y="${206 + i * 44}" width="${W}" height="22" fill="#ff8fa3" opacity=".5"/>`)}</g><path d="M0 206 H${W}" ${st(2.4)}/>` },
  { id: 'bay', name: 'Seaside', art: () => `${grad('sps', '#ffd9b0', '#ffeef4')}<circle cx="284" cy="70" r="34" fill="#fff3b0"/><rect y="140" width="${W}" height="90" fill="#7fc9e6"/>${many(12, (i) => `<path d="M${(i * 71) % W} ${152 + ((i * 29) % 66)} q8 -6 16 0 q8 6 16 0" stroke="#fff" stroke-width="2.6" fill="none" opacity=".8" stroke-linecap="round"/>`)}<path d="M36 138 L50 82 L92 138Z M46 140 h46 l-8 14 h-30Z" fill="#fff" ${st()}/>${table(228, '#f3dcae', '#e2c48c')}` },
  { id: 'night', name: 'Starlight', art: () => `${grad('spn', '#3c3a78', '#8a6bb8')}${many(34, (i) => { const [x, y] = spot(i, 250); return `<circle cx="${x}" cy="${y}" r="${1.4 + (i % 3)}" fill="${i % 4 ? '#fff' : '#ffe08a'}"/>`; })}<path d="M0 26 Q90 74 180 34 T360 30" fill="none" stroke="#2b2850" stroke-width="3"/>${many(11, (i) => `<circle cx="${18 + i * 33}" cy="${Math.round(40 + 12 * Math.sin(i * 1.05 + 0.4))}" r="7" fill="${['#ffd45c', '#ff9fbf', '#9fe0ff'][i % 3]}" ${st(1.6)}/>`)}${table(228, '#8d6bb0', '#775699')}` },
  { id: 'season', name: '', art: () => { const k = hotelSeason(); return `${grad('spq', ...seasonWall[k])}${many(30, (i) => { const [x, y] = spot(i, 256); return `<g transform="translate(${x} ${y}) rotate(${(i * 47) % 360}) scale(${2 + (i % 3) * 0.6})">${SEASON_SPRINKLES[seasonBit[k]](i)}</g>`; })}${table(228, k === 'winter' ? '#f4f9ff' : '#e6b98a', k === 'winter' ? '#d5e4f2' : '#c99763')}`; } },
];
const cowIn = (svg, x, y, w) => svg.replace(/^\s*<svg([^>]*)>/, (_, a) => `<svg${a.replace(/\s(width|height|x|y|class|style)="[^"]*"/g, '')} x="${x}" y="${y}" width="${w}" height="${w * 1.12}">`);
// The whole scene as one picture. guests: drawings of the cows peeking in, left then right.
export function sceneSVG(d, backdrop, guests = []) {
  const flat = d.k === 'pizza' || d.k === 'cookie'; const B = BACKDROPS.find((b) => b.id === backdrop) || BACKDROPS[0];
  const [l, r] = guests; const cy = flat ? 66 : 156; const w = flat ? 104 : 118;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W * 2}" height="${H * 2}" viewBox="0 0 ${W} ${H}">${B.art()}${SWEET_DEFS.match(/<defs>[\s\S]*<\/defs>/)[0]}
    ${l ? cowIn(l, flat ? 18 : -4, cy, w) : ''}${r ? cowIn(r, W - w - (flat ? 18 : -4), cy, w) : ''}
    ${dishSVG(d, { done: true }).replace('<svg ', `<svg x="0" y="${flat ? 44 : 20}" width="${W}" height="336" `)}</svg>`;
}
async function sceneCanvas(d, backdrop, guests) {
  const img = await loadImg(`data:image/svg+xml;charset=utf-8,${encodeURIComponent(sceneSVG(d, backdrop, guests))}`);
  const c = document.createElement('canvas'); c.width = W * 2; c.height = H * 2; c.getContext('2d').drawImage(img, 0, 0, c.width, c.height); return c;
}

const look = { back: 'season', frame: 'sprinkle', filter: 'none', me: true, guest: true };
// item: the dish ({ n: name, d: dish }). cow: the customer it was made for, if there was one.
export function openDishPhoto(item, cow = null) {
  const who = () => [cow && look.guest ? cowSVG(cow, 'happy') : '', look.me ? myCowSVG('happy') : ''];
  const cap = [item.n, 'Sprinkle & Stack']; const place = HS[hotelSeason()].name;
  const chips = (list, key) => list.map((x) => `<button class="cam-chip ${look[key] === x.id ? 'on' : ''}" data-k="${key}" data-v="${x.id}">${esc(x.id === 'season' ? place : x.name)}</button>`).join('');
  const m = openModal(`<h2>📷 Say cheese!</h2><div class="sp-view"><canvas id="spView" aria-label="Your photo so far"></canvas></div><div id="spOpts"></div>
    <div class="btns"><button class="pill go" id="spSnap">Snap it</button><button class="pill" id="spClose">Not now</button></div>`);
  let turn = 0;
  const draw = async () => {
    const mine = ++turn; const c = frameUp(await sceneCanvas(item.d, look.back, who()), { ...look, caption: cap }); if (mine !== turn) return;
    const v = m.querySelector('#spView'); if (!v) return; v.width = c.width; v.height = c.height; v.getContext('2d').drawImage(c, 0, 0);
  };
  const opts = () => {
    m.querySelector('#spOpts').innerHTML = `<div class="sp-row"><b>Behind it</b>${chips(BACKDROPS, 'back')}</div><div class="sp-row"><b>Frame</b>${chips(FRAMES.filter((f) => f.id !== 'fest' || festivalNow()), 'frame')}</div><div class="sp-row"><b>Colours</b>${chips(FILTERS, 'filter')}</div>
      <div class="sp-row"><b>Who's in it</b><button class="cam-chip ${look.me ? 'on' : ''}" data-t="me">Me</button>${cow ? `<button class="cam-chip ${look.guest ? 'on' : ''}" data-t="guest">${esc(cow.name)}</button>` : ''}</div>`;
  };
  m.querySelector('#spOpts').onclick = (e) => { const b = e.target.closest('button'); if (!b) return; const row = b.closest('.sp-row'); const i = [...row.parentNode.children].indexOf(row); const x = row.scrollLeft; if (b.dataset.t) look[b.dataset.t] = !look[b.dataset.t]; else look[b.dataset.k] = b.dataset.v; play('tap'); opts(); m.querySelectorAll('.sp-row')[i].scrollLeft = x; draw(); };
  m.querySelector('#spClose').onclick = closeModal;
  m.querySelector('#spSnap').onclick = async (e) => {
    const b = e.currentTarget; if (b.disabled) return; b.disabled = true;
    try {
      const { photo, saved } = await finishPhoto(await sceneCanvas(item.d, look.back, who()), 'cafe', { ...look, caption: cap, name: item.n });
      play('yay'); confetti(24); viewPhoto(photo, closeModal, true);
      if (!saved) toast('This browser would not keep the photo, so save it to your phone now.', 4200);
    } catch { b.disabled = false; toast('That photo did not come out. Please try again.'); }
  };
  opts(); draw();
  m.querySelectorAll('.sp-row').forEach((r) => { const on = r.querySelector('.on'); if (on) r.scrollLeft = on.offsetLeft - r.offsetLeft - r.clientWidth / 2 + on.offsetWidth / 2; });
}
