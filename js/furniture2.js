// Second batch of apartment furniture: peach, strawberry and blueberry sets, plus fruity extras.
import { bluify, BLUE } from './midnight.js?v=202612052156';
import { heart } from './cowstyles.js?v=202612052156';

const OUT = '#6b4a3f';
const st = (w = 2.5) => `stroke="${OUT}" stroke-width="${w}" stroke-linejoin="round"`;
const leaf = (x, y, r = 0, s = 1) => `<path transform="translate(${x} ${y}) rotate(${r}) scale(${s})" d="M0 0 C6 -8 16 -6 18 -2 C12 2 6 3 0 0Z" fill="#7cc46c" ${st(1.8)}/>`;
const seeds = (pts, c = '#ffe08a') => pts.map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="1.4" ry="2" fill="${c}"/>`).join('');
const gingham = (id, c) => `<pattern id="${id}" width="8" height="8" patternUnits="userSpaceOnUse"><rect width="8" height="8" fill="#fff"/>
  <rect width="4" height="8" fill="${c}" opacity=".5"/><rect width="8" height="4" fill="${c}" opacity=".5"/></pattern>`;

export const FURNITURE2 = [
  { id: 'peach-armchair', name: 'Peach armchair', set: 'peach', kind: 'floor', hearts: 40, w: 19 },
  { id: 'peach-table', name: 'Peach-slice side table', set: 'peach', kind: 'floor', hearts: 25, w: 11 },
  { id: 'peach-pouf', name: 'Fuzzy peach pouf', set: 'peach', kind: 'floor', hearts: 15, w: 10 },
  { id: 'peach-lamp', name: 'Peach blossom lamp', set: 'peach', kind: 'floor', hearts: 35, w: 10 },
  { id: 'strawberry-bed', name: 'Strawberry bed', set: 'strawberry', kind: 'floor', hearts: 90, w: 34 },
  { id: 'strawberry-rug', name: 'Strawberry rug', set: 'strawberry', kind: 'rug', hearts: 25, w: 24 },
  { id: 'strawberry-shelf', name: 'Strawberry-pot bookshelf', set: 'strawberry', kind: 'floor', hearts: 60, w: 15 },
  { id: 'cake-stool', name: 'Strawberry cake stool', set: 'strawberry', kind: 'floor', hearts: 20, w: 10 },
  { id: 'blueberry-beanbag', name: 'Blueberry beanbag', set: 'blueberry', kind: 'floor', hearts: 35, w: 17 },
  { id: 'berry-lamp', name: 'Berry-bunch hanging lamp', set: 'blueberry', kind: 'wall', hearts: 30, w: 11 },
  { id: 'muffin-table', name: 'Blueberry muffin side table', set: 'blueberry', kind: 'floor', hearts: 25, w: 12 },
  { id: 'blueberry-rug', name: 'Starry blueberry rug', set: 'blueberry', kind: 'rug', hearts: 25, w: 30 },
  { id: 'watermelon-bench', name: 'Watermelon slice bench', set: null, kind: 'floor', hearts: 30, w: 24 },
  { id: 'lemon-clock', name: 'Lemon wall clock', set: null, kind: 'wall', hearts: 15, w: 10 },
  { id: 'cherry-lights', name: 'Cherry string lights', set: null, kind: 'wall', hearts: 20, w: 34 },
  { id: 'pineapple-plant', name: 'Pineapple plant', set: null, kind: 'floor', hearts: 18, w: 9 },
  { id: 'katrina-loveseat', name: 'Bat-wing velvet loveseat', set: 'katrina', kind: 'floor', hearts: 80, w: 32 },
  { id: 'katrina-coffin', name: 'Coffin bookshelf', set: 'katrina', kind: 'floor', hearts: 60, w: 13 },
  { id: 'katrina-candelabra', name: 'Candelabra', set: 'katrina', kind: 'floor', hearts: 35, w: 10 },
  { id: 'katrina-catbed', name: 'Black cat in a velvet bed', set: 'katrina', kind: 'floor', hearts: 45, w: 15 },
  { id: 'katrina-rug', name: 'Spiderweb lace rug', set: 'katrina', kind: 'rug', hearts: 30, w: 30 },
  { id: 'katrina-mirror', name: 'Crescent moon mirror', set: 'katrina', kind: 'wall', hearts: 40, w: 13 },
  { id: 'window-gothic', name: 'Gothic arch window', set: 'katrina', kind: 'wall', hearts: 40, w: 22, y0: 36, y1: 60 },
  { id: 'window-arch', name: 'Arched window', set: null, group: 'windows', kind: 'wall', hearts: 0, w: 26, starter: true, y0: 34, y1: 60 },
  { id: 'window-round', name: 'Round porthole window', set: null, group: 'windows', kind: 'wall', hearts: 20, w: 22, y0: 30, y1: 60 },
  { id: 'window-curtain', name: 'Gingham curtain window', set: null, group: 'windows', kind: 'wall', hearts: 25, w: 30, y0: 34, y1: 60 },
  { id: 'window-heart', name: 'Heart window', set: null, group: 'windows', kind: 'wall', hearts: 35, w: 24, y0: 30, y1: 60 },
  { id: 'window-flowerbox', name: 'Window with flower box', set: null, group: 'windows', kind: 'wall', hearts: 30, w: 28, y0: 34, y1: 60 },
];

let wid = 0;
// The view outside: sky, a soft sun, hills and round trees, clipped to the window's shape.
function view(shape, w, h) {
  const id = 'win' + (wid++);
  return `<defs><clipPath id="${id}">${shape}</clipPath><linearGradient id="${id}s" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#bfe6ff"/><stop offset="1" stop-color="#eef9ff"/></linearGradient></defs>
    <g clip-path="url(#${id})"><rect width="${w}" height="${h}" fill="url(#${id}s)"/>
    <circle cx="${w * 0.75}" cy="${h * 0.25}" r="${w * 0.08}" fill="#fff3b0"/>
    <ellipse cx="${w * 0.7}" cy="${h * 0.95}" rx="${w * 0.55}" ry="${h * 0.22}" fill="#b5e09a"/>
    <circle cx="${w * 0.18}" cy="${h * 0.82}" r="${w * 0.2}" fill="#9bd48a" stroke="${OUT}" stroke-width="2"/>
    <circle cx="${w * 0.92}" cy="${h * 0.88}" r="${w * 0.2}" fill="#86c977" stroke="${OUT}" stroke-width="2"/>
    <circle cx="${w * 0.12}" cy="${h * 0.78}" r="2.2" fill="#ff6b6b"/><circle cx="${w * 0.26}" cy="${h * 0.86}" r="2.2" fill="#ff6b6b"/></g>`;
}

export const SETS2 = [
  { id: 'peach', name: 'Peach set' },
  { id: 'strawberry', name: 'Strawberry set' },
  { id: 'blueberry', name: 'Blueberry set' },
  { id: 'katrina', name: 'The Katrina Collection' },
];

export const F2 = {
  'katrina-loveseat': () => `<svg viewBox="0 0 160 90"><defs><linearGradient id="kv" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#6b3f8f"/><stop offset="1" stop-color="#4a2a66"/></linearGradient></defs>
    <path d="M30 40 C14 18 0 22 4 8 C12 16 20 12 26 22 C28 12 36 10 40 20 C46 14 50 22 46 34Z" fill="#2e2236" ${st(2.4)}/>
    <path d="M130 40 C146 18 160 22 156 8 C148 16 140 12 134 22 C132 12 124 10 120 20 C114 14 110 22 114 34Z" fill="#2e2236" ${st(2.4)}/>
    <path d="M34 50 C34 20 126 20 126 50Z" fill="url(#kv)" ${st(2.8)}/>
    ${[56, 80, 104].map((x) => `<circle cx="${x}" cy="36" r="2.2" fill="#e8d3ff"/>`).join('')}
    <rect x="22" y="48" width="116" height="22" rx="10" fill="#5b3580" ${st(2.6)}/>
    <rect x="16" y="42" width="20" height="30" rx="9" fill="#6b3f8f" ${st(2.4)}/><rect x="124" y="42" width="20" height="30" rx="9" fill="#6b3f8f" ${st(2.4)}/>
    <path d="M24 70 q6 6 12 0 q6 6 12 0 q6 6 12 0 q6 6 12 0 q6 6 12 0 q6 6 12 0 q6 6 12 0 q6 6 12 0 q6 6 12 0" fill="#f3eaff" ${st(1.6)}/>
    <ellipse cx="80" cy="54" rx="12" ry="6" fill="#2e2236" ${st(1.8)}/>${heart(80, 54, 7, '#ff8fb1')}
    <path d="M30 76 L28 86 M130 76 L132 86" stroke="${OUT}" stroke-width="4" stroke-linecap="round"/></svg>`,
  'katrina-coffin': () => `<svg viewBox="0 0 60 120">
    <path d="M18 4 H42 L56 30 L46 116 H14 L4 30Z" fill="#2e2236" ${st(2.8)}/>
    <path d="M20 10 H40 L50 31 L41 110 H19 L10 31Z" fill="#4a2a66"/>
    <path d="M10 44 H50 M12 70 H48 M14 94 H46" stroke="${OUT}" stroke-width="2.2"/>
    ${[[14, 30, '#b79ad6'], [20, 32, '#ff8fb1'], [26, 28, '#e8d3ff'], [32, 33, '#9fd8c4']].map(([x, y, c]) => `<rect x="${x}" y="${y}" width="5" height="${44 - y}" rx="1" fill="${c}" ${st(1.2)}/>`).join('')}
    <path d="M40 40 C36 36 40 32 43 35 C46 32 50 36 46 40 L43 43Z" fill="#ff8fb1" ${st(1.2)}/>
    <circle cx="24" cy="62" r="5" fill="#fff6c2" ${st(1.4)}/><circle cx="26" cy="61" r="4" fill="#4a2a66"/>
    ${[[16, 76, '#ff8fb1'], [22, 78, '#b79ad6'], [28, 75, '#e8d3ff'], [36, 77, '#9fb8e8']].map(([x, y, c]) => `<rect x="${x}" y="${y}" width="5" height="${94 - y}" rx="1" fill="${c}" ${st(1.2)}/>`).join('')}
    <path d="M30 14 V24 M25 18 H35" stroke="#e8d3ff" stroke-width="2.4" stroke-linecap="round"/></svg>`,
  'katrina-candelabra': () => `<svg viewBox="0 0 50 110">
    <circle cx="25" cy="20" r="22" fill="#fff3b0" opacity=".25"/>
    <path d="M25 100 V52 M25 60 Q10 60 10 44 M25 60 Q40 60 40 44" stroke="#2e2236" stroke-width="3.5" fill="none" stroke-linecap="round"/>
    <path d="M25 100 V52 M25 60 Q10 60 10 44 M25 60 Q40 60 40 44" stroke="#8a7a9f" stroke-width="1.4" fill="none" stroke-linecap="round"/>
    ${[[10, 44], [25, 36], [40, 44]].map(([x, y]) => `<rect x="${x - 4}" y="${y - 16}" width="8" height="16" rx="2" fill="#f3eaff" ${st(1.6)}/><path d="M${x} ${y - 26} C${x - 5} ${y - 20} ${x - 2} ${y - 16} ${x} ${y - 16} C${x + 2} ${y - 16} ${x + 5} ${y - 20} ${x} ${y - 26}Z" fill="#ffd86b" ${st(1.3)}/><ellipse cx="${x}" cy="${y + 1}" rx="6" ry="2.4" fill="#2e2236"/>`).join('')}
    <ellipse cx="25" cy="102" rx="13" ry="5" fill="#2e2236" ${st(2)}/></svg>`,
  'katrina-catbed': () => `<svg viewBox="0 0 80 60">
    <ellipse cx="40" cy="44" rx="36" ry="14" fill="#6b3f8f" ${st(2.5)}/><ellipse cx="40" cy="40" rx="27" ry="8" fill="#4a2a66"/>
    <path d="M18 40 C18 24 30 20 40 22 C52 20 62 26 60 40Z" fill="#2e2236" ${st(2.3)}/>
    <path d="M22 26 L20 14 L30 22Z M38 22 L44 12 L46 24Z" fill="#2e2236" ${st(2)} />
    <path d="M23 24 L22 18 L27 22Z" fill="#ff8fb1"/>
    <path d="M24 30 Q27 32 30 30 M36 30 Q39 32 42 30" stroke="#ffd86b" stroke-width="2" fill="none" stroke-linecap="round"/>
    <path d="M32 35 l-1.5 1.5 l1.5 1 l1.5 -1Z" fill="#ff8fb1"/>
    <path d="M60 38 C70 36 70 26 64 24" stroke="#2e2236" stroke-width="5" fill="none" stroke-linecap="round"/>
    <text x="64" y="16" font-size="9" font-weight="800" fill="#b79ad6" font-family="Cherry Bomb One, sans-serif">z</text></svg>`,
  'katrina-rug': () => `<svg viewBox="0 0 150 56">
    <ellipse cx="75" cy="28" rx="72" ry="25" fill="#3a2540" ${st(2.5)}/>
    ${[0, 30, 60, 90, 120, 150].map((a) => { const r = a * Math.PI / 180; return `<path d="M75 28 L${75 + 68 * Math.cos(r)} ${28 + 23 * Math.sin(r)} M75 28 L${75 - 68 * Math.cos(r)} ${28 - 23 * Math.sin(r)}" stroke="#e8d3ff" stroke-width="1.4" opacity=".8"/>`; }).join('')}
    ${[0.3, 0.55, 0.8].map((k) => `<ellipse cx="75" cy="28" rx="${68 * k}" ry="${23 * k}" fill="none" stroke="#e8d3ff" stroke-width="1.4" stroke-dasharray="6 3" opacity=".8"/>`).join('')}
    ${Array.from({ length: 18 }, (_, i) => { const a = (i / 18) * Math.PI * 2; return `<circle cx="${75 + 72 * Math.cos(a)}" cy="${28 + 25 * Math.sin(a)}" r="3" fill="#f3eaff" ${st(1)}/>`; }).join('')}</svg>`,
  'katrina-mirror': () => `<svg viewBox="0 0 60 70">
    <path d="M34 4 A30 30 0 1 0 34 64 A24 24 0 1 1 34 4Z" fill="#c9a24a" ${st(2.4)}/>
    <ellipse cx="34" cy="34" rx="14" ry="20" fill="#d9e6f7" ${st(2)}/><path d="M28 24 Q30 20 34 20" stroke="#fff" stroke-width="2" fill="none"/>
    <path d="M30 48 L32 52 L36 52 L33 55 L34 59 L30 57 L26 59 L27 55 L24 52 L28 52Z" fill="#fff3b0" ${st(1)}/></svg>`,
  'window-gothic': () => { const sh = '<path d="M6 96 V44 Q6 20 40 4 Q74 20 74 44 V96Z"/>'; return `<svg viewBox="0 0 80 100"><defs><linearGradient id="gn" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2b2450"/><stop offset="1" stop-color="#6b4f9a"/></linearGradient></defs>
    <path d="M6 96 V44 Q6 20 40 4 Q74 20 74 44 V96Z" fill="url(#gn)"/>
    <path d="M52 22 A10 10 0 1 0 58 38 A8 8 0 1 1 52 22Z" fill="#fff3b0"/>
    ${[[18, 30], [26, 52], [60, 56], [16, 70], [48, 76]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="1.4" fill="#fff"/>`).join('')}
    <path d="M22 62 q4 -4 8 0 q4 -4 8 0 q-4 1 -8 4 q-4 -3 -8 -4Z" fill="#1d1626"/>
    <path d="M6 96 V44 Q6 20 40 4 Q74 20 74 44 V96Z" fill="none" stroke="#2e2236" stroke-width="5"/><path d="M6 96 V44 Q6 20 40 4 Q74 20 74 44 V96Z" fill="none" ${st(2)}/>
    <path d="M40 6 V96 M6 54 H74" stroke="#2e2236" stroke-width="3"/>
    <rect x="0" y="90" width="80" height="9" rx="3" fill="#4a2a66" ${st(2.2)}/></svg>`; },
  'window-arch': () => { const sh = '<path d="M4 96 V40 A36 36 0 0 1 76 40 V96Z"/>'; return `<svg viewBox="0 0 80 100">${view(sh, 80, 100)}
    <path d="M4 96 V40 A36 36 0 0 1 76 40 V96Z" fill="none" ${st(3)}/><path d="M40 4 V96" stroke="${OUT}" stroke-width="3"/>
    <rect x="0" y="90" width="80" height="9" rx="3" fill="#fff" ${st(2.4)}/></svg>`; },
  'window-round': () => { const sh = '<circle cx="40" cy="40" r="34"/>'; return `<svg viewBox="0 0 80 80">${view(sh, 80, 80)}
    <circle cx="40" cy="40" r="34" fill="none" stroke="#ffc9d9" stroke-width="8"/><circle cx="40" cy="40" r="38" fill="none" ${st(2.4)}/><circle cx="40" cy="40" r="30" fill="none" ${st(2.2)}/>
    <path d="M40 10 V70 M10 40 H70" stroke="${OUT}" stroke-width="2.6"/></svg>`; },
  'window-curtain': () => { const sh = '<rect x="14" y="8" width="72" height="80" rx="4"/>'; return `<svg viewBox="0 0 100 100"><defs>${gingham('cur', '#ff8fb1')}</defs>${view(sh, 100, 100)}
    <rect x="14" y="8" width="72" height="80" rx="4" fill="none" ${st(3)}/><path d="M50 8 V88 M14 48 H86" stroke="${OUT}" stroke-width="2.6"/>
    <path d="M4 4 H40 C34 30 30 50 20 70 C14 66 8 66 4 70Z" fill="url(#cur)" ${st(2.4)}/>
    <path d="M96 4 H60 C66 30 70 50 80 70 C86 66 92 66 96 70Z" fill="url(#cur)" ${st(2.4)}/>
    <rect x="0" y="0" width="100" height="8" rx="4" fill="#d9a066" ${st(2.2)}/><rect x="8" y="86" width="84" height="9" rx="3" fill="#fff" ${st(2.4)}/></svg>`; },
  'window-heart': () => { const d = 'M45 86 C10 60 2 36 12 20 C22 4 40 8 45 22 C50 8 68 4 78 20 C88 36 80 60 45 86Z'; return `<svg viewBox="0 0 90 90">${view(`<path d="${d}"/>`, 90, 90)}
    <path d="${d}" fill="none" stroke="#ff8fb1" stroke-width="7"/><path d="${d}" fill="none" ${st(2.4)}/>
    <path d="M45 22 V84 M10 44 H80" stroke="${OUT}" stroke-width="2.4"/></svg>`; },
  'window-flowerbox': () => { const sh = '<rect x="10" y="4" width="80" height="70" rx="6"/>'; return `<svg viewBox="0 0 100 100">${view(sh, 100, 100)}
    <rect x="10" y="4" width="80" height="70" rx="6" fill="none" ${st(3)}/><path d="M50 4 V74 M10 38 H90" stroke="${OUT}" stroke-width="2.6"/>
    ${[18, 32, 46, 60, 74, 84].map((x, i) => `<path d="M${x} 82 V70" stroke="#6cbf5c" stroke-width="2.4"/><circle cx="${x}" cy="68" r="5" fill="${['#ff8fb1', '#ffd86b', '#c9b6f2', '#ff8fb1', '#ffd86b', '#c9b6f2'][i]}" ${st(1.6)}/><circle cx="${x}" cy="68" r="1.6" fill="#fff"/>`).join('')}
    <rect x="4" y="78" width="92" height="18" rx="4" fill="#ffb48a" ${st(2.4)}/>${heart(50, 87, 9, '#fff')}</svg>`; },
  'peach-armchair': () => `<svg viewBox="0 0 100 90">
    <path d="M50 6 C20 2 6 24 8 50 C9 66 18 74 50 74 C82 74 91 66 92 50 C94 24 80 2 50 6Z" fill="#ffb48a" ${st(3)}/>
    <path d="M50 8 C46 26 46 44 50 60" stroke="#f08a6a" stroke-width="2.5" fill="none"/>
    <path d="M18 50 Q50 34 82 50 Q84 68 50 70 Q16 68 18 50Z" fill="#ffd9c2" ${st(2.4)}/>
    <ellipse cx="14" cy="56" rx="9" ry="14" fill="#ffc29e" ${st(2.4)}/><ellipse cx="86" cy="56" rx="9" ry="14" fill="#ffc29e" ${st(2.4)}/>
    <path d="M50 6 Q52 -2 58 -2" stroke="${OUT}" stroke-width="2.5" fill="none"/>${leaf(56, 0, -10)}
    <rect x="24" y="74" width="7" height="12" rx="3" fill="#b07a4a" ${st(2)}/><rect x="69" y="74" width="7" height="12" rx="3" fill="#b07a4a" ${st(2)}/></svg>`,
  'peach-table': () => `<svg viewBox="0 0 60 70">
    <path d="M4 22 A26 18 0 0 1 56 22 Z" fill="#ffb48a" ${st(2.5)}/>
    <path d="M8 22 A22 14 0 0 1 52 22 Z" fill="#ffe0a8"/><ellipse cx="30" cy="20" rx="7" ry="5" fill="#c97a4a" ${st(1.8)}/>
    <rect x="2" y="22" width="56" height="6" rx="3" fill="#ffc29e" ${st(2.2)}/>
    <rect x="27" y="28" width="6" height="34" fill="#b07a4a" ${st(1.8)}/><ellipse cx="30" cy="64" rx="14" ry="4" fill="#b07a4a" ${st(2)}/></svg>`,
  'peach-pouf': () => `<svg viewBox="0 0 60 50">
    <ellipse cx="30" cy="30" rx="26" ry="17" fill="#ffbf9b" ${st(2.6)}/>
    <path d="M30 14 C27 22 27 36 30 46" stroke="#f08a6a" stroke-width="2.2" fill="none"/>
    ${[[14, 24], [44, 26], [20, 36], [40, 38], [24, 28], [36, 22]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="1" fill="#fff" opacity=".8"/>`).join('')}
    <ellipse cx="18" cy="22" rx="6" ry="3" fill="#fff" opacity=".35"/></svg>`,
  'peach-lamp': () => `<svg viewBox="0 0 40 110">
    <circle cx="20" cy="26" r="20" fill="#fff3b0" opacity=".35"/>
    <path d="M20 44 C18 60 22 80 20 100" stroke="#8a5a3a" stroke-width="4" fill="none" stroke-linecap="round"/>
    <path d="M20 70 Q12 64 10 58 M21 60 Q30 54 32 48" stroke="#8a5a3a" stroke-width="2.5" fill="none" stroke-linecap="round"/>
    ${[[20, 26, 1.4], [9, 56, .7], [32, 46, .7]].map(([x, y, s]) => `<g transform="translate(${x} ${y}) scale(${s})">${[0, 72, 144, 216, 288].map((a) => `<ellipse rx="5" ry="8" transform="rotate(${a}) translate(0 -7)" fill="#ffc9d9" ${st(1.4)}/>`).join('')}<circle r="3.5" fill="#ffd86b" ${st(1.2)}/></g>`).join('')}
    <ellipse cx="20" cy="103" rx="13" ry="5" fill="#ffb48a" ${st(2)}/></svg>`,
  'strawberry-bed': () => `<svg viewBox="0 0 160 90"><defs>${gingham('sbg', '#ff8fb1')}</defs>
    <path d="M18 54 C8 30 18 4 44 6 C60 -2 80 2 86 14 C92 30 80 50 70 56Z" fill="#ff5c7a" ${st(2.8)}/>
    ${seeds([[30, 20], [44, 14], [58, 18], [72, 16], [36, 34], [52, 30], [66, 32], [46, 46]])}
    ${leaf(36, 6, -150, 1.1)}${leaf(52, 4, -110, 1.1)}${leaf(66, 6, -60, 1.1)}
    <rect x="16" y="46" width="138" height="26" rx="10" fill="url(#sbg)" ${st(2.6)}/>
    <rect x="22" y="38" width="34" height="14" rx="7" fill="#fff" ${st(2.2)}/>
    <path d="M70 46 H154 V64 Q112 72 70 64Z" fill="#ff8fb1" opacity=".5"/>
    ${heart(120, 58, 12, '#ff5c7a')}
    <rect x="22" y="72" width="8" height="12" rx="3" fill="#b07a4a" ${st(2)}/><rect x="140" y="72" width="8" height="12" rx="3" fill="#b07a4a" ${st(2)}/></svg>`,
  'strawberry-rug': () => `<svg viewBox="0 0 120 56">
    <ellipse cx="60" cy="30" rx="56" ry="24" fill="#ff7a93" ${st(2.5)}/>
    <ellipse cx="60" cy="30" rx="46" ry="17" fill="none" stroke="#fff" stroke-width="2" stroke-dasharray="4 4" opacity=".8"/>
    ${seeds([[30, 26], [44, 20], [60, 18], [76, 20], [90, 26], [38, 36], [54, 32], [68, 32], [82, 36], [60, 42]])}
    ${leaf(42, 8, -170, .9)}${leaf(58, 6, -100, .9)}${leaf(74, 8, -20, .9)}</svg>`,
  'strawberry-shelf': () => `<svg viewBox="0 0 70 120">
    <rect x="6" y="20" width="58" height="96" rx="8" fill="#ffd0dc" ${st(2.6)}/>
    <path d="M6 52 H64 M6 84 H64" stroke="${OUT}" stroke-width="2.2"/>
    ${[[10, 30, '#9fd8c4'], [17, 32, '#ffd86b'], [24, 28, '#b9a3ec'], [31, 30, '#ff8fb1']].map(([x, y, c]) => `<rect x="${x}" y="${y}" width="6" height="${52 - y}" rx="1" fill="${c}" ${st(1.4)}/>`).join('')}
    <g transform="translate(50 36)"><path d="M0 -8 C-8 -8 -8 4 0 10 C8 4 8 -8 0 -8Z" fill="#ff5c7a" ${st(1.6)}/><path d="M-4 -8 L0 -11 L4 -8Z" fill="#7cc46c"/></g>
    <path d="M12 76 H30 L28 84 H14Z" fill="#fff" ${st(1.6)}/><path d="M21 76 C18 68 14 66 14 62 M21 76 C24 68 28 66 28 62" stroke="#6cbf5c" stroke-width="2" fill="none"/>
    ${[[38, 62, '#ffb48a'], [46, 64, '#c9e86a'], [54, 60, '#9fb8e8']].map(([x, y, c]) => `<rect x="${x}" y="${y}" width="7" height="${84 - y}" rx="1" fill="${c}" ${st(1.4)}/>`).join('')}
    <rect x="12" y="92" width="18" height="20" rx="2" fill="#ff8fb1" ${st(1.6)}/><rect x="36" y="94" width="20" height="18" rx="2" fill="#fff" ${st(1.6)}/>${heart(46, 104, 8, '#ff8fb1')}
    <path d="M35 20 C20 20 10 12 14 2 C24 0 30 8 35 14 C40 8 46 0 56 2 C60 12 50 20 35 20Z" fill="#7cc46c" ${st(2.2)}/></svg>`,
  'cake-stool': () => `<svg viewBox="0 0 50 70">
    <rect x="6" y="26" width="38" height="36" rx="6" fill="#fff6e6" ${st(2.4)}/>
    <path d="M6 40 H44" stroke="#ff8fb1" stroke-width="5"/><path d="M6 40 H44" stroke="${OUT}" stroke-width="1" opacity=".3"/>
    <path d="M4 26 Q4 16 25 16 Q46 16 46 26 Q42 32 38 27 Q34 33 30 27 Q25 33 20 27 Q16 33 12 27 Q8 32 4 26Z" fill="#ffc9d9" ${st(2.2)}/>
    <g transform="translate(25 10)"><path d="M0 -6 C-7 -6 -7 4 0 9 C7 4 7 -6 0 -6Z" fill="#ff5c7a" ${st(1.6)}/><path d="M-3 -6 L0 -9 L3 -6Z" fill="#7cc46c"/></g></svg>`,
  'blueberry-beanbag': () => `<svg viewBox="0 0 90 70">
    <path d="M10 60 C0 40 10 14 44 12 C78 10 92 38 82 60 Q46 70 10 60Z" fill="#7d7ce8" ${st(2.8)}/>
    <path d="M36 14 l4 6 l4 -6 l4 6 l4 -6" stroke="${OUT}" stroke-width="2" fill="#5f5cc8" stroke-linejoin="round"/>
    <path d="M22 46 Q44 34 66 46" stroke="#5f5cc8" stroke-width="3" fill="none"/>
    <ellipse cx="28" cy="28" rx="10" ry="5" fill="#fff" opacity=".3"/></svg>`,
  'berry-lamp': () => `<svg viewBox="0 0 50 90">
    <path d="M25 0 V40" stroke="${OUT}" stroke-width="2"/>
    <circle cx="25" cy="64" r="24" fill="#fff3b0" opacity=".35"/>
    <path d="M10 44 Q25 34 40 44 Z" fill="#7cc46c" ${st(2)}/>
    <circle cx="17" cy="56" r="10" fill="#8f86f0" ${st(2)}/><circle cx="33" cy="56" r="10" fill="#7d7ce8" ${st(2)}/><circle cx="25" cy="70" r="11" fill="#9a8ff2" ${st(2)}/>
    <circle cx="22" cy="66" r="3" fill="#fff8c2"/><circle cx="14" cy="53" r="2.5" fill="#fff8c2"/><circle cx="30" cy="53" r="2.5" fill="#fff8c2"/></svg>`,
  'muffin-table': () => `<svg viewBox="0 0 60 70">
    <path d="M12 34 L18 66 H42 L48 34Z" fill="#ffc9d9" ${st(2.4)}/>
    <path d="M20 36 L24 64 M30 36 V64 M40 36 L36 64" stroke="${OUT}" stroke-width="1.5" opacity=".5"/>
    <path d="M6 34 C2 14 22 4 30 4 C38 4 58 14 54 34Z" fill="#f2c98a" ${st(2.4)}/>
    ${[[18, 20], [30, 14], [42, 22], [24, 28], [38, 30]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="3.6" fill="#7d7ce8" ${st(1.4)}/>`).join('')}</svg>`,
  'blueberry-rug': () => `<svg viewBox="0 0 150 50">
    <rect x="4" y="6" width="142" height="40" rx="20" fill="#c9c3f7" ${st(2.5)}/>
    <rect x="12" y="12" width="126" height="28" rx="14" fill="none" stroke="#fff" stroke-width="2" stroke-dasharray="4 4"/>
    ${[[28, 26, 'b'], [50, 20, 's'], [72, 28, 'b'], [96, 20, 's'], [118, 27, 'b'], [40, 32, 's'], [108, 33, 's']].map(([x, y, k]) => k === 'b'
      ? `<circle cx="${x}" cy="${y}" r="6" fill="#7d7ce8" ${st(1.6)}/>`
      : `<path transform="translate(${x} ${y})" d="M0 -5 L1.5 -1.5 L5 -1 L2.5 1.5 L3 5 L0 3 L-3 5 L-2.5 1.5 L-5 -1 L-1.5 -1.5Z" fill="#ffe08a"/>`).join('')}</svg>`,
  'watermelon-bench': () => `<svg viewBox="0 0 130 70">
    <path d="M6 14 H124 C124 44 98 58 65 58 C32 58 6 44 6 14Z" fill="#7cc46c" ${st(2.8)}/>
    <path d="M14 14 H116 C116 38 94 50 65 50 C36 50 14 38 14 14Z" fill="#ff7a93"/>
    <path d="M14 14 H116 C116 38 94 50 65 50 C36 50 14 38 14 14Z" fill="none" stroke="#fff" stroke-width="2.5" opacity=".8"/>
    ${[[34, 24], [52, 32], [65, 22], [80, 32], [96, 24], [65, 40]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="2" ry="3" fill="${OUT}"/>`).join('')}
    <rect x="4" y="8" width="122" height="8" rx="4" fill="#ffb3c2" ${st(2.2)}/>
    <rect x="26" y="56" width="8" height="12" rx="3" fill="#b07a4a" ${st(2)}/><rect x="96" y="56" width="8" height="12" rx="3" fill="#b07a4a" ${st(2)}/></svg>`,
  'lemon-clock': () => `<svg viewBox="0 0 60 60">
    <circle cx="30" cy="30" r="26" fill="#ffe066" ${st(2.6)}/><circle cx="30" cy="30" r="21" fill="#fff8c2"/>
    ${[0, 45, 90, 135].map((a) => `<path d="M30 30 L${30 + 20 * Math.cos(a * Math.PI / 180)} ${30 + 20 * Math.sin(a * Math.PI / 180)} M30 30 L${30 - 20 * Math.cos(a * Math.PI / 180)} ${30 - 20 * Math.sin(a * Math.PI / 180)}" stroke="#ffe066" stroke-width="2"/>`).join('')}
    <path d="M30 30 V16 M30 30 L40 34" stroke="${OUT}" stroke-width="2.6" stroke-linecap="round"/><circle cx="30" cy="30" r="2.6" fill="${OUT}"/>${leaf(32, 4, -40, .8)}</svg>`,
  'cherry-lights': () => `<svg viewBox="0 0 170 46">
    <path d="M4 6 Q85 34 166 6" stroke="#6cbf5c" stroke-width="2.4" fill="none"/>
    ${[14, 40, 66, 94, 122, 150].map((x) => { const y = 6 + 28 * (1 - ((x - 85) / 81) ** 2) * 0.78; return `<g transform="translate(${x} ${y})"><path d="M0 0 L-4 8 M0 0 L5 9" stroke="#6cbf5c" stroke-width="1.6"/>
      <circle cx="-4" cy="12" r="5" fill="#ff4d6d" ${st(1.6)}/><circle cx="5" cy="13" r="5" fill="#ff4d6d" ${st(1.6)}/>
      <circle cx="-5.5" cy="10.5" r="1.4" fill="#fff" opacity=".8"/><circle cx="3.5" cy="11.5" r="1.4" fill="#fff" opacity=".8"/></g>`; }).join('')}</svg>`,
  'pineapple-plant': () => `<svg viewBox="0 0 40 90">
    <path d="M20 40 C14 30 6 26 4 16 C12 20 16 26 20 34 C18 24 16 12 20 2 C24 12 22 24 20 34 C24 26 28 20 36 16 C34 26 26 30 20 40Z" fill="#7cc46c" ${st(1.8)}/>
    <ellipse cx="20" cy="54" rx="13" ry="17" fill="#ffd36e" ${st(2.4)}/>
    <path d="M10 44 L30 64 M30 44 L10 64 M8 54 L20 42 L32 54 L20 66Z" stroke="#e0a83a" stroke-width="1.5" fill="none"/>
    <path d="M8 70 H32 L30 88 H10Z" fill="#9fd8c4" ${st(2)}/><rect x="6" y="68" width="28" height="6" rx="2" fill="#bfe8d8" ${st(2)}/></svg>`,
};

// Blue-black twins of every Katrina piece.
const KAT_IDS = FURNITURE2.filter((f) => f.set === 'katrina').map((f) => f.id);
for (const id of KAT_IDS) {
  const f = FURNITURE2.find((x) => x.id === id);
  const twin = { ...f, id: id + '-blue', name: f.name + BLUE };
  FURNITURE2.splice(FURNITURE2.indexOf(f) + 1, 0, twin);
  F2[twin.id] = (...a) => bluify(F2[id](...a));
}
