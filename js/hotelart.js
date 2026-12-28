// Art for the Seaview hotel: the rooftop and its sign, room interiors (wallpaper, window, bed, comfy
// extras and the guest), the amenities floor, the lobby with its front desk, and the front garden
// running down to the beach. Same soft outlined pastel style as the rest of Buttercup Bay.
import { SWEET_MOTIFS } from './sweetprizes.js?v=202612280518';
import { starPath } from './bayart.js?v=202612280518';
import { itemOf, floorOf } from './hoteldecor.js?v=202612280518';

const O = '#6b4a3f';
const st = (w = 2) => `stroke="${O}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`;
export const inner = (svg) => svg.replace(/^<svg[^>]*>|<\/svg>$/g, '');
// Put a 100x112 cow picture into a box of an SVG.
export const cowAt = (cowSvg, x, y, w) => `<svg x="${x}" y="${y}" width="${w}" height="${w * 1.12}" viewBox="0 0 100 112" overflow="visible">${inner(cowSvg)}</svg>`;

// ---------- wallpaper ----------
const MOTIF = {
  ...SWEET_MOTIFS,
  plain: `<circle cx="6" cy="6" r="1" fill="#e9dccb"/>`,
  beach: `<path d="M6 9 q-4 0 -4 -4 q2 -2 4 -2 q2 0 4 2 q0 4 -4 4Z" fill="#fff" stroke="#9ccbe4" stroke-width=".8"/>`,
  rose: `<circle cx="6" cy="6" r="2.6" fill="#ff9fbf"/><circle cx="6" cy="6" r="1.1" fill="#e8749b"/><path d="M8 8 l2 2" stroke="#8fd16f" stroke-width="1"/>`,
  starry: `<path d="${starPath(6, 6, 2.4)}" fill="#ffe08a"/><circle cx="1.5" cy="10" r=".6" fill="#fff"/>`,
  cottage: `<circle cx="6" cy="6" r="1.2" fill="#ffd36e"/>${[0, 72, 144, 216, 288].map((a) => `<circle cx="${6 + 2.3 * Math.cos(a * Math.PI / 180)}" cy="${6 + 2.3 * Math.sin(a * Math.PI / 180)}" r="1.1" fill="#fff"/>`).join('')}`,
  candy: `<rect x="0" y="0" width="4" height="12" fill="#ffc2dc"/><rect x="7" y="0" width="1.5" height="12" fill="#bfe3f7"/>`,
  mermaid: `<path d="M0 8 q3 -4 6 0 q3 -4 6 0" fill="none" stroke="#7fcfc1" stroke-width="1"/><circle cx="9" cy="3" r=".8" fill="#fff"/>`,
  jungle: `<path d="M3 10 q0 -7 6 -8 q0 7 -6 8Z" fill="#9fcf7a" stroke="#6fa856" stroke-width=".6"/>`,
  ginger: `<path d="M6 9 c-3 -2 -4 -4 -2 -5 c1 0 2 1 2 1 c0 0 1 -1 2 -1 c2 1 1 3 -2 5Z" fill="#ff8fa3"/><circle cx="1.5" cy="2" r=".9" fill="#fff"/>`,
  blossom: `<g fill="#ffb3cf">${[0, 72, 144, 216, 288].map((a) => `<circle cx="${6 + 2 * Math.cos(a * Math.PI / 180)}" cy="${6 + 2 * Math.sin(a * Math.PI / 180)}" r="1.5"/>`).join('')}</g><circle cx="6" cy="6" r=".9" fill="#ff6f91"/><circle cx="11" cy="1" r=".7" fill="#ffc9dc"/>`,
  sunny: `<circle cx="6" cy="6" r="2" fill="#ffd36e"/><path d="M6 1.5 v1.5 M6 9 v1.5 M1.5 6 h1.5 M9 6 h1.5" stroke="#ffc04d" stroke-width=".8"/><path d="M0 11.5 q3 -1.4 6 0 q3 1.4 6 0" stroke="#7fd0e8" stroke-width=".8" fill="none"/>`,
  maple: `<path d="M6 2 l1 2.4 l2.4 -.8 l-.9 2.4 l2 1 l-2.6 .8 l.4 2 l-2.3 -1 l-2.3 1 l.4 -2 l-2.6 -.8 l2 -1 l-.9 -2.4 l2.4 .8Z" fill="#e8875a"/><path d="M6 8 v3" stroke="#b4835a" stroke-width=".6"/>`,
  chalet: `<path d="M6 2.5 v7 M3 4.2 l6 3.6 M9 4.2 l-6 3.6" stroke="#a9c3e0" stroke-width=".8" stroke-linecap="round"/><circle cx="1" cy="11" r=".6" fill="#e05a6a"/>`,
  galaxy: `<circle cx="4" cy="5" r="1.8" fill="#ffb3d1"/><path d="M1.4 5.6 q2.6 -1.6 5.2 -1.2" stroke="#ffe08a" stroke-width=".7" fill="none"/><circle cx="10" cy="10" r=".6" fill="#fff"/><circle cx="9" cy="2" r=".5" fill="#fff"/>`,
};
const pattern = (T) => `<defs><pattern id="svp-${T.id}" width="12" height="12" patternUnits="userSpaceOnUse"><rect width="12" height="12" fill="${T.wall}"/>${MOTIF[T.id] || ''}</pattern></defs>`;

// ---------- light and shade ----------
// Soft light and shade shared by every room: walls that darken towards the floor and into the corners, a
// floor that is darker where it meets the wall, a gentle vignette, and the soft shadow under furniture.
const INK = '#5a3a30';
const stops = (color, list) => list.map(([at, o]) => `<stop offset="${at}" stop-color="${color}" stop-opacity="${o}"/>`).join('');
const down = 'x1="0" y1="0" x2="0" y2="1"';
const SHADE_DEFS = `<linearGradient id="svs-wall" ${down}>${stops(INK, [[0, .1], [.12, 0], [.55, 0], [1, .15]])}</linearGradient>`
  + `<linearGradient id="svs-corner">${stops(INK, [[0, .16], [.13, 0], [.87, 0], [1, .16]])}</linearGradient>`
  + `<linearGradient id="svs-left">${stops(INK, [[0, .1], [1, .24]])}</linearGradient><linearGradient id="svs-right">${stops(INK, [[0, .2], [1, .06]])}</linearGradient>`
  + `<linearGradient id="svs-floor" ${down}>${stops(INK, [[0, .24], [.3, .05], [1, 0]])}</linearGradient>`
  + `<linearGradient id="svs-sun" ${down}>${stops('#fff6cf', [[0, .5], [1, .1]])}</linearGradient>`
  + `<radialGradient id="svs-edge" cx=".5" cy=".45" r=".75">${stops(INK, [[.6, 0], [1, .2]])}</radialGradient>`
  + `<radialGradient id="svs-glow">${stops('#fff8d8', [[0, .7], [1, 0]])}</radialGradient>`
  + `<radialGradient id="svs-drop">${stops(INK, [[0, .42], [.55, .26], [1, 0]])}</radialGradient>`;
// Half the width of each piece where it stands on the floor, so its shadow fits it.
const FOOT = { armchair: 12, sofa: 20, beanbag: 11, throne: 9, deckchair: 8, sidetable: 6, desk: 12, teatable: 5, vanity: 9, bookcase: 9, wardrobe: 11, plant: 5, palm: 5, cactus: 4, vase: 4, blossomtree: 6, lamp: 5, candles: 6, lavalamp: 4, shelllamp: 4, teddy: 8, tv: 9, piano: 13, gramophone: 6, telescope: 7, globe: 5, surfboard: 4, aquarium: 12, easel: 7, cattower: 8, 'sw-pouf': 13, 'sw-gelato': 6, 'sw-tower': 6 };
// Framed things on the wall cast a small shadow on it: [half width, top, bottom, corner radius].
const HUNG = { painting: [10, -15, 1, 1], portrait: [9, -20, 2, 11], mirror: [7, -20, 0, 9], clock: [6, -15, -6, 1], starmap: [10, -17, 1, 1] };
// A soft shadow on the floor under something w wide each side of x, falling a little towards you.
const floorShadow = (x, y, w, k = 1) => `<ellipse cx="${x.toFixed(1)}" cy="${(y + 0.7 * k).toFixed(1)}" rx="${(w * 1.22 + 1.5 * k).toFixed(1)}" ry="${(3.4 * k).toFixed(1)}" fill="url(#svs-drop)" pointer-events="none"/>`;
const footOf = (it) => (FOOT[it.id] || 10) * (it.s || 1);

// ---------- room parts ----------
// What the window looks out on, by season: blossom, summer green, golden leaves or snow.
const GROUND = { spring: '#b5e39c', summer: '#a9dc8a', fall: '#e9b86a', winter: '#f4f8fc' };
const CROWN = { spring: '#ffb3cf', summer: '#7fc96a', fall: '#f2994a', winter: '#ffffff' };
const SEA_C = { spring: '#8fd0f0', summer: '#6fc6ee', fall: '#7fb8d8', winter: '#9cc3dd' };
function windowArt(x, y, w, h, sea, night, T, season = 'summer') {
  const sky = night ? '#3c4a8a' : season === 'winter' ? '#e6eef8' : season === 'fall' ? '#fff0d6' : '#dff3ff';
  const view = sea
    ? `<rect x="${x}" y="${y + h * 0.55}" width="${w}" height="${h * 0.45}" fill="${night ? '#2f5a8a' : SEA_C[season]}"/><path d="M${x + 3} ${y + h * 0.7} q3 -2 6 0 M${x + w - 12} ${y + h * 0.82} q3 -2 6 0" stroke="#fff" stroke-width="1" fill="none" opacity=".8"/>${night ? '' : `<path d="M${x + w * 0.62} ${y + h * 0.55} l3 -5 l3 5Z" fill="#fff" stroke="${O}" stroke-width=".7"/>`}`
    : `<path d="M${x} ${y + h * 0.65} q${w * 0.3} -${h * 0.25} ${w * 0.55} -${h * 0.05} q${w * 0.25} -${h * 0.2} ${w * 0.45} 0 V${y + h} H${x}Z" fill="${night ? '#3f6b4a' : GROUND[season]}"/><path d="M${x + w * 0.22} ${y + h} v-${h * 0.3}" stroke="#8a5a3a" stroke-width="1.4"/><circle cx="${x + w * 0.22}" cy="${y + h * 0.58}" r="${h * 0.2}" fill="${night ? '#55705a' : CROWN[season]}" stroke="${O}" stroke-width=".6"/>`;
  const orb = night ? `<circle cx="${x + w * 0.25}" cy="${y + h * 0.28}" r="2.6" fill="#fff3b0"/><circle cx="${x + w * 0.7}" cy="${y + h * 0.2}" r=".7" fill="#fff"/><circle cx="${x + w * 0.85}" cy="${y + h * 0.4}" r=".6" fill="#fff"/>` : season === 'winter' ? '' : `<circle cx="${x + w * 0.78}" cy="${y + h * 0.26}" r="3" fill="#ffe08a"/>`;
  const flakes = season === 'winter' ? [[0.2, 0.2], [0.5, 0.35], [0.75, 0.15], [0.62, 0.5], [0.35, 0.5]].map(([a, b]) => `<circle cx="${x + w * a}" cy="${y + h * b}" r=".8" fill="#fff" stroke="#b9cbe0" stroke-width=".3"/>`).join('')
    : season === 'spring' ? [[0.4, 0.25], [0.7, 0.4]].map(([a, b]) => `<ellipse cx="${x + w * a}" cy="${y + h * b}" rx="1" ry=".6" fill="#ff9fbf"/>`).join('')
    : season === 'fall' ? [[0.45, 0.3], [0.68, 0.45]].map(([a, b]) => `<ellipse cx="${x + w * a}" cy="${y + h * b}" rx="1.1" ry=".7" fill="#e8733a"/>`).join('') : '';
  const curtain = CURT.color || T.bed;
  const glass = `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="3" fill="${sky}"/>${orb}${view}${flakes}<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="3" fill="none" ${st(1.6)}/><path d="M${x + w / 2} ${y} V${y + h}" stroke="#fff" stroke-width="1.4"/>`;
  const rail = `<rect x="${x - 5}" y="${y - 4}" width="${w + 10}" height="3" rx="1.5" fill="#b4835a" ${st(1)}/>`;
  switch (CURT.id) {
    case 'none': return glass + `<rect x="${x - 2}" y="${y + h - 1}" width="${w + 4}" height="3" rx="1" fill="#fffdf9" ${st(.9)}/>`;
    case 'tied': return glass + `<path d="M${x - 4} ${y - 2} h${w * 0.3} q-${w * 0.18} ${h * 0.35} -${w * 0.24} ${h * 0.55} q2 ${h * 0.25} -1 ${h * 0.48} h-5 q-2 -${h * 0.5} 0 -${h + 3}Z" fill="${curtain}" ${st(1.1)}/><path d="M${x + w + 4} ${y - 2} h-${w * 0.3} q${w * 0.18} ${h * 0.35} ${w * 0.24} ${h * 0.55} q-2 ${h * 0.25} 1 ${h * 0.48} h5 q2 -${h * 0.5} 0 -${h + 3}Z" fill="${curtain}" ${st(1.1)}/><circle cx="${x + 1}" cy="${y + h * 0.55}" r="1.8" fill="#ffd36e" ${st(.7)}/><circle cx="${x + w - 1}" cy="${y + h * 0.55}" r="1.8" fill="#ffd36e" ${st(.7)}/>` + rail;
    case 'blinds': return glass + `<rect x="${x}" y="${y}" width="${w}" height="${h * 0.42}" fill="${curtain}" ${st(1)}/>${[1, 2, 3, 4].map((i) => `<path d="M${x} ${y + h * 0.42 * i / 5} h${w}" stroke="${O}" stroke-width=".5" opacity=".6"/>`).join('')}<path d="M${x + w * 0.8} ${y + h * 0.42} v${h * 0.3}" stroke="${O}" stroke-width=".5"/><circle cx="${x + w * 0.8}" cy="${y + h * 0.75}" r="1" fill="${O}"/>` + rail;
    case 'shutters': return glass + [x - w * 0.42 - 1, x + w + 1].map((sx) => `<rect x="${sx}" y="${y}" width="${w * 0.42}" height="${h}" rx="1.5" fill="${curtain}" ${st(1)}/>${[1, 2, 3, 4, 5].map((i) => `<path d="M${sx + 2} ${y + h * i / 6} h${w * 0.42 - 4}" stroke="${O}" stroke-width=".6" opacity=".5"/>`).join('')}`).join('');
    default: return glass
      + `<path d="M${x - 3} ${y - 2} q4 ${h * 0.5} 0 ${h + 3} h5 q-2 -${h * 0.6} 2 -${h + 3}Z" fill="${curtain}" ${st(1.1)}/><path d="M${x + w + 3} ${y - 2} q-4 ${h * 0.5} 0 ${h + 3} h-5 q2 -${h * 0.6} -2 -${h + 3}Z" fill="${curtain}" ${st(1.1)}/>` + rail;
  }
}
// What roomArt is drawing with just now: the curtains and the bed frame (set for one room at a time).
let CURT = {}; let FRAME = 'wood';
const POST = { wood: '#b4835a', white: '#fffdf9', canopy: '#e8b94f', velvet: '#8a5a3a', cloud: '#e9e2ff', driftwood: '#cdb89c', leafy: '#9a7a52', racecar: '#e86a6a' };
// The head of the bed (on the left) in each frame style.
function headboard(x, y, w, T) {
  const c = POST[FRAME] || POST.wood; const foot = y + 16;
  switch (FRAME) {
    case 'white': return `<rect x="${x - 1.5}" y="${y - 13}" width="4" height="${foot - y + 13}" rx="1.8" fill="${c}" ${st(1.1)}/><path d="M${x - 1.5} ${y - 7} h4 M${x - 1.5} ${y - 4.5} h4" ${st(.6)}/><circle cx="${x + .5}" cy="${y - 15}" r="2" fill="#ffd36e" ${st(.8)}/>`;
    case 'canopy': return `<path d="M${x - 1} ${foot} V${y - 30} M${x + w} ${foot} V${y - 30}" stroke="${c}" stroke-width="2.4"/><path d="M${x - 4} ${y - 31} H${x + w + 3}" stroke="${c}" stroke-width="3"/><path d="M${x - 3} ${y - 30} q${w / 2 + 2} 10 ${w + 5} 0 v4 q-${w / 2 + 2} 8 -${w + 5} 0Z" fill="${T.bed}" ${st(.9)}/><path d="M${x - 2} ${y - 27} q-3 14 1 24 l3 -1 q-2 -12 1 -23Z M${x + w + 1} ${y - 27} q3 14 -1 24 l-3 -1 q2 -12 -1 -23Z" fill="#fffdf9" ${st(.7)} opacity=".95"/><rect x="${x - 2}" y="${y - 12}" width="5" height="${foot - y + 12}" rx="2" fill="${c}" ${st(1.1)}/>`;
    case 'velvet': return `<path d="M${x - 4} ${foot} V${y - 14} q0 -6 6 -6 q4 0 4 6 V${foot}Z" fill="${T.bed}" ${st(1.2)}/><path d="M${x - 4} ${foot} V${y - 14} q0 -6 6 -6 q4 0 4 6 V${foot}Z" fill="#000" opacity=".12"/>${[y - 13, y - 7, y - 1].map((yy) => `<circle cx="${x + 1}" cy="${yy}" r=".9" fill="#ffd36e"/>`).join('')}`;
    case 'cloud': return `<path d="M${x - 2} ${foot} V${y - 6} q-5 -2 -2 -7 q-2 -6 4 -7 q4 -4 7 1 q4 3 0 7 q2 4 -2 6 V${foot}Z" fill="${c}" ${st(1.1)}/><path d="${starPath(x + 1, y - 10, 2.2)}" fill="#ffe08a"/>`;
    case 'driftwood': return `<path d="M${x - 3} ${foot} q-1 -14 1 -${foot - y + 14} q3 -2 5 0 q2 14 0 ${foot - y + 14}Z" fill="${c}" ${st(1.1)}/><path d="M${x - 1} ${y - 8} q1 2 2 0 M${x} ${y + 2} q1 2 2 0" stroke="${O}" stroke-width=".6" fill="none"/><path d="M${x + 2} ${y - 13} q4 -3 5 -1" stroke="#7fb8d8" stroke-width="1.2" fill="none"/>`;
    case 'leafy': return `<rect x="${x - 2}" y="${y - 12}" width="5" height="${foot - y + 12}" rx="2" fill="${c}" ${st(1.1)}/><path d="M${x} ${y - 12} q${w * 0.4} -16 ${w * 0.9} -6" stroke="#6fa856" stroke-width="1.4" fill="none"/>${[0.1, 0.3, 0.5, 0.7, 0.88].map((t, i) => { const lx = x + w * 0.9 * t; const ly = y - 12 - Math.sin(t * Math.PI) * 8; return `<path d="M${lx} ${ly} q${i % 2 ? 3 : -3} -4 0 -6 q${i % 2 ? -3 : 3} 2 0 6Z" fill="#9fcf7a" stroke="#6fa856" stroke-width=".5"/>`; }).join('')}<circle cx="${x + w * 0.45}" cy="${y - 19}" r="1.4" fill="#ffb3cf"/>`;
    case 'racecar': return `<path d="M${x - 4} ${foot - 2} V${y + 2} q0 -6 6 -8 h4 V${foot - 2}Z" fill="${c}" ${st(1.1)}/><path d="M${x - 1} ${y - 2} h4" stroke="#fff" stroke-width="1.6"/>`;
    default: return `<rect x="${x - 2}" y="${y - 12}" width="5" height="${foot - y + 12}" rx="2" fill="${c}" ${st(1.2)}/>`;
  }
}
function bed(x, w, T, y = 46) {
  const post = POST[FRAME] || POST.wood;
  const car = FRAME === 'racecar' ? `<rect x="${x - 1}" y="${y + 5}" width="${w + 3}" height="9" rx="3" fill="${post}" ${st(1.2)}/><path d="M${x + w * 0.3} ${y + 9.5} h${w * 0.4}" stroke="#fff" stroke-width="1.6" stroke-dasharray="3 2"/><circle cx="${x + w * 0.18}" cy="${62 - 2}" r="4" fill="#4a4a5a" ${st(1)}/><circle cx="${x + w * 0.82}" cy="${62 - 2}" r="4" fill="#4a4a5a" ${st(1)}/><circle cx="${x + w * 0.18}" cy="${60}" r="1.4" fill="#ddd"/><circle cx="${x + w * 0.82}" cy="${60}" r="1.4" fill="#ddd"/>` : '';
  const footpost = FRAME === 'racecar' ? `<path d="M${x + w - 2} ${y + 5} l5 -5 h3 l-2 5Z" fill="#ffe08a" ${st(.8)}/>` : FRAME === 'canopy' ? '' : `<rect x="${x + w - 3}" y="${y + 6}" width="4" height="${62 - y - 6}" rx="1.5" fill="${post}" ${st(1)}/>`;
  if (FRAME !== 'wood') return headboard(x, y, w, T) + `<rect x="${x}" y="${y}" width="${w}" height="11" rx="3" fill="#fff" ${st(1.4)}/><rect x="${x + w * 0.32}" y="${y - 1}" width="${w * 0.68}" height="12" rx="3" fill="${T.bed}" ${st(1.4)}/><path d="M${x + w * 0.32} ${y + 3} H${x + w}" stroke="#fff" stroke-width="1.3" opacity=".8"/><rect x="${x + 2}" y="${y - 6}" width="${w * 0.26}" height="7" rx="3" fill="#fff" ${st(1.2)}/>` + footpost + car;
  return `<rect x="${x - 2}" y="${y - 12}" width="5" height="${62 - y + 12}" rx="2" fill="#b4835a" ${st(1.2)}/><rect x="${x}" y="${y}" width="${w}" height="11" rx="3" fill="#fff" ${st(1.4)}/><rect x="${x + w * 0.32}" y="${y - 1}" width="${w * 0.68}" height="12" rx="3" fill="${T.bed}" ${st(1.4)}/><path d="M${x + w * 0.32} ${y + 3} H${x + w}" stroke="#fff" stroke-width="1.3" opacity=".8"/><rect x="${x + 2}" y="${y - 6}" width="${w * 0.26}" height="7" rx="3" fill="#fff" ${st(1.2)}/><rect x="${x + w - 3}" y="${y + 6}" width="4" height="${62 - y - 6}" rx="1.5" fill="#b4835a" ${st(1)}/>`;
}
// Where the guest sits on each kind of room's bed: [x, y, width] of the cow box.
const SEAT = { single: [38, 23, 30], twin: [18, 24, 28], family: [14, 22, 30], suite: [52, 22, 30], honey: [40, 21, 30], pent: [42, 21, 30] };
function beds(type, T) {
  switch (type) {
    case 'twin': return bed(10, 34, T) + bed(56, 34, T) + `<rect x="46" y="48" width="8" height="14" rx="1.5" fill="#d9a77a" ${st(1)}/>`;
    case 'family': return bed(8, 44, T) + `<rect x="60" y="30" width="32" height="32" rx="2" fill="none" ${st(1.3)}/>` + bed(62, 28, T, 52) + `<rect x="62" y="34" width="28" height="9" rx="2" fill="${T.bed}" ${st(1.1)}/><path d="M60 44 H92" ${st(1.1)}/>`;
    case 'suite': return bed(40, 52, T) + `<g transform="translate(21 60) scale(.88)">${itemOf('sofa').art(0, 0, T.bed)}</g>`;
    case 'honey': return bed(26, 54, T) + `<path d="M53 20 C46 13 41 20 53 27 C65 20 60 13 53 20Z" fill="#ff8fb1" ${st(1.1)}/><path d="M20 30 q33 -12 66 0" fill="none" stroke="#ffc9dc" stroke-width="2.5"/>${[30, 46, 62, 78].map((x) => `<circle cx="${x}" cy="${28 - Math.sin((x - 20) / 66 * Math.PI) * 6}" r="1.6" fill="#ffd36e"/>`).join('')}`;
    case 'pent': return `<path d="M22 32 Q53 16 84 32" fill="none" stroke="#ffd36e" stroke-width="3"/><path d="M24 32 V62 M82 32 V62" stroke="#e8b94f" stroke-width="2.2"/>` + bed(26, 58, T) + `<rect x="88" y="44" width="9" height="18" rx="2" fill="#ffd36e" ${st(1.1)}/><circle cx="92.5" cy="40" r="3.5" fill="#fff3b0" ${st(1)}/>`;
    default: return bed(30, 44, T);
  }
}
// A door on the left wall, drawn in perspective (only in the designer's big view).
function doorArt(L, Tp, B, H) {
  const top = (x) => Tp * x / L; const bot = (x) => H + (B - H) * x / L;
  const f = (n) => n.toFixed(1);
  // a point on the wall: x across it, and h up from the floor (0 to 1)
  const at = (x, h) => `${f(x)} ${f(bot(x) - (bot(x) - top(x)) * h)}`;
  const quad = (a, b, h0, h1) => `M${at(a, h0)} L${at(a, h1)} L${at(b, h1)} L${at(b, h0)}Z`;
  const a = L * 0.3; const b = L * 0.8; const w = b - a; const top1 = 0.66;
  const panel = (h0, h1) => `<path d="${quad(a + w * 0.2, b - w * 0.2, h0, h1)}" fill="#c98b5a" stroke="${O}" stroke-width=".5" opacity=".8"/>`;
  return `<g pointer-events="none"><path d="${quad(a - 1.2, b + 1, 0, top1 + 0.025)}" fill="#fffdf9" ${st(.8)}/><path d="${quad(a, b, 0, top1)}" fill="#d9a77a" ${st(.9)}/>${panel(0.36, 0.6)}${panel(0.06, 0.27)}<circle cx="${f(b - w * 0.12)}" cy="${f(bot(b) - (bot(b) - top(b)) * 0.31)}" r=".9" fill="#ffd36e" ${st(.4)}/></g>`;
}
// Bunk beds: two mattresses stacked with a ladder up the side (x = left post, w = mattress width).
function bunk(x, w, T) {
  const post = POST[FRAME] || POST.wood;
  const mat = (y) => `<rect x="${x}" y="${y}" width="${w}" height="9" rx="3" fill="#fff" ${st(1.3)}/><rect x="${x + w * 0.32}" y="${y - 1}" width="${w * 0.68}" height="10" rx="3" fill="${T.bed}" ${st(1.3)}/><path d="M${x + w * 0.32} ${y + 3} H${x + w}" stroke="#fff" stroke-width="1.2" opacity=".8"/><rect x="${x + 2}" y="${y - 5}" width="${w * 0.26}" height="6" rx="3" fill="#fff" ${st(1.1)}/>`;
  return `<rect x="${x - 3}" y="14" width="5" height="48" rx="2" fill="${post}" ${st(1.2)}/><rect x="${x + w - 2}" y="14" width="5" height="48" rx="2" fill="${post}" ${st(1.2)}/>`
    + `<rect x="${x - 1}" y="35" width="${w + 2}" height="4" rx="1.5" fill="${post}" ${st(1.1)}/><rect x="${x - 1}" y="55" width="${w + 2}" height="4" rx="1.5" fill="${post}" ${st(1.1)}/>`
    + mat(26) + mat(46) + `<path d="M${x - 2} 22 h${w + 3}" stroke="${post}" stroke-width="2.4"/><path d="M${x - 2} 22 h${w + 3}" stroke="${O}" stroke-width=".6" fill="none"/>`
    + `<path d="M${x + w + 4} 24 V62 M${x + w + 10} 24 V62" ${st(1.2)}/>${[30, 37, 44, 51, 58].map((y) => `<path d="M${x + w + 4} ${y} h6" ${st(1)}/>`).join('')}`;
}
// How the beds fit in a room: the usual layout, one cosy single bed, or bunk beds; at the left, middle
// or right of the room, or slid along the wall by a number. Gives the drawing, where the guests sit, and the span it takes up.
export function bedLayout(type, lay, at, T) {
  let svg; let x0; let x1; let seat; let seat2 = null;
  if (lay === 'bunk') { svg = bunk(36, 32, T); x0 = 33; x1 = 78; seat = [40, 26, 25]; seat2 = [50, 6, 21]; }
  else if (lay === 'single') { svg = bed(42, 30, T); x0 = 40; x1 = 73; seat = [44, 24, 26]; }
  else {
    svg = beds(type, T); seat = SEAT[type] || SEAT.single;
    [x0, x1] = { single: [28, 74], twin: [8, 90], family: [6, 92], suite: [4, 92], honey: [24, 80], pent: [22, 97] }[type] || [28, 74];
  }
  const dx = typeof at === 'number' ? Math.max(4 - x0, Math.min(96 - x1, at)) : at === 'left' ? 4 - x0 : at === 'right' ? 96 - x1 : at === 'middle' ? 50 - (x0 + x1) / 2 : 0;
  if (dx) { svg = `<g transform="translate(${dx} 0)">${svg}</g>`; seat = [seat[0] + dx, seat[1], seat[2]]; if (seat2) seat2 = [seat2[0] + dx, seat2[1], seat2[2]]; }
  return { svg, seat, seat2, dx, x0: x0 + dx, x1: x1 + dx };
}
export const BED_LAYOUTS = { one: [['', 'Big bed'], ['single', 'Cosy single']], two: [['', 'Two beds'], ['bunk', 'Bunk beds']] };
export const bedLayoutsFor = (type) => (type === 'family' ? [['', 'Bed & bunk'], ['bunk', 'Bunk beds']] : type === 'twin' ? BED_LAYOUTS.two : BED_LAYOUTS.one);
// Comfy extras: 1 a fluffy rug, 2 a reading lamp and books, 3 a minibar and fresh flowers.
// The rug lies on the floor in front of the back wall, so it is drawn on its own (rugArt).
function comfort(lv, type, T, night, lit) {
  let g = '';
  const side = type === 'twin' || type === 'family' || type === 'suite' ? 97 : 8;
  if (lv >= 2) {
    const lx = side === 97 ? 92 : 3;
    g += `${lit ? `<circle cx="${lx + 5}" cy="36" r="14" fill="#fff3b0" opacity="${night ? '.55' : '.25'}"/>` : ''}<path d="M${lx + 5} 40 V61" ${st(1.2)}/><path d="M${lx} 40 L${lx + 2} 32 H${lx + 8} L${lx + 10} 40Z" fill="${lit ? '#fff3b0' : '#ffe9c4'}" ${st(1.1)}/><rect x="${lx + 1}" y="60" width="8" height="2.5" rx="1" fill="${O}"/>`;
    g += `<rect x="${side === 97 ? 70 : 6}" y="6" width="24" height="4" rx="1" fill="#b4835a" ${st(1)}/>${['#f48fb1', '#9fd8c4', '#ffd36e', '#a9c8f5', '#c6a8f0'].map((c, i) => `<rect x="${(side === 97 ? 72 : 8) + i * 4}" y="${-1 + (i % 2)}" width="3.4" height="${7 - (i % 2)}" fill="${c}" stroke="${O}" stroke-width=".6"/>`).join('')}`;
  }
  if (lv >= 3) {
    const mx = side === 97 ? 4 : 84;
    g += `<rect x="${mx}" y="50" width="12" height="12" rx="2" fill="#fffdf9" ${st(1.1)}/><circle cx="${mx + 9.5}" cy="56" r=".9" fill="${O}"/><rect x="${mx + 2}" y="45" width="2.5" height="5" rx="1" fill="#9fd8c4" stroke="${O}" stroke-width=".7"/><rect x="${mx + 6}" y="44" width="2.5" height="6" rx="1" fill="#ff9fbf" stroke="${O}" stroke-width=".7"/>`;
    g += `<path d="M${side === 97 ? 28 : 70} 10 q4 6 0 10 h6 q-4 -4 0 -10Z" fill="#cfe9f7" ${st(1)}/>${['#ff8fb1', '#ffd36e', '#c6a8f0'].map((c, i) => `<circle cx="${(side === 97 ? 29 : 71) + i * 2.4}" cy="${8 - (i % 2)}" r="2" fill="${c}" stroke="${O}" stroke-width=".7"/>`).join('')}`;
  }
  return g;
}
const rugArt = (T, B, H) => `<ellipse cx="50" cy="${(B + H) / 2 + 2}" rx="31" ry="7" fill="${INK}" opacity=".13"/><ellipse cx="50" cy="${(B + H) / 2 + 1}" rx="30" ry="6.5" fill="${T.bed}" opacity=".8" ${st(1.1)}/><ellipse cx="50" cy="${(B + H) / 2 + 1}" rx="22" ry="4.2" fill="none" stroke="#fff" stroke-width="1" stroke-dasharray="2 2"/>`;
// A little seasonal touch in every room: tulips, a beach ball, a pumpkin, or fairy lights.
function seasonTouch(season, L, R, Tp, B) {
  const fy = B + 9;
  switch (season) {
    case 'spring': return `<path d="M${R - 4} ${fy + 6} l-3 -7 h8Z" fill="#ff9f80" ${st(.9)}/>${[-2, 1, 4].map((d, i) => `<path d="M${R - 4 + d * 0.8} ${fy - 1} v-4" stroke="#6fa856" stroke-width=".9"/><ellipse cx="${R - 4 + d}" cy="${fy - 6}" rx="1.7" ry="2.2" fill="${['#ff6f91', '#ffd36e', '#c6a8f0'][i]}" stroke="${O}" stroke-width=".5"/>`).join('')}`;
    case 'summer': return `<circle cx="${R - 3}" cy="${fy + 1}" r="5" fill="#fff" ${st(.9)}/><path d="M${R - 8} ${fy + 1} q5 -3 10 0" fill="#ff8fb1"/><path d="M${R - 3} ${fy - 4} q-3 5 0 10" fill="none" stroke="#7fd0e8" stroke-width="1.6"/><circle cx="${R - 3}" cy="${fy + 1}" r="5" fill="none" ${st(.9)}/>`;
    case 'fall': return `<ellipse cx="${R - 4}" cy="${fy + 2}" rx="5.5" ry="4.2" fill="#f2994a" ${st(.9)}/><path d="M${R - 4} ${fy - 2} v4 M${R - 7} ${fy - 1} q-1 3 0 6 M${R - 1} ${fy - 1} q1 3 0 6" stroke="${O}" stroke-width=".6" fill="none"/><path d="M${R - 4} ${fy - 2} q1 -3 3 -3" stroke="#6fa856" stroke-width="1.1" fill="none"/><path d="M${L + 6} ${fy + 4} l2 -2 l2 2 l-2 1Z" fill="#e8733a"/>`;
    case 'winter': return `<path d="M${L + 2} ${Tp + 3} Q50 ${Tp + 9} ${R - 2} ${Tp + 3}" fill="none" stroke="${O}" stroke-width=".6"/>${Array.from({ length: 9 }, (_, i) => { const t = (i + 0.5) / 9; const x = L + 2 + t * (R - L - 4); const y = Tp + 3 + Math.sin(t * Math.PI) * 4.6; return `<circle class="sv-twinkle" style="animation-delay:${(i % 3) * 0.4}s" cx="${x.toFixed(1)}" cy="${(y + 1.4).toFixed(1)}" r="1.3" fill="${['#ff6f91', '#ffd36e', '#7fd0e8', '#8fd16f'][i % 4]}"/>`; }).join('')}`;
    default: return '';
  }
}
// A seasonal job on a balcony room: a dry window box (spring) or a heap of snow (winter), in the front.
function jobArt(season, done) {
  if (season === 'spring') return `<rect x="30" y="69" width="40" height="7" rx="2" fill="#c98b5a" ${st(1)}/>${done ? [34, 40, 46, 52, 58, 64].map((x, i) => `<path d="M${x} 69 v-4" stroke="#6fa856" stroke-width="1"/><ellipse cx="${x}" cy="${64}" rx="2" ry="2.6" fill="${['#ff6f91', '#ffd36e', '#c6a8f0'][i % 3]}" stroke="${O}" stroke-width=".5"/>`).join('') : [36, 48, 60].map((x) => `<path d="M${x} 69 q-1 -3 -4 -4 M${x} 69 q1 -3 4 -3" stroke="#b49a6a" stroke-width="1" fill="none"/>`).join('')}`;
  if (season === 'winter' && !done) return `<path d="M8 78 q6 -10 16 -6 q8 -8 18 -2 q10 -6 18 2 q10 -6 18 0 q8 -2 14 6Z" fill="#fff" stroke="#b9cbe0" stroke-width="1"/>`;
  return '';
}

// A room seen in 3D, like a dollhouse with its front wall taken off: a back wall, two side walls, a
// ceiling and a floor. vx and vy (-1 to 1) are where you stand: rooms up high show more ceiling, rooms
// to your left show more of their left wall.
// o: { type, sea, night, comfort, guest (cow svg or ''), sleeping, dirty, season, vx, vy, job: 0|1|2 }
// H is how tall the drawing is, L and T where the back wall starts, and K how big that wall is drawn.
export const WIDE = { L: 14, T: 6, K: 0.72, H: 88 };
const TILE = { L: 8, T: 7, K: 0.84, H: 92 };
// Pieces are saved on the designer's own grid. DEEP is how far its floor runs in front of the back wall
// (y 62 to 114), and SPREAD how much wider the floor gets on each side by then.
export const DEEP = 52; export const SPREAD = WIDE.L / WIDE.K;
// Where a piece on the floor goes in a view: the same spot on the floor however near the back wall is.
export function floorSpot(it, V = WIDE, L = V.L, Tp = V.T) {
  const R = L + 100 * V.K; const B = Tp + 62 * V.K; const t = Math.max(0, (it.y - 62) / DEEP);
  const l = L * (1 - t); const r = R + (100 - R) * t;
  return { x: l + (it.x + SPREAD * t) / (100 + 2 * SPREAD * t) * (r - l), y: B + t * (V.H - B), k: V.K * (r - l) / (R - L) };
}
export function roomArt(o, THEME) {
  const T = THEME;
  const lit = !!o.guest;
  const sx = (o.vx || 0) * 5; const sy = (o.vy || 0) * 4;
  // the designer uses a wide view: the back wall further away, so there's more floor to fill
  const W0 = o.wide ? WIDE : TILE; const H = W0.H; const low = H - 78;
  const L = W0.L + sx; const R = L + 100 * W0.K; const Tp = W0.T + sy; const K = W0.K; const B = Tp + 62 * K;
  const season = o.season || '';
  CURT = o.curtain || {}; FRAME = o.frame || 'wood';
  const Tb = o.bedding ? { ...T, bed: o.bedding } : T;
  const F = floorOf(o.floor);
  // placed pieces: against the wall (y up to 64) or out on the floor in front (y past 64, drawn bigger)
  const items = (o.items || []).map((it, i) => ({ it, i })).filter((p) => itemOf(p.it.id));
  const wallItems = items.filter((p) => (p.it.y || 0) <= 64);
  const front = items.filter((p) => (p.it.y || 0) > 64);
  // the back wall and everything against it, drawn at 100 x 62 and shrunk into place
  const wx = o.sea ? 58 : 36; const ww = o.sea ? 34 : 28; const mid = wx + ww / 2; // the window
  let back = `<rect width="100" height="62" fill="url(#svp-${T.id})"/>${o.night ? '' : `<ellipse cx="${mid}" cy="19" rx="${Math.min(38, 100 - mid)}" ry="28" fill="url(#svs-glow)"/>`}`;
  // shade, a picture rail along the top and the skirting board
  back += `<rect width="100" height="62" fill="url(#svs-wall)"/><rect width="100" height="62" fill="url(#svs-corner)"/><rect width="100" height="2.2" fill="#fffdf9" opacity=".75"/><path d="M0 2.4 H100" stroke="${O}" stroke-width=".5" opacity=".35"/><rect y="56" width="100" height="6" fill="${T.wall2}"/><path d="M0 56.4 H100" stroke="#fff" stroke-width=".8" opacity=".6"/><rect y="59.5" width="100" height="2.5" fill="${INK}" opacity=".1"/>`;
  back += `<g data-hit="curtains">${windowArt(wx, 6, ww, 22, o.sea, o.night, Tb, season || 'summer')}</g>`;
  if (o.sea) back += `<path d="M20 22 q-6 0 -6 -6 q3 -3 6 -3 q3 0 6 3 q0 6 -6 6Z" fill="#ffc9dc" ${st(1)}/><path d="M20 22 V14 M17 15 l1.5 6 M23 15 l-1.5 6" stroke="${O}" stroke-width=".7"/>`;
  back += `<g data-hit="comfort">${comfort(o.comfort || 0, o.type, T, o.night, lit)}</g>`;
  const behind = (p) => p.it.b || itemOf(p.it.id).wall;
  back += wallItems.filter(behind).map((p) => pieceArt(p.it, p.i)).join('');
  const BL = bedLayout(o.type, o.bedLay, o.bedAt, Tb);
  back += `<g data-hit="bed">${BL.svg}</g>`;
  back += wallItems.filter((p) => !behind(p)).map((p) => pieceArt(p.it, p.i)).join('');
  if (o.cat) back += catArt(o.type === 'twin' && !o.bedLay ? 50 : BL.x0 > 30 ? 16 : 84, 60, 0.8);
  if (o.guest) {
    const [x, y, w] = BL.seat;
    back += cowAt(o.guest, x, y, w);
    if (o.sleeping) back += `<rect x="${x}" y="${y + w * 0.78}" width="${w}" height="10" rx="3" fill="${Tb.bed}" ${st(1.2)}/>`;
    if (o.guest2) back += BL.seat2 ? cowAt(o.guest2, BL.seat2[0], BL.seat2[1], BL.seat2[2] * (o.small ? 0.85 : 1)) : cowAt(o.guest2, x + w * 0.62, y + 3, w * (o.small ? 0.7 : 0.95));
  }
  // the side walls run away from you, so their wallpaper is drawn smaller and narrower
  const side = `svq-${T.id}-${o.wide ? 'w' : 't'}`;
  let g = pattern(T) + `<defs><pattern id="${side}" width="12" height="12" patternUnits="userSpaceOnUse" patternTransform="scale(${(K * 0.8).toFixed(2)} ${(K * 1.1).toFixed(2)})"><rect width="12" height="12" fill="${T.wall}"/>${MOTIF[T.id] || ''}</pattern>${SHADE_DEFS}</defs>`;
  // ceiling, side walls and floor
  g += `<path d="M0 0 H100 L${R} ${Tp} H${L}Z" fill="${T.wall2}"/><path d="M0 0 H100 L${R} ${Tp} H${L}Z" fill="#fff" opacity=".35"/>`;
  g += `<path d="M0 0 L${L} ${Tp} V${B} L0 ${H}Z" fill="url(#${side})"/><path d="M0 0 L${L} ${Tp} V${B} L0 ${H}Z" fill="url(#svs-left)"/>`;
  g += `<path d="M100 0 L${R} ${Tp} V${B} L100 ${H}Z" fill="url(#${side})"/><path d="M100 0 L${R} ${Tp} V${B} L100 ${H}Z" fill="url(#svs-right)"/>`;
  g += `<g data-hit="floor">${floorArt(F, L, R, B, sx, Tp, H)}<path d="M${L} ${B} H${R} L100 ${H} H0Z" fill="url(#svs-floor)"/></g>`;
  // skirting along the bottom of the side walls
  g += `<path d="M0 ${H - 4} L${L} ${B - 2.5} V${B} L0 ${H}Z M100 ${H - 4} L${R} ${B - 2.5} V${B} L100 ${H}Z" fill="${T.wall2}"/>`;
  if (o.wide) g += doorArt(L, Tp, B, H);
  // shadows under the bed and whatever stands against the wall, then the wall itself
  g += floorShadow(L + K * (BL.x0 + BL.x1) / 2, B, K * (BL.x1 - BL.x0) / 2 * 0.9, K);
  g += wallItems.filter((p) => !itemOf(p.it.id).wall).map((p) => floorShadow(L + K * p.it.x, Math.max(B, Tp + K * p.it.y), K * footOf(p.it), K)).join('');
  g += `<g transform="translate(${L.toFixed(2)} ${Tp.toFixed(2)}) scale(${K.toFixed(4)})">${back}</g>`;
  // the corners of the room
  g += `<path d="M0 0 L${L} ${Tp} H${R} L100 0 M${L} ${Tp} V${B} H${R} V${Tp} M0 ${H} L${L} ${B} M100 ${H} L${R} ${B}" fill="none" stroke="${O}" stroke-width="1" opacity=".55"/>`;
  // a round light on the ceiling, with a bigger patch around it to tap
  const cx = 50 + sx * 0.5; const cy = Tp * 0.52; const on = o.night && lit;
  g += `<g data-hit="light"><rect x="${cx - 12}" y="0" width="24" height="${Tp + 3}" fill="#fff" fill-opacity="0"/>${on ? `<ellipse cx="${cx}" cy="${cy + 6}" rx="30" ry="14" fill="url(#svs-glow)" pointer-events="none"/>` : ''}<ellipse cx="${cx}" cy="${cy + 0.6}" rx="${4.6 + Tp * 0.5}" ry="${1 + Tp * 0.13}" fill="${INK}" opacity=".12"/><ellipse cx="${cx}" cy="${cy}" rx="${4 + Tp * 0.5}" ry="${0.8 + Tp * 0.12}" fill="${on ? '#fff3b0' : '#fffdf9'}" ${st(.7)}/></g>`;
  if (o.comfort >= 1) g += rugArt(T, B, H);
  // daylight from the window lying on the floor, one patch for each pane
  if (!o.night) {
    const f = (n) => n.toFixed(1); const y0 = B + (H - B) * 0.1; const y1 = B + (H - B) * 0.62; const lean = (mid - 50) * 0.12;
    const px = (t, near) => L + K * (wx + ww * t) + (near ? (t - 0.5) * 12 + lean : 0);
    g += `<g pointer-events="none">${[[0.04, 0.47], [0.53, 0.96]].map(([p, q]) => `<path d="M${f(px(p))} ${f(y0)} H${f(px(q))} L${f(px(q, 1))} ${f(y1)} H${f(px(p, 1))}Z" fill="url(#svs-sun)"/>`).join('')}</g>`;
  }
  front.sort((a, b) => a.it.y - b.it.y).forEach((p) => { const f = floorSpot(p.it, W0, L, Tp); g += floorShadow(f.x, f.y, f.k * footOf(p.it), f.k) + `<g transform="translate(${f.x.toFixed(2)} ${f.y.toFixed(2)}) scale(${f.k.toFixed(4)})">${pieceArt({ ...p.it, x: 0, y: 0 }, p.i)}</g>`; });
  if (season && !o.clean) g += seasonTouch(season, L, R, Tp, B);
  if (o.job === 1 || o.job === 2) g += `<g transform="translate(0 ${low})">${jobArt(season, o.job === 2)}</g>`;
  // sea-view rooms have a balcony rail across the front
  if (o.sea && !o.clean) g += `<g transform="translate(0 ${low})"><path d="M0 66 H100" stroke="#fff" stroke-width="2.4"/><path d="M0 66 H100" stroke="${O}" stroke-width=".8" opacity=".6"/>${[6, 18, 30, 42, 54, 66, 78, 90].map((x) => `<path d="M${x} 66 V78" stroke="#fff" stroke-width="1.6"/>`).join('')}</g>`;
  if (o.light && LIGHTS[o.light]) g += `<g pointer-events="none">${LIGHTS[o.light](L, R, Tp, H)}</g>`;
  g += `<rect width="100" height="${H}" fill="url(#svs-edge)" pointer-events="none"/>`;
  if (o.night && !lit) g += `<rect width="100" height="${H}" fill="#1e2350" opacity=".35"/>`;
  else if (o.night) g += `<rect width="100" height="${H}" fill="#3a2a60" opacity=".12"/>`;
  if (o.dirty) g += `<g transform="translate(0 ${low})"><path d="M16 72 q4 -3 8 0 M70 74 q5 -3 9 0" stroke="#b49a7a" stroke-width="1.4" fill="none"/><path d="M80 64 v6 q0 3 3 3 h4 v-3 h-3 v-6Z" fill="#ff9fbf" ${st(1)}/><rect x="14" y="66" width="12" height="8" rx="1" fill="#fff" transform="rotate(-12 20 70)" ${st(1)}/></g>`;
  CURT = {}; FRAME = 'wood';
  return `<svg viewBox="0 0 100 ${H}" class="sv-rart" preserveAspectRatio="xMidYMid slice">${g}</svg>`;
}
// One placed piece: its colour, size and which way it faces.
function pieceArt(it, i) {
  const x = itemOf(it.id); const s = it.s || 1;
  const art = x.art(it.x, it.y, it.c || x.colors[0]);
  const h = HUNG[it.id]; const drop = h ? `<rect x="${it.x - h[0] + 0.6}" y="${it.y + h[1] + 1.4}" width="${h[0] * 2}" height="${h[2] - h[1]}" rx="${h[3]}" fill="${INK}" opacity=".16"/>` : '';
  return `<g data-i="${i}"${s === 1 && !it.f ? '' : ` transform="translate(${it.x} ${it.y}) scale(${it.f ? -s : s} ${s}) translate(${-it.x} ${-it.y})"`}>${drop}${art}</g>`;
}
// Small pictures for the designer's catalogue: the real bed frame, bed layout, curtains and wallpaper.
export function bedThumb(type, lay, frame, bed0) {
  FRAME = frame || 'wood'; const B = bedLayout(type, lay, 'middle', { bed: bed0 }); FRAME = 'wood';
  return `<svg viewBox="${lay === undefined ? '18 10 64 54' : '0 8 100 56'}">${B.svg}</svg>`;
}
export function curtainThumb(cur, sea, T, season) {
  CURT = cur; const g = windowArt(16, 6, 28, 22, sea, false, T, season); CURT = {};
  return `<svg viewBox="2 0 56 32">${g}</svg>`;
}
export const wallThumb = (T) => `<svg viewBox="0 0 48 34" preserveAspectRatio="xMidYMid slice">${pattern(T).replace('svp-', 'svt-')}<rect width="48" height="34" fill="url(#svt-${T.id})"/><rect y="29" width="48" height="5" fill="${T.wall2}"/></svg>`;
// The floor in perspective: boards, carpet, tiles or a checkerboard.
function floorArt(F, L, R, B, sx, Tp, H) {
  const vpY = Tp - 40; const k = (H - vpY) / (B - vpY);
  const N = 6; const ROWS = 4;
  const colX = (i, y) => { const bx = L + (R - L) * i / N; const fx = 50 + sx + (bx - 50 - sx) * k; return bx + (fx - bx) * (y - B) / (H - B); };
  const rowY = (j) => B + (H - B) * Math.pow(j / ROWS, 1.25);
  const f = (n) => n.toFixed(1);
  const id = `svf${H}_${sx}_${Math.round(B * 10)}`;
  let g = `<defs><clipPath id="${id}"><path d="M${L} ${B} H${R} L100 ${H} H0Z"/></clipPath></defs><path d="M${L} ${B} H${R} L100 ${H} H0Z" fill="${F.fill}"/><g clip-path="url(#${id})">`;
  if (F.check) {
    for (let j = 0; j < ROWS; j++) for (let i = 0; i < N; i++) if ((i + j) % 2) {
      const y0 = rowY(j); const y1 = rowY(j + 1);
      g += `<path d="M${f(colX(i, y0))} ${f(y0)} L${f(colX(i + 1, y0))} ${f(y0)} L${f(colX(i + 1, y1))} ${f(y1)} L${f(colX(i, y1))} ${f(y1)}Z" fill="${F.line}"/>`;
    }
  } else if (F.soft) {
    for (let j = 0; j < 14; j++) { const t = ((j * 37) % 100) / 100; const u = ((j * 61) % 100) / 100; const y = B + 2 + (H - B - 4) * u; const x = colX(0, y) + (colX(N, y) - colX(0, y)) * t; g += F.stars ? `<path d="${starPath(x, y, 1.1 + u)}" fill="#ffe08a" opacity=".85"/>` : `<path d="M${f(x - 1.5)} ${f(y)} q1.5 -1.2 3 0" stroke="${F.line}" stroke-width=".8" fill="none"/>`; }
  } else {
    // tiles, or narrow boards with staggered joints
    const n = F.grid ? N : 12; const cX = (i, y) => colX(i * N / n, y);
    for (let i = 1; i < n; i++) g += `<path d="M${f(cX(i, B))} ${f(B)} L${f(cX(i, H))} ${H}" stroke="${F.line}" stroke-width="${F.grid ? .9 : .6}"/>`;
    if (!F.grid) for (let i = 0; i < n; i++) for (const t of [0.2 + (i % 3) * 0.24, 0.85 - (i % 2) * 0.5]) { const y = B + (H - B) * t; g += `<path d="M${f(cX(i, y))} ${f(y)} H${f(cX(i + 1, y))}" stroke="${F.line}" stroke-width=".5"/>`; }
    if (F.grid) for (let j = 1; j < ROWS; j++) { const y = rowY(j); g += `<path d="M${f(colX(0, y))} ${f(y)} H${f(colX(N, y))}" stroke="${F.line}" stroke-width=".8"/>`; }
  }
  g += '</g>';
  if (F.id === 'marble' || F.id === 'tiles') g += `<path d="M${L + 6} ${B + 2} L${L + 2} ${f(B + 8)}" stroke="#fff" stroke-width="1.4" opacity=".7"/>`;
  return g;
}

// ---------- amenities floor ----------
export const AMEN_ART = {
  brunch: () => `<rect width="100" height="60" fill="#fff3d6"/><rect y="46" width="100" height="14" fill="#e8c9a3"/><path d="M0 46 H100" ${st(1.2)}/>${[22, 70].map((x) => `<rect x="${x - 14}" y="34" width="28" height="4" rx="2" fill="#fff" ${st(1.1)}/><path d="M${x} 38 V54" ${st(1.4)}/><ellipse cx="${x}" cy="31" rx="6" ry="2.4" fill="#ffd36e" ${st(.9)}/><ellipse cx="${x}" cy="29" rx="5" ry="2" fill="#ffe9a8" ${st(.9)}/>`).join('')}<rect x="40" y="8" width="20" height="14" rx="2" fill="#fffdf9" ${st(1.1)}/><text x="50" y="18" font-size="7" text-anchor="middle" font-family="Sour Gummy" font-weight="800" fill="#e0709a">MENU</text>`,
  spa: () => `<rect width="100" height="60" fill="#e3f7ef"/><rect y="46" width="100" height="14" fill="#cfe9df"/><path d="M0 46 H100" ${st(1.2)}/><path d="M14 40 h40 v6 q0 8 -8 8 h-24 q-8 0 -8 -8Z" fill="#fff" ${st(1.3)}/><path d="M16 42 h36" stroke="#8fd0f0" stroke-width="3"/>${[24, 34, 44].map((x, i) => `<path class="sv-steam" style="animation-delay:${i * .5}s" d="M${x} 36 q-3 -5 0 -10 q3 -5 0 -10" stroke="#fff" stroke-width="2" fill="none"/>`).join('')}<path d="M78 46 q-6 -14 0 -26 q6 12 0 26Z" fill="#9fd8c4" ${st(1)}/><path d="M78 46 q-12 -8 -12 -18 q10 4 12 18Z M78 46 q12 -8 12 -18 q-10 4 -12 18Z" fill="#ffc9dc" ${st(1)}/>`,
  gift: () => `<rect width="100" height="60" fill="#fff0f5"/><rect y="46" width="100" height="14" fill="#f3d9c6"/><path d="M0 46 H100" ${st(1.2)}/>${[12, 28].map((y) => `<rect x="8" y="${y}" width="50" height="3" rx="1" fill="#b4835a" ${st(.9)}/>`).join('')}${['#ff8fb1', '#ffd36e', '#9fd8c4', '#a9c8f5'].map((c, i) => `<rect x="${11 + i * 12}" y="${3 + (i % 2)}" width="8" height="8" rx="1.5" fill="${c}" ${st(.9)}/><rect x="${11 + i * 12}" y="${19 + (i % 2)}" width="8" height="9" rx="4" fill="${['#fff3b0', '#ffc9dc', '#cfe9f7', '#e2d4ff'][i]}" ${st(.9)}/>`).join('')}<rect x="70" y="18" width="20" height="16" rx="2" fill="#ff8fb1" ${st(1.1)}/><path d="M80 18 V34 M70 25 H90" stroke="#fff3b0" stroke-width="2.4"/><path d="M80 18 q-7 -7 -8 -1 q1 2 8 1 q7 1 8 -1 q-1 -6 -8 1Z" fill="#fff3b0" ${st(.9)}/><rect x="64" y="36" width="32" height="10" rx="2" fill="#fffdf9" ${st(1.1)}/>`,
  lounge: () => `<rect width="100" height="60" fill="#efe6ff"/><rect y="46" width="100" height="14" fill="#d8ccf0"/><path d="M0 46 H100" ${st(1.2)}/><rect x="8" y="14" width="22" height="32" rx="3" fill="#ff8fb1" ${st(1.2)}/><rect x="11" y="18" width="16" height="11" rx="1.5" fill="#bfe6fa" ${st(1)}/><circle cx="15" cy="36" r="2" fill="#ffd36e" ${st(.8)}/><circle cx="23" cy="36" r="2" fill="#9fd8c4" ${st(.8)}/><rect x="44" y="34" width="46" height="8" rx="3" fill="#7fc98f" ${st(1.2)}/><path d="M48 42 V54 M86 42 V54" ${st(1.5)}/>${['#fff', '#ff8fb1', '#ffd36e'].map((c, i) => `<circle cx="${58 + i * 8}" cy="${37 + (i % 2)}" r="2" fill="${c}" stroke="${O}" stroke-width=".7"/>`).join('')}`,
  kids: () => `<rect width="100" height="60" fill="#fff8d6"/><rect y="46" width="100" height="14" fill="#bfe3a4"/><path d="M0 46 H100" ${st(1.2)}/><path d="M12 46 V18 h10 V46" fill="none" ${st(1.4)}/><path d="M14 24 h6 M14 30 h6 M14 36 h6" ${st(1)}/><path d="M22 18 q22 6 30 28" fill="none" stroke="#ff8fa8" stroke-width="5" stroke-linecap="round"/>${[['#ff8fb1', 72], ['#a9c8f5', 82], ['#ffd36e', 90]].map(([c, x], i) => `<path d="M${x} ${26 + i * 3} V46" stroke="${O}" stroke-width=".8"/><ellipse class="sv-bob" style="animation-delay:${i * .4}s" cx="${x}" cy="${20 + i * 3}" rx="5" ry="6" fill="${c}" ${st(1)}/>`).join('')}`,
  reading: () => `<rect width="100" height="60" fill="#f6ecdc"/><rect y="46" width="100" height="14" fill="#c99d72"/><path d="M0 46 H100" ${st(1.2)}/><rect x="6" y="6" width="40" height="40" rx="2" fill="#b4835a" ${st(1.2)}/>${[16, 26, 36].map((y) => `<path d="M8 ${y} H44" ${st(1)}/>`).join('')}${Array.from({ length: 12 }, (_, i) => `<rect x="${9 + (i % 4) * 9}" y="${7 + Math.floor(i / 4) * 10}" width="7" height="8.5" fill="${['#f48fb1', '#9fd8c4', '#ffd36e', '#a9c8f5', '#c6a8f0', '#ff9f80'][i % 6]}" stroke="${O}" stroke-width=".7"/>`).join('')}<path d="M60 46 V32 q0 -6 6 -6 h18 q6 0 6 6 V46Z" fill="#ff9fbf" ${st(1.3)}/><rect x="56" y="36" width="38" height="10" rx="4" fill="#ffc9dc" ${st(1.2)}/>`,
};
export const amenArt = (id, cowSvg) => `<svg viewBox="0 0 100 60" class="sv-aart" preserveAspectRatio="xMidYMid slice">${AMEN_ART[id]()}${cowSvg ? cowAt(cowSvg, id === 'spa' ? 20 : id === 'reading' ? 62 : id === 'lounge' ? 28 : id === 'kids' ? 52 : 42, id === 'spa' ? 18 : 16, 26) : ''}</svg>`;

// ---------- the rooftop ----------
// Little trophies from the season postcard, kept on the roof for good.
const TROPHY = {
  spring: (x, y) => `<path d="M${x} ${y} v-14" stroke="#8a5a3a" stroke-width="3" stroke-linecap="round"/><g fill="#ffb3cf" ${st(1)}><circle cx="${x - 7}" cy="${y - 16}" r="7"/><circle cx="${x + 6}" cy="${y - 17}" r="7"/><circle cx="${x}" cy="${y - 23}" r="7.5"/></g>${[[-8, -18], [4, -22], [6, -14], [-2, -25]].map(([a, b]) => `<circle cx="${x + a}" cy="${y + b}" r="1.3" fill="#fff"/>`).join('')}<rect x="${x - 6}" y="${y - 1}" width="12" height="6" rx="1.5" fill="#c98b5a" ${st(1)}/>`,
  summer: (x, y) => `<path d="M${x - 9} ${y + 4} V${y - 10} L${x} ${y - 18} L${x + 9} ${y - 10} V${y + 4}Z" fill="#fff" ${st(1.1)}/>${[-6, 0, 6].map((d, i) => `<rect x="${x + d - 2}" y="${y - 12 + (i === 1 ? -3 : 0)}" width="4" height="${16 + (i === 1 ? 3 : 0)}" fill="${['#ff8fb1', '#7fd0e8', '#ff8fb1'][i]}" opacity=".85"/>`).join('')}<path d="M${x - 9} ${y + 4} V${y - 10} L${x} ${y - 18} L${x + 9} ${y - 10} V${y + 4}Z" fill="none" ${st(1.1)}/><rect x="${x - 3}" y="${y - 4}" width="6" height="8" rx="1" fill="#ffd36e" ${st(.9)}/>`,
  fall: (x, y) => `<ellipse cx="${x}" cy="${y}" rx="10" ry="6" fill="#f2994a" ${st(1.1)}/><ellipse cx="${x}" cy="${y - 9}" rx="7.5" ry="5" fill="#ffb86b" ${st(1.1)}/><ellipse cx="${x}" cy="${y - 16}" rx="5" ry="3.6" fill="#f2994a" ${st(1)}/><path d="M${x} ${y - 19} q1 -4 4 -4" stroke="#6fa856" stroke-width="1.6" fill="none"/><path d="M${x - 3} ${y - 10} l1.5 -1.5 l1.5 1.5Z M${x + 1} ${y - 10} l1.5 -1.5 l1.5 1.5Z M${x - 3} ${y - 7} q3 2 6 0" fill="${O}" stroke="${O}" stroke-width=".6"/>`,
  winter: (x, y) => `<circle cx="${x}" cy="${y - 3}" r="8" fill="#fff" ${st(1.1)}/><circle cx="${x}" cy="${y - 15}" r="6" fill="#fff" ${st(1.1)}/><path d="M${x - 5} ${y - 21} h10 v-2 h-2 v-5 h-6 v5 h-2Z" fill="#4a4a8a" ${st(.8)}/><path d="M${x - 6} ${y - 11} q6 3 12 0 l-1 3 q-5 2 -10 0Z" fill="#e05a6a" ${st(.7)}/><ellipse cx="${x}" cy="${y - 15}" rx="3" ry="2" fill="#f6c8d6"/><circle cx="${x - 2.4}" cy="${y - 18}" r=".9" fill="${O}"/><circle cx="${x + 2.4}" cy="${y - 18}" r=".9" fill="${O}"/><path d="M${x - 9} ${y - 22} q-1 -3 1 -5 M${x + 9} ${y - 22} q1 -3 -1 -5" stroke="#d8cbb8" stroke-width="1.6" fill="none"/>`,
};
export const trophyArt = (season) => `<svg viewBox="-14 -32 28 40">${TROPHY[season](0, 0)}</svg>`;

// o: { grade, pool, swimmers: [cow svg], night, season, trophies: [season] }
// The roof is a deck seen from the front and a little above, so you see its top, with the big sign behind.
export function roofArt(o) {
  const W = 360; const sea = o.season || 'summer';
  let g = '';
  // sun or moon, clouds, the sea on the horizon behind the hotel
  if (o.night) g += `<circle cx="300" cy="26" r="14" fill="#fff3b0" ${st(1.4)}/><circle cx="306" cy="22" r="12" fill="#3a4a8a"/>${[[40, 20], [80, 40], [150, 12], [230, 30], [330, 60], [20, 60]].map(([x, y], i) => `<path class="sv-twinkle" style="animation-delay:${i * .3}s" d="${starPath(x, y, 3)}" fill="#fff3b0"/>`).join('')}`;
  else {
    const cloud = sea === 'winter' ? '#f1f4fa' : '#fff';
    if (sea !== 'winter') g += `<circle cx="300" cy="28" r="15" fill="${sea === 'fall' ? '#ffc86b' : '#ffe08a'}" ${st(1.4)}/>`;
    g += `<g class="sv-cloud"><path d="M30 36 q0 -12 14 -10 q6 -10 18 -2 q12 -2 12 10 Z" fill="${cloud}" ${st(1.2)}/></g><g class="sv-cloud slow"><path d="M200 20 q0 -10 12 -8 q5 -8 15 -1 q10 -1 10 9Z" fill="${cloud}" ${st(1.2)}/></g>`;
    if (sea === 'winter') g += `<g class="sv-cloud slow"><path d="M262 34 q0 -12 14 -10 q6 -10 18 -2 q12 -2 12 10 Z" fill="${cloud}" ${st(1.2)}/></g>`;
    if (sea === 'summer' || sea === 'spring') g += `<path class="sv-gull" d="M120 34 q5 -5 10 0 q5 -5 10 0" fill="none" ${st(1.4)}/>`;
  }
  const seaC = o.night ? '#2f5a8a' : { spring: '#8fd0f0', summer: '#6fc6ee', fall: '#7fb8d8', winter: '#9cc3dd' }[sea];
  g += `<rect y="86" width="${W}" height="18" fill="${seaC}"/><path d="M0 86 H${W}" stroke="${O}" stroke-width="1"/><path d="M8 94 q5 -3 10 0 M330 92 q5 -3 10 0" stroke="#fff" stroke-width="1.2" fill="none"/>`;
  // the big sign on its posts, standing at the back of the deck
  g += `<path d="M124 100 V82 M236 100 V82" ${st(2)}/><rect x="86" y="40" width="188" height="44" rx="12" fill="#f2805a" ${st(2.2)}/><rect x="92" y="45" width="176" height="34" rx="8" fill="none" stroke="#ffd0b8" stroke-width="1.4" stroke-dasharray="3 3"/>`;
  g += `<path d="M274 46 l6 -4 V82 l-6 2Z" fill="#c9603e" ${st(1.4)}/>`; // the sign's thickness
  g += `<text x="180" y="64" font-family="Cherry Bomb One, Sour Gummy, sans-serif" font-size="17" fill="#fff" text-anchor="middle" letter-spacing="1">SEAVIEW HOTEL</text>`;
  g += Array.from({ length: 5 }, (_, i) => `<path d="${starPath(144 + i * 18, 75, 5.5)}" fill="${i < o.grade ? '#ffd36e' : 'rgba(255,255,255,.35)'}" ${st(1)}/>`).join('');
  if (sea === 'winter') g += `<path d="M88 44 q0 -8 10 -7 q8 -4 16 0 q10 -3 18 1 q12 -4 22 0 q12 -3 22 1 q10 -4 20 0 q12 -3 22 1 q10 -3 18 0 q10 -3 20 1 q10 -1 10 6 q-90 -4 -178 0Z" fill="#fff" stroke="#b9cbe0" stroke-width="1"/><circle cx="96" cy="58" r="7" fill="none" stroke="#6fa856" stroke-width="3.5"/><circle cx="96" cy="64" r="2" fill="#e05a6a"/>`;
  if (sea === 'spring') g += `${[94, 130, 170, 210, 250, 268].map((x, i) => `<circle cx="${x}" cy="${40 + (i % 2) * 2}" r="4" fill="${i % 2 ? '#ffc9dc' : '#ffb3cf'}" ${st(.9)}/>`).join('')}`;
  if (sea === 'fall') g += `${[96, 118, 248, 266].map((x, i) => `<path d="M${x} ${40 + (i % 2) * 3} l2.4 -4 l2.4 4 l-2.4 2Z" fill="${['#e8733a', '#ffc04d', '#d9534f', '#f2994a'][i]}" ${st(.7)}/>`).join('')}`;
  if (o.night) g += `${Array.from({ length: 12 }, (_, i) => `<circle class="sv-twinkle" style="animation-delay:${(i % 4) * .25}s" cx="${96 + i * 15}" cy="42" r="1.8" fill="#fff3b0"/>`).join('')}`;
  // the deck: its top recedes up and to the right, like the side of the tower below
  const deck = sea === 'winter' ? '#f4f8fc' : '#f6e3cf';
  g += `<path d="M6 116 L22 100 H360 V116Z" fill="${deck}" ${st(1.4)}/>`;
  if (sea !== 'winter') g += Array.from({ length: 14 }, (_, i) => `<path d="M${22 + i * 26} 100 L${6 + i * 26} 116" stroke="#e6cdb2" stroke-width="1"/>`).join('');
  else g += `<path d="M22 100 q20 4 40 0 q20 3 40 0 q30 4 60 0 q30 3 60 0 q30 4 60 0 q40 3 78 0" fill="none" stroke="#d6e4f2" stroke-width="1.4"/>`;
  // a little railing along the front edge
  g += `<path d="M6 116 H360" stroke="#fff" stroke-width="2"/>${Array.from({ length: 23 }, (_, i) => `<path d="M${12 + i * 15.5} 116 v-6" stroke="#fff" stroke-width="1.4"/>`).join('')}<path d="M8 110 H360" stroke="#fff" stroke-width="1.6"/>`;
  // seasonal bunting over the deck
  if (sea === 'summer' || sea === 'fall') {
    const cols = sea === 'summer' ? ['#ff8fb1', '#7fd0e8', '#ffd36e', '#8fd16f'] : ['#e8733a', '#ffc04d', '#b4835a', '#d9534f'];
    g += `<path d="M28 82 Q60 92 86 84" fill="none" stroke="${O}" stroke-width=".8"/>${[36, 48, 60, 72].map((x, i) => `<path d="M${x} ${85 + Math.sin(i / 3 * Math.PI) * 3} l4 0 l-2 6Z" fill="${cols[i]}" stroke="${O}" stroke-width=".6"/>`).join('')}`;
  }
  // the flag and the stairs hut
  g += `<path d="M30 104 V52" ${st(1.6)}/><path class="sv-flag" d="M30 52 q10 -4 20 2 q-10 4 -20 10Z" fill="${sea === 'fall' ? '#ffc04d' : sea === 'winter' ? '#e05a6a' : sea === 'spring' ? '#ffb3cf' : '#a9c8f5'}" ${st(1.1)}/>`;
  g += `<rect x="54" y="90" width="16" height="16" rx="2" fill="#cfe9f7" ${st(1.2)}/><path d="M70 90 l4 -3 V103 l-4 3Z" fill="#a9c3dc" ${st(1)}/><path d="M50 90 h22 l4 -3" fill="none" ${st(1.4)}/>${sea === 'winter' ? `<path d="M50 90 q2 -4 6 -3 q6 -3 12 0 q4 -2 8 0 Z" fill="#fff" stroke="#b9cbe0" stroke-width=".8"/>` : ''}`;
  // trophies from past seasons, in a row on the left of the deck
  (o.trophies || []).forEach((t, i) => { if (TROPHY[t]) g += TROPHY[t](96 + i * 26, 110); });
  // the pool (an ice rink in winter), sunk into the deck
  if (o.pool) {
    const ice = sea === 'winter';
    g += `<path d="M250 112 L260 102 H350 L340 112Z" fill="${ice ? '#e8f4fb' : '#8fd0f0'}" ${st(1.6)}/><path d="M260 102 H350 L349 104 H261Z" fill="${ice ? '#cfe2ee' : '#6fb8dc'}"/>`;
    g += ice ? `<path d="M266 108 q10 -4 20 0 q10 4 22 -1 M300 105 q8 3 18 0" stroke="#b9d7ea" stroke-width="1.1" fill="none"/>` : `<path d="M264 108 q5 -3 10 0 q5 3 10 0 M298 106 q5 -3 10 0 q5 3 10 0" stroke="#fff" stroke-width="1.3" fill="none"/>`;
    (o.swimmers || []).slice(0, 2).forEach((c, i) => {
      g += ice ? `<g class="sv-bob" style="animation-delay:${i * .7}s">${cowAt(c, 270 + i * 34, 84, 22)}</g>` : `<g class="sv-bob" style="animation-delay:${i * .7}s"><svg x="${272 + i * 32}" y="92" width="22" height="16" viewBox="10 10 80 58" overflow="hidden">${inner(c)}</svg></g>`;
    });
    if (sea === 'summer' || sea === 'spring') g += `<path d="M240 108 V80" ${st(1.4)}/><path d="M224 82 q16 -14 32 0Z" fill="${sea === 'summer' ? '#ff8fb1' : '#c6a8f0'}" ${st(1.3)}/><path d="M232 82 l8 -11 l8 11" fill="none" stroke="#fff" stroke-width="1.2"/>`;
    if (sea === 'summer') g += `<path d="M208 112 l8 -10 h10 l-6 10Z" fill="#7fd0e8" ${st(1.1)}/><path d="M212 108 h10" stroke="#fff" stroke-width="1.4"/>`;
  } else {
    g += `<path d="M254 112 L264 102 H350 L340 112Z" fill="rgba(255,255,255,.6)" stroke="${O}" stroke-width="1.4" stroke-dasharray="4 3"/><text x="302" y="110" font-size="8.5" text-anchor="middle" font-family="Sour Gummy" font-weight="800" fill="${O}">pool spot</text>`;
  }
  // seasonal things on the deck
  if (sea === 'spring') g += `${[180, 204].map((x) => `<path d="M${x} 112 l-5 -8 h10Z" fill="#ff9f80" ${st(1)}/>${[-3, 0, 3].map((d, i) => `<path d="M${x + d} 104 v-4" stroke="#6fa856" stroke-width="1"/><ellipse cx="${x + d}" cy="${99}" rx="2" ry="2.6" fill="${['#ff6f91', '#ffd36e', '#c6a8f0'][i]}" stroke="${O}" stroke-width=".5"/>`).join('')}`).join('')}`;
  if (sea === 'fall') g += `<ellipse cx="190" cy="110" rx="7" ry="5" fill="#f2994a" ${st(1)}/><ellipse cx="204" cy="111" rx="5" ry="3.6" fill="#ffb86b" ${st(1)}/><path d="M190 105 q1 -3 3 -3" stroke="#6fa856" stroke-width="1.2" fill="none"/>${[[170, 113], [220, 112], [236, 114]].map(([x, y], i) => `<path d="M${x} ${y} l2 -2 l2 2 l-2 1Z" fill="${['#e8733a', '#ffc04d', '#d9534f'][i]}"/>`).join('')}`;
  if (sea === 'winter') g += `<path d="M176 112 l7 -14 l7 14Z M178 106 l5 -10 l5 10Z" fill="#5fae7a" ${st(1)}/><path d="${starPath(183, 95, 3)}" fill="#ffd36e" ${st(.6)}/>${[[180, 108], [186, 104], [183, 110]].map(([x, y], i) => `<circle class="sv-twinkle" style="animation-delay:${i * .4}s" cx="${x}" cy="${y}" r="1.2" fill="${['#ff6f91', '#ffd36e', '#7fd0e8'][i]}"/>`).join('')}`;
  return `<svg viewBox="0 0 ${W} 116" class="sv-roofart">${g}</svg>`;
}

// ---------- the lobby ----------
// The lobby dresses for the season: a garland over the windows and something big by the desk.
function lobbySeason(sea, night) {
  const garland = (cols, leaf) => `<path d="M48 40 Q100 56 150 40 Q200 56 248 40" fill="none" stroke="${leaf}" stroke-width="4" stroke-linecap="round"/>${Array.from({ length: 11 }, (_, i) => { const t = i / 10; const x = 48 + t * 200; const y = 40 + Math.abs(Math.sin(t * Math.PI * 2)) * 8; return `<circle cx="${x.toFixed(1)}" cy="${(y + 1).toFixed(1)}" r="2.4" fill="${cols[i % cols.length]}" ${st(.7)}/>`; }).join('')}`;
  switch (sea) {
    case 'spring': return garland(['#ffb3cf', '#fff', '#ffd36e'], '#9fcf7a') + `<path d="M238 128 l-7 -14 h14Z" fill="#ffc9dc" ${st(1.2)}/><path d="M238 114 V90" stroke="#8a5a3a" stroke-width="2.4"/><g ${st(.9)}>${[[-8, 88], [7, 86], [0, 80], [-4, 94], [8, 95]].map(([d, y]) => `<circle cx="${238 + d}" cy="${y}" r="6" fill="#ffb3cf"/>`).join('')}</g>`;
    case 'summer': return garland(['#ff8fb1', '#7fd0e8', '#ffd36e', '#8fd16f'], '#e6c79a') + `<path d="M238 128 l-6 -14 h12Z" fill="#ff9f80" ${st(1.2)}/><path d="M238 114 q-12 -10 -6 -24 q6 8 6 24 q0 -18 8 -26 q4 14 -8 26" fill="#8fd16f" ${st(1.1)}/><path d="M218 128 q-4 -26 4 -40 q6 18 2 40Z" fill="#7fd0e8" ${st(1.2)}/><path d="M219 120 q0 -20 4 -28" stroke="#fff" stroke-width="1.6" fill="none"/><circle cx="252" cy="122" r="6" fill="#fff" ${st(1)}/><path d="M246 122 q6 -4 12 0" fill="#ff8fb1"/><circle cx="252" cy="122" r="6" fill="none" ${st(1)}/>`;
    case 'fall': return garland(['#e8733a', '#ffc04d', '#d9534f', '#f2994a'], '#b4835a') + `<ellipse cx="234" cy="122" rx="10" ry="7" fill="#f2994a" ${st(1.1)}/><ellipse cx="248" cy="124" rx="7" ry="5" fill="#ffb86b" ${st(1.1)}/><path d="M234 115 q1 -4 4 -4 M248 119 q1 -3 3 -3" stroke="#6fa856" stroke-width="1.6" fill="none"/><path d="M226 128 V98 l-6 -6 M226 104 l8 -8" stroke="#c98b5a" stroke-width="2"/>${[[218, 90], [236, 94], [226, 96]].map(([x, y], i) => `<path d="M${x} ${y} l3 -4 l3 4 l-3 2Z" fill="${['#e8733a', '#ffc04d', '#d9534f'][i]}" ${st(.6)}/>`).join('')}`;
    case 'winter': return garland(['#ff6f91', '#ffd36e', '#7fd0e8', '#8fd16f'], '#5fae7a') + `<rect x="233" y="120" width="10" height="8" fill="#b4835a" ${st(1)}/><path d="M238 70 L252 96 h-6 L256 112 h-8 L260 122 H216 L228 112 h-8 L230 96 h-6Z" fill="#5fae7a" ${st(1.2)}/><path d="${starPath(238, 70, 5)}" fill="#ffd36e" ${st(.9)}/>${[[232, 92], [244, 100], [228, 108], [248, 114], [238, 116], [236, 84]].map(([x, y], i) => `<circle class="${night ? 'sv-twinkle' : ''}" style="animation-delay:${i * .3}s" cx="${x}" cy="${y}" r="2" fill="${['#ff6f91', '#ffd36e', '#7fd0e8'][i % 3]}" ${st(.6)}/>`).join('')}<rect x="222" y="122" width="9" height="7" rx="1" fill="#ff8fb1" ${st(.8)}/><rect x="246" y="123" width="8" height="6" rx="1" fill="#a9c8f5" ${st(.8)}/>`;
    default: return `<path d="M238 128 l-6 -14 h12Z" fill="#ff9f80" ${st(1.2)}/><path d="M238 114 q-12 -10 -6 -24 q6 8 6 24 q0 -18 8 -26 q4 14 -8 26" fill="#8fd16f" ${st(1.1)}/>`;
  }
}
// o: { night, keys, receptionist (cow svg), bellhop (cow svg or ''), concierge (cow svg or ''), grade }
export function lobbyArt(o) {
  const W = 360; const H = 150;
  let g = `<defs><pattern id="svp-lobby" width="16" height="16" patternUnits="userSpaceOnUse"><rect width="16" height="16" fill="#fff1dc"/><path d="M8 0 V16" stroke="#ffe0bf" stroke-width="5"/></pattern></defs>`;
  g += `<rect width="${W}" height="${H}" fill="url(#svp-lobby)"/><rect y="98" width="${W}" height="6" fill="#f2c9a3"/><path d="M0 98 H${W}" ${st(1)}/>`;
  // checkered floor
  g += `<rect y="128" width="${W}" height="22" fill="#fffaf3"/>${Array.from({ length: 23 }, (_, i) => `<rect x="${i * 16}" y="${128 + (i % 2) * 11}" width="16" height="11" fill="#f3d6c4"/>`).join('')}<path d="M0 128 H${W}" ${st(1.4)}/>`;
  // the lift doors at the foot of the shaft
  g += `<rect x="3" y="58" width="26" height="70" rx="2" fill="#e9eef5" ${st(1.6)}/><path d="M16 58 V128" ${st(1.2)}/><rect x="6" y="48" width="20" height="8" rx="3" fill="#fffdf9" ${st(1)}/><text x="16" y="55" font-size="6.5" text-anchor="middle" font-family="Sour Gummy" font-weight="800" fill="${O}">▲▼</text>`;
  // big arched windows looking out to sea
  for (const x of [50, 150]) g += `<path d="M${x} 96 V48 q20 -24 40 0 V96Z" fill="${o.night ? '#3c4a8a' : o.season === 'winter' ? '#e6eef8' : '#dff3ff'}" ${st(1.6)}/><rect x="${x}" y="78" width="40" height="18" fill="${o.night ? '#2f5a8a' : o.season === 'winter' ? '#9cc3dd' : '#8fd0f0'}" opacity=".9"/>${o.season === 'winter' && !o.night ? [8, 20, 32, 14, 28].map((d, i) => `<circle cx="${x + d}" cy="${50 + i * 6}" r="1.2" fill="#fff"/>`).join('') : ''}<path d="M${x + 20} 30 V96 M${x} 64 H${x + 40}" stroke="#fff" stroke-width="1.4"/><path d="M${x} 96 V48 q20 -24 40 0 V96Z" fill="none" ${st(1.6)}/>`;
  // chandelier
  g += `<path d="M120 0 V14" ${st(1.2)}/><path d="M100 22 q20 12 40 0" fill="none" stroke="#e8b94f" stroke-width="2.4"/><path d="M106 18 q14 8 28 0" fill="none" stroke="#e8b94f" stroke-width="2"/>${[100, 110, 120, 130, 140].map((x, i) => `<circle cx="${x}" cy="${22 + (i === 2 ? 6 : i % 2 ? 4 : 0)}" r="2.6" fill="#fff3b0" ${st(.8)}/>`).join('')}${o.night ? `<circle cx="120" cy="24" r="26" fill="#fff3b0" opacity=".25"/>` : ''}`;
  // plants
  g += `<path d="M40 128 l-6 -14 h12Z" fill="#ff9f80" ${st(1.2)}/><path d="M40 114 q-12 -10 -6 -24 q6 8 6 24 q0 -18 8 -26 q4 14 -8 26" fill="#8fd16f" ${st(1.1)}/>`;
  g += lobbySeason(o.season || '', !!o.night);
  // key rack: one key for every room
  g += `<rect x="262" y="18" width="88" height="34" rx="4" fill="#d9a77a" ${st(1.4)}/>${Array.from({ length: Math.min(30, o.keys) }, (_, i) => `<g transform="translate(${268 + (i % 10) * 8} ${24 + Math.floor(i / 10) * 9})"><circle r="1.6" fill="#fff3b0" stroke="${O}" stroke-width=".6"/><path d="M0 1.6 v3.4" stroke="#e8b94f" stroke-width="1.2"/></g>`).join('')}`;
  // the receptionist behind the front desk
  g += `<g class="sv-desk-cow">${cowAt(o.receptionist, 282, 50, 50)}</g><path d="M292 60 l7 4 l7 -4" fill="#f2805a" ${st(.8)}/>`;
  if (o.concierge) g += cowAt(o.concierge, 318, 56, 40) + `<path d="M330 104 l5 3 l5 -3 v6 l-5 -3 l-5 3Z" fill="#4a4a8a" stroke="${O}" stroke-width=".7"/>`;
  g += `<path d="M256 128 V96 H356 V128Z" fill="#f2805a" ${st(1.8)}/><rect x="252" y="90" width="108" height="8" rx="3" fill="#fffdf9" ${st(1.6)}/><rect x="268" y="104" width="76" height="14" rx="7" fill="#fffdf9" ${st(1.3)}/><text x="306" y="114.5" font-size="8.5" text-anchor="middle" font-family="Sour Gummy" font-weight="800" fill="#e0709a">RECEPTION</text>`;
  g += `<path d="M270 90 q0 -8 7 -8 q7 0 7 8Z" fill="#ffd36e" ${st(1.1)}/><circle cx="277" cy="80.5" r="1.4" fill="#ffd36e" ${st(.8)}/>`;
  // a luggage trolley by the lift, with Pip the bellhop if he is hired
  g += `<g transform="translate(34 98)"><path d="M0 30 h26 M2 0 V30 M24 0 V30 M2 0 q11 -8 22 0" fill="none" stroke="#e8b94f" stroke-width="2"/><rect x="5" y="12" width="16" height="12" rx="2" fill="#a9c8f5" ${st(1)}/><rect x="7" y="4" width="11" height="8" rx="2" fill="#ff9fbf" ${st(1)}/><circle cx="4" cy="31" r="2" fill="${O}"/><circle cx="22" cy="31" r="2" fill="${O}"/></g>`;
  if (o.bellhop) g += cowAt(o.bellhop, 60, 96, 30) + `<rect x="69" y="98" width="12" height="5" rx="1.5" fill="#e0505a" ${st(.8)}/><rect x="71" y="95" width="8" height="4" rx="1" fill="#e0505a" ${st(.8)}/>`;
  return `<svg viewBox="0 0 ${W} ${H}" class="sv-lobbyart" preserveAspectRatio="xMidYMax slice">${g}</svg>`;
}

// ---------- the front garden and the beach ----------
// Trees for each season: blossom in spring, palms in summer, maples in fall and snowy pines in winter.
function gardenTree(sea, x, y) {
  if (sea === 'spring' || sea === 'fall') {
    const c = sea === 'spring' ? ['#ffb3cf', '#ffc9dc'] : ['#f2994a', '#ffc04d'];
    return `<path d="M${x} ${y} V${y - 26}" stroke="#8a5a3a" stroke-width="5" stroke-linecap="round"/><g class="sv-sway" style="transform-origin:${x}px ${y - 26}px" ${st(1.1)}><circle cx="${x - 10}" cy="${y - 30}" r="11" fill="${c[0]}"/><circle cx="${x + 9}" cy="${y - 32}" r="11" fill="${c[1]}"/><circle cx="${x}" cy="${y - 42}" r="12" fill="${c[0]}"/></g>`;
  }
  if (sea === 'winter') return `<rect x="${x - 2.5}" y="${y - 8}" width="5" height="8" fill="#8a5a3a"/><path d="M${x} ${y - 52} L${x + 13} ${y - 30} h-5 L${x + 17} ${y - 8} H${x - 17} L${x - 8} ${y - 30} h-5Z" fill="#5fae7a" ${st(1.1)}/><path d="M${x} ${y - 52} l6 10 q-6 3 -12 0Z M${x - 9} ${y - 27} q9 4 18 0 l2 4 q-11 4 -22 0Z M${x - 13} ${y - 10} q13 4 26 0 l1 2 q-14 4 -28 0Z" fill="#fff"/>`;
  return `<path d="M${x} ${y} q-4 -22 2 -42" fill="none" stroke="#b4835a" stroke-width="5" stroke-linecap="round"/><path d="M${x} ${y} q-4 -22 2 -42" fill="none" ${st(1.1)}/><g class="sv-sway" style="transform-origin:${x + 2}px ${y - 42}px">${[-150, -110, -60, -20, 20].map((a) => `<path d="M${x + 2} ${y - 42} q${Math.cos(a * Math.PI / 180) * 12} ${Math.sin(a * Math.PI / 180) * 12 - 6} ${Math.cos(a * Math.PI / 180) * 22} ${Math.sin(a * Math.PI / 180) * 22 + 4}" fill="none" stroke="#6fbf6a" stroke-width="4" stroke-linecap="round"/>`).join('')}</g>`;
}
// o: { night, sunbather (cow svg or ''), season }
export function gardenArt(o) {
  const W = 360; const sea = o.season || 'summer';
  const grass = { spring: '#c9eab4', summer: '#b8e39a', fall: '#e4d394', winter: '#f4f8fc' }[sea];
  let g = '';
  g += `<rect width="${W}" height="64" fill="${grass}"/><rect x="150" y="0" width="60" height="64" fill="${sea === 'winter' ? '#e3e8ee' : '#f3e3c8'}"/><path d="M150 0 V64 M210 0 V64" ${st(1.2)}/>`;
  g += `<rect x="140" y="0" width="80" height="8" fill="${sea === 'winter' ? '#dfe7f0' : '#e6d2b0'}" ${st(1.2)}/>`;
  // hedges with flowers (or snow), then the trees and lamps
  const fl = { spring: ['#ff8fb1', '#ffd36e', '#fff'], summer: ['#ff6f91', '#ffd36e', '#7fd0e8'], fall: ['#e8733a', '#ffc04d', '#d9534f'], winter: ['#e05a6a', '#e05a6a', '#e05a6a'] }[sea];
  for (const x of [20, 96, 226, 300]) {
    g += `<rect x="${x}" y="8" width="44" height="14" rx="7" fill="${sea === 'fall' ? '#a9c46a' : '#8fd16f'}" ${st(1.3)}/>`;
    if (sea === 'winter') g += `<path d="M${x + 2} 13 q4 -7 10 -5 q6 -4 12 0 q6 -4 10 0 q8 -2 10 5 q-21 -3 -42 0Z" fill="#fff" stroke="#b9cbe0" stroke-width=".8"/>${[0, 1, 2].map((i) => `<circle cx="${x + 10 + i * 12}" cy="${17 + (i % 2) * 2}" r="1.6" fill="#e05a6a"/>`).join('')}`;
    else g += [0, 1, 2].map((i) => `<circle cx="${x + 10 + i * 12}" cy="${12 + (i % 2) * 4}" r="2" fill="${fl[i]}" stroke="${O}" stroke-width=".6"/>`).join('');
  }
  g += gardenTree(sea, 12, 60) + gardenTree(sea, 346, 60);
  for (const x of [140, 220]) g += `<path d="M${x} 58 V30" ${st(1.6)}/><circle cx="${x}" cy="28" r="4" fill="${o.night ? '#fff3b0' : '#fffdf9'}" ${st(1.2)}/>${o.night ? `<circle cx="${x}" cy="28" r="12" fill="#fff3b0" opacity=".35"/>` : ''}${sea === 'winter' ? `<path d="M${x - 5} 25 q5 -5 10 0Z" fill="#fff"/><path d="M${x} 40 l-6 4 M${x} 40 l6 4" stroke="#e05a6a" stroke-width="2"/>` : ''}`;
  // fountain (frozen in winter)
  const water = sea === 'winter' ? '#e8f4fb' : '#8fd0f0';
  g += `<ellipse cx="72" cy="46" rx="24" ry="7" fill="${water}" ${st(1.4)}/><path d="M66 46 V34 h12 V46" fill="#fffdf9" ${st(1.2)}/>${sea === 'winter' ? `<path d="M64 34 q2 -6 8 -6 q6 0 8 6Z" fill="#fff" stroke="#b9cbe0" stroke-width=".8"/><path d="M58 48 q6 -2 10 1 M78 44 q5 2 9 0" stroke="#b9d7ea" stroke-width="1" fill="none"/>` : `<path class="sv-spout" d="M72 34 q-8 -12 -14 4 M72 34 q8 -12 14 4" fill="none" stroke="#8fd0f0" stroke-width="2"/>`}`;
  // a bench
  g += `<rect x="262" y="40" width="40" height="5" rx="2" fill="#b4835a" ${st(1.2)}/><rect x="262" y="32" width="40" height="5" rx="2" fill="#b4835a" ${st(1.2)}/><path d="M266 45 V54 M298 45 V54" ${st(1.4)}/>${sea === 'winter' ? `<path d="M262 32 q20 -4 40 0Z M262 40 q20 -3 40 0Z" fill="#fff" stroke="#b9cbe0" stroke-width=".6"/>` : ''}`;
  // the road where the shuttle stops
  g += `<rect y="64" width="${W}" height="30" fill="#bdb6c9"/><path d="M0 64 H${W} M0 94 H${W}" ${st(1.4)}/><path d="M0 79 H${W}" stroke="#fff" stroke-width="2" stroke-dasharray="10 8"/>`;
  if (sea === 'winter') g += `<path d="M0 64 q30 4 60 0 q40 5 80 0 q50 4 100 0 q60 5 120 0V67 H0Z" fill="#fff" opacity=".9"/>`;
  g += `<rect x="232" y="56" width="3" height="10" fill="${O}"/><rect x="224" y="46" width="20" height="10" rx="2" fill="#ffd36e" ${st(1)}/><text x="234" y="53.5" font-size="5.5" text-anchor="middle" font-family="Sour Gummy" font-weight="800" fill="${O}">BUS</text>`;
  // promenade, the beach and the sea
  const sand = sea === 'winter' ? '#eef2f6' : '#fbe7b8';
  g += `<rect y="94" width="${W}" height="12" fill="${sea === 'winter' ? '#e8edf3' : '#f6e7c8'}"/>${Array.from({ length: 30 }, (_, i) => `<path d="M${i * 12 + 6} 94 v12" stroke="${sea === 'winter' ? '#d6dfe9' : '#e6d2b0'}" stroke-width="1"/>`).join('')}<path d="M0 106 H${W}" ${st(1.2)}/>`;
  g += `<rect y="106" width="${W}" height="40" fill="${sand}"/>`;
  if (sea === 'summer' || sea === 'spring') {
    g += `<path d="M60 136 V110" ${st(1.4)}/><path d="M38 112 q22 -18 44 0Z" fill="#ff8fa8" ${st(1.3)}/><path d="M49 112 q11 -16 22 0" fill="#fff" ${st(1)}/><rect x="70" y="128" width="34" height="10" rx="2" fill="#a9c8f5" ${st(1.1)}/><path d="M74 128 v10 M82 128 v10 M90 128 v10 M98 128 v10" stroke="#fff" stroke-width="1.6"/>`;
    if (o.sunbather) g += cowAt(o.sunbather, 74, 104, 26);
  }
  if (sea === 'summer') g += `<path d="M318 140 V112" ${st(1.4)}/><path d="M296 114 q22 -18 44 0Z" fill="#7fd0e8" ${st(1.3)}/><path d="M307 114 q11 -16 22 0" fill="#fff" ${st(1)}/><rect x="250" y="130" width="30" height="9" rx="2" fill="#ffd36e" ${st(1.1)}/><circle cx="226" cy="128" r="5" fill="#fff" ${st(1)}/><path d="M221 128 q5 -3 10 0" fill="#ff8fb1"/><circle cx="226" cy="128" r="5" fill="none" ${st(1)}/>`;
  if (sea === 'fall') g += `<path d="M60 136 V114" ${st(1.4)}/><path d="M44 116 q16 -12 32 0Z" fill="#e8875a" ${st(1.2)}/>${[[120, 120], [180, 132], [240, 118], [300, 134], [40, 138]].map(([x, y], i) => `<path d="M${x} ${y} l2.4 -2.4 l2.4 2.4 l-2.4 1.4Z" fill="${['#e8733a', '#ffc04d', '#d9534f'][i % 3]}"/>`).join('')}`;
  if (sea === 'winter') g += `<g transform="translate(70 138)">${TROPHY_SNOW()}</g><path d="M0 108 q40 4 80 0 q60 5 120 0 q80 4 160 0" fill="none" stroke="#fff" stroke-width="3"/>`;
  g += `<path d="M200 132 q4 -6 8 0Z" fill="#ffc9dc" ${st(1)}/>${sea !== 'winter' ? `<path d="M290 124 l-6 10 h12Z" fill="#ff9f80" ${st(1)}/><rect x="284" y="120" width="12" height="5" rx="1" fill="#ffd36e" ${st(.9)}/>` : ''}<path d="M150 122 q3 -4 6 0 q-3 4 -6 0Z" fill="#ffe08a" ${st(.8)}/>`;
  const seaC = o.night ? '#2f5a8a' : { spring: '#8fd0f0', summer: '#6fc6ee', fall: '#7fb8d8', winter: '#9cc3dd' }[sea];
  g += `<rect y="146" width="${W}" height="44" fill="${seaC}"/><g class="sv-waves"><path d="M-40 148 ${Array.from({ length: 22 }, () => 'q10 -6 20 0').join(' ')}" fill="none" stroke="#fff" stroke-width="2.2"/></g><path d="M0 146 H${W}" ${st(1.2)}/>`;
  g += `<g class="sv-boat"><path d="M250 172 h34 l-6 8 h-22Z" fill="#fffdf9" ${st(1.2)}/><path d="M266 172 V152 l12 18Z" fill="${sea === 'fall' ? '#ffc04d' : sea === 'winter' ? '#e05a6a' : '#ff8fb1'}" ${st(1.1)}/></g>`;
  if (sea === 'summer') g += `<g class="sv-boat" style="animation-delay:-2s"><path d="M80 176 h22 l-4 6 h-14Z" fill="#ffd36e" ${st(1)}/><path d="M91 176 V162 l8 12Z" fill="#7fd0e8" ${st(1)}/></g>`;
  if (o.night) g += `<rect width="${W}" height="190" fill="#1e2350" opacity=".25"/>`;
  return `<svg viewBox="0 0 ${W} 190" class="sv-gardenart">${g}</svg>`;
}
const TROPHY_SNOW = () => TROPHY.winter(0, 0);

// The shuttle bus that brings new guests.
export const busArt = () => `<svg viewBox="0 0 90 44"><rect x="4" y="6" width="80" height="30" rx="8" fill="#ffd36e" ${st(1.8)}/><rect x="4" y="22" width="80" height="6" fill="#f2805a"/>${[12, 28, 44, 60].map((x) => `<rect x="${x}" y="10" width="12" height="10" rx="2" fill="#dff3ff" ${st(1.2)}/>`).join('')}<rect x="74" y="10" width="8" height="16" rx="2" fill="#dff3ff" ${st(1.2)}/><circle cx="22" cy="37" r="6" fill="#6b4a3f"/><circle cx="22" cy="37" r="2.4" fill="#ddd"/><circle cx="68" cy="37" r="6" fill="#6b4a3f"/><circle cx="68" cy="37" r="2.4" fill="#ddd"/><text x="44" y="33" font-size="5.5" text-anchor="middle" font-family="Sour Gummy" font-weight="800" fill="#fff">SEAVIEW</text></svg>`;

// Little badges for the special guests.
export const KIND_BADGE = { vip: '🌟', family: '👪', honey: '💞', celeb: '🕶️', inspector: '📋' };

// ---------- the ballroom and the staff room (3D boxes like the rooms) ----------
// A wide room box: back wall, side walls, ceiling and a floor running towards you.
function box(W, H, wall, wall2, floor, inset = 12) {
  const L = inset; const R = W - inset; const T = 7; const B = H - 16;
  return { L, R, T, B, g: `<rect width="${W}" height="${H}" fill="${wall}"/><path d="M0 0 H${W} L${R} ${T} H${L}Z" fill="${wall2}"/><path d="M0 0 L${L} ${T} V${B} L0 ${H}Z" fill="${wall2}"/><path d="M0 0 L${L} ${T} V${B} L0 ${H}Z" fill="#5a3a30" opacity=".12"/><path d="M${W} 0 L${R} ${T} V${B} L${W} ${H}Z" fill="${wall2}"/><path d="M${W} 0 L${R} ${T} V${B} L${W} ${H}Z" fill="#5a3a30" opacity=".06"/><path d="M${L} ${B} H${R} L${W} ${H} H0Z" fill="${floor}"/>${Array.from({ length: 7 }, (_, i) => { const bx = L + (R - L) * (i + 1) / 8; const fx = W / 2 + (bx - W / 2) * 1.5; return `<path d="M${bx.toFixed(1)} ${B} L${fx.toFixed(1)} ${H}" stroke="#000" stroke-opacity=".08" stroke-width="1"/>`; }).join('')}<path d="M0 0 L${L} ${T} H${R} L${W} 0 M${L} ${T} V${B} H${R} V${T} M0 ${H} L${L} ${B} M${W} ${H} L${R} ${B}" fill="none" stroke="${O}" stroke-width="1" opacity=".5"/>` };
}
const DECOR_ART = {
  balloons: (L, R, T) => [0.12, 0.3, 0.7, 0.88].map((t, i) => { const x = L + (R - L) * t; return `<path d="M${x} ${T + 30} V${T + 18}" stroke="${O}" stroke-width=".6"/><ellipse class="sv-bob" style="animation-delay:${i * .3}s" cx="${x}" cy="${T + 13}" rx="4.5" ry="5.5" fill="${['#ff8fb1', '#ffd36e', '#7fd0e8', '#8fd16f'][i]}" ${st(.8)}/>`; }).join(''),
  flowers: (L, R, T, B) => [0.1, 0.9].map((t) => { const x = L + (R - L) * t; return `<path d="M${x - 5} ${B} l2 -9 h6 l2 9Z" fill="#fff" ${st(.8)}/>${[-3, 0, 3].map((d, i) => `<circle cx="${x + d}" cy="${B - 12 - (i % 2) * 2}" r="3" fill="${['#ff8fb1', '#ffd36e', '#c6a8f0'][i]}" ${st(.6)}/>`).join('')}`; }).join(''),
  lights: (L, R, T) => `<path d="M${L} ${T + 4} Q${(L + R) / 2} ${T + 16} ${R} ${T + 4}" fill="none" stroke="${O}" stroke-width=".6"/>${Array.from({ length: 14 }, (_, i) => { const t = (i + 0.5) / 14; const x = L + t * (R - L); const y = T + 4 + Math.sin(t * Math.PI) * 11; return `<circle class="sv-twinkle" style="animation-delay:${(i % 4) * .3}s" cx="${x.toFixed(1)}" cy="${(y + 1.5).toFixed(1)}" r="1.6" fill="${['#fff3b0', '#ffd36e', '#ffc9dc'][i % 3]}"/>`; }).join('')}`,
  bunting: (L, R, T) => `<path d="M${L} ${T + 3} Q${(L + R) / 2} ${T + 12} ${R} ${T + 3}" fill="none" stroke="${O}" stroke-width=".6"/>${Array.from({ length: 12 }, (_, i) => { const t = (i + 0.5) / 12; const x = L + t * (R - L); const y = T + 3 + Math.sin(t * Math.PI) * 8.5; return `<path d="M${(x - 3).toFixed(1)} ${y.toFixed(1)} h6 l-3 6Z" fill="${['#ff8fb1', '#7fd0e8', '#ffd36e', '#8fd16f'][i % 4]}" stroke="${O}" stroke-width=".4"/>`; }).join('')}`,
  candles: (L, R, T, B) => [0.2, 0.35, 0.65, 0.8].map((t, i) => { const x = L + (R - L) * t; return `<rect x="${x - 1.5}" y="${B - 30}" width="3" height="8" fill="#fffdf9" ${st(.6)}/><ellipse class="sv-twinkle" style="animation-delay:${i * .25}s" cx="${x}" cy="${B - 32}" rx="1.4" ry="2.4" fill="#ffc04d"/><circle cx="${x}" cy="${B - 30}" r="7" fill="#fff3b0" opacity=".3"/>`; }).join(''),
};
const FOOD_ART = { cake: '🎂', sandwich: '🥪', icecream: '🍨', cheese: '🧀', cookies: '🍪' };
const MUSIC_ART = { quartet: '🎻', dj: '🎧', piano: '🎹', brass: '🎺', karaoke: '🎤' };
// o: { open, picks: {decor, food, music} or null, dancers: [cow svg], night, big }
export function ballroomArt(o) {
  const W = 200; const H = 70; const b = box(W, H, '#fff1e0', '#f6dcc2', '#e9c48f');
  let g = b.g;
  // panelled back wall with tall windows and a chandelier
  g += [0.18, 0.5, 0.82].map((t) => { const x = b.L + (b.R - b.L) * t; return `<path d="M${x - 9} ${b.B - 10} V${b.T + 14} q9 -10 18 0 V${b.B - 10}Z" fill="${o.night ? '#3c4a8a' : '#dff3ff'}" ${st(1)}/><path d="M${x} ${b.T + 6} V${b.B - 10} M${x - 9} ${b.T + 26} H${x + 9}" stroke="#fff" stroke-width="1"/>`; }).join('');
  g += `<path d="M${b.L} ${b.B - 6} H${b.R}" stroke="#e6c7a0" stroke-width="5"/>`;
  g += `<path d="M100 0 V8" stroke="${O}" stroke-width=".8"/><path d="M86 12 q14 8 28 0" fill="none" stroke="#e8b94f" stroke-width="2"/>${[86, 93, 100, 107, 114].map((x, i) => `<circle cx="${x}" cy="${12 + (i === 2 ? 4 : i % 2 ? 3 : 0)}" r="1.8" fill="#fff3b0" ${st(.5)}/>`).join('')}${o.night ? '<circle cx="100" cy="14" r="18" fill="#fff3b0" opacity=".25"/>' : ''}`;
  // a little stage on the right
  g += `<path d="M${b.R - 34} ${b.B} V${b.B - 4} H${b.R} V${b.B}Z" fill="#c98b5a" ${st(.8)}/><path d="M${b.R - 36} ${b.T + 2} q3 18 0 ${b.B - b.T - 6} h4 q-2 -18 0 -${b.B - b.T - 6}Z M${b.R + 2} ${b.T + 2} q-3 18 0 ${b.B - b.T - 6} h-4 q2 -18 0 -${b.B - b.T - 6}Z" fill="#e0505a" ${st(.7)}/>`;
  if (o.picks) {
    g += DECOR_ART[o.picks.decor](b.L, b.R, b.T, b.B);
    g += `<text x="${b.R - 17}" y="${b.B - 7}" font-size="12" text-anchor="middle">${MUSIC_ART[o.picks.music]}</text>`;
    g += `<rect x="${b.L + 6}" y="${b.B + 2}" width="30" height="4" rx="1.5" fill="#fff" ${st(.8)}/><path d="M${b.L + 10} ${b.B + 6} V${b.B + 12} M${b.L + 32} ${b.B + 6} V${b.B + 12}" ${st(1)}/><text x="${b.L + 21}" y="${b.B + 2}" font-size="10" text-anchor="middle">${FOOD_ART[o.picks.food]}</text>`;
    (o.dancers || []).slice(0, 4).forEach((c, i) => { g += `<g class="sv-dance" style="animation-delay:${i * .25}s;transform-origin:${70 + i * 22}px ${H - 6}px">${cowAt(c, 58 + i * 22, H - 34, 24)}</g>`; });
  } else if (o.open) {
    g += `<rect x="70" y="${b.B + 3}" width="60" height="9" rx="4" fill="#fffdf9" ${st(1)}/><text x="100" y="${b.B + 10}" font-size="6.5" text-anchor="middle" font-family="Sour Gummy" font-weight="800" fill="${O}">Tap to plan an event</text>`;
  }
  if (o.night) g += `<rect width="${W}" height="${H}" fill="#3a2a60" opacity=".14"/>`;
  return `<svg viewBox="0 0 ${W} ${H}" class="sv-aart" preserveAspectRatio="xMidYMid slice">${g}</svg>`;
}
// o: { resting: [cow svg], sofa, coffee, radio, night }
export function staffRoomArt(o) {
  const W = 100; const H = 70; const b = box(W, H, '#eaf4e4', '#d3e6c8', '#d9c09a', 10);
  let g = b.g;
  g += `<rect x="${b.L + 4}" y="${b.T + 6}" width="22" height="16" rx="1" fill="#fffdf9" ${st(.8)}/><path d="M${b.L + 7} ${b.T + 11} h10 M${b.L + 7} ${b.T + 15} h14 M${b.L + 7} ${b.T + 19} h8" stroke="#c9b9a6" stroke-width="1"/><text x="${b.L + 15}" y="${b.T + 5}" font-size="4.5" text-anchor="middle" font-family="Sour Gummy" font-weight="800" fill="${O}">ROTA</text>`;
  g += o.sofa ? `<path d="M${b.L + 8} ${b.B + 2} V${b.B - 12} q0 -4 4 -4 h42 q4 0 4 4 V${b.B + 2}Z" fill="#c6a8f0" ${st(1)}/><rect x="${b.L + 6}" y="${b.B - 6}" width="58" height="9" rx="3" fill="#d9c6f5" ${st(1)}/>` : `<rect x="${b.L + 10}" y="${b.B - 6}" width="18" height="4" rx="1" fill="#b4835a" ${st(.8)}/><path d="M${b.L + 12} ${b.B - 2} V${b.B + 4} M${b.L + 26} ${b.B - 2} V${b.B + 4}" ${st(1)}/><rect x="${b.L + 36}" y="${b.B - 6}" width="18" height="4" rx="1" fill="#b4835a" ${st(.8)}/><path d="M${b.L + 38} ${b.B - 2} V${b.B + 4} M${b.L + 52} ${b.B - 2} V${b.B + 4}" ${st(1)}/>`;
  if (o.coffee) g += `<rect x="${b.R - 16}" y="${b.B - 20}" width="12" height="16" rx="2" fill="#ff8fb1" ${st(.9)}/><rect x="${b.R - 13}" y="${b.B - 12}" width="6" height="5" fill="#fff" ${st(.6)}/><path class="sv-steam" d="M${b.R - 10} ${b.B - 14} q-2 -4 0 -7" stroke="#fff" stroke-width="1.2" fill="none"/>`;
  else g += `<path d="M${b.R - 10} ${b.B} l-4 -10 h8Z" fill="#ff9f80" ${st(.8)}/><path d="M${b.R - 10} ${b.B - 10} q-6 -6 -3 -14 q3 6 3 14 q0 -10 5 -14 q2 8 -5 14" fill="#8fd16f" ${st(.7)}/>`;
  if (o.radio) g += `<rect x="${b.R - 30}" y="${b.T + 8}" width="14" height="9" rx="2" fill="#ffd36e" ${st(.8)}/><circle cx="${b.R - 26}" cy="${b.T + 12.5}" r="2.4" fill="${O}"/><text class="sv-bob" x="${b.R - 16}" y="${b.T + 7}" font-size="6">🎵</text>`;
  (o.resting || []).slice(0, 3).forEach((c, i) => { g += cowAt(c, b.L + 6 + i * 18, b.B - 26, 22); });
  if (o.night) g += `<rect width="${W}" height="${H}" fill="#1e2350" opacity=".2"/>`;
  return `<svg viewBox="0 0 ${W} ${H}" class="sv-aart" preserveAspectRatio="xMidYMid slice">${g}</svg>`;
}


// Furniture you can place in a room is drawn in hoteldecor.js.
// Room lighting: a tint across the room, and fairy lights for the last one.
const LIGHTS = {
  warm: (L, R, Tp, H) => `<rect width="100" height="${H}" fill="#ffd36e" opacity=".12"/>`,
  rose: (L, R, Tp, H) => `<rect width="100" height="${H}" fill="#ff8fb1" opacity=".12"/>`,
  ocean: (L, R, Tp, H) => `<rect width="100" height="${H}" fill="#7fc6ee" opacity=".13"/>`,
  fairy: (L, R, Tp, H) => `<rect width="100" height="${H}" fill="#c6a8f0" opacity=".08"/>${[0, 1].map((k) => `<path d="M${L} ${Tp + 2 + k * 6} Q50 ${Tp + 10 + k * 6} ${R} ${Tp + 2 + k * 6}" fill="none" stroke="${O}" stroke-width=".4"/>`).join('')}${Array.from({ length: 16 }, (_, i) => { const k = i % 2; const t = (Math.floor(i / 2) + 0.5) / 8; const x = L + t * (R - L); const y = Tp + 2 + k * 6 + Math.sin(t * Math.PI) * 8; return `<circle class="sv-twinkle" style="animation-delay:${(i % 4) * .3}s" cx="${x.toFixed(1)}" cy="${(y + 1).toFixed(1)}" r="1" fill="#fff3b0"/>`; }).join('')}`,
};
// Marmalade, the hotel cat (x/y = bottom middle).
export function catArt(x, y, k = 1) {
  return `<g transform="translate(${x} ${y}) scale(${k})"><path d="M8 -4 q8 -2 6 -12" stroke="#f2a65a" stroke-width="3" fill="none" stroke-linecap="round"/><ellipse cx="0" cy="-5" rx="9" ry="6" fill="#f2a65a" ${st(1)}/><circle cx="-6" cy="-12" r="5.5" fill="#f2a65a" ${st(1)}/><path d="M-10.5 -15 l1 -5 l3.5 3Z M-5 -17 l3 -4 l1 5Z" fill="#f2a65a" ${st(.8)}/><path d="M-9 -12 q1 1 2 0 M-5 -12 q1 1 2 0" stroke="${O}" stroke-width=".8" fill="none"/><path d="M-6 -10 l-1 1 h2Z" fill="#ff8fb1"/><path d="M-2 -6 q2 -2 4 0 M2 -7 q2 -2 4 0" stroke="#d98a3a" stroke-width="1" fill="none"/></g>`;
}
// The hotel restaurant: tables by the windows, a pass to the kitchen, and diners.
export function restaurantArt(o) {
  const W = 200; const H = 70; const b = box(W, H, '#fff6e6', '#f3dcc0', '#c98b5a');
  let g = b.g;
  g += [0.15, 0.4].map((t) => { const x = b.L + (b.R - b.L) * t; return `<rect x="${x - 10}" y="${b.T + 8}" width="20" height="22" rx="2" fill="${o.night ? '#3c4a8a' : '#dff3ff'}" ${st(1)}/><path d="M${x} ${b.T + 8} V${b.T + 30}" stroke="#fff" stroke-width="1"/>`; }).join('');
  g += `<rect x="${b.R - 58}" y="${b.T + 6}" width="54" height="26" rx="2" fill="#e9eef5" ${st(1)}/><rect x="${b.R - 58}" y="${b.T + 26}" width="54" height="5" fill="#fffdf9" ${st(1)}/><text x="${b.R - 31}" y="${b.T + 16}" font-size="7" text-anchor="middle" font-family="Sour Gummy" font-weight="800" fill="#e0709a">KITCHEN</text>${(o.dishes || []).slice(0, 4).map((d, i) => `<text x="${b.R - 50 + i * 12}" y="${b.T + 26}" font-size="8" text-anchor="middle">${d}</text>`).join('')}`;
  if (o.chef) g += `<g>${cowAt(o.chef, b.R - 40, b.T + 4, 20)}</g><path d="M${b.R - 34} ${b.T + 6} q0 -6 4 -5 q1 -4 5 -2 q4 -2 4 3 q4 0 2 5Z" fill="#fff" ${st(.7)}/>`;
  [0.18, 0.5].forEach((t, i) => { const x = b.L + (b.R - b.L) * t; g += `<ellipse cx="${x}" cy="${b.B + 2}" rx="13" ry="3.5" fill="#fff" ${st(1)}/><path d="M${x} ${b.B + 5} V${b.B + 12}" ${st(1.4)}/><circle cx="${x - 3}" cy="${b.B}" r="1.5" fill="#ff8fb1"/>`; if (o.diners && o.diners[i]) g += cowAt(o.diners[i], x - 22, b.B - 20, 20); });
  if (o.night) g += `<rect width="${W}" height="${H}" fill="#3a2a60" opacity=".14"/>`;
  return `<svg viewBox="0 0 ${W} ${H}" class="sv-aart" preserveAspectRatio="xMidYMid slice">${g}</svg>`;
}
// The pet spa: a little bath, a dryer and a grooming table.
export function petSpaArt(o) {
  const W = 100; const H = 70; const b = box(W, H, '#eef7ff', '#d6e9f8', '#bfe3f0', 10);
  let g = b.g;
  g += `<path d="M${b.L + 4} ${b.B - 2} h30 v-8 q0 -4 -4 -4 h-22 q-4 0 -4 4Z" fill="#fff" ${st(1)}/>${[0, 1, 2].map((i) => `<circle class="sv-bob" style="animation-delay:${i * .3}s" cx="${b.L + 10 + i * 8}" cy="${b.B - 16 - (i % 2) * 3}" r="2.5" fill="#fff" stroke="#9cc3dd" stroke-width=".7"/>`).join('')}`;
  g += `<path d="M${b.R - 18} ${b.B} V${b.B - 22} q0 -6 6 -6" ${st(1.2)} fill="none"/><path d="M${b.R - 12} ${b.B - 30} q8 0 8 6 q0 4 -8 4Z" fill="#ff8fb1" ${st(1)}/>`;
  (o.pets || []).slice(0, 2).forEach((p, i) => { g += `<text x="${b.L + 14 + i * 26}" y="${b.B - 3}" font-size="13" text-anchor="middle">${p}</text>`; });
  g += `<text x="${(b.L + b.R) / 2}" y="${b.T + 9}" font-size="6" text-anchor="middle" font-family="Sour Gummy" font-weight="800" fill="#4a7fa8">🐾 PET SPA 🐾</text>`;
  if (o.night) g += `<rect width="${W}" height="${H}" fill="#1e2350" opacity=".2"/>`;
  return `<svg viewBox="0 0 ${W} ${H}" class="sv-aart" preserveAspectRatio="xMidYMid slice">${g}</svg>`;
}
