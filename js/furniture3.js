// Third batch of apartment furniture: cosy cow, fruit, bookish, dreamy galaxy and seasonal pieces.
import { heart } from './cowstyles.js?v=202612081848';

const OUT = '#6b4a3f';
const st = (w = 2.4) => `stroke="${OUT}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`;
const shadow = (cx, cy, rx) => `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="3.5" fill="rgba(107,74,63,.16)"/>`;
const ging = (id, c) => `<pattern id="${id}" width="8" height="8" patternUnits="userSpaceOnUse"><rect width="8" height="8" fill="#fff"/><rect width="4" height="8" fill="${c}" opacity=".5"/><rect width="8" height="4" fill="${c}" opacity=".5"/></pattern>`;
const book = (x, y, w, h, c) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="1.2" fill="${c}" ${st(1.4)}/>`;
const star = (x, y, r, c = '#ffd36e') => `<path d="${Array.from({ length: 10 }, (_, i) => { const a = (Math.PI / 5) * i - Math.PI / 2; const rr = i % 2 ? r * 0.45 : r; return `${i ? 'L' : 'M'}${(x + rr * Math.cos(a)).toFixed(1)} ${(y + rr * Math.sin(a)).toFixed(1)}`; }).join(' ')}Z" fill="${c}" ${st(1.1)}/>`;

export const FURNITURE3 = [
  // Cosy cow
  { id: 'cow-beanbag', name: 'Cow-spot beanbag', set: 'cosycow', kind: 'floor', hearts: 30, w: 15 },
  { id: 'milk-bookcase', name: 'Milk carton bookcase', set: 'cosycow', kind: 'floor', hearts: 55, w: 14 },
  { id: 'hay-sofa', name: 'Hay bale sofa', set: 'cosycow', kind: 'floor', hearts: 70, w: 30 },
  { id: 'barn-wardrobe', name: 'Barn door wardrobe', set: 'cosycow', kind: 'floor', hearts: 65, w: 18 },
  // Fruit
  { id: 'strawberry-pouf', name: 'Strawberry pouf', set: null, kind: 'floor', hearts: 15, w: 10 },
  { id: 'lemon-table', name: 'Lemon slice side table', set: null, kind: 'floor', hearts: 25, w: 11 },
  { id: 'watermelon-rug', name: 'Watermelon rug', set: null, kind: 'rug', hearts: 25, w: 26 },
  // Bookish
  { id: 'window-seat', name: 'Reading nook window seat', set: 'bookish', kind: 'floor', hearts: 80, w: 28 },
  { id: 'ladder-library', name: 'Ladder library', set: 'bookish', kind: 'floor', hearts: 75, w: 20 },
  { id: 'teacup-chair', name: 'Teacup armchair', set: 'bookish', kind: 'floor', hearts: 45, w: 17 },
  { id: 'book-nightstand', name: 'Book stack nightstand', set: 'bookish', kind: 'floor', hearts: 20, w: 9 },
  // Dreamy
  { id: 'cloud-bed', name: 'Cloud bed with star canopy', set: 'dreamy', kind: 'floor', hearts: 95, w: 34 },
  { id: 'moon-lights', name: 'Moon fairy lights', set: 'dreamy', kind: 'wall', hearts: 25, w: 30 },
  { id: 'fireplace', name: 'Cosy fireplace with stockings', set: 'dreamy', kind: 'floor', hearts: 85, w: 24 },
  // Dreamy galaxy extras
  { id: 'saturn-lamp', name: 'Ringed planet lamp', set: 'dreamy', kind: 'floor', hearts: 40, w: 11 },
  { id: 'star-pouf', name: 'Shooting star pouf', set: 'dreamy', kind: 'floor', hearts: 20, w: 11 },
  { id: 'nebula-rug', name: 'Nebula swirl rug', set: 'dreamy', kind: 'rug', hearts: 35, w: 28 },
  { id: 'telescope', name: 'Stargazing telescope', set: 'dreamy', kind: 'floor', hearts: 50, w: 14 },
  { id: 'rocket-shelf', name: 'Rocket bookshelf', set: 'dreamy', kind: 'floor', hearts: 65, w: 13 },
  { id: 'planet-mobile', name: 'Planet mobile', set: 'dreamy', kind: 'wall', hearts: 30, w: 16 },
  // Seasonal
  { id: 'pumpkin-lamp', name: 'Pumpkin lamp', set: null, kind: 'floor', hearts: 25, w: 9 },
  { id: 'snowglobe-shelf', name: 'Snow globe shelf', set: null, kind: 'wall', hearts: 30, w: 16 },
  { id: 'cocoa-cart', name: 'Hot cocoa cart', set: null, kind: 'floor', hearts: 45, w: 17 },
  { id: 'holiday-tree', name: 'Pastel holiday tree', set: null, kind: 'floor', hearts: 60, w: 16 },
  { id: 'snow-cow', name: 'Snow cow', set: null, kind: 'floor', hearts: 30, w: 11 },
  { id: 'love-mailbox', name: 'Valentine mailbox', set: null, kind: 'floor', hearts: 25, w: 9 },
  { id: 'leaf-garland', name: 'Autumn leaf garland', set: null, kind: 'wall', hearts: 15, w: 30 },
  { id: 'egg-chair', name: 'Spring egg chair', set: null, kind: 'floor', hearts: 45, w: 15 },
];
export const SETS3 = [
  { id: 'cosycow', name: 'Cosy cow set' },
  { id: 'bookish', name: 'Bookish set' },
  { id: 'dreamy', name: 'Dreamy galaxy set' },
];

export const F3 = {
  'cow-beanbag': () => `<svg viewBox="0 0 80 64">${shadow(40, 59, 32)}<path d="M8 54 C2 30 22 10 40 12 C62 10 80 30 72 54 Q40 64 8 54Z" fill="#fff" ${st()}/>
    <path d="M18 24 Q26 16 34 22 Q32 32 22 32Z M50 40 Q60 34 66 42 Q60 52 52 48Z M34 46 Q40 42 44 48 Q40 54 34 52Z" fill="#4a3a35"/>${heart(56, 22, 9, '#ffc9d9', OUT)}</svg>`,
  'milk-bookcase': () => `<svg viewBox="0 0 56 96">${shadow(28, 92, 22)}<path d="M8 22 L16 8 H40 L48 22Z" fill="#a9c8f5" ${st()}/><rect x="22" y="2" width="12" height="7" rx="1.5" fill="#fff" ${st(1.6)}/>
    <rect x="8" y="22" width="40" height="68" rx="2" fill="#fff" ${st()}/><rect x="8" y="22" width="40" height="12" fill="#a9c8f5" ${st(1.6)}/><text x="28" y="31" font-size="8" font-weight="800" text-anchor="middle" fill="${OUT}" font-family="sans-serif">MILK</text>
    <path d="M12 60 H44 M12 88 H44" ${st(2)}/>${[['#ff8fb1', 13], ['#ffd36e', 19], ['#9fd8c4', 25], ['#b9a3ec', 31]].map(([c, x], i) => book(x, 42 + (i % 2) * 2, 5, 18 - (i % 2) * 2, c)).join('')}${[['#6fb8e8', 14], ['#ff9e5e', 20], ['#ffc9d9', 26]].map(([c, x]) => book(x, 70, 5, 18, c)).join('')}${heart(38, 78, 8, '#ff8fb1', OUT)}</svg>`,
  'hay-sofa': () => `<svg viewBox="0 0 120 64"><defs>${ging('g3h', '#ff8fb1')}</defs>${shadow(60, 59, 54)}<rect x="6" y="20" width="108" height="20" rx="4" fill="#f1cf6a" ${st()}/>
    <rect x="6" y="36" width="108" height="20" rx="4" fill="#e9c158" ${st()}/>${Array.from({ length: 16 }, (_, i) => `<path d="M${12 + i * 6.5} ${24 + (i % 3) * 3} l3 5" stroke="#c99a3a" stroke-width="1.4"/><path d="M${10 + i * 6.5} ${42 + (i % 2) * 4} l3 5" stroke="#c99a3a" stroke-width="1.4"/>`).join('')}
    <path d="M6 30 H114 M6 46 H114" stroke="#b8862f" stroke-width="1.6"/><rect x="22" y="12" width="28" height="22" rx="7" fill="url(#g3h)" ${st(2)}/><rect x="70" y="12" width="28" height="22" rx="7" fill="url(#g3h)" ${st(2)}/>${heart(84, 24, 8, '#ff8fb1', OUT)}</svg>`,
  'barn-wardrobe': () => `<svg viewBox="0 0 70 100">${shadow(35, 96, 30)}<path d="M6 24 L35 6 L64 24Z" fill="#e0606e" ${st()}/><rect x="8" y="24" width="54" height="68" rx="2" fill="#e8737f" ${st()}/>
    <rect x="12" y="30" width="22" height="58" fill="#f2a1a9" ${st(1.8)}/><rect x="36" y="30" width="22" height="58" fill="#f2a1a9" ${st(1.8)}/><path d="M12 30 L34 88 M34 30 L12 88 M36 30 L58 88 M58 30 L36 88" stroke="#fff" stroke-width="2.4"/>
    <circle cx="31" cy="60" r="2" fill="${OUT}"/><circle cx="39" cy="60" r="2" fill="${OUT}"/><circle cx="35" cy="16" r="4" fill="#fff" ${st(1.4)}/>${heart(35, 17, 4.5, '#ff8fb1')}</svg>`,
  'strawberry-pouf': () => `<svg viewBox="0 0 50 50">${shadow(25, 46, 20)}<path d="M6 22 Q6 44 25 44 Q44 44 44 22Q44 16 25 16 Q6 16 6 22Z" fill="#ff5c7a" ${st()}/>
    ${[[14, 26], [24, 30], [34, 26], [18, 36], [30, 37]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="1.4" ry="2" fill="#ffe08a"/>`).join('')}<path d="M8 20 L14 12 L20 18 L25 10 L30 18 L36 12 L42 20 Q25 26 8 20Z" fill="#6cc46c" ${st(2)}/></svg>`,
  'lemon-table': () => `<svg viewBox="0 0 50 60">${shadow(25, 56, 16)}<path d="M25 24 V52 M16 54 H34" ${st(3)}/><ellipse cx="25" cy="20" rx="22" ry="9" fill="#ffe45c" ${st()}/>
    <ellipse cx="25" cy="19" rx="17" ry="6" fill="#fff6a8"/>${[0, 45, 90, 135].map((a) => `<path d="M${(25 - 16 * Math.cos(a * Math.PI / 180)).toFixed(1)} ${(19 - 5.6 * Math.sin(a * Math.PI / 180)).toFixed(1)} L${(25 + 16 * Math.cos(a * Math.PI / 180)).toFixed(1)} ${(19 + 5.6 * Math.sin(a * Math.PI / 180)).toFixed(1)}" stroke="#ffd84a" stroke-width="1.6"/>`).join('')}<ellipse cx="25" cy="19" rx="3" ry="1.6" fill="#fff"/></svg>`,
  'watermelon-rug': () => `<svg viewBox="0 0 120 50"><path d="M6 10 A54 36 0 0 0 114 10Z" fill="#7cc46c" ${st()}/><path d="M12 10 A48 30 0 0 0 108 10Z" fill="#fff6ea"/><path d="M16 10 A44 26 0 0 0 104 10Z" fill="#ff6f8a"/>
    ${[[34, 18], [48, 26], [60, 20], [72, 26], [86, 18], [56, 30], [66, 32]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="1.8" ry="2.8" fill="${OUT}"/>`).join('')}</svg>`,
  'window-seat': () => `<svg viewBox="0 0 120 100"><defs>${ging('g3w', '#a9c8f5')}</defs>${shadow(60, 96, 56)}<rect x="10" y="4" width="100" height="58" rx="8" fill="#f6e6cf" ${st()}/>
    <rect x="18" y="10" width="84" height="44" rx="4" fill="#cfe8ff" ${st(2)}/><path d="M60 10 V54 M18 32 H102" ${st(2)}/><path d="M22 50 Q34 40 46 50 Q58 42 70 50" stroke="#fff" stroke-width="3" fill="none"/><circle cx="88" cy="20" r="5" fill="#fff3b0"/>
    <path d="M14 10 Q10 40 22 56 L18 56 Q4 36 14 10Z M106 10 Q110 40 98 56 L102 56 Q116 36 106 10Z" fill="#ffb3c7" ${st(1.8)}/>
    <rect x="6" y="62" width="108" height="30" rx="4" fill="#e8c193" ${st()}/><rect x="8" y="56" width="104" height="10" rx="5" fill="url(#g3w)" ${st(2)}/>${[18, 44, 70, 96].map((x) => `<rect x="${x}" y="70" width="14" height="16" rx="2" fill="#d9a873" ${st(1.4)}/>`).join('')}
    <rect x="22" y="44" width="18" height="14" rx="6" fill="#ffc9d9" ${st(1.8)}/>${book(84, 46, 14, 10, '#b9a3ec')}</svg>`,
  'ladder-library': () => `<svg viewBox="0 0 90 100">${shadow(45, 96, 42)}<rect x="6" y="4" width="70" height="88" rx="3" fill="#c9965f" ${st()}/>${[26, 48, 70].map((y) => `<path d="M8 ${y} H74" ${st(2.4)}/>`).join('')}
    ${[[6, ['#ff8fb1', '#ffd36e', '#9fd8c4', '#a9c8f5', '#b9a3ec', '#ff9e5e', '#ffc9d9']], [28, ['#9fd8c4', '#b9a3ec', '#ffd36e', '#ff8fb1', '#6fb8e8', '#ffc9d9', '#a8d68c']], [50, ['#ffd36e', '#ff9e5e', '#ffc9d9', '#9fd8c4', '#b9a3ec', '#ff8fb1', '#6fb8e8']], [72, ['#6fb8e8', '#ffc9d9', '#a8d68c', '#ffd36e', '#ff8fb1', '#9fd8c4', '#b9a3ec']]].map(([y, cs]) => cs.map((c, i) => book(11 + i * 9, y + 4 + (i % 3), 7, 16 - (i % 3), c)).join('')).join('')}
    <path d="M60 2 H86" ${st(2.4)}/><path d="M66 2 L56 92 M80 2 L74 92" stroke="#8a5a3a" stroke-width="3.4" stroke-linecap="round"/>${[16, 32, 48, 64, 80].map((y) => `<path d="M${64.9 - (y - 2) * 0.111} ${y} H${79.4 - (y - 2) * 0.067}" stroke="#8a5a3a" stroke-width="2.6"/>`).join('')}</svg>`,
  'teacup-chair': () => `<svg viewBox="0 0 80 74">${shadow(40, 70, 30)}<path d="M18 66 H62" ${st(3)}/><ellipse cx="40" cy="64" rx="18" ry="4" fill="#fff" ${st(2)}/>
    <path d="M8 22 H72 Q72 58 40 60 Q8 58 8 22Z" fill="#fff" ${st()}/><path d="M72 28 Q84 28 82 40 Q80 50 68 48" fill="none" ${st(3.4)}/><ellipse cx="40" cy="22" rx="32" ry="7" fill="#ffc9d9" ${st()}/>
    <path d="M14 36 Q40 44 66 36" stroke="#ff8fb1" stroke-width="3" fill="none"/>${[[22, 46], [40, 50], [58, 46]].map(([x, y]) => heart(x, y, 7, '#ff8fb1')).join('')}<ellipse cx="40" cy="20" rx="20" ry="4" fill="#ffe1ec"/></svg>`,
  'book-nightstand': () => `<svg viewBox="0 0 44 74">${shadow(22, 70, 18)}${[['#9fd8c4', 6, 56, 32], ['#ff8fb1', 8, 46, 28], ['#ffd36e', 5, 36, 33], ['#b9a3ec', 9, 26, 26], ['#a9c8f5', 7, 16, 30]].map(([c, x, y, w], i) => `<g transform="rotate(${[0, 3, -2, 4, -3][i]} 22 ${y + 5})"><rect x="${x}" y="${y}" width="${w}" height="10" rx="2" fill="${c}" ${st(1.8)}/><path d="M${x + 3} ${y + 3} H${x + w - 6}" stroke="#fff" stroke-width="1.4" opacity=".7"/></g>`).join('')}
    <path d="M16 16 Q16 6 22 6 Q28 6 28 16Z" fill="#fff6c9" ${st(1.6)}/><path d="M22 6 V2" ${st(1.4)}/><path d="M20 16 V14 M24 16 V14" ${st(1)}/></svg>`,
  'cloud-bed': () => `<svg viewBox="0 0 130 100">${shadow(65, 96, 60)}<path d="M20 30 V88 M110 30 V88" stroke="#c9b8f5" stroke-width="3"/><path d="M14 30 Q65 2 116 30" fill="none" stroke="#c9b8f5" stroke-width="3"/>
    <path d="M18 28 Q24 60 30 78 L20 78 Q12 50 18 28Z M112 28 Q106 60 100 78 L110 78 Q118 50 112 28Z" fill="#e6dcff" fill-opacity=".85" ${st(1.6)}/>${[[40, 18, 4], [65, 12, 5], [90, 18, 4], [52, 26, 3], [78, 26, 3]].map(([x, y, r]) => `<path d="M${x} 14 V${y - r}" stroke="#c9b8f5" stroke-width="1"/>${star(x, y, r)}`).join('')}
    <path d="M14 66 C4 66 4 52 16 52 C16 40 32 38 38 46 C44 36 62 36 66 46 C72 36 92 38 94 48 C104 42 120 50 116 62 C126 64 124 80 112 80 H18 C6 80 4 66 14 66Z" fill="#fff" ${st()}/>
    <path d="M24 64 Q65 58 106 64" stroke="#e6eefc" stroke-width="5" fill="none"/><rect x="26" y="50" width="26" height="14" rx="7" fill="#ffd6e2" ${st(1.8)}/><path d="M18 80 V90 M112 80 V90" ${st(3)}/></svg>`,
  'moon-lights': () => `<svg viewBox="0 0 140 44"><path d="M4 6 Q70 34 136 6" stroke="${OUT}" stroke-width="1.6" fill="none"/>
    ${[[14, 10], [30, 16], [48, 21], [66, 22], [84, 21], [102, 17], [120, 11]].map(([x, y], i) => i % 2 ? `<circle cx="${x}" cy="${y + 6}" r="4" fill="#fff3b0" ${st(1.2)}/><circle cx="${x}" cy="${y + 6}" r="7" fill="#fff3b0" opacity=".35"/>` : `<path d="M${x + 2} ${y} A7 7 0 1 0 ${x + 4} ${y + 13} A5.5 5.5 0 1 1 ${x + 2} ${y}Z" fill="#ffd36e" ${st(1.2)}/>`).join('')}</svg>`,
  fireplace: () => `<svg viewBox="0 0 100 100">${shadow(50, 96, 46)}<rect x="6" y="18" width="88" height="74" rx="3" fill="#f2d2c0" ${st()}/>${[30, 44, 58, 72].map((y) => `<path d="M6 ${y} H94" stroke="#e0b8a4" stroke-width="1.4"/>`).join('')}
    <rect x="2" y="12" width="96" height="10" rx="3" fill="#c9965f" ${st()}/><path d="M24 92 V54 Q24 38 50 38 Q76 38 76 54 V92Z" fill="#5a3e36" ${st()}/>
    <path d="M36 90 Q32 74 42 64 Q42 74 48 72 Q46 60 54 52 Q56 66 62 68 Q66 76 64 90Z" fill="#ff9e5e"/><path d="M42 90 Q40 80 46 74 Q48 80 52 80 Q52 72 56 68 Q60 78 58 90Z" fill="#ffd36e"/><rect x="32" y="86" width="36" height="5" rx="2" fill="#8a5a3a" ${st(1.4)}/>
    ${[[18, '#e0325a'], [44, '#9fd8c4'], [70, '#ff8fb1']].map(([x, c]) => `<path d="M${x} 22 V34 Q${x} 40 ${x - 4} 40 Q${x - 8} 40 ${x - 8} 44 Q${x - 8} 48 ${x - 2} 48 H${x + 4} Q${x + 10} 48 ${x + 10} 40 V22Z" fill="${c}" ${st(1.6)}/><rect x="${x - 1}" y="22" width="12" height="5" fill="#fff" ${st(1.2)}/>`).join('')}
    ${star(50, 6, 5)}</svg>`,
  'pumpkin-lamp': () => `<svg viewBox="0 0 40 90">${shadow(20, 86, 14)}<path d="M20 40 V82 M10 84 H30" ${st(3)}/><circle cx="20" cy="24" r="18" fill="#ffd36e" opacity=".3"/>
    <ellipse cx="20" cy="28" rx="15" ry="12" fill="#ff9f43" ${st()}/><path d="M12 18 Q10 28 12 38 M28 18 Q30 28 28 38 M20 16 V40" stroke="#e07f22" stroke-width="1.6" fill="none"/><path d="M20 16 Q20 10 24 9" stroke="#5fae5f" stroke-width="2.6" fill="none"/>
    <path d="M13 26 L16 28 L13 30Z M27 26 L24 28 L27 30Z" fill="#fff3b0"/><path d="M14 33 Q20 37 26 33" stroke="#fff3b0" stroke-width="1.8" fill="none"/></svg>`,
  'snowglobe-shelf': () => `<svg viewBox="0 0 90 50"><rect x="2" y="38" width="86" height="8" rx="3" fill="#e8c193" ${st()}/><path d="M12 46 L16 50 M78 46 L74 50" ${st(2)}/>
    ${[[18, '#a9c8f5', 'tree'], [45, '#ffc9d9', 'cow'], [72, '#c9f0dc', 'house']].map(([x, c, t]) => `<rect x="${x - 9}" y="31" width="18" height="7" rx="2" fill="#c9965f" ${st(1.4)}/><circle cx="${x}" cy="21" r="12" fill="${c}" fill-opacity=".55" ${st(1.8)}/>
      ${t === 'tree' ? `<path d="M${x} 12 L${x - 6} 26 H${x + 6}Z" fill="#5fae5f"/>` : t === 'cow' ? `<ellipse cx="${x}" cy="24" rx="6" ry="4" fill="#fff" ${st(1)}/><circle cx="${x - 2}" cy="23" r="1.4" fill="${OUT}"/>` : `<path d="M${x - 5} 28 V21 L${x} 16 L${x + 5} 21 V28Z" fill="#ff8fb1" ${st(1)}/>`}
      ${[[-6, 12], [5, 14], [-2, 18], [7, 22], [-8, 22]].map(([dx, y]) => `<circle cx="${x + dx}" cy="${y}" r=".9" fill="#fff"/>`).join('')}<path d="M${x - 7} 14 Q${x - 4} 11 ${x - 1} 11" stroke="#fff" stroke-width="1.4" fill="none"/>`).join('')}</svg>`,
  'cocoa-cart': () => `<svg viewBox="0 0 80 80">${shadow(40, 76, 34)}<rect x="8" y="34" width="64" height="30" rx="4" fill="#ffc9d9" ${st()}/><rect x="8" y="34" width="64" height="8" fill="#ff8fb1" ${st(1.8)}/>
    <path d="M10 34 L16 18 H64 L70 34" fill="none" ${st(2)}/><path d="M16 18 Q24 12 32 18 Q40 12 48 18 Q56 12 64 18" fill="#fff" ${st(1.6)}/><text x="40" y="56" font-size="9" font-weight="800" text-anchor="middle" fill="${OUT}" font-family="sans-serif">COCOA</text>
    <path d="M22 26 H32 V34 H22Z" fill="#8a5a3a" ${st(1.4)}/><ellipse cx="27" cy="26" rx="5" ry="2" fill="#fff" ${st(1)}/><path d="M46 24 H58 V34 H46Z" fill="#fff" ${st(1.4)}/><circle cx="52" cy="22" r="3.4" fill="#fff" ${st(1)}/>
    <circle cx="18" cy="68" r="6" fill="#fff" ${st(2)}/><circle cx="62" cy="68" r="6" fill="#fff" ${st(2)}/><path d="M27 22 Q25 18 27 14 M31 22 Q29 18 31 14" stroke="#c9a27a" stroke-width="1.2" fill="none"/></svg>`,
  'saturn-lamp': () => `<svg viewBox="0 0 50 90">${shadow(25, 86, 14)}<path d="M25 44 V82 M15 84 H35" ${st(3)}/><circle cx="25" cy="26" r="20" fill="#d6c8ff" opacity=".35"/>
    <circle cx="25" cy="26" r="13" fill="#b9a3ec" ${st()}/><path d="M15 22 Q25 18 35 24" stroke="#e6dcff" stroke-width="3" fill="none"/><ellipse cx="25" cy="27" rx="23" ry="6" fill="none" stroke="#ffd36e" stroke-width="3" transform="rotate(-14 25 27)"/>${star(42, 8, 3, '#fff3b0')}</svg>`,
  'star-pouf': () => `<svg viewBox="0 0 60 50">${shadow(30, 46, 22)}<path d="M4 20 Q14 18 18 14 M2 30 Q12 28 16 24" stroke="#c9b8f5" stroke-width="3" fill="none" stroke-linecap="round"/>
    <g transform="translate(34 26)">${star(0, 0, 20, '#ffd36e')}</g><circle cx="29" cy="25" r="1.6" fill="${OUT}"/><circle cx="39" cy="25" r="1.6" fill="${OUT}"/><path d="M31 30 Q34 33 37 30" ${st(1.4)} fill="none"/><circle cx="27" cy="29" r="2" fill="#ffb3c7"/><circle cx="41" cy="29" r="2" fill="#ffb3c7"/></svg>`,
  'nebula-rug': () => `<svg viewBox="0 0 120 50"><defs><radialGradient id="neb3" cx="45%" cy="50%"><stop offset="0" stop-color="#ffb3d9"/><stop offset=".45" stop-color="#b9a3ec"/><stop offset="1" stop-color="#3b4672"/></radialGradient></defs>
    <ellipse cx="60" cy="25" rx="56" ry="21" fill="url(#neb3)" ${st()}/><path d="M24 26 Q44 8 66 22 Q84 34 98 20" stroke="#fff" stroke-opacity=".45" stroke-width="4" fill="none" stroke-linecap="round"/>
    ${[[30, 16], [52, 34], [80, 14], [94, 30], [40, 30], [70, 32]].map(([x, y], i) => i % 2 ? `<circle cx="${x}" cy="${y}" r="1.3" fill="#fff"/>` : star(x, y, 3, '#fff3b0')).join('')}</svg>`,
  telescope: () => `<svg viewBox="0 0 60 80">${shadow(30, 76, 20)}<path d="M30 46 L16 74 M30 46 L44 74 M30 46 V74" ${st(2.6)}/>
    <g transform="rotate(-32 30 40)"><rect x="8" y="34" width="44" height="12" rx="4" fill="#a9c8f5" ${st()}/><rect x="48" y="32" width="8" height="16" rx="2" fill="#6fb8e8" ${st(2)}/><rect x="2" y="36" width="8" height="8" rx="2" fill="#ffd36e" ${st(1.6)}/><path d="M22 34 V46" ${st(1.6)}/></g>${star(50, 8, 4, '#fff3b0')}${star(38, 4, 2.4, '#fff3b0')}</svg>`,
  'rocket-shelf': () => `<svg viewBox="0 0 56 100">${shadow(28, 96, 22)}<path d="M12 70 L2 90 H14Z M44 70 L54 90 H42Z" fill="#ff8fb1" ${st(2)}/>
    <path d="M28 2 Q48 18 46 50 V88 H10 V50 Q8 18 28 2Z" fill="#f3ecff" ${st()}/><circle cx="28" cy="26" r="7" fill="#a9c8f5" ${st(2)}/><path d="M25 23 Q27 21 30 22" stroke="#fff" stroke-width="1.6" fill="none"/>
    <path d="M12 56 H44 M12 74 H44" ${st(2)}/>${[['#ff8fb1', 14], ['#ffd36e', 20], ['#9fd8c4', 26], ['#b9a3ec', 32]].map(([c, x], i) => book(x, 42 + (i % 2) * 2, 5, 13 - (i % 2) * 2, c)).join('')}${[['#6fb8e8', 15], ['#ffc9d9', 21], ['#ffd36e', 27], ['#a8d68c', 33]].map(([c, x]) => book(x, 60, 5, 13, c)).join('')}
    <path d="M18 88 Q22 98 28 92 Q34 98 38 88Z" fill="#ff9e5e" ${st(1.6)}/></svg>`,
  'planet-mobile': () => `<svg viewBox="0 0 80 70"><path d="M10 8 H70" ${st(2.6)}/><path d="M40 2 V8" ${st(2)}/>
    ${[[14, 34, 7, '#ff9fbd'], [32, 50, 9, '#9fd8c4'], [52, 40, 6, '#ffd36e'], [68, 28, 5, '#a9c8f5']].map(([x, y, r, c]) => `<path d="M${x} 8 V${y - r}" stroke="${OUT}" stroke-width="1"/><circle cx="${x}" cy="${y}" r="${r}" fill="${c}" ${st(1.6)}/>`).join('')}
    <ellipse cx="32" cy="50" rx="14" ry="3.4" fill="none" stroke="#b9a3ec" stroke-width="2.2" transform="rotate(-14 32 50)"/>${star(52, 62, 4, '#fff3b0')}</svg>`,
  'holiday-tree': () => `<svg viewBox="0 0 70 100">${shadow(35, 96, 24)}<rect x="22" y="80" width="26" height="14" rx="3" fill="#ffc9d9" ${st(2)}/><rect x="31" y="74" width="8" height="8" fill="#a07a5a"/>
    <path d="M35 10 L12 44 H22 L8 74 H62 L48 44 H58Z" fill="#9fd8c4" ${st()}/><path d="M18 60 Q35 66 54 56 M22 34 Q35 40 48 32" stroke="#ff8fb1" stroke-width="2.4" fill="none"/>
    ${[[24, 52, '#ffd36e'], [44, 48, '#ff8fb1'], [32, 66, '#b9a3ec'], [50, 68, '#ffd36e'], [36, 30, '#a9c8f5'], [20, 70, '#ff8fb1']].map(([x, y, c]) => `<circle cx="${x}" cy="${y}" r="3" fill="${c}" ${st(1.2)}/>`).join('')}${star(35, 9, 7)}</svg>`,
  'snow-cow': () => `<svg viewBox="0 0 50 80">${shadow(25, 76, 18)}<circle cx="25" cy="58" r="17" fill="#fff" ${st()}/><circle cx="25" cy="28" r="13" fill="#fff" ${st()}/>
    <path d="M14 18 L10 10 L18 15 M36 18 L40 10 L32 15" fill="#fff4d6" ${st(1.6)}/><ellipse cx="25" cy="33" rx="7" ry="4.6" fill="#ffc9d9" ${st(1.4)}/><circle cx="22" cy="33" r="1" fill="#c96a84"/><circle cx="28" cy="33" r="1" fill="#c96a84"/>
    <circle cx="20" cy="25" r="1.6" fill="${OUT}"/><circle cx="30" cy="25" r="1.6" fill="${OUT}"/><path d="M12 42 Q25 48 38 42 L36 48 Q25 52 14 48Z" fill="#ff8fb1" ${st(1.6)}/><path d="M34 46 L38 58" stroke="#ff8fb1" stroke-width="4" stroke-linecap="round"/>
    <circle cx="25" cy="56" r="2" fill="#a9c8f5"/><circle cx="25" cy="64" r="2" fill="#a9c8f5"/><ellipse cx="14" cy="58" rx="4" ry="3" fill="#4a3a35"/></svg>`,
  'love-mailbox': () => `<svg viewBox="0 0 40 80">${shadow(20, 76, 12)}<path d="M20 44 V74" ${st(3.4)}/><path d="M4 26 Q4 12 20 12 Q36 12 36 26 V44 H4Z" fill="#ff8fb1" ${st()}/>
    <path d="M10 30 H30" ${st(2)}/>${heart(20, 22, 10, '#fff', OUT)}<path d="M36 22 H40 V12 H34" fill="none" stroke="#e0325a" stroke-width="2.4"/><path d="M34 12 L38 8 V14Z" fill="#e0325a"/>
    <rect x="6" y="2" width="12" height="9" rx="1.4" fill="#fff" ${st(1.4)} transform="rotate(-10 12 6)"/>${heart(12, 7, 5, '#ff5c7a')}</svg>`,
  'leaf-garland': () => `<svg viewBox="0 0 140 40"><path d="M4 6 Q70 34 136 6" stroke="${OUT}" stroke-width="1.6" fill="none"/>
    ${[[14, 12, '#ff9e5e'], [30, 18, '#ffd36e'], [48, 23, '#e0606e'], [66, 25, '#ff9e5e'], [84, 23, '#ffd36e'], [102, 18, '#e0606e'], [120, 12, '#ff9e5e']].map(([x, y, c], i) => `<g transform="translate(${x} ${y + 6}) rotate(${i % 2 ? 20 : -20})"><path d="M0 -8 Q6 -4 5 2 Q3 7 0 8 Q-3 7 -5 2 Q-6 -4 0 -8Z" fill="${c}" ${st(1.3)}/><path d="M0 -6 V8" stroke="${OUT}" stroke-width="1"/></g>`).join('')}</svg>`,
  'egg-chair': () => `<svg viewBox="0 0 64 90">${shadow(32, 86, 22)}<path d="M32 76 V84 M22 86 H42" ${st(3)}/>
    <path d="M32 4 C50 4 58 30 58 50 C58 68 46 78 32 78 C18 78 6 68 6 50 C6 30 14 4 32 4Z" fill="#c9f0dc" ${st()}/><path d="M8 40 L16 34 L24 40 L32 34 L40 40 L48 34 L56 40" stroke="#ff8fb1" stroke-width="2.6" fill="none"/>
    <path d="M14 50 C14 34 24 26 32 26 C40 26 50 34 50 50 C50 64 42 72 32 72 C22 72 14 64 14 50Z" fill="#fff6c9" ${st(2)}/><rect x="20" y="52" width="24" height="12" rx="6" fill="#ffc9d9" ${st(1.6)}/>
    ${[[20, 18, '#b9a3ec'], [44, 20, '#ffd36e']].map(([x, y, c]) => `<circle cx="${x}" cy="${y}" r="2.4" fill="${c}"/>`).join('')}</svg>`,
};
