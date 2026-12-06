// Ultra Rare customers: Puddle the Pig and Frosty the Penguin (about 1 in 500 customers each).
// Each brings a whole secret furniture set the first time she visits. Puddle also brings a pet pig and a hay bed.
// All original art in the game's outlined, pastel plush style.
const OUT = '#6b4a3f';
const st = (w = 2.2) => `stroke="${OUT}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`;
const shadow = (cx, cy, rx) => `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="3.4" fill="rgba(107,74,63,.16)"/>`;
const twinkle = (x, y, r = 2, c = '#fff') => `<path d="M${x} ${y - r} Q${x} ${y} ${x + r} ${y} Q${x} ${y} ${x} ${y + r} Q${x} ${y} ${x - r} ${y} Q${x} ${y} ${x} ${y - r}Z" fill="${c}"/>`;
const flake = (x, y, r, c = '#fff', w = 1.4) => `<g transform="translate(${x} ${y})" stroke="${c}" stroke-width="${w}" stroke-linecap="round">${[0, 60, 120].map((a) => `<path d="M0 ${-r} V${r}" transform="rotate(${a})"/>`).join('')}</g>`;
const gem = (x, y, s, c1, c2) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M0 -10 L7 -3 L0 10 L-7 -3Z" fill="${c1}" ${st(1.3)}/><path d="M-7 -3 H7 M0 -10 L-2.5 -3 L0 10 L2.5 -3Z" fill="${c2}" stroke="${OUT}" stroke-width=".8" opacity=".9"/></g>`;

// ---------- the customers ----------
const eyesClosed = (y) => `<path d="M33 ${y} q5 4 10 0 M57 ${y} q5 4 10 0" ${st(2)} fill="none"/>`;
const eyesOpen = (y) => `<ellipse cx="38" cy="${y}" rx="4" ry="4.8" fill="${OUT}"/><ellipse cx="62" cy="${y}" rx="4" ry="4.8" fill="${OUT}"/><circle cx="39.4" cy="${y - 1.8}" r="1.6" fill="#fff"/><circle cx="63.4" cy="${y - 1.8}" r="1.6" fill="#fff"/>`;

// A round, squishy pink pig with sleepy smiling eyes.
export function pigSVG(p = {}, mood = 'normal') {
  const base = p.base || '#ffc4cf';
  const dark = p.dark || '#f59bb0';
  const spots = p.spots ? `<ellipse cx="66" cy="74" rx="8" ry="6" fill="${p.spots}"/><ellipse cx="30" cy="54" rx="6" ry="5" fill="${p.spots}"/>` : '';
  const eyes = mood === 'happy' ? `<path d="M33 54 q5 -5 10 0 M57 54 q5 -5 10 0" ${st(2.2)} fill="none"/>` : eyesClosed(52);
  return `<svg viewBox="0 0 100 112" aria-hidden="true">${shadow(50, 107, 32)}
    <ellipse cx="33" cy="101" rx="8" ry="6" fill="${dark}" ${st()}/><ellipse cx="67" cy="101" rx="8" ry="6" fill="${dark}" ${st()}/>
    <path d="M22 22 Q18 8 30 12 Q34 16 34 22Z" fill="${base}" ${st()}/><path d="M78 22 Q82 8 70 12 Q66 16 66 22Z" fill="${base}" ${st()}/>
    <path d="M25 19 Q24 13 29 15" stroke="${dark}" stroke-width="2.4" fill="none"/><path d="M75 19 Q76 13 71 15" stroke="${dark}" stroke-width="2.4" fill="none"/>
    <ellipse cx="50" cy="62" rx="40" ry="42" fill="${base}"/><g>${spots}</g><ellipse cx="50" cy="62" rx="40" ry="42" fill="none" ${st(2.6)}/>
    <ellipse cx="14" cy="72" rx="6" ry="9" fill="${base}" ${st()} transform="rotate(25 14 72)"/><ellipse cx="86" cy="72" rx="6" ry="9" fill="${base}" ${st()} transform="rotate(-25 86 72)"/>
    <path d="M88 82 q8 -2 5 -8 q-4 -2 -3 3" ${st(1.8)} fill="none"/>
    ${eyes}
    <ellipse cx="28" cy="62" rx="6" ry="3.4" fill="#ff8fab" opacity=".55"/><ellipse cx="72" cy="62" rx="6" ry="3.4" fill="#ff8fab" opacity=".55"/>
    <ellipse cx="50" cy="65" rx="11" ry="8" fill="${dark}" ${st(2.2)}/><ellipse cx="46" cy="65" rx="2" ry="3" fill="${OUT}"/><ellipse cx="54" cy="65" rx="2" ry="3" fill="${OUT}"/>
    <path d="M45 76 Q50 79 55 76" ${st(1.8)} fill="none"/>
    <ellipse cx="38" cy="30" rx="8" ry="4" fill="#fff" opacity=".35"/></svg>`;
}

// A fluffy penguin in a cosy blue zip-up hoodie with a pompom.
export function penguinSVG(p = {}, mood = 'normal') {
  const hood = p.hood || '#b9d6f5';
  const hoodD = p.hoodD || '#8fb6e6';
  const eyes = mood === 'happy' ? `<path d="M40 52 q4 -4 8 0 M52 52 q4 -4 8 0" ${st(2)} fill="none"/>` : `<circle cx="43" cy="51" r="3.4" fill="${OUT}"/><circle cx="57" cy="51" r="3.4" fill="${OUT}"/><circle cx="44" cy="49.8" r="1.2" fill="#fff"/><circle cx="58" cy="49.8" r="1.2" fill="#fff"/>`;
  const fuzz = (cx, cy, rx, ry, n = 26) => Array.from({ length: n }, (_, i) => { const a = (i / n) * Math.PI * 2; const r = i % 2 ? 1 : 1.05; return `${i ? 'L' : 'M'}${(cx + rx * r * Math.cos(a)).toFixed(1)} ${(cy + ry * r * Math.sin(a)).toFixed(1)}`; }).join(' ') + 'Z';
  return `<svg viewBox="0 0 100 112" aria-hidden="true">${shadow(50, 107, 28)}
    <path d="M30 100 Q24 108 36 108 Q44 108 44 100Z M70 100 Q76 108 64 108 Q56 108 56 100Z" fill="#ffb648" ${st()}/>
    <path d="${fuzz(50, 76, 30, 28)}" fill="${hood}" ${st(2.2)}/>
    <path d="M22 70 Q10 78 14 90 Q22 88 26 80Z M78 70 Q90 78 86 90 Q78 88 74 80Z" fill="${hood}" ${st(2)}/>
    <path d="M50 58 V102" stroke="${hoodD}" stroke-width="4"/><path d="M50 58 V102" stroke="#3f74c4" stroke-width="2" stroke-dasharray="2 2"/>
    <rect x="47.5" y="62" width="5" height="7" rx="1.5" fill="#3f74c4" ${st(1)}/>
    <path d="M34 88 h8 M58 88 h8" stroke="#3f74c4" stroke-width="3" stroke-linecap="round"/>
    <path d="${fuzz(50, 46, 29, 27)}" fill="${hood}" ${st(2.2)}/>
    <ellipse cx="50" cy="52" rx="19" ry="17" fill="#fff" ${st(2)}/>
    <path d="M34 46 Q36 34 50 33 Q64 34 66 46 Q58 40 50 44 Q42 40 34 46Z" fill="#8a95a5" ${st(1.6)}/>
    ${eyes}
    <path d="M44 57 Q50 54 56 57 Q53 63 50 63 Q47 63 44 57Z" fill="#ffb648" ${st(1.6)}/>
    <ellipse cx="38" cy="59" rx="3.6" ry="2.2" fill="#ff9fb5" opacity=".6"/><ellipse cx="62" cy="59" rx="3.6" ry="2.2" fill="#ff9fb5" opacity=".6"/>
    <circle cx="50" cy="16" r="8" fill="#fff" ${st(2)}/><path d="M46 13 q2 -2 4 0" stroke="#e5eef8" stroke-width="2" fill="none"/>
    ${flake(24, 30, 3, '#fff', 1.2)}</svg>`;
}

export const ULTRA_SET = { pig: 'cottage', penguin: 'frost' };

// ---------- pet pigs ----------
export const PIGS = [
  { id: 'pig-pink', name: 'Pink piglet', base: '#ffc4cf', dark: '#f59bb0' },
  { id: 'pig-spotty', name: 'Spotty piglet', base: '#ffe3e6', dark: '#f5a9b8', spots: '#c98a7a' },
  { id: 'pig-peach', name: 'Peachy piglet', base: '#ffd6bd', dark: '#f5ad8a' },
];
export const pigPetSVG = (p, { mood = 'happy' } = {}) => pigSVG(p, mood === 'sleepy' ? 'normal' : 'happy');

export const HAY_BED = { id: 'petbed-hay', name: 'Hay bale pig bed', set: null, group: 'petbeds', kind: 'floor', hearts: 0, w: 16, secret: true, hideUntil: 'pig' };
export const HAY_BED_ART = {
  'petbed-hay': () => `<svg viewBox="0 0 80 50">${shadow(40, 46, 34)}
    <path d="M6 22 Q6 12 16 12 H64 Q74 12 74 22 V40 Q74 46 66 46 H14 Q6 46 6 40Z" fill="#f1cf6b" ${st()}/>
    <path d="M10 20 l6 -4 M22 18 l5 -4 M36 18 l6 -4 M50 18 l5 -4 M62 20 l5 -4 M12 34 l5 -3 M28 38 l6 -3 M48 38 l5 -3 M62 34 l5 -3" stroke="#c9a03f" stroke-width="1.6" stroke-linecap="round"/>
    <ellipse cx="40" cy="26" rx="26" ry="8" fill="#fff4d6" ${st(1.8)}/><path d="M20 26 q20 6 40 0" stroke="#ffc4cf" stroke-width="3" fill="none"/>
    <path d="M18 12 V46 M62 12 V46" stroke="#e05f7a" stroke-width="2.4"/><path d="M36 10 q4 -6 8 0 q-4 3 -8 0Z" fill="#e05f7a" ${st(1.2)}/></svg>`,
};

// ---------- Snow crystal set (Frosty the Penguin) ----------
const ICE1 = '#e6f4ff';
const ICE2 = '#b9dcf7';
const ICE3 = '#8cc4f2';
const LIL = '#d9ccff';
export const FROST = [
  { id: 'fr-bed', name: 'Snow crystal bed', set: 'frost', kind: 'floor', secret: true, w: 34 },
  { id: 'fr-wardrobe', name: 'Frosted crystal wardrobe', set: 'frost', kind: 'floor', secret: true, w: 16 },
  { id: 'fr-tree', name: 'Crystal snow tree', set: 'frost', kind: 'floor', secret: true, w: 12 },
  { id: 'fr-lamp', name: 'Ice gem lamp', set: 'frost', kind: 'floor', secret: true, w: 9 },
  { id: 'fr-mirror', name: 'Snowflake mirror', set: 'frost', kind: 'wall', secret: true, w: 13 },
  { id: 'fr-garland', name: 'Icicle crystal garland', set: 'frost', kind: 'wall', secret: true, w: 30 },
  { id: 'fr-rug', name: 'Snowflake rug', set: 'frost', kind: 'rug', secret: true, w: 30 },
];
export const FROST_ART = {
  'fr-bed': () => `<svg viewBox="0 0 140 110">${shadow(70, 104, 60)}
    <path d="M14 70 V36 L30 16 L46 30 L58 8 L70 24 L82 8 L94 30 L110 16 L126 36 V70Z" fill="${ICE2}" ${st()}/>
    <path d="M30 16 L34 40 M58 8 L62 36 M82 8 L78 36 M110 16 L106 40" stroke="#fff" stroke-width="2" opacity=".8"/>${gem(70, 44, 1.2, LIL, '#efe8ff')}${twinkle(40, 30, 3)}${twinkle(100, 30, 2.6)}
    <rect x="12" y="62" width="116" height="24" rx="9" fill="#fff" ${st()}/>
    <path d="M12 72 Q70 64 128 72 V86 Q70 94 12 86Z" fill="${ICE3}" ${st(2)}/>${flake(40, 80, 4)}${flake(70, 79, 4.4)}${flake(100, 80, 4)}
    <rect x="24" y="54" width="22" height="12" rx="6" fill="#fff" ${st(1.8)}/><rect x="94" y="54" width="22" height="12" rx="6" fill="#fff" ${st(1.8)}/>
    <rect x="14" y="86" width="9" height="14" rx="3" fill="${ICE2}" ${st(1.6)}/><rect x="117" y="86" width="9" height="14" rx="3" fill="${ICE2}" ${st(1.6)}/></svg>`,
  'fr-wardrobe': () => `<svg viewBox="0 0 70 110">${shadow(35, 106, 30)}
    <path d="M8 24 L20 8 H50 L62 24 V102 H8Z" fill="${ICE1}" ${st()}/><path d="M35 24 V102 M8 24 H62" ${st(1.8)}/>
    <path d="M14 30 H30 V96 H14Z M40 30 H56 V96 H40Z" fill="${ICE2}" opacity=".7"/>${flake(22, 50, 5)}${flake(48, 70, 5)}${flake(48, 42, 3)}${flake(22, 80, 3)}
    <circle cx="31" cy="64" r="2" fill="${LIL}" ${st(1)}/><circle cx="39" cy="64" r="2" fill="${LIL}" ${st(1)}/>${gem(35, 14, .9, LIL, '#efe8ff')}</svg>`,
  'fr-tree': () => `<svg viewBox="0 0 60 100">${shadow(30, 96, 20)}
    <rect x="18" y="80" width="24" height="14" rx="3" fill="#fff" ${st()}/><path d="M18 86 H42" stroke="${ICE3}" stroke-width="2"/>
    <path d="M30 4 L52 44 H40 L54 74 H6 L20 44 H8Z" fill="${ICE2}" ${st()}/><path d="M30 4 L30 74" stroke="#fff" stroke-width="1.6" opacity=".8"/>
    ${gem(30, 8, .7, LIL, '#efe8ff')}${gem(20, 58, .55, '#ffd6ec', '#fff')}${gem(42, 50, .55, ICE3, ICE1)}${gem(34, 34, .5, '#ffd6ec', '#fff')}${twinkle(14, 30, 2.4)}${twinkle(46, 22, 2)}</svg>`,
  'fr-lamp': () => `<svg viewBox="0 0 40 90">${shadow(20, 86, 14)}<path d="M20 40 V82 M10 84 H30" ${st(2.4)}/>
    <circle cx="20" cy="26" r="17" fill="${ICE1}" opacity=".8"/>${gem(20, 26, 1.5, ICE2, '#fff')}${twinkle(8, 14, 2.4)}${twinkle(32, 36, 2)}</svg>`,
  'fr-mirror': () => `<svg viewBox="0 0 60 60">${[0, 60, 120, 180, 240, 300].map((a) => `<path d="M30 30 L30 2" transform="rotate(${a} 30 30)" stroke="${OUT}" stroke-width="5" stroke-linecap="round"/><path d="M30 30 L30 2" transform="rotate(${a} 30 30)" stroke="${ICE2}" stroke-width="2.8" stroke-linecap="round"/><path d="M30 10 l-5 -4 M30 10 l5 -4" transform="rotate(${a} 30 30)" stroke="${ICE3}" stroke-width="2" stroke-linecap="round"/>`).join('')}
    <circle cx="30" cy="30" r="15" fill="#f4fbff" ${st()}/><path d="M22 26 Q24 20 30 19" stroke="${ICE2}" stroke-width="2.4" fill="none" stroke-linecap="round"/>${twinkle(37, 36, 2, ICE3)}</svg>`,
  'fr-garland': () => `<svg viewBox="0 0 150 40"><path d="M2 6 Q75 22 148 6" ${st(2)} fill="none"/>
    ${Array.from({ length: 9 }, (_, i) => { const x = 10 + i * 16.2; const y = 6 + Math.sin((i / 8) * Math.PI) * 9; const h = 10 + (i % 3) * 6; return `<path d="M${x - 4} ${y} L${x + 4} ${y} L${x} ${y + h}Z" fill="${i % 2 ? ICE2 : LIL}" ${st(1.2)}/>`; }).join('')}${twinkle(40, 30, 2.4, ICE3)}${twinkle(110, 32, 2.4, ICE3)}</svg>`,
  'fr-rug': () => `<svg viewBox="0 0 140 46"><ellipse cx="70" cy="23" rx="66" ry="20" fill="${ICE2}" ${st()}/><ellipse cx="70" cy="23" rx="56" ry="14" fill="${ICE1}"/>
    ${flake(70, 23, 9, ICE3, 2.4)}${flake(36, 23, 5, '#fff', 2)}${flake(104, 23, 5, '#fff', 2)}</svg>`,
};
export const SETS_FROST = [{ id: 'frost', name: 'Secret Snow crystal set', secret: true }];

// ---------- Cosy cottage set (Puddle the Pig) ----------
const WOOD = '#b07a4f';
const WOOD2 = '#8a5a3a';
const MOSS = '#6f9a5a';
const TEAL = '#5cb8b2';
const NIGHT = '#8c7fd6';
export const COTTAGE = [
  { id: 'ct-curtains', name: 'Starry night curtains', set: 'cottage', kind: 'wall', secret: true, w: 18 },
  { id: 'ct-chandelier', name: 'Candle chandelier with vines', set: 'cottage', kind: 'wall', secret: true, w: 20 },
  { id: 'ct-mirror', name: 'Glowing oval mirror', set: 'cottage', kind: 'wall', secret: true, w: 11 },
  { id: 'ct-lamp', name: 'Sunflower glass lamp', set: 'cottage', kind: 'wall', secret: true, w: 11 },
  { id: 'ct-bookcase', name: 'Cottage bookcase', set: 'cottage', kind: 'floor', secret: true, w: 16 },
  { id: 'ct-teatable', name: 'Round tea table', set: 'cottage', kind: 'floor', secret: true, w: 19 },
  { id: 'ct-armchair', name: 'Mossy armchair', set: 'cottage', kind: 'floor', secret: true, w: 15 },
  { id: 'ct-teddies', name: 'Teddy bear pair', set: 'cottage', kind: 'floor', secret: true, w: 13 },
  { id: 'ct-honeytable', name: 'Gingham side table with honey jars', set: 'cottage', kind: 'floor', secret: true, w: 14 },
  { id: 'ct-star', name: 'Star night light', set: 'cottage', kind: 'floor', secret: true, w: 8 },
  { id: 'ct-rug', name: 'Teal cottage rug', set: 'cottage', kind: 'rug', secret: true, w: 30 },
];
export const COTTAGE_ART = {
  'ct-curtains': () => `<svg viewBox="0 0 70 90"><path d="M2 6 H68" stroke="${WOOD2}" stroke-width="4" stroke-linecap="round"/>
    <path d="M6 8 Q4 40 10 84 Q18 80 24 84 Q28 40 30 8Z M40 8 Q42 40 46 84 Q52 80 60 84 Q66 40 64 8Z" fill="${NIGHT}" ${st()}/>
    <path d="M6 8 Q18 14 30 8 M40 8 Q52 14 64 8" fill="none" stroke="#fff" stroke-width="2" opacity=".6"/>
    ${[[14, 26], [22, 50], [12, 66], [50, 30], [56, 54], [48, 70]].map(([x, y]) => twinkle(x, y, 2.6, '#ffe08f')).join('')}
    <path d="M10 46 Q18 50 26 46 M44 46 Q52 50 60 46" stroke="#9fe0d8" stroke-width="3" fill="none" stroke-linecap="round"/></svg>`,
  'ct-lamp': () => `<svg viewBox="0 0 50 70"><path d="M25 0 V20" ${st(1.8)}/>
    <path d="M6 44 Q6 20 25 20 Q44 20 44 44Z" fill="#ffd36e" ${st()}/>
    ${[12, 20, 30, 38].map((x) => `<path d="M${x} 44 Q${x + 1} 30 25 22" stroke="#e0a03a" stroke-width="1.4" fill="none"/>`).join('')}
    ${[[16, 34], [25, 28], [34, 34]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="3.4" fill="#ff9e3a" ${st(1)}/><circle cx="${x}" cy="${y}" r="1.4" fill="${WOOD2}"/>`).join('')}
    <path d="M4 44 H46" ${st(2.4)}/><ellipse cx="25" cy="54" rx="16" ry="8" fill="#ffe08f" opacity=".45"/></svg>`,
  'ct-bookcase': () => `<svg viewBox="0 0 70 110">${shadow(35, 106, 30)}<rect x="6" y="6" width="58" height="98" rx="4" fill="${WOOD}" ${st()}/>
    ${[10, 36, 62].map((y) => `<rect x="11" y="${y}" width="48" height="22" fill="#6b4430"/>${[0, 1, 2, 3, 4, 5].map((i) => `<rect x="${13 + i * 7.6}" y="${y + 4 + (i % 2) * 2}" width="6" height="${18 - (i % 2) * 2}" rx="1" fill="${['#c95a6c', MOSS, '#ffd36e', NIGHT, TEAL, '#ffb3c7'][(i + y) % 6]}" ${st(1)}/>`).join('')}`).join('')}
    <rect x="11" y="86" width="48" height="14" fill="#6b4430"/><path d="M16 98 Q22 88 28 98Z" fill="${MOSS}" ${st(1)}/><circle cx="46" cy="94" r="5" fill="#ffe08f" ${st(1.2)}/></svg>`,
  'ct-teatable': () => `<svg viewBox="0 0 90 70">${shadow(45, 66, 38)}
    <ellipse cx="45" cy="38" rx="38" ry="10" fill="${WOOD}" ${st()}/><path d="M7 38 V42 Q45 56 83 42 V38" fill="${WOOD2}" ${st(1.8)}/>
    <path d="M20 46 L16 64 M70 46 L74 64 M45 50 V66" ${st(3)}/>
    <path d="M32 30 Q32 18 44 18 Q56 18 56 30Z" fill="#fff" ${st(1.8)}/><path d="M56 22 Q64 20 62 30" fill="none" ${st(1.6)}/><path d="M32 24 L24 20" ${st(1.8)}/><circle cx="44" cy="16" r="2.4" fill="#ffb3c7" ${st(1)}/>
    <path d="M34 26 Q44 30 54 26" stroke="#ffb3c7" stroke-width="2" fill="none"/>
    <path d="M64 32 h10 v-4 h-10Z" fill="#fff" ${st(1.4)}/><path d="M18 30 Q24 26 30 30 Q24 33 18 30Z" fill="#ffe08f" ${st(1.2)}/></svg>`,
  'ct-armchair': () => `<svg viewBox="0 0 70 70">${shadow(35, 66, 28)}
    <path d="M12 40 Q8 8 35 6 Q62 8 58 40Z" fill="${MOSS}" ${st()}/><path d="M20 38 Q18 16 35 14 Q52 16 50 38" fill="none" stroke="#8fbf78" stroke-width="2.4"/>
    <rect x="6" y="36" width="14" height="22" rx="6" fill="${MOSS}" ${st()}/><rect x="50" y="36" width="14" height="22" rx="6" fill="${MOSS}" ${st()}/>
    <rect x="16" y="40" width="38" height="14" rx="5" fill="#8fbf78" ${st()}/><rect x="26" y="26" width="18" height="14" rx="6" fill="#ffd36e" ${st(1.6)}/>
    <path d="M12 58 V64 M58 58 V64" ${st(3)}/></svg>`,
  'ct-teddies': () => { const bear = (x, c, c2) => `<g transform="translate(${x} 0)"><circle cx="0" cy="16" r="5" fill="${c}" ${st(1.6)}/><circle cx="20" cy="16" r="5" fill="${c}" ${st(1.6)}/><circle cx="0" cy="16" r="2.2" fill="${c2}"/><circle cx="20" cy="16" r="2.2" fill="${c2}"/>
    <ellipse cx="10" cy="46" rx="13" ry="12" fill="${c}" ${st()}/><ellipse cx="10" cy="48" rx="7" ry="6" fill="${c2}"/><ellipse cx="0" cy="56" rx="5" ry="4" fill="${c}" ${st(1.6)}/><ellipse cx="20" cy="56" rx="5" ry="4" fill="${c}" ${st(1.6)}/>
    <circle cx="10" cy="24" r="12" fill="${c}" ${st()}/><ellipse cx="10" cy="28" rx="5" ry="4" fill="${c2}" ${st(1.2)}/><ellipse cx="10" cy="26.5" rx="1.8" ry="1.3" fill="${OUT}"/><circle cx="5.5" cy="22" r="1.5" fill="${OUT}"/><circle cx="14.5" cy="22" r="1.5" fill="${OUT}"/><path d="M4 35 Q10 39 16 35" stroke="#ff8fb1" stroke-width="3" fill="none"/></g>`;
    return `<svg viewBox="0 0 70 70">${shadow(35, 64, 30)}${bear(4, '#c98a5a', '#f2d2b0')}${bear(36, '#6b4a3f', '#d9b48f')}</svg>`; },
  'ct-honeytable': () => `<svg viewBox="0 0 60 80">${shadow(30, 76, 24)}
    <path d="M14 46 L10 74 M46 46 L50 74 M30 48 V76" ${st(3)}/>
    <path d="M6 40 Q30 34 54 40 L56 52 Q30 46 4 52Z" fill="#fff" ${st()}/><path d="M10 41 V51 M18 39 V49 M26 38 V48 M34 38 V48 M42 39 V49 M50 41 V51 M6 45 Q30 39 54 45" stroke="#e8a04a" stroke-width="2" opacity=".75"/>
    ${[[18, '#d98a2a'], [32, '#b86a2a'], [44, '#e0a03a']].map(([x, c], i) => `<rect x="${x - 6}" y="${22 - i % 2 * 3}" width="12" height="${16 + i % 2 * 3}" rx="3" fill="${c}" ${st(1.4)}/><path d="M${x - 7} ${22 - i % 2 * 3} h14 l-2 -4 h-10Z" fill="#fff" ${st(1.2)}/><path d="M${x - 6} ${24 - i % 2 * 3} h12" stroke="#e8a04a" stroke-width="2" stroke-dasharray="2 2"/><rect x="${x - 3.5}" y="${28 - i % 2 * 2}" width="7" height="5" rx="1" fill="#fff3d6"/>`).join('')}</svg>`,
  'ct-chandelier': () => `<svg viewBox="0 0 100 70"><path d="M50 0 V16" ${st(2)}/>
    <path d="M14 34 Q50 50 86 34" fill="none" stroke="${WOOD2}" stroke-width="4" stroke-linecap="round"/><path d="M14 34 Q50 50 86 34" fill="none" ${st(1.2)}/>
    <path d="M50 16 Q30 22 14 34 M50 16 Q70 22 86 34 M50 16 V42" stroke="${WOOD2}" stroke-width="2.4" fill="none"/>
    ${[14, 32, 50, 68, 86].map((x, i) => { const y = [34, 40, 42, 40, 34][i]; return `<rect x="${x - 3}" y="${y - 12}" width="6" height="10" rx="1.5" fill="#fff8e6" ${st(1.2)}/><path d="M${x} ${y - 13} q-3 -5 0 -9 q3 4 0 9Z" fill="#ffc94a" ${st(1)}/><circle cx="${x}" cy="${y - 17}" r="6" fill="#ffe08f" opacity=".35"/>`; }).join('')}
    ${[[20, 40], [36, 46], [64, 46], [80, 40]].map(([x, y]) => `<path d="M${x} ${y} q-3 8 1 14 q3 6 -1 12" stroke="${MOSS}" stroke-width="2.4" fill="none" stroke-linecap="round"/><ellipse cx="${x - 2}" cy="${y + 8}" rx="3" ry="1.8" fill="#8fbf78" transform="rotate(-30 ${x - 2} ${y + 8})"/><ellipse cx="${x + 2}" cy="${y + 16}" rx="3" ry="1.8" fill="#8fbf78" transform="rotate(30 ${x + 2} ${y + 16})"/>`).join('')}</svg>`,
  'ct-mirror': () => `<svg viewBox="0 0 50 80"><ellipse cx="25" cy="40" rx="24" ry="38" fill="#fff6d6" opacity=".55"/>
    <ellipse cx="25" cy="40" rx="19" ry="33" fill="${WOOD}" ${st()}/><ellipse cx="25" cy="40" rx="15" ry="28" fill="#fffdf6" stroke="#ffe8a8" stroke-width="3"/>
    <ellipse cx="25" cy="40" rx="12" ry="24" fill="#e8f2ff"/><path d="M18 26 Q20 18 26 16" stroke="#fff" stroke-width="2.6" fill="none" stroke-linecap="round"/>${twinkle(32, 50, 2.4, '#fff')}</svg>`,
  'ct-star': () => `<svg viewBox="0 0 40 50">${shadow(20, 46, 12)}<rect x="12" y="36" width="16" height="9" rx="2" fill="${WOOD}" ${st(1.6)}/>
    <circle cx="20" cy="22" r="16" fill="#ffe08f" opacity=".35"/><path d="M20 6 L24 16 L35 17 L27 24 L29 35 L20 29 L11 35 L13 24 L5 17 L16 16Z" fill="#ffd36e" ${st(1.6)}/>
    <circle cx="17" cy="21" r="1.2" fill="${OUT}"/><circle cx="23" cy="21" r="1.2" fill="${OUT}"/><path d="M18 25 Q20 27 22 25" ${st(1)} fill="none"/></svg>`,
  'ct-rug': () => `<svg viewBox="0 0 140 46"><ellipse cx="70" cy="23" rx="66" ry="20" fill="${TEAL}" ${st()}/><ellipse cx="70" cy="23" rx="54" ry="14" fill="none" stroke="#ffe08f" stroke-width="3"/>
    <ellipse cx="70" cy="23" rx="40" ry="9" fill="#7fd0c8"/>${[40, 70, 100].map((x) => `<path d="M${x - 5} 23 L${x} 18 L${x + 5} 23 L${x} 28Z" fill="#ffb3c7" ${st(1)}/>`).join('')}</svg>`,
};
export const SETS_COTTAGE = [{ id: 'cottage', name: 'Secret Cosy cottage set', secret: true }];
