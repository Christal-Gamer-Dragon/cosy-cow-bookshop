// Two heart-priced apartment sets for the rooms people asked for:
// Bubble bath (a pink clawfoot tub, pedestal sink, towels, a rubber duck and friends) and
// Sweet kitchen (a mint stove, a round retro fridge, a counter with a sink, a gingham table and more).
// They sit in the Furniture shop beside Diamond sparkle, Rose princess and Walnut cottage.
const OUT = '#6b4a3f';
const st = (w = 2.4) => `stroke="${OUT}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`;
const shadow = (cx, cy, rx) => `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="3.5" fill="rgba(107,74,63,.16)"/>`;
const heart = (x, y, s, c) => `<path d="M${x} ${y + s * 0.9} C${x - s * 1.4} ${y} ${x - s * 0.7} ${y - s} ${x} ${y - s * 0.3} C${x + s * 0.7} ${y - s} ${x + s * 1.4} ${y} ${x} ${y + s * 0.9}Z" fill="${c}"/>`;
const shine = (x, y, l = 8) => `<path d="M${x} ${y} q${l * 0.3} ${-l * 0.5} ${l} ${-l * 0.7}" stroke="#fff" stroke-width="2" fill="none" stroke-linecap="round" opacity=".85"/>`;

// Bath palette: bubblegum pink, mint, sky and pearly white, with gold feet.
const BP = '#ffc8dc', BP2 = '#f59ab8', BM = '#c8efe0', BM2 = '#8fd3b8', BS = '#d6ecff', BS2 = '#9fcbf0', BW = '#fffafc', BG = '#f2c766', DUCK = '#ffd94a';
const bubble = (x, y, r) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#fff" stroke="${BS2}" stroke-width="1.3"/><path d="M${x - r * 0.45} ${y - r * 0.1} q${r * 0.15} ${-r * 0.4} ${r * 0.5} ${-r * 0.5}" stroke="${BS}" stroke-width="1.2" fill="none" stroke-linecap="round"/>`;
const duck = (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-9 2 Q-10 -6 -3 -6 Q-4 -14 3 -14 Q10 -14 9 -7 Q13 -7 14 -5 Q12 -3 8 -3 Q11 2 6 6 H-5 Q-9 6 -9 2Z" fill="${DUCK}" ${st(1.4)}/><path d="M8 -6 Q12 -7 14 -5 Q12 -3 8 -3Z" fill="#ff9a4a" ${st(1)}/><circle cx="4.5" cy="-9" r="1.2" fill="${OUT}"/><path d="M-5 -1 q4 3 8 0" stroke="#e8b82a" stroke-width="1.2" fill="none" stroke-linecap="round"/></g>`;

// Kitchen palette: mint, butter, cherry red and cream, with chrome and copper.
const KM = '#bfe9da', KM2 = '#86cfb4', KB = '#ffe8a8', KB2 = '#f3c97a', KR = '#ff7d8f', KR2 = '#e0566b', KC = '#fff8ec', KC2 = '#efe0c8', CHR = '#e6edf3', CHR2 = '#c3ccd8', COP = '#e9a26a', COP2 = '#c97b47', WOOD = '#d9a066';
const gingham = (id, c = KR, bg = '#fff') => `<pattern id="${id}" width="10" height="10" patternUnits="userSpaceOnUse"><rect width="10" height="10" fill="${bg}"/><rect width="5" height="10" fill="${c}" opacity=".35"/><rect width="10" height="5" fill="${c}" opacity=".35"/></pattern>`;

export const ROOM_SETS = [
  // Bubble bath set: 9 pieces.
  { id: 'bt-tub', name: 'Clawfoot bubble bath', set: 'bath', kind: 'floor', hearts: 110, w: 30 },
  { id: 'bt-sink', name: 'Pedestal sink', set: 'bath', kind: 'floor', hearts: 70, w: 13 },
  { id: 'bt-loo', name: 'Pastel loo', set: 'bath', kind: 'floor', hearts: 55, w: 11 },
  { id: 'bt-mirror', name: 'Scalloped bath mirror', set: 'bath', kind: 'wall', hearts: 50, w: 13 },
  { id: 'bt-towels', name: 'Fluffy towel rail', set: 'bath', kind: 'wall', hearts: 45, w: 14 },
  { id: 'bt-caddy', name: 'Soap and bottle shelf', set: 'bath', kind: 'wall', hearts: 40, w: 14 },
  { id: 'bt-basket', name: 'Wicker laundry basket', set: 'bath', kind: 'floor', hearts: 35, w: 9 },
  { id: 'bt-duck', name: 'Giant rubber duck', set: 'bath', kind: 'floor', hearts: 30, w: 8 },
  { id: 'bt-mat', name: 'Bubble bath mat', set: 'bath', kind: 'rug', hearts: 35, w: 22 },
  // Sweet kitchen set: 10 pieces.
  { id: 'kt-stove', name: 'Mint retro stove', set: 'kitchen', kind: 'floor', hearts: 95, w: 18 },
  { id: 'kt-fridge', name: 'Round butter fridge', set: 'kitchen', kind: 'floor', hearts: 100, w: 15 },
  { id: 'kt-counter', name: 'Counter with a sink', set: 'kitchen', kind: 'floor', hearts: 90, w: 24 },
  { id: 'kt-table', name: 'Gingham breakfast table', set: 'kitchen', kind: 'floor', hearts: 70, w: 18 },
  { id: 'kt-chair', name: 'Heart-back kitchen chair', set: 'kitchen', kind: 'floor', hearts: 40, w: 9 },
  { id: 'kt-shelf', name: 'Teacup and jar shelf', set: 'kitchen', kind: 'wall', hearts: 45, w: 16 },
  { id: 'kt-pots', name: 'Hanging copper pans', set: 'kitchen', kind: 'wall', hearts: 45, w: 16 },
  { id: 'kt-kettle', name: 'Cherry kettle', set: 'kitchen', kind: 'floor', hearts: 25, w: 6 },
  { id: 'kt-mixer', name: 'Pink stand mixer', set: 'kitchen', kind: 'floor', hearts: 35, w: 7 },
  { id: 'kt-mat', name: 'Gingham kitchen mat', set: 'kitchen', kind: 'rug', hearts: 35, w: 22 },
];

export const SETS_ROOM = [
  { id: 'bath', name: 'Bubble bath set' },
  { id: 'kitchen', name: 'Sweet kitchen set' },
];

// Room Designer tags: [type, colours, style, coziness 1-3].
export const ROOM_SET_TAGS = {
  'bt-tub': ['comfy seat', 'pink white', 'cute', 3], 'bt-sink': ['table', 'white pink', 'cute', 1],
  'bt-loo': ['comfy seat', 'white pink', 'cute', 1], 'bt-mirror': ['wall art', 'pink white', 'cute', 1],
  'bt-towels': ['cute thing', 'pink green', 'cute', 3], 'bt-caddy': ['storage', 'blue pink', 'cute', 2],
  'bt-basket': ['storage', 'brown white', 'cosy', 2], 'bt-duck': ['cute thing', 'yellow', 'cute', 3],
  'bt-mat': ['rug', 'blue white', 'cute', 3],
  'kt-stove': ['table', 'green', 'cosy', 2], 'kt-fridge': ['storage', 'yellow', 'cute', 1],
  'kt-counter': ['table', 'white green', 'cosy', 1], 'kt-table': ['table', 'red white', 'cosy', 2],
  'kt-chair': ['comfy seat', 'red white', 'cute', 2], 'kt-shelf': ['storage', 'brown pink', 'cosy', 2],
  'kt-pots': ['cute thing', 'brown', 'cosy', 2], 'kt-kettle': ['cute thing', 'red', 'cute', 2],
  'kt-mixer': ['cute thing', 'pink', 'cute', 2], 'kt-mat': ['rug', 'red white', 'cosy', 3],
};

export const ROOM_SET_ART = {
  // ---------- Bubble bath ----------
  'bt-tub': () => `<svg viewBox="0 0 140 92">${shadow(70, 88, 58)}
    <path d="M30 78 q-6 4 -4 9 h8 q1 -5 4 -8Z M110 78 q6 4 4 9 h-8 q-1 -5 -4 -8Z" fill="${BG}" ${st(1.6)}/>
    <path d="M118 36 V18 Q118 10 110 10 Q102 10 102 18" fill="none" stroke="${CHR2}" stroke-width="5" stroke-linecap="round"/><path d="M118 36 V18 Q118 10 110 10 Q102 10 102 18" fill="none" ${st(1.2)}/>
    <path d="M98 18 H106 V23 H98Z" fill="${CHR}" ${st(1.3)}/>
    ${bubble(26, 30, 8)}${bubble(40, 24, 10)}${bubble(58, 26, 8)}${bubble(74, 22, 11)}${bubble(92, 28, 8)}${bubble(50, 16, 5)}${bubble(84, 13, 4)}${bubble(104, 32, 6)}${bubble(34, 12, 3.5)}
    ${duck(62, 30, 1)}
    <path d="M14 40 H126 Q126 80 94 80 H46 Q14 80 14 40Z" fill="${BP}" ${st(2.4)}/>
    <rect x="9" y="33" width="122" height="10" rx="5" fill="${BW}" ${st(2.2)}/>
    ${heart(46, 58, 4, BP2)}${heart(70, 62, 5, BP2)}${heart(94, 58, 4, BP2)}
    <path d="M22 48 q2 14 14 20" stroke="#fff" stroke-width="2.4" fill="none" stroke-linecap="round" opacity=".8"/></svg>`,
  'bt-sink': () => `<svg viewBox="0 0 62 100">${shadow(31, 96, 22)}
    <path d="M24 52 Q22 80 18 92 H44 Q40 80 38 52Z" fill="${BW}" ${st(2.2)}/>
    <path d="M18 92 H44" ${st(2.4)}/>
    <path d="M27 20 V12 Q27 6 33 6 Q39 6 39 12" fill="none" stroke="${CHR2}" stroke-width="4" stroke-linecap="round"/><path d="M27 20 V12 Q27 6 33 6 Q39 6 39 12" fill="none" ${st(1.1)}/>
    <circle cx="21" cy="24" r="3" fill="${BP}" ${st(1.2)}/><circle cx="41" cy="24" r="3" fill="${BS}" ${st(1.2)}/>
    <path d="M6 30 H56 Q56 54 31 56 Q6 54 6 30Z" fill="${BW}" ${st(2.4)}/>
    <rect x="4" y="26" width="54" height="8" rx="4" fill="${BP}" ${st(2)}/>
    <path d="M14 38 q3 8 12 11" stroke="${BS}" stroke-width="2" fill="none" stroke-linecap="round"/>
    <rect x="44" y="18" width="8" height="8" rx="2" fill="${BM}" ${st(1.2)}/>${bubble(48, 14, 2.5)}</svg>`,
  'bt-loo': () => `<svg viewBox="0 0 52 84">${shadow(26, 80, 18)}
    <rect x="10" y="8" width="32" height="30" rx="6" fill="${BW}" ${st(2.2)}/><rect x="7" y="4" width="38" height="8" rx="4" fill="${BP}" ${st(2)}/>
    <rect x="30" y="16" width="8" height="3" rx="1.5" fill="${CHR}" ${st(1)}/>
    <path d="M18 62 Q16 72 14 78 H38 Q36 72 34 62Z" fill="${BW}" ${st(2)}/>
    <path d="M6 44 H46 Q46 64 26 64 Q6 64 6 44Z" fill="${BW}" ${st(2.2)}/>
    <rect x="4" y="38" width="44" height="8" rx="4" fill="${BP}" ${st(2)}/>
    ${heart(26, 26, 4, BP2)}<path d="M12 50 q2 7 9 9" stroke="${BS}" stroke-width="2" fill="none" stroke-linecap="round"/></svg>`,
  'bt-mirror': () => `<svg viewBox="0 0 60 72">
    ${Array.from({ length: 14 }, (_, i) => { const a = (i / 14) * Math.PI * 2; return `<circle cx="${30 + Math.cos(a) * 24}" cy="${34 + Math.sin(a) * 28}" r="6" fill="${BP}" ${st(1.6)}/>`; }).join('')}
    <ellipse cx="30" cy="34" rx="24" ry="28" fill="${BP}"/>
    <ellipse cx="30" cy="34" rx="19" ry="23" fill="${BS}" ${st(1.8)}/>
    <path d="M20 28 q4 -10 12 -12 M20 38 q6 -12 16 -16" stroke="#fff" stroke-width="2.4" fill="none" stroke-linecap="round" opacity=".9"/>
    ${heart(30, 6, 3.5, BP2)}</svg>`,
  'bt-towels': () => `<svg viewBox="0 0 66 62">
    <circle cx="6" cy="10" r="4" fill="${BG}" ${st(1.4)}/><circle cx="60" cy="10" r="4" fill="${BG}" ${st(1.4)}/>
    <path d="M6 10 H60" stroke="${BG}" stroke-width="4" stroke-linecap="round"/><path d="M6 10 H60" ${st(1)} opacity=".5"/>
    <path d="M10 8 H32 V50 Q32 54 28 54 H14 Q10 54 10 50Z" fill="${BP}" ${st(2)}/>
    <path d="M10 42 H32 M10 46 H32" stroke="#fff" stroke-width="2"/>
    <path d="M34 8 H56 V44 Q56 48 52 48 H38 Q34 48 34 44Z" fill="${BM}" ${st(2)}/>
    <path d="M34 36 H56 M34 40 H56" stroke="#fff" stroke-width="2"/>
    <path d="M10 10 Q21 18 32 10 M34 10 Q45 18 56 10" fill="none" ${st(1.4)}/>
    ${heart(21, 28, 3, '#fff')}${heart(45, 24, 3, '#fff')}</svg>`,
  'bt-caddy': () => `<svg viewBox="0 0 66 58">
    <rect x="12" y="20" width="12" height="22" rx="4" fill="${BP}" ${st(1.6)}/><rect x="15" y="14" width="6" height="7" rx="2" fill="#fff" ${st(1.2)}/>
    <rect x="27" y="24" width="12" height="18" rx="5" fill="${BS}" ${st(1.6)}/><path d="M30 24 V19 H36 V24" fill="${CHR}" ${st(1.2)}/><path d="M36 20 H40" ${st(1.4)}/>
    <rect x="42" y="28" width="14" height="14" rx="3" fill="${BM}" ${st(1.6)}/>${heart(49, 35, 2.6, '#fff')}
    <rect x="4" y="42" width="58" height="7" rx="3" fill="${BW}" ${st(2)}/>
    <path d="M10 49 L14 56 M56 49 L52 56" ${st(1.8)}/>
    ${bubble(48, 22, 3)}${bubble(54, 16, 2)}</svg>`,
  'bt-basket': () => `<svg viewBox="0 0 44 54">${shadow(22, 50, 17)}
    <path d="M8 12 Q4 6 12 6 Q18 2 22 8 Q30 2 34 8 Q40 8 36 14Z" fill="${BP}" ${st(1.6)}/><path d="M24 10 q6 -1 8 3" stroke="#fff" stroke-width="1.6" fill="none"/>
    <path d="M5 14 H39 L35 48 H9Z" fill="${WOOD}" ${st(2.2)}/>
    ${[22, 30, 38].map((y) => `<path d="M${6 + (y - 14) * 0.12} ${y} H${38 - (y - 14) * 0.12}" stroke="#b9824a" stroke-width="1.6"/>`).join('')}
    ${[12, 18, 24, 30].map((x) => `<path d="M${x + 2} 16 V46" stroke="#b9824a" stroke-width="1.2" opacity=".7"/>`).join('')}
    <rect x="3" y="12" width="38" height="6" rx="3" fill="#e7b57a" ${st(1.8)}/></svg>`,
  'bt-duck': () => `<svg viewBox="0 0 42 42">${shadow(21, 39, 15)}${duck(20, 30, 1.45)}</svg>`,
  'bt-mat': () => `<svg viewBox="0 0 110 40"><rect x="4" y="6" width="102" height="28" rx="14" fill="${BS}" ${st(2.2)}/>
    <rect x="10" y="11" width="90" height="18" rx="9" fill="none" stroke="#fff" stroke-width="2" stroke-dasharray="4 3"/>
    ${[[24, 20, 4], [40, 16, 3], [56, 22, 4.5], [74, 16, 3], [88, 21, 4], [32, 25, 2.5], [66, 26, 2.5]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#fff" opacity=".9"/>`).join('')}</svg>`,

  // ---------- Sweet kitchen ----------
  'kt-stove': () => `<svg viewBox="0 0 84 98">${shadow(42, 94, 36)}
    <rect x="8" y="4" width="68" height="16" rx="5" fill="${KC}" ${st(2)}/>${[18, 30, 42, 54, 66].map((x) => `<circle cx="${x}" cy="12" r="2.6" fill="${KM2}" ${st(1)}/>`).join('')}
    <path d="M24 22 V16 H40 V22" fill="${COP}" ${st(1.6)}/><path d="M22 16 H42" ${st(2)}/><path d="M28 12 q-2 -4 1 -7 M34 12 q-2 -4 1 -7" stroke="#fff" stroke-width="1.6" fill="none" stroke-linecap="round"/>
    <rect x="6" y="20" width="72" height="70" rx="8" fill="${KM}" ${st(2.4)}/>
    <rect x="6" y="20" width="72" height="8" rx="4" fill="${CHR}" ${st(1.8)}/>
    <ellipse cx="56" cy="24" rx="9" ry="2.2" fill="${OUT}" opacity=".35"/>
    <rect x="14" y="40" width="56" height="34" rx="6" fill="${KC}" ${st(2)}/>
    <rect x="20" y="46" width="44" height="22" rx="4" fill="#fff6dc" ${st(1.4)}/><path d="M24 62 q8 -10 18 -8 q8 2 14 -2" stroke="${KB2}" stroke-width="2" fill="none" stroke-linecap="round" opacity=".8"/>
    ${shine(24, 54, 8)}
    <rect x="22" y="34" width="40" height="3.6" rx="1.8" fill="${CHR2}" ${st(1)}/>
    <path d="M12 82 H72" stroke="${KM2}" stroke-width="2"/>
    <rect x="12" y="88" width="8" height="5" rx="1.5" fill="${CHR2}" ${st(1.2)}/><rect x="64" y="88" width="8" height="5" rx="1.5" fill="${CHR2}" ${st(1.2)}/></svg>`,
  'kt-fridge': () => `<svg viewBox="0 0 68 122">${shadow(34, 118, 28)}
    <path d="M8 26 Q8 4 34 4 Q60 4 60 26 V108 Q60 114 54 114 H14 Q8 114 8 108Z" fill="${KB}" ${st(2.4)}/>
    <path d="M8 46 H60" ${st(2)}/>
    <rect x="48" y="20" width="5" height="18" rx="2.5" fill="${CHR}" ${st(1.4)}/><rect x="48" y="54" width="5" height="26" rx="2.5" fill="${CHR}" ${st(1.4)}/>
    <path d="M16 18 q3 -8 12 -10" stroke="#fff" stroke-width="2.6" fill="none" stroke-linecap="round" opacity=".85"/>
    ${heart(22, 60, 4.5, KR)}
    <rect x="26" y="68" width="14" height="16" rx="1.5" fill="#fff" ${st(1.2)} transform="rotate(-6 33 76)"/><path d="M29 74 h8 M29 78 h6" stroke="${KM2}" stroke-width="1.2" transform="rotate(-6 33 76)"/>
    <circle cx="20" cy="92" r="5" fill="#fff" ${st(1.2)}/><circle cx="18.5" cy="91" r="1.4" fill="${OUT}"/><circle cx="21.5" cy="91" r="1.4" fill="${OUT}"/><ellipse cx="20" cy="94" rx="2.4" ry="1.4" fill="#ffd0dc"/>
    <path d="M14 108 V114 M54 108 V114" stroke="${KB2}" stroke-width="2"/></svg>`,
  'kt-counter': () => `<svg viewBox="0 0 112 86">${shadow(56, 82, 50)}
    <path d="M60 22 V12 Q60 6 66 6 Q72 6 72 12 V16" fill="none" stroke="${CHR2}" stroke-width="4" stroke-linecap="round"/><path d="M60 22 V12 Q60 6 66 6 Q72 6 72 12 V16" fill="none" ${st(1.1)}/>
    <rect x="18" y="14" width="22" height="16" rx="2" fill="${WOOD}" ${st(1.6)} transform="rotate(-8 29 22)"/><circle cx="36" cy="14" r="2" fill="${KC}" ${st(1)}/>
    <rect x="86" y="12" width="12" height="18" rx="3" fill="#fff" ${st(1.4)}/><path d="M89 12 q3 -8 6 0" fill="#9cd39b" ${st(1)}/>
    <rect x="6" y="34" width="100" height="44" rx="4" fill="${KC}" ${st(2.4)}/>
    <rect x="12" y="40" width="28" height="32" rx="3" fill="${KM}" ${st(1.6)}/><rect x="42" y="40" width="28" height="32" rx="3" fill="${KM}" ${st(1.6)}/><rect x="72" y="40" width="28" height="32" rx="3" fill="${KM}" ${st(1.6)}/>
    ${[26, 56, 86].map((x) => `<circle cx="${x}" cy="47" r="2" fill="${CHR}" ${st(1)}/>`).join('')}
    ${heart(26, 60, 3.5, '#fff')}${heart(56, 60, 3.5, '#fff')}${heart(86, 60, 3.5, '#fff')}
    <rect x="2" y="26" width="108" height="10" rx="4" fill="${KB}" ${st(2.2)}/>
    <ellipse cx="66" cy="28" rx="13" ry="3" fill="${CHR2}" ${st(1.3)}/></svg>`,
  'kt-table': () => `<svg viewBox="0 0 84 80"><defs>${gingham('ktg')}</defs>${shadow(42, 76, 34)}
    <path d="M42 52 V72 M30 72 H54" ${st(4)}/>
    <ellipse cx="42" cy="30" rx="38" ry="9" fill="url(#ktg)" ${st(2.2)}/>
    <path d="M4 30 V40 Q8 52 18 48 Q24 56 32 50 Q42 58 52 50 Q60 56 66 48 Q76 52 80 40 V30" fill="url(#ktg)" ${st(2.2)}/>
    <path d="M28 24 Q28 14 42 14 Q56 14 56 24Z" fill="${KB2}" ${st(1.8)}/><path d="M32 20 l4 -3 M40 18 l3 -3 M48 20 l3 -3" stroke="${KR2}" stroke-width="1.6" stroke-linecap="round"/>
    <ellipse cx="42" cy="25" rx="17" ry="3.6" fill="#fff" ${st(1.6)}/>
    <rect x="62" y="16" width="7" height="9" rx="2" fill="#fff" ${st(1.2)}/>${heart(65.5, 20, 2, KR)}</svg>`,
  'kt-chair': () => `<svg viewBox="0 0 42 78">${shadow(21, 74, 16)}
    <path d="M10 50 V72 M32 50 V72" ${st(3)}/><path d="M10 50 V72 M32 50 V72" stroke="${WOOD}" stroke-width="1.6"/>
    <path d="M10 46 V20" stroke="${WOOD}" stroke-width="4" stroke-linecap="round"/><path d="M32 46 V20" stroke="${WOOD}" stroke-width="4" stroke-linecap="round"/>
    <path d="M21 34 C8 26 8 12 16 10 C19 9.5 20.5 11 21 13 C21.5 11 23 9.5 26 10 C34 12 34 26 21 34Z" fill="${KR}" ${st(2)}/>
    <path d="M15 16 q2 -3 5 -3" stroke="#fff" stroke-width="1.6" fill="none" stroke-linecap="round"/>
    <rect x="5" y="44" width="32" height="8" rx="4" fill="${WOOD}" ${st(2)}/><rect x="7" y="40" width="28" height="6" rx="3" fill="${KC}" ${st(1.6)}/></svg>`,
  'kt-shelf': () => `<svg viewBox="0 0 74 58">
    ${[[10, 9, KR], [20, 9, KM2], [30, 9, KB2]].map(([x, h, c]) => `<rect x="${x - 4}" y="${22 - h}" width="8" height="${h}" rx="2" fill="#fff" ${st(1.2)}/><rect x="${x - 4}" y="${22 - h}" width="8" height="3" rx="1" fill="${c}" ${st(1)}/>`).join('')}
    <path d="M42 14 H56 L54 22 H44Z" fill="#fff" ${st(1.3)}/><path d="M56 16 q4 0 3 3 q-1 2 -4 2" fill="none" ${st(1.1)}/>${heart(49, 17, 1.8, KR)}
    <rect x="60" y="12" width="8" height="10" rx="2" fill="${KM}" ${st(1.2)}/>
    <rect x="4" y="22" width="66" height="5" rx="2" fill="${WOOD}" ${st(1.8)}/>
    <path d="M10 42 H24 L22 50 H12Z" fill="${KB}" ${st(1.3)}/><path d="M24 44 q4 0 3 3 q-1 2 -4 2" fill="none" ${st(1.1)}/>
    <path d="M28 42 H42 L40 50 H30Z" fill="#ffd3e0" ${st(1.3)}/><path d="M42 44 q4 0 3 3 q-1 2 -4 2" fill="none" ${st(1.1)}/>
    <rect x="50" y="36" width="14" height="14" rx="3" fill="#fff" ${st(1.3)}/><rect x="50" y="36" width="14" height="4" rx="1.5" fill="${KR}" ${st(1)}/><path d="M53 45 h8" stroke="${KB2}" stroke-width="1.4"/>
    <rect x="4" y="50" width="66" height="5" rx="2" fill="${WOOD}" ${st(1.8)}/>
    <path d="M10 27 V32 M64 27 V32" ${st(1.6)}/></svg>`,
  'kt-pots': () => `<svg viewBox="0 0 74 62">
    <path d="M6 8 H68" stroke="${CHR2}" stroke-width="4" stroke-linecap="round"/><path d="M6 8 H68" ${st(1)} opacity=".6"/><circle cx="6" cy="8" r="3" fill="${CHR}" ${st(1.2)}/><circle cx="68" cy="8" r="3" fill="${CHR}" ${st(1.2)}/>
    ${[[16, 12, 30], [37, 14, 40], [58, 10, 26]].map(([x, r, len]) => `<path d="M${x} 8 V${len - r * 2 - 2}" ${st(1.3)}/><path d="M${x - 1.5} ${len - r * 2 - 4} V${len - r - 2}" stroke="${COP2}" stroke-width="3.4" stroke-linecap="round"/><circle cx="${x}" cy="${len + r - r}" r="${r}" fill="${COP}" ${st(1.8)}/><circle cx="${x}" cy="${len}" r="${r * 0.62}" fill="none" stroke="${COP2}" stroke-width="1.4"/><path d="M${x - r * 0.5} ${len - r * 0.4} q${r * 0.2} ${-r * 0.4} ${r * 0.6} ${-r * 0.5}" stroke="#fff" stroke-width="1.6" fill="none" stroke-linecap="round" opacity=".8"/>`).join('')}
    <path d="M27 8 V30" ${st(1.3)}/><path d="M27 30 l-3 14 h6Z" fill="${WOOD}" ${st(1.2)}/></svg>`,
  'kt-kettle': () => `<svg viewBox="0 0 34 36">${shadow(17, 33, 13)}
    <path d="M4 16 Q2 10 6 10" fill="none" ${st(1.6)}/><path d="M26 18 L32 10" stroke="${KR2}" stroke-width="3.4" stroke-linecap="round"/><path d="M26 18 L32 10" ${st(1)}/>
    <path d="M6 30 Q4 14 17 12 Q30 14 28 30Z" fill="${KR}" ${st(2)}/>
    <path d="M10 12 Q10 4 17 4 Q24 4 24 12" fill="none" stroke="${CHR2}" stroke-width="3" stroke-linecap="round"/><path d="M10 12 Q10 4 17 4 Q24 4 24 12" fill="none" ${st(1)}/>
    <circle cx="17" cy="12" r="2" fill="${CHR}" ${st(1)}/>${heart(17, 21, 3, '#fff')}${shine(10, 24, 5)}</svg>`,
  'kt-mixer': () => `<svg viewBox="0 0 38 46">${shadow(19, 43, 15)}
    <rect x="4" y="38" width="30" height="5" rx="2.5" fill="#ffb3c9" ${st(1.6)}/>
    <path d="M24 38 V18" stroke="#ffb3c9" stroke-width="7" stroke-linecap="round"/><path d="M24 38 V18" ${st(1)} opacity=".4"/>
    <path d="M8 26 H26 Q26 38 17 38 Q8 38 8 26Z" fill="${CHR}" ${st(1.8)}/>
    <path d="M6 10 Q6 4 16 4 H30 Q34 4 34 10 V16 Q34 20 28 20 H10 Q6 20 6 16Z" fill="#ffb3c9" ${st(2)}/>
    <path d="M16 20 V28" ${st(1.6)}/><circle cx="28" cy="12" r="2" fill="#fff" ${st(1)}/>${heart(16, 11, 2.6, '#fff')}</svg>`,
  'kt-mat': () => `<svg viewBox="0 0 110 40"><defs>${gingham('ktm', KR, '#fff8f0')}</defs><rect x="4" y="6" width="102" height="28" rx="6" fill="url(#ktm)" ${st(2.2)}/>
    <rect x="9" y="11" width="92" height="18" rx="4" fill="none" stroke="#fff" stroke-width="2"/>${heart(55, 19, 5, KR)}
    ${[10, 20, 30, 40, 50, 60, 70, 80, 90, 100].map((x) => `<path d="M${x} 34 v4" ${st(1.2)}/>`).join('')}</svg>`,
};
