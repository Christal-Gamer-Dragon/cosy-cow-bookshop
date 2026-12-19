// Art for the Seaview hotel: the rooftop and its sign, room interiors (wallpaper, window, bed, comfy
// extras and the guest), the amenities floor, the lobby with its front desk, and the front garden
// running down to the beach. Same soft outlined pastel style as the rest of Buttercup Bay.
import { starPath } from './bayart.js?v=202612191922';

const O = '#6b4a3f';
const st = (w = 2) => `stroke="${O}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`;
export const inner = (svg) => svg.replace(/^<svg[^>]*>|<\/svg>$/g, '');
// Put a 100x112 cow picture into a box of an SVG.
export const cowAt = (cowSvg, x, y, w) => `<svg x="${x}" y="${y}" width="${w}" height="${w * 1.12}" viewBox="0 0 100 112" overflow="visible">${inner(cowSvg)}</svg>`;

// ---------- wallpaper ----------
const MOTIF = {
  plain: `<circle cx="6" cy="6" r="1" fill="#e9dccb"/>`,
  beach: `<path d="M6 9 q-4 0 -4 -4 q2 -2 4 -2 q2 0 4 2 q0 4 -4 4Z" fill="#fff" stroke="#9ccbe4" stroke-width=".8"/>`,
  rose: `<circle cx="6" cy="6" r="2.6" fill="#ff9fbf"/><circle cx="6" cy="6" r="1.1" fill="#e8749b"/><path d="M8 8 l2 2" stroke="#8fd16f" stroke-width="1"/>`,
  starry: `<path d="${starPath(6, 6, 2.4)}" fill="#ffe08a"/><circle cx="1.5" cy="10" r=".6" fill="#fff"/>`,
  cottage: `<circle cx="6" cy="6" r="1.2" fill="#ffd36e"/>${[0, 72, 144, 216, 288].map((a) => `<circle cx="${6 + 2.3 * Math.cos(a * Math.PI / 180)}" cy="${6 + 2.3 * Math.sin(a * Math.PI / 180)}" r="1.1" fill="#fff"/>`).join('')}`,
  candy: `<rect x="0" y="0" width="4" height="12" fill="#ffc2dc"/><rect x="7" y="0" width="1.5" height="12" fill="#bfe3f7"/>`,
  mermaid: `<path d="M0 8 q3 -4 6 0 q3 -4 6 0" fill="none" stroke="#7fcfc1" stroke-width="1"/><circle cx="9" cy="3" r=".8" fill="#fff"/>`,
  jungle: `<path d="M3 10 q0 -7 6 -8 q0 7 -6 8Z" fill="#9fcf7a" stroke="#6fa856" stroke-width=".6"/>`,
  ginger: `<path d="M6 9 c-3 -2 -4 -4 -2 -5 c1 0 2 1 2 1 c0 0 1 -1 2 -1 c2 1 1 3 -2 5Z" fill="#ff8fa3"/><circle cx="1.5" cy="2" r=".9" fill="#fff"/>`,
  galaxy: `<circle cx="4" cy="5" r="1.8" fill="#ffb3d1"/><path d="M1.4 5.6 q2.6 -1.6 5.2 -1.2" stroke="#ffe08a" stroke-width=".7" fill="none"/><circle cx="10" cy="10" r=".6" fill="#fff"/><circle cx="9" cy="2" r=".5" fill="#fff"/>`,
};
const pattern = (T) => `<defs><pattern id="svp-${T.id}" width="12" height="12" patternUnits="userSpaceOnUse"><rect width="12" height="12" fill="${T.wall}"/>${MOTIF[T.id] || ''}</pattern></defs>`;

// ---------- room parts ----------
function windowArt(x, y, w, h, sea, night, T) {
  const sky = night ? '#3c4a8a' : '#dff3ff';
  const view = sea
    ? `<rect x="${x}" y="${y + h * 0.55}" width="${w}" height="${h * 0.45}" fill="${night ? '#2f5a8a' : '#8fd0f0'}"/><path d="M${x + 3} ${y + h * 0.7} q3 -2 6 0 M${x + w - 12} ${y + h * 0.82} q3 -2 6 0" stroke="#fff" stroke-width="1" fill="none" opacity=".8"/>${night ? '' : `<path d="M${x + w * 0.62} ${y + h * 0.55} l3 -5 l3 5Z" fill="#fff" stroke="${O}" stroke-width=".7"/>`}`
    : `<path d="M${x} ${y + h * 0.65} q${w * 0.3} -${h * 0.25} ${w * 0.55} -${h * 0.05} q${w * 0.25} -${h * 0.2} ${w * 0.45} 0 V${y + h} H${x}Z" fill="${night ? '#3f6b4a' : '#a9dc8a'}"/>`;
  const orb = night ? `<circle cx="${x + w * 0.25}" cy="${y + h * 0.28}" r="2.6" fill="#fff3b0"/><circle cx="${x + w * 0.7}" cy="${y + h * 0.2}" r=".7" fill="#fff"/><circle cx="${x + w * 0.85}" cy="${y + h * 0.4}" r=".6" fill="#fff"/>` : `<circle cx="${x + w * 0.78}" cy="${y + h * 0.26}" r="3" fill="#ffe08a"/>`;
  const curtain = T.bed;
  return `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="3" fill="${sky}"/>${orb}${view}<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="3" fill="none" ${st(1.6)}/><path d="M${x + w / 2} ${y} V${y + h}" stroke="#fff" stroke-width="1.4"/>`
    + `<path d="M${x - 3} ${y - 2} q4 ${h * 0.5} 0 ${h + 3} h5 q-2 -${h * 0.6} 2 -${h + 3}Z" fill="${curtain}" ${st(1.1)}/><path d="M${x + w + 3} ${y - 2} q-4 ${h * 0.5} 0 ${h + 3} h-5 q2 -${h * 0.6} -2 -${h + 3}Z" fill="${curtain}" ${st(1.1)}/><rect x="${x - 5}" y="${y - 4}" width="${w + 10}" height="3" rx="1.5" fill="#b4835a" ${st(1)}/>`;
}
function bed(x, w, T, y = 46) {
  return `<rect x="${x - 2}" y="${y - 12}" width="5" height="${62 - y + 12}" rx="2" fill="#b4835a" ${st(1.2)}/><rect x="${x}" y="${y}" width="${w}" height="11" rx="3" fill="#fff" ${st(1.4)}/><rect x="${x + w * 0.32}" y="${y - 1}" width="${w * 0.68}" height="12" rx="3" fill="${T.bed}" ${st(1.4)}/><path d="M${x + w * 0.32} ${y + 3} H${x + w}" stroke="#fff" stroke-width="1.3" opacity=".8"/><rect x="${x + 2}" y="${y - 6}" width="${w * 0.26}" height="7" rx="3" fill="#fff" ${st(1.2)}/><rect x="${x + w - 3}" y="${y + 6}" width="4" height="${62 - y - 6}" rx="1.5" fill="#b4835a" ${st(1)}/>`;
}
// Where the guest sits on each kind of room's bed: [x, y, width] of the cow box.
const SEAT = { single: [38, 23, 30], twin: [18, 24, 28], family: [14, 22, 30], suite: [52, 22, 30], honey: [40, 21, 30], pent: [42, 21, 30] };
function beds(type, T) {
  switch (type) {
    case 'twin': return bed(10, 34, T) + bed(56, 34, T) + `<rect x="46" y="48" width="8" height="14" rx="1.5" fill="#d9a77a" ${st(1)}/>`;
    case 'family': return bed(8, 44, T) + `<rect x="60" y="30" width="32" height="32" rx="2" fill="none" ${st(1.3)}/>` + bed(62, 28, T, 52) + `<rect x="62" y="34" width="28" height="9" rx="2" fill="${T.bed}" ${st(1.1)}/><path d="M60 44 H92" ${st(1.1)}/>`;
    case 'suite': return bed(40, 52, T) + `<path d="M6 62 V48 Q6 42 12 42 H28 Q34 42 34 48 V62Z" fill="${T.bed}" ${st(1.4)}/><rect x="9" y="50" width="22" height="6" rx="2" fill="#fff" opacity=".6"/>`;
    case 'honey': return bed(26, 54, T) + `<path d="M53 20 C46 13 41 20 53 27 C65 20 60 13 53 20Z" fill="#ff8fb1" ${st(1.1)}/><path d="M20 30 q33 -12 66 0" fill="none" stroke="#ffc9dc" stroke-width="2.5"/>${[30, 46, 62, 78].map((x) => `<circle cx="${x}" cy="${28 - Math.sin((x - 20) / 66 * Math.PI) * 6}" r="1.6" fill="#ffd36e"/>`).join('')}`;
    case 'pent': return `<path d="M22 32 Q53 16 84 32" fill="none" stroke="#ffd36e" stroke-width="3"/><path d="M24 32 V62 M82 32 V62" stroke="#e8b94f" stroke-width="2.2"/>` + bed(26, 58, T) + `<rect x="88" y="44" width="9" height="18" rx="2" fill="#ffd36e" ${st(1.1)}/><circle cx="92.5" cy="40" r="3.5" fill="#fff3b0" ${st(1)}/>`;
    default: return bed(30, 44, T);
  }
}
// Comfy extras: 1 a fluffy rug, 2 a reading lamp and books, 3 a minibar and fresh flowers.
function comfort(lv, type, T, night, lit) {
  let g = '';
  if (lv >= 1) g += `<ellipse cx="50" cy="70" rx="30" ry="4.5" fill="${T.bed}" opacity=".75" ${st(1.1)}/><ellipse cx="50" cy="70" rx="22" ry="2.6" fill="none" stroke="#fff" stroke-width="1" stroke-dasharray="2 2"/>`;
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

// A room seen through its cut-away wall. o: { type, theme, sea, night, comfort, guest (cow svg or ''), sleeping, dirty, empty }
export function roomArt(o, THEME) {
  const T = THEME;
  const lit = !!o.guest;
  let g = pattern(T);
  g += `<rect width="100" height="62" fill="url(#svp-${T.id})"/><rect y="56" width="100" height="6" fill="${T.wall2}"/><rect y="62" width="100" height="16" fill="#e8c9a3"/>${[0, 20, 40, 60, 80].map((x) => `<path d="M${x} 62 V78" stroke="#d4b08a" stroke-width="1"/>`).join('')}<path d="M0 62 H100" ${st(1.4)}/>`;
  g += windowArt(o.sea ? 58 : 36, 6, o.sea ? 34 : 28, 22, o.sea, o.night, T);
  if (o.sea) g += `<path d="M20 22 q-6 0 -6 -6 q3 -3 6 -3 q3 0 6 3 q0 6 -6 6Z" fill="#ffc9dc" ${st(1)}/><path d="M20 22 V14 M17 15 l1.5 6 M23 15 l-1.5 6" stroke="${O}" stroke-width=".7"/>`;
  g += comfort(o.comfort || 0, o.type, T, o.night, lit);
  g += beds(o.type, T);
  if (o.guest) {
    const [x, y, w] = SEAT[o.type] || SEAT.single;
    g += cowAt(o.guest, x, y, w);
    if (o.sleeping) g += `<rect x="${x}" y="${y + w * 0.78}" width="${w}" height="10" rx="3" fill="${T.bed}" ${st(1.2)}/>`;
    if (o.guest2) g += cowAt(o.guest2, x + w * 0.62, y + 3, w * (o.small ? 0.7 : 0.95));
  }
  if (o.night && !lit) g += `<rect width="100" height="78" fill="#1e2350" opacity=".35"/>`;
  else if (o.night) g += `<rect width="100" height="78" fill="#3a2a60" opacity=".12"/>`;
  if (o.dirty) g += `<path d="M14 66 q4 -3 8 0 M70 70 q5 -3 9 0" stroke="#b49a7a" stroke-width="1.4" fill="none"/><path d="M80 60 v6 q0 3 3 3 h4 v-3 h-3 v-6Z" fill="#ff9fbf" ${st(1)}/><rect x="14" y="64" width="12" height="8" rx="1" fill="#fff" transform="rotate(-12 20 68)" ${st(1)}/>`;
  return `<svg viewBox="0 0 100 78" class="sv-rart" preserveAspectRatio="xMidYMid slice">${g}</svg>`;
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
// o: { grade, rating, pool, swimmers: [cow svg], night }
export function roofArt(o) {
  const W = 360;
  let g = '';
  // sun or moon, clouds, the sea on the horizon behind the hotel
  g += o.night
    ? `<circle cx="300" cy="30" r="14" fill="#fff3b0" ${st(1.4)}/><circle cx="306" cy="26" r="12" fill="#3a4a8a"/>${[[40, 20], [80, 44], [150, 14], [230, 36], [330, 70], [20, 64]].map(([x, y], i) => `<path class="sv-twinkle" style="animation-delay:${i * .3}s" d="${starPath(x, y, 3)}" fill="#fff3b0"/>`).join('')}`
    : `<circle cx="300" cy="32" r="15" fill="#ffe08a" ${st(1.4)}/><g class="sv-cloud"><path d="M30 40 q0 -12 14 -10 q6 -10 18 -2 q12 -2 12 10 Z" fill="#fff" ${st(1.2)}/></g><g class="sv-cloud slow"><path d="M200 22 q0 -10 12 -8 q5 -8 15 -1 q10 -1 10 9Z" fill="#fff" ${st(1.2)}/></g>`;
  g += `<path d="M0 112 H${W}" stroke="${O}" stroke-width="1.2"/><rect y="96" width="${W}" height="16" fill="${o.night ? '#2f5a8a' : '#8fd0f0'}"/><path d="M8 104 q5 -3 10 0 M330 102 q5 -3 10 0" stroke="#fff" stroke-width="1.2" fill="none"/>`;
  // seagull
  if (!o.night) g += `<path class="sv-gull" d="M120 40 q5 -5 10 0 q5 -5 10 0" fill="none" ${st(1.4)}/>`;
  // flag
  g += `<path d="M28 104 V54" ${st(1.6)}/><path class="sv-flag" d="M28 54 q10 -4 20 2 q-10 4 -20 10Z" fill="#a9c8f5" ${st(1.1)}/>`;
  // the big sign on its posts
  g += `<path d="M120 104 V84 M240 104 V84" ${st(2)}/><rect x="82" y="44" width="196" height="44" rx="12" fill="#f2805a" ${st(2.2)}/><rect x="88" y="49" width="184" height="34" rx="8" fill="none" stroke="#ffd0b8" stroke-width="1.4" stroke-dasharray="3 3"/>`;
  g += `<text x="180" y="68" font-family="Cherry Bomb One, Sour Gummy, sans-serif" font-size="17" fill="#fff" text-anchor="middle" letter-spacing="1">SEAVIEW HOTEL</text>`;
  g += Array.from({ length: 5 }, (_, i) => `<path d="${starPath(144 + i * 18, 79, 5.5)}" fill="${i < o.grade ? '#ffd36e' : 'rgba(255,255,255,.35)'}" ${st(1)}/>`).join('');
  if (o.night) g += `${Array.from({ length: 12 }, (_, i) => `<circle class="sv-twinkle" style="animation-delay:${(i % 4) * .25}s" cx="${92 + i * 16}" cy="46" r="1.8" fill="#fff3b0"/>`).join('')}`;
  // the roof itself, on top of the tower
  g += `<rect x="6" y="104" width="${W - 12}" height="8" rx="2" fill="#f2805a" ${st(1.6)}/>${Array.from({ length: 29 }, (_, i) => `<path d="M${14 + i * 11.5} 104 v8" stroke="#ffd0b8" stroke-width="1.2"/>`).join('')}`;
  // pool deck, or a spot waiting for one
  if (o.pool) {
    g += `<rect x="266" y="88" width="80" height="16" rx="4" fill="#8fd0f0" ${st(1.6)}/><path d="M272 95 q5 -3 10 0 q5 3 10 0 M300 99 q5 -3 10 0 q5 3 10 0" stroke="#fff" stroke-width="1.3" fill="none"/>`;
    (o.swimmers || []).slice(0, 2).forEach((c, i) => { g += `<g class="sv-bob" style="animation-delay:${i * .7}s"><svg x="${280 + i * 32}" y="80" width="22" height="18" viewBox="10 10 80 64" overflow="hidden">${inner(c)}</svg></g>`; });
    g += `<path d="M258 104 V78" ${st(1.4)}/><path d="M242 80 q16 -14 32 0Z" fill="#ff8fb1" ${st(1.3)}/><path d="M250 80 l8 -11 l8 11" fill="none" stroke="#fff" stroke-width="1.2"/>`;
  } else {
    g += `<rect x="272" y="86" width="76" height="18" rx="4" fill="rgba(255,255,255,.6)" stroke="${O}" stroke-width="1.4" stroke-dasharray="4 3"/><text x="310" y="99" font-size="8.5" text-anchor="middle" font-family="Sour Gummy" font-weight="800" fill="${O}">pool spot</text>`;
  }
  g += `<rect x="54" y="88" width="14" height="16" rx="2" fill="#cfe9f7" ${st(1.2)}/><path d="M50 88 h22" ${st(1.4)}/>`;
  return `<svg viewBox="0 0 ${W} 112" class="sv-roofart">${g}</svg>`;
}

// ---------- the lobby ----------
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
  for (const x of [50, 150]) g += `<path d="M${x} 96 V48 q20 -24 40 0 V96Z" fill="${o.night ? '#3c4a8a' : '#dff3ff'}" ${st(1.6)}/><rect x="${x}" y="78" width="40" height="18" fill="${o.night ? '#2f5a8a' : '#8fd0f0'}" opacity=".9"/><path d="M${x + 20} 30 V96 M${x} 64 H${x + 40}" stroke="#fff" stroke-width="1.4"/><path d="M${x} 96 V48 q20 -24 40 0 V96Z" fill="none" ${st(1.6)}/>`;
  // chandelier
  g += `<path d="M120 0 V14" ${st(1.2)}/><path d="M100 22 q20 12 40 0" fill="none" stroke="#e8b94f" stroke-width="2.4"/><path d="M106 18 q14 8 28 0" fill="none" stroke="#e8b94f" stroke-width="2"/>${[100, 110, 120, 130, 140].map((x, i) => `<circle cx="${x}" cy="${22 + (i === 2 ? 6 : i % 2 ? 4 : 0)}" r="2.6" fill="#fff3b0" ${st(.8)}/>`).join('')}${o.night ? `<circle cx="120" cy="24" r="26" fill="#fff3b0" opacity=".25"/>` : ''}`;
  // plants
  for (const x of [40, 238]) g += `<path d="M${x} 128 l-6 -14 h12Z" fill="#ff9f80" ${st(1.2)}/><path d="M${x} 114 q-12 -10 -6 -24 q6 8 6 24 q0 -18 8 -26 q4 14 -8 26" fill="#8fd16f" ${st(1.1)}/>`;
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
export function gardenArt(o) {
  const W = 360;
  let g = '';
  g += `<rect width="${W}" height="64" fill="#c9eab4"/><rect x="150" y="0" width="60" height="64" fill="#f3e3c8"/><path d="M150 0 V64 M210 0 V64" ${st(1.2)}/>`;
  g += `<rect x="140" y="0" width="80" height="8" fill="#e6d2b0" ${st(1.2)}/>`;
  // hedges, palms and lamps
  for (const x of [20, 96, 226, 300]) g += `<rect x="${x}" y="8" width="44" height="14" rx="7" fill="#8fd16f" ${st(1.3)}/>${[0, 1, 2].map((i) => `<circle cx="${x + 10 + i * 12}" cy="${12 + (i % 2) * 4}" r="2" fill="${['#ff8fb1', '#ffd36e', '#fff'][i]}" stroke="${O}" stroke-width=".6"/>`).join('')}`;
  const palm = (x, y) => `<path d="M${x} ${y} q-4 -22 2 -42" fill="none" stroke="#b4835a" stroke-width="5" stroke-linecap="round"/><path d="M${x} ${y} q-4 -22 2 -42" fill="none" ${st(1.1)}/><g class="sv-sway" style="transform-origin:${x + 2}px ${y - 42}px">${[-150, -110, -60, -20, 20].map((a) => `<path d="M${x + 2} ${y - 42} q${Math.cos(a * Math.PI / 180) * 12} ${Math.sin(a * Math.PI / 180) * 12 - 6} ${Math.cos(a * Math.PI / 180) * 22} ${Math.sin(a * Math.PI / 180) * 22 + 4}" fill="none" stroke="#6fbf6a" stroke-width="4" stroke-linecap="round"/>`).join('')}</g>`;
  g += palm(12, 60) + palm(346, 60);
  for (const x of [140, 220]) g += `<path d="M${x} 58 V30" ${st(1.6)}/><circle cx="${x}" cy="28" r="4" fill="${o.night ? '#fff3b0' : '#fffdf9'}" ${st(1.2)}/>${o.night ? `<circle cx="${x}" cy="28" r="12" fill="#fff3b0" opacity=".35"/>` : ''}`;
  // fountain
  g += `<ellipse cx="72" cy="46" rx="24" ry="7" fill="#8fd0f0" ${st(1.4)}/><path d="M66 46 V34 h12 V46" fill="#fffdf9" ${st(1.2)}/><path class="sv-spout" d="M72 34 q-8 -12 -14 4 M72 34 q8 -12 14 4" fill="none" stroke="#8fd0f0" stroke-width="2"/>`;
  // a bench
  g += `<rect x="262" y="40" width="40" height="5" rx="2" fill="#b4835a" ${st(1.2)}/><rect x="262" y="32" width="40" height="5" rx="2" fill="#b4835a" ${st(1.2)}/><path d="M266 45 V54 M298 45 V54" ${st(1.4)}/>`;
  // the road where the shuttle stops
  g += `<rect y="64" width="${W}" height="30" fill="#bdb6c9"/><path d="M0 64 H${W} M0 94 H${W}" ${st(1.4)}/><path d="M0 79 H${W}" stroke="#fff" stroke-width="2" stroke-dasharray="10 8"/>`;
  g += `<rect x="232" y="56" width="3" height="10" fill="${O}"/><rect x="224" y="46" width="20" height="10" rx="2" fill="#ffd36e" ${st(1)}/><text x="234" y="53.5" font-size="5.5" text-anchor="middle" font-family="Sour Gummy" font-weight="800" fill="${O}">BUS</text>`;
  // promenade, the beach and the sea
  g += `<rect y="94" width="${W}" height="12" fill="#f6e7c8"/>${Array.from({ length: 30 }, (_, i) => `<path d="M${i * 12 + 6} 94 v12" stroke="#e6d2b0" stroke-width="1"/>`).join('')}<path d="M0 106 H${W}" ${st(1.2)}/>`;
  g += `<rect y="106" width="${W}" height="40" fill="#fbe7b8"/>`;
  g += `<path d="M60 136 V110" ${st(1.4)}/><path d="M38 112 q22 -18 44 0Z" fill="#ff8fa8" ${st(1.3)}/><path d="M49 112 q11 -16 22 0" fill="#fff" ${st(1)}/><rect x="70" y="128" width="34" height="10" rx="2" fill="#a9c8f5" ${st(1.1)}/><path d="M74 128 v10 M82 128 v10 M90 128 v10 M98 128 v10" stroke="#fff" stroke-width="1.6"/>`;
  if (o.sunbather) g += cowAt(o.sunbather, 74, 104, 26);
  g += `<path d="M200 132 q4 -6 8 0Z" fill="#ffc9dc" ${st(1)}/><path d="M290 124 l-6 10 h12Z" fill="#ff9f80" ${st(1)}/><rect x="284" y="120" width="12" height="5" rx="1" fill="#ffd36e" ${st(.9)}/><path d="M150 122 q3 -4 6 0 q-3 4 -6 0Z" fill="#ffe08a" ${st(.8)}/>`;
  g += `<rect y="146" width="${W}" height="44" fill="${o.night ? '#2f5a8a' : '#8fd0f0'}"/><g class="sv-waves"><path d="M-40 148 ${Array.from({ length: 22 }, () => 'q10 -6 20 0').join(' ')}" fill="none" stroke="#fff" stroke-width="2.2"/></g><path d="M0 146 H${W}" ${st(1.2)}/>`;
  g += `<g class="sv-boat"><path d="M250 172 h34 l-6 8 h-22Z" fill="#fffdf9" ${st(1.2)}/><path d="M266 172 V152 l12 18Z" fill="#ff8fb1" ${st(1.1)}/></g>`;
  if (o.night) g += `<rect width="${W}" height="190" fill="#1e2350" opacity=".25"/>`;
  return `<svg viewBox="0 0 ${W} 190" class="sv-gardenart">${g}</svg>`;
}

// The shuttle bus that brings new guests.
export const busArt = () => `<svg viewBox="0 0 90 44"><rect x="4" y="6" width="80" height="30" rx="8" fill="#ffd36e" ${st(1.8)}/><rect x="4" y="22" width="80" height="6" fill="#f2805a"/>${[12, 28, 44, 60].map((x) => `<rect x="${x}" y="10" width="12" height="10" rx="2" fill="#dff3ff" ${st(1.2)}/>`).join('')}<rect x="74" y="10" width="8" height="16" rx="2" fill="#dff3ff" ${st(1.2)}/><circle cx="22" cy="37" r="6" fill="#6b4a3f"/><circle cx="22" cy="37" r="2.4" fill="#ddd"/><circle cx="68" cy="37" r="6" fill="#6b4a3f"/><circle cx="68" cy="37" r="2.4" fill="#ddd"/><text x="44" y="33" font-size="5.5" text-anchor="middle" font-family="Sour Gummy" font-weight="800" fill="#fff">SEAVIEW</text></svg>`;

// Little badges for the special guests.
export const KIND_BADGE = { vip: '🌟', family: '👪', honey: '💞', celeb: '🕶️', inspector: '📋' };
