// Three heart-priced apartment sets: Diamond sparkle (8 pieces, 100 hearts each),
// Rose princess (pink, ornate and frilly) and Walnut cottage (warm dark wood and plaid).
const OUT = '#6b4a3f';
const st = (w = 2.4) => `stroke="${OUT}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`;
const shadow = (cx, cy, rx) => `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="3.5" fill="rgba(107,74,63,.16)"/>`;
const twinkle = (x, y, r = 2, c = '#fff') => `<path d="M${x} ${y - r} Q${x} ${y} ${x + r} ${y} Q${x} ${y} ${x} ${y + r} Q${x} ${y} ${x - r} ${y} Q${x} ${y} ${x} ${y - r}Z" fill="${c}"/>`;
const sparkles = (pts, c = '#fff') => pts.map(([x, y, r]) => twinkle(x, y, r || 2, c)).join('');
const heart = (x, y, s, c) => `<path d="M${x} ${y + s * 0.9} C${x - s * 1.4} ${y} ${x - s * 0.7} ${y - s} ${x} ${y - s * 0.3} C${x + s * 0.7} ${y - s} ${x + s * 1.4} ${y} ${x} ${y + s * 0.9}Z" fill="${c}"/>`;

// Diamond palette: icy blue, white, lilac and silver.
const ICE = '#cdeeff', ICE2 = '#9fd8f5', ICE3 = '#6fb9e6', LILAC = '#e2d4ff', SILV = '#e9eef5', SILV2 = '#c3ccd8', PINKD = '#ffd3ec';
// A faceted gem: top table, crown and pointed pavilion.
const gem = (x, y, r, c = ICE, c2 = ICE2, w = 1.4) => `<path d="M${x - r} ${y - r * 0.25} L${x - r * 0.55} ${y - r * 0.8} H${x + r * 0.55} L${x + r} ${y - r * 0.25} L${x} ${y + r}Z" fill="${c}" ${st(w)}/>
  <path d="M${x - r} ${y - r * 0.25} H${x + r} M${x - r * 0.55} ${y - r * 0.8} L${x - r * 0.3} ${y - r * 0.25} L${x} ${y + r} L${x + r * 0.3} ${y - r * 0.25} L${x + r * 0.55} ${y - r * 0.8}" fill="none" stroke="${c2}" stroke-width="${w * 0.8}"/>
  <path d="M${x - r * 0.55} ${y - r * 0.25} L${x - r * 0.1} ${y + r * 0.55}" stroke="#fff" stroke-width="${w}" opacity=".8"/>`;
const diamondsFill = (id, c = ICE, c2 = '#fff') => `<pattern id="${id}" width="12" height="12" patternUnits="userSpaceOnUse"><rect width="12" height="12" fill="${c}"/><path d="M6 0 L12 6 L6 12 L0 6Z" fill="${c2}" opacity=".55"/></pattern>`;
const tuft = (pts, c = ICE3) => pts.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="1.4" fill="${c}"/>`).join('');

// Princess palette: rose pink, cream and gold trim.
const ROSE = '#ffc2d6', ROSE2 = '#f59ab8', ROSE3 = '#e2789d', CRM = '#fff5ee', GLD = '#f2c766', GLD2 = '#d6a43e', MINT = '#cfe9e4';
const curl = (x, y, s = 1, flip = false) => `<path d="M${x} ${y} q${(flip ? -1 : 1) * 4 * s} ${-6 * s} ${(flip ? -1 : 1) * 8 * s} ${-2 * s} q${(flip ? -1 : 1) * 2 * s} ${3 * s} ${(flip ? -1 : 1) * -2 * s} ${4 * s}" fill="none" stroke="${GLD2}" stroke-width="${1.6 * s}" stroke-linecap="round"/>`;
const bow = (x, y, s, c = ROSE2) => `<path d="M${x} ${y} l${-6 * s} ${-4 * s} v${8 * s}Z M${x} ${y} l${6 * s} ${-4 * s} v${8 * s}Z" fill="${c}" ${st(1.1)}/><circle cx="${x}" cy="${y}" r="${1.8 * s}" fill="${c}" ${st(1)}/>`;
const frill = (x1, x2, y, r, c = '#fff', ww = 1.2) => { let d = `M${x1} ${y}`; for (let x = x1; x < x2 - 0.1; x += r * 2) d += ` q${r} ${r * 1.6} ${r * 2} 0`; return `<path d="${d}" fill="${c}" ${st(ww)}/>`; };

// Walnut palette: warm dark wood, cream linen and soft plaid.
const WAL = '#9a5f3c', WAL2 = '#7b4a2e', WAL3 = '#b87a52', LIN = '#fbf3e6', LIN2 = '#eadcc6', BRASS = '#e0b26a', PLA = '#c8a58a';
const plaid = (id, bg = LIN2, a = '#a77a5c', b = '#fff') => `<pattern id="${id}" width="14" height="14" patternUnits="userSpaceOnUse"><rect width="14" height="14" fill="${bg}"/><rect x="0" y="4" width="14" height="4" fill="${a}" opacity=".45"/><rect x="4" y="0" width="4" height="14" fill="${a}" opacity=".45"/><path d="M0 11 H14 M11 0 V14" stroke="${b}" stroke-width="1" opacity=".8"/></pattern>`;
const knob = (x, y, r = 1.8) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${BRASS}" ${st(1)}/>`;
const pull = (x, y, w = 8) => `<path d="M${x - w / 2} ${y} q${w / 2} 3 ${w} 0" fill="none" stroke="${BRASS}" stroke-width="2" stroke-linecap="round"/>`;

export const HEART_SETS = [
  // Diamond sparkle set: 8 pieces, 100 hearts each.
  { id: 'dm-bed', name: 'Diamond canopy bed', set: 'diamond', kind: 'floor', hearts: 100, w: 34 },
  { id: 'dm-sofa', name: 'Crystal tufted sofa', set: 'diamond', kind: 'floor', hearts: 100, w: 26 },
  { id: 'dm-chandelier', name: 'Diamond drop chandelier', set: 'diamond', kind: 'wall', hearts: 100, w: 18 },
  { id: 'dm-vanity', name: 'Sparkle vanity', set: 'diamond', kind: 'floor', hearts: 100, w: 18 },
  { id: 'dm-lamp', name: 'Gem floor lamp', set: 'diamond', kind: 'floor', hearts: 100, w: 11 },
  { id: 'dm-table', name: 'Diamond coffee table', set: 'diamond', kind: 'floor', hearts: 100, w: 15 },
  { id: 'dm-mirror', name: 'Diamond wall mirror', set: 'diamond', kind: 'wall', hearts: 100, w: 13 },
  { id: 'dm-rug', name: 'Glitter diamond rug', set: 'diamond', kind: 'rug', hearts: 100, w: 26 },
  // Rose princess set.
  { id: 'pr-bed', name: 'Rose princess bed', set: 'princess', kind: 'floor', hearts: 110, w: 34 },
  { id: 'pr-sofa', name: 'Tufted rose sofa', set: 'princess', kind: 'floor', hearts: 95, w: 26 },
  { id: 'pr-armchair', name: 'Tufted rose armchair', set: 'princess', kind: 'floor', hearts: 75, w: 14 },
  { id: 'pr-vanity', name: 'Swirly mirror vanity', set: 'princess', kind: 'floor', hearts: 90, w: 18 },
  { id: 'pr-chandelier', name: 'Pearl chandelier', set: 'princess', kind: 'wall', hearts: 85, w: 18 },
  { id: 'pr-teatable', name: 'Tea party table', set: 'princess', kind: 'floor', hearts: 65, w: 15 },
  { id: 'pr-lamp', name: 'Frilly fringe lamp', set: 'princess', kind: 'floor', hearts: 55, w: 10 },
  { id: 'pr-pouf', name: 'Tufted pink pouf', set: 'princess', kind: 'floor', hearts: 45, w: 10 },
  { id: 'pr-painting', name: 'Rose bouquet painting', set: 'princess', kind: 'wall', hearts: 60, w: 12 },
  // Walnut cottage set.
  { id: 'vt-bed', name: 'Walnut panel bed', set: 'walnut', kind: 'floor', hearts: 100, w: 34 },
  { id: 'vt-armoire', name: 'Walnut armoire', set: 'walnut', kind: 'floor', hearts: 90, w: 17 },
  { id: 'vt-dresser', name: 'Chest of drawers', set: 'walnut', kind: 'floor', hearts: 75, w: 18 },
  { id: 'vt-vanity', name: 'Walnut writing vanity', set: 'walnut', kind: 'floor', hearts: 80, w: 18 },
  { id: 'vt-rocker', name: 'Rocking chair', set: 'walnut', kind: 'floor', hearts: 60, w: 12 },
  { id: 'vt-mirror', name: 'Tall standing mirror', set: 'walnut', kind: 'floor', hearts: 55, w: 9 },
  { id: 'vt-bear', name: 'Old teddy bear', set: 'walnut', kind: 'floor', hearts: 45, w: 9 },
  { id: 'vt-books', name: 'Wobbly book stack', set: 'walnut', kind: 'floor', hearts: 35, w: 8 },
  { id: 'vt-lamp', name: 'Enamel wall lamp', set: 'walnut', kind: 'wall', hearts: 40, w: 12 },
  { id: 'vt-rug', name: 'Cream plaid rug', set: 'walnut', kind: 'rug', hearts: 45, w: 26 },
];

export const SETS_HEART = [
  { id: 'diamond', name: 'Diamond sparkle set' },
  { id: 'princess', name: 'Rose princess set' },
  { id: 'walnut', name: 'Walnut cottage set' },
];

export const HEART_SET_TAGS = {
  'dm-bed': ['bed', 'blue white', 'dreamy', 3], 'dm-sofa': ['comfy seat', 'blue white', 'fancy', 3],
  'dm-chandelier': ['lamp', 'blue white', 'fancy', 2], 'dm-vanity': ['table', 'blue white', 'fancy', 1],
  'dm-lamp': ['lamp', 'blue white', 'fancy', 3], 'dm-table': ['table', 'blue white', 'fancy', 1],
  'dm-mirror': ['wall art', 'blue white', 'fancy', 1], 'dm-rug': ['rug', 'blue white', 'dreamy', 3],
  'pr-bed': ['bed', 'pink', 'fancy', 3], 'pr-sofa': ['comfy seat', 'pink', 'fancy', 3],
  'pr-armchair': ['comfy seat', 'pink', 'fancy', 3], 'pr-vanity': ['table', 'pink', 'fancy', 1],
  'pr-chandelier': ['lamp', 'pink yellow', 'fancy', 2], 'pr-teatable': ['table', 'pink white', 'cute', 2],
  'pr-lamp': ['lamp', 'pink white', 'cute', 3], 'pr-pouf': ['comfy seat', 'pink', 'cute', 3],
  'pr-painting': ['wall art', 'pink yellow', 'floral', 2],
  'vt-bed': ['bed', 'brown white', 'cosy', 3], 'vt-armoire': ['storage', 'brown', 'cosy', 1],
  'vt-dresser': ['storage', 'brown', 'cosy', 1], 'vt-vanity': ['table', 'brown', 'cosy', 1],
  'vt-rocker': ['comfy seat', 'brown', 'cosy', 3], 'vt-mirror': ['cute thing', 'brown white', 'cosy', 1],
  'vt-bear': ['cute thing', 'brown', 'cosy', 3], 'vt-books': ['cute thing', 'white brown', 'cosy', 2],
  'vt-lamp': ['lamp', 'white', 'cosy', 3], 'vt-rug': ['rug', 'white brown', 'cosy', 3],
};

export const HEART_SET_ART = {
  // ---------- Diamond sparkle ----------
  'dm-bed': () => `<svg viewBox="0 0 160 110"><defs>${diamondsFill('dmq', ICE, '#fff')}</defs>${shadow(80, 104, 70)}
    <path d="M14 96 V30 M146 96 V30" stroke="${SILV2}" stroke-width="5" stroke-linecap="round"/><path d="M14 96 V30 M146 96 V30" ${st(1.2)} opacity=".5"/>
    <path d="M10 22 Q80 4 150 22 Q146 32 136 30 Q120 40 104 30 Q80 42 56 30 Q40 40 24 30 Q14 32 10 22Z" fill="${LILAC}" ${st(2)}/>
    ${[24, 56, 80, 104, 136].map((x) => gem(x, x === 80 ? 30 : 29, 3, '#fff', ICE2, 1)).join('')}
    <path d="M28 70 V40 Q28 28 80 26 Q132 28 132 40 V70Z" fill="url(#dmq)" ${st(2.4)}/>
    ${tuft([[46, 42], [62, 38], [80, 37], [98, 38], [114, 42], [54, 54], [72, 50], [88, 50], [106, 54]])}
    ${gem(80, 36, 6, '#fff', ICE3, 1.4)}
    <path d="M22 88 V96 M138 88 V96" stroke="${SILV2}" stroke-width="5" stroke-linecap="round"/>
    <rect x="16" y="76" width="128" height="14" rx="5" fill="${SILV}" ${st()}/>
    <rect x="20" y="62" width="120" height="16" rx="7" fill="#fff" ${st(2)}/>
    <rect x="26" y="50" width="28" height="15" rx="7.5" fill="${ICE}" ${st(2)}/><rect x="56" y="50" width="28" height="15" rx="7.5" fill="${PINKD}" ${st(2)}/>
    <path d="M70 62 H136 Q142 62 142 70 V82 Q142 86 136 86 H76 Q70 86 70 80Z" fill="${ICE2}" ${st(2)}/>
    <path d="M70 62 H84 V86 H76 Q70 86 70 80Z" fill="#fff" ${st(1.6)}/>
    ${[96, 112, 128].map((x) => twinkle(x, 74, 3)).join('')}
    ${[30, 50, 70, 90, 110, 130].map((x) => gem(x, 83, 2.2, '#fff', ICE2, 0.8)).join('')}
    ${sparkles([[6, 40, 3], [154, 50, 3], [80, 12, 2.4]], '#bfe6ff')}</svg>`,
  'dm-sofa': () => `<svg viewBox="0 0 120 76"><defs>${diamondsFill('dms', ICE, '#fff')}</defs>${shadow(60, 72, 52)}
    <path d="M22 62 l-3 8 M98 62 l3 8" stroke="${SILV2}" stroke-width="4" stroke-linecap="round"/>
    <path d="M16 46 V22 Q16 8 40 8 Q60 2 80 8 Q104 8 104 22 V46Z" fill="url(#dms)" ${st(2.4)}/>
    ${tuft([[32, 20], [48, 16], [60, 14], [72, 16], [88, 20], [40, 32], [60, 28], [80, 32]])}
    ${gem(60, 8, 5, '#fff', ICE3)}
    <rect x="14" y="44" width="92" height="18" rx="8" fill="${ICE}" ${st(2.4)}/><path d="M60 44 V62" ${st(1.4)}/>
    <path d="M6 32 Q6 24 14 24 Q22 24 22 32 V62 H6Z" fill="${ICE2}" ${st(2.4)}/><path d="M98 32 Q98 24 106 24 Q114 24 114 32 V62 H98Z" fill="${ICE2}" ${st(2.4)}/>
    <rect x="4" y="60" width="112" height="6" rx="3" fill="${SILV}" ${st(1.8)}/>
    <rect x="30" y="36" width="16" height="12" rx="5" fill="${PINKD}" ${st(1.6)}/>${twinkle(38, 42, 2.4)}
    ${sparkles([[14, 30, 2], [106, 30, 2], [96, 52, 2.4], [24, 52, 2]])}${sparkles([[112, 8, 3], [6, 12, 2.4]], '#bfe6ff')}</svg>`,
  'dm-chandelier': () => `<svg viewBox="0 0 90 90">
    <path d="M45 0 V18" ${st(2)}/><circle cx="45" cy="20" r="4" fill="${SILV}" ${st(1.6)}/>
    <path d="M10 34 Q45 54 80 34" fill="none" stroke="${SILV2}" stroke-width="5" stroke-linecap="round"/><path d="M10 34 Q45 54 80 34" fill="none" ${st(1.3)}/>
    <path d="M20 26 Q45 40 70 26" fill="none" stroke="${SILV}" stroke-width="4" stroke-linecap="round"/><path d="M20 26 Q45 40 70 26" fill="none" ${st(1.2)}/>
    <path d="M45 22 V44" stroke="${SILV2}" stroke-width="3"/>
    ${[[10, 34], [26, 41], [45, 44], [64, 41], [80, 34], [20, 26], [70, 26]].map(([x, y]) => `<path d="M${x} ${y} V${y + 8}" stroke="${SILV2}" stroke-width="1.2"/>${gem(x, y + 13, 4.5, x === 45 ? PINKD : '#fff', ICE2)}`).join('')}
    ${[[18, 72], [45, 72], [72, 72]].map(([x, y]) => `<path d="M${x} ${y - 14} V${y - 4}" stroke="${SILV2}" stroke-width="1"/>${gem(x, y, 3, ICE, ICE3, 1)}`).join('')}
    ${[[30, 28], [60, 28]].map(([x, y]) => `<rect x="${x - 3}" y="${y - 12}" width="6" height="10" rx="2" fill="#fff" ${st(1.2)}/><path d="M${x} ${y - 16} q2 -3 0 -5 q-2 2 0 5Z" fill="#ffe08f"/>`).join('')}
    ${sparkles([[6, 58, 2.6], [84, 60, 2.6], [45, 86, 2.4], [30, 66, 1.8], [62, 64, 1.8]], '#bfe6ff')}</svg>`,
  'dm-vanity': () => `<svg viewBox="0 0 84 100">${shadow(42, 96, 36)}
    <path d="M42 6 L66 18 L66 44 L42 56 L18 44 L18 18Z" fill="${SILV}" ${st(2.4)}/>
    <path d="M42 12 L60 21 L60 41 L42 50 L24 41 L24 21Z" fill="${ICE}" ${st(1.6)}/>
    <path d="M30 26 L38 20 M30 34 L46 22" stroke="#fff" stroke-width="2.4" stroke-linecap="round" opacity=".9"/>
    ${gem(42, 6, 4.5, PINKD, ICE3)}${gem(18, 18, 3, '#fff', ICE2, 1)}${gem(66, 18, 3, '#fff', ICE2, 1)}
    <path d="M14 66 L10 92 M70 66 L74 92 M26 66 L24 90 M58 66 L60 90" stroke="${SILV2}" stroke-width="3.4" stroke-linecap="round"/>
    <rect x="6" y="54" width="72" height="16" rx="4" fill="${ICE}" ${st(2.4)}/>
    <path d="M6 70 Q42 82 78 70" fill="#fff" ${st(1.6)}/>${[16, 28, 42, 56, 68].map((x) => gem(x, 74 + (x === 42 ? 2 : 0), 2, ICE2, ICE3, 0.8)).join('')}
    <rect x="34" y="58" width="16" height="8" rx="2" fill="#fff" ${st(1.2)}/>${twinkle(42, 62, 2, ICE3)}
    <path d="M14 54 V48 H20 V54Z M62 54 Q62 46 68 46 Q72 48 70 54Z" fill="${PINKD}" ${st(1.2)}/><circle cx="56" cy="50" r="3.4" fill="${LILAC}" ${st(1.1)}/>
    ${sparkles([[74, 8, 2.6], [10, 34, 2.2], [78, 40, 2]], '#bfe6ff')}</svg>`,
  'dm-lamp': () => `<svg viewBox="0 0 50 100">${shadow(25, 96, 15)}
    <circle cx="25" cy="24" r="22" fill="#e9f7ff" opacity=".8"/>
    <path d="M6 30 L14 6 H36 L44 30Z" fill="${ICE}" ${st(2.2)}/>
    <path d="M14 6 L20 30 M25 6 V30 M36 6 L30 30 M6 30 L10 18 M44 30 L40 18" stroke="#fff" stroke-width="1.4" opacity=".9"/>
    ${[10, 18, 25, 32, 40].map((x) => gem(x, 34, 2.4, '#fff', ICE2, 0.9)).join('')}
    <path d="M25 30 V86" stroke="${SILV2}" stroke-width="4"/><path d="M25 30 V86" ${st(1)} opacity=".5"/>
    ${gem(25, 56, 5, ICE, ICE3)}
    <path d="M12 92 Q25 82 38 92Z" fill="${SILV}" ${st(2)}/>
    ${sparkles([[4, 50, 2.4], [46, 60, 2.2], [40, 4, 2]], '#bfe6ff')}</svg>`,
  'dm-table': () => `<svg viewBox="0 0 76 62">${shadow(38, 58, 30)}
    <path d="M16 30 L12 54 M60 30 L64 54 M28 32 L27 52 M48 32 L49 52" stroke="${SILV2}" stroke-width="3.4" stroke-linecap="round"/>
    <path d="M16 46 H60" stroke="${SILV}" stroke-width="2.4"/>${gem(38, 44, 4, ICE, ICE3, 1.1)}
    <ellipse cx="38" cy="26" rx="34" ry="9" fill="${ICE2}" ${st(2.2)}/>
    <ellipse cx="38" cy="23" rx="34" ry="9" fill="${ICE}" ${st(2.2)}/>
    <path d="M14 20 L22 26 M26 17 L36 27 M46 17 L54 27" stroke="#fff" stroke-width="1.6" stroke-linecap="round" opacity=".9"/>
    <path d="M30 22 Q30 12 38 12 Q46 12 46 22Z" fill="#fff" ${st(1.4)}/>${gem(38, 10, 3.4, PINKD, ICE3, 1)}
    ${[10, 24, 38, 52, 66].map((x) => gem(x, 31 + (x === 38 ? 1 : 0), 1.8, '#fff', ICE2, 0.7)).join('')}
    ${sparkles([[8, 8, 2.4], [70, 6, 2.4], [62, 40, 2]], '#bfe6ff')}</svg>`,
  'dm-mirror': () => `<svg viewBox="0 0 64 80">
    <path d="M32 2 L58 30 L32 78 L6 30Z" fill="${SILV}" ${st(2.4)}/>
    <path d="M32 10 L51 30 L32 68 L13 30Z" fill="${ICE}" ${st(1.6)}/>
    <path d="M22 28 L32 16 M22 38 L38 20" stroke="#fff" stroke-width="2.6" stroke-linecap="round" opacity=".9"/>
    ${gem(32, 4, 4, PINKD, ICE3)}${[[6, 30], [58, 30], [32, 76]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="3" fill="#fff" ${st(1.2)}/>`).join('')}
    ${sparkles([[54, 10, 2.6], [8, 56, 2.2], [46, 52, 2]], '#bfe6ff')}</svg>`,
  'dm-rug': () => `<svg viewBox="0 0 120 50"><defs>${diamondsFill('dmr', '#e3f4ff', '#fff')}</defs>
    <path d="M60 3 L116 25 L60 47 L4 25Z" fill="${ICE2}" ${st(2.4)}/>
    <path d="M60 8 L104 25 L60 42 L16 25Z" fill="url(#dmr)" ${st(1.2)}/>
    <path d="M60 15 L84 25 L60 35 L36 25Z" fill="${LILAC}" ${st(1.2)}/>${gem(60, 24, 5, '#fff', ICE3, 1.2)}
    ${sparkles([[30, 20, 2.4], [90, 30, 2.4], [44, 34, 1.8], [78, 16, 1.8], [8, 25, 2], [112, 25, 2]])}</svg>`,

  // ---------- Rose princess ----------
  'pr-bed': () => `<svg viewBox="0 0 160 110">${shadow(80, 104, 70)}
    <path d="M18 72 V36 Q18 22 34 24 Q40 8 60 14 Q80 0 100 14 Q120 8 126 24 Q142 22 142 36 V72Z" fill="${ROSE}" ${st(2.4)}/>
    <path d="M30 70 V40 Q30 32 42 32 Q52 20 66 26 Q80 16 94 26 Q108 20 118 32 Q130 32 130 40 V70Z" fill="${ROSE2}" opacity=".45"/>
    ${curl(36, 34)}${curl(124, 34, 1, true)}${curl(62, 22, .9)}${curl(98, 22, .9, true)}
    <path d="M70 18 Q80 6 90 18 Q80 26 70 18Z" fill="${GLD}" ${st(1.4)}/>${heart(80, 16, 3.6, ROSE3)}
    <path d="M22 90 V98 M138 90 V98" stroke="${GLD2}" stroke-width="5" stroke-linecap="round"/>
    <rect x="14" y="76" width="132" height="16" rx="6" fill="${ROSE}" ${st()}/>${curl(22, 88, .8)}${curl(138, 88, .8, true)}
    <rect x="18" y="62" width="124" height="16" rx="7" fill="${CRM}" ${st(2)}/>
    <rect x="24" y="50" width="30" height="15" rx="7.5" fill="#fff" ${st(2)}/><rect x="54" y="50" width="30" height="15" rx="7.5" fill="#fff" ${st(2)}/>
    <path d="M62 62 H140 Q146 62 146 70 V82 Q146 86 140 86 H68 Q62 86 62 80Z" fill="${ROSE2}" ${st(2)}/>
    ${frill(62, 146, 86, 3, '#fff', 1.1)}
    <path d="M62 62 H78 V86 H68 Q62 86 62 80Z" fill="${CRM}" ${st(1.6)}/>
    ${[96, 116, 134].map((x) => heart(x, 72, 3, '#fff')).join('')}${bow(30, 50, 1)}</svg>`,
  'pr-sofa': () => `<svg viewBox="0 0 120 80">${shadow(60, 76, 52)}
    <path d="M22 66 q-2 6 -6 8 M98 66 q2 6 6 8" stroke="${GLD2}" stroke-width="3.4" fill="none" stroke-linecap="round"/>
    <path d="M14 48 V28 Q14 14 30 16 Q42 4 60 10 Q78 4 90 16 Q106 14 106 28 V48Z" fill="${ROSE}" ${st(2.4)}/>
    ${tuft([[30, 26], [46, 22], [60, 20], [74, 22], [90, 26], [38, 36], [52, 34], [68, 34], [82, 36]], ROSE3)}
    ${curl(24, 20, .9)}${curl(96, 20, .9, true)}<circle cx="60" cy="9" r="3" fill="${GLD}" ${st(1.2)}/>
    <rect x="12" y="46" width="96" height="18" rx="8" fill="${ROSE}" ${st(2.4)}/><path d="M44 46 V64 M76 46 V64" ${st(1.3)}/>
    <path d="M4 34 Q4 26 13 26 Q22 26 22 34 V64 H4Z" fill="${ROSE2}" ${st(2.4)}/><path d="M98 34 Q98 26 107 26 Q116 26 116 34 V64 H98Z" fill="${ROSE2}" ${st(2.4)}/>
    ${frill(4, 116, 64, 2.8, '#fff', 1.1)}
    <rect x="28" y="38" width="14" height="12" rx="5" fill="${MINT}" ${st(1.4)}/>${bow(82, 44, .8)}</svg>`,
  'pr-armchair': () => `<svg viewBox="0 0 66 80">${shadow(33, 76, 26)}
    <path d="M14 66 q-2 6 -5 8 M52 66 q2 6 5 8" stroke="${GLD2}" stroke-width="3.2" fill="none" stroke-linecap="round"/>
    <path d="M12 46 V24 Q12 6 33 6 Q54 6 54 24 V46Z" fill="${ROSE}" ${st(2.4)}/>
    ${tuft([[24, 20], [33, 16], [42, 20], [28, 32], [38, 32]], ROSE3)}${curl(18, 12, .8)}${curl(48, 12, .8, true)}<circle cx="33" cy="5" r="2.6" fill="${GLD}" ${st(1.1)}/>
    <rect x="12" y="44" width="42" height="18" rx="8" fill="${ROSE}" ${st(2.4)}/>
    <path d="M3 34 Q3 26 10 26 Q17 26 17 34 V64 H3Z" fill="${ROSE2}" ${st(2.2)}/><path d="M49 34 Q49 26 56 26 Q63 26 63 34 V64 H49Z" fill="${ROSE2}" ${st(2.2)}/>
    ${frill(3, 63, 64, 2.5, '#fff', 1)}${heart(33, 50, 3, '#fff')}</svg>`,
  'pr-vanity': () => `<svg viewBox="0 0 84 104">${shadow(42, 100, 36)}
    <ellipse cx="42" cy="28" rx="17" ry="22" fill="${GLD}" ${st(2.4)}/><ellipse cx="42" cy="28" rx="12" ry="17" fill="${MINT}" ${st(1.4)}/>
    <path d="M34 22 Q38 14 44 14" stroke="#fff" stroke-width="2.6" fill="none" stroke-linecap="round"/>
    ${curl(24, 34)}${curl(60, 34, 1, true)}${bow(42, 5, 1)}
    <path d="M32 50 V58 M52 50 V58" stroke="${GLD2}" stroke-width="3"/>
    <path d="M14 72 q-4 10 -2 22 M70 72 q4 10 2 22" stroke="${GLD2}" stroke-width="3.4" fill="none" stroke-linecap="round"/>
    <path d="M6 58 H78 V70 Q78 78 70 78 H14 Q6 78 6 70Z" fill="${ROSE}" ${st(2.4)}/>
    <rect x="12" y="63" width="26" height="9" rx="3" fill="${CRM}" ${st(1.3)}/><rect x="46" y="63" width="26" height="9" rx="3" fill="${CRM}" ${st(1.3)}/>
    <circle cx="25" cy="67.5" r="1.6" fill="${GLD2}"/><circle cx="59" cy="67.5" r="1.6" fill="${GLD2}"/>
    ${frill(6, 78, 78, 3, '#fff', 1)}
    <rect x="12" y="50" width="6" height="8" rx="1.5" fill="${ROSE2}" ${st(1.1)}/><circle cx="15" cy="48" r="2.2" fill="${GLD}" ${st(1)}/>
    <path d="M62 58 Q62 50 68 50 Q74 50 74 58Z" fill="#fff" ${st(1.2)}/>${heart(68, 55, 2, ROSE2)}</svg>`,
  'pr-chandelier': () => `<svg viewBox="0 0 90 90">
    <path d="M45 0 V16" ${st(2)}/><circle cx="45" cy="18" r="4" fill="${GLD}" ${st(1.6)}/>
    <path d="M12 38 Q45 58 78 38" fill="none" stroke="${GLD}" stroke-width="5" stroke-linecap="round"/><path d="M12 38 Q45 58 78 38" fill="none" ${st(1.3)}/>
    <path d="M45 20 V48" stroke="${GLD2}" stroke-width="3"/>${curl(30, 34, 1, true)}${curl(60, 34)}
    ${[12, 28, 45, 62, 78].map((x) => { const y = x === 45 ? 48 : x === 28 || x === 62 ? 46 : 38; return `<rect x="${x - 3.4}" y="${y - 16}" width="6.8" height="12" rx="2" fill="${CRM}" ${st(1.2)}/><path d="M${x} ${y - 20} q2.4 -4 0 -6 q-2.4 2.4 0 6Z" fill="#ffd36b"/><path d="M${x - 6} ${y - 4} H${x + 6}" stroke="${GLD2}" stroke-width="2.4" stroke-linecap="round"/>`; }).join('')}
    ${[[12, 38], [28, 46], [45, 48], [62, 46], [78, 38]].map(([x, y]) => `<path d="M${x} ${y} V${y + 12}" stroke="#fff" stroke-width="1.6" stroke-dasharray="0.1 3.4" stroke-linecap="round"/><path d="M${x} ${y} V${y + 12}" stroke="${ROSE3}" stroke-width=".6" opacity=".5"/><path d="M${x} ${y + 12} l-3 4 l3 5 l3 -5Z" fill="${ROSE}" ${st(1.1)}/>`).join('')}
    <path d="M20 42 Q32 58 45 56 Q58 58 70 42" fill="none" stroke="#fff" stroke-width="2.2" stroke-dasharray="0.1 4" stroke-linecap="round"/>
    ${sparkles([[6, 20, 2.4], [84, 22, 2.4], [45, 84, 2.4]], '#ffe7a3')}</svg>`,
  'pr-teatable': () => `<svg viewBox="0 0 76 76">${shadow(38, 72, 30)}
    <path d="M18 50 q-4 10 -6 20 M58 50 q4 10 6 20" stroke="${GLD2}" stroke-width="3.2" fill="none" stroke-linecap="round"/>
    <path d="M6 40 Q6 36 12 36 H64 Q70 36 70 40 V48 Q38 58 6 48Z" fill="#fff" ${st(2.2)}/>
    <path d="M6 48 Q38 58 70 48" fill="none" stroke="${ROSE2}" stroke-width="2.4"/>${frill(6, 70, 48, 2.8, ROSE, 1)}
    <path d="M24 36 Q24 22 34 22 H42 Q50 22 50 30 V36Z" fill="${CRM}" ${st(1.8)}/><path d="M50 26 Q58 26 56 34" fill="none" ${st(1.6)}/><path d="M24 26 q-6 -4 -8 2" fill="none" ${st(1.6)}/>
    <circle cx="37" cy="19" r="3" fill="${ROSE2}" ${st(1.2)}/>${heart(37, 29, 3, ROSE2)}
    <path d="M54 32 Q54 26 58 26 H64 Q66 26 66 32 Q64 36 60 36 Q56 36 54 32Z" fill="#fff" ${st(1.4)}/><ellipse cx="60" cy="36" rx="8" ry="1.8" fill="${MINT}" ${st(1)}/>
    <path d="M10 34 H20 V36 H10Z" fill="${ROSE}" ${st(1)}/><circle cx="12" cy="31" r="2.4" fill="#ffe3a0" ${st(.9)}/><circle cx="17" cy="31" r="2.4" fill="${ROSE}" ${st(.9)}/></svg>`,
  'pr-lamp': () => `<svg viewBox="0 0 48 100">${shadow(24, 96, 15)}
    <circle cx="24" cy="26" r="20" fill="#fff3d6" opacity=".75"/>
    <path d="M8 36 Q8 14 24 10 Q40 14 40 36Z" fill="#fff" ${st(2.2)}/>
    <path d="M14 30 Q14 18 24 14" stroke="${ROSE}" stroke-width="2.4" fill="none" stroke-linecap="round"/>
    ${frill(6, 42, 36, 3, ROSE, 1.1)}${[9, 15, 21, 27, 33, 39].map((x) => `<path d="M${x} ${40} V${44}" stroke="${ROSE2}" stroke-width="1.6" stroke-linecap="round"/>`).join('')}
    ${bow(24, 10, .8)}
    <path d="M24 44 V62" stroke="${GLD2}" stroke-width="3"/>
    <path d="M14 66 Q14 60 24 60 Q34 60 34 66 V78 H14Z" fill="#fff" ${st(1.6)}/>
    <path d="M6 92 Q6 76 24 76 Q42 76 42 92Z" fill="${ROSE}" ${st(2)}/>${frill(6, 42, 92, 3, '#fff', 1)}</svg>`,
  'pr-pouf': () => `<svg viewBox="0 0 50 46">${shadow(25, 42, 20)}
    <path d="M14 36 q-2 4 -4 6 M36 36 q2 4 4 6" stroke="${GLD2}" stroke-width="2.6" fill="none" stroke-linecap="round"/>
    <path d="M5 26 Q5 8 25 8 Q45 8 45 26 Q45 38 25 38 Q5 38 5 26Z" fill="${ROSE}" ${st(2.2)}/>
    <path d="M25 9 V37 M12 13 Q18 24 14 36 M38 13 Q32 24 36 36" stroke="${ROSE3}" stroke-width="1.2" fill="none" opacity=".7"/>
    ${tuft([[25, 18], [16, 22], [34, 22]], ROSE3)}<circle cx="25" cy="8" r="3" fill="${ROSE2}" ${st(1.2)}/>
    ${frill(6, 44, 32, 2.4, '#fff', 1)}</svg>`,
  'pr-painting': () => `<svg viewBox="0 0 62 74">
    <rect x="3" y="3" width="56" height="68" rx="6" fill="${GLD}" ${st(2.6)}/>
    ${curl(8, 12, .8)}${curl(54, 12, .8, true)}${curl(8, 68, .8)}${curl(54, 68, .8, true)}
    <rect x="10" y="10" width="42" height="54" rx="3" fill="${CRM}" ${st(1.4)}/>
    <path d="M24 58 Q31 52 38 58 L36 46 H26Z" fill="${MINT}" ${st(1.3)}/>
    <path d="M22 40 q-4 -6 2 -8 M40 40 q4 -6 -2 -8" fill="#9cd39b" ${st(1)}/>
    ${[[24, 30, ROSE2], [38, 30, ROSE], [31, 24, ROSE3], [31, 36, '#fff'], [22, 40, ROSE], [40, 40, ROSE2]].map(([x, y, c]) => `<circle cx="${x}" cy="${y}" r="5.2" fill="${c}" ${st(1.2)}/><path d="M${x - 2} ${y} q2 -2.4 4 0" stroke="${ROSE3}" stroke-width="1" fill="none"/>`).join('')}</svg>`,

  // ---------- Walnut cottage ----------
  'vt-bed': () => `<svg viewBox="0 0 160 110"><defs>${plaid('vtb')}</defs>${shadow(80, 104, 70)}
    <path d="M14 96 V30 M146 96 V30" stroke="${WAL2}" stroke-width="7" stroke-linecap="round"/><path d="M14 96 V30 M146 96 V30" ${st(1.4)}/>
    <path d="M14 72 V34 Q14 24 30 24 H52 Q62 12 80 12 Q98 12 108 24 H130 Q146 24 146 34 V72Z" fill="${WAL}" ${st(2.4)}/>
    <rect x="26" y="34" width="34" height="30" rx="3" fill="${WAL3}" ${st(1.4)}/><rect x="63" y="28" width="34" height="36" rx="3" fill="${WAL3}" ${st(1.4)}/><rect x="100" y="34" width="34" height="30" rx="3" fill="${WAL3}" ${st(1.4)}/>
    <path d="M12 26 H50 M110 26 H148" stroke="${WAL2}" stroke-width="3" stroke-linecap="round"/>
    <path d="M22 90 V98 M138 90 V98" stroke="${WAL2}" stroke-width="5" stroke-linecap="round"/>
    <rect x="14" y="76" width="132" height="16" rx="4" fill="${WAL}" ${st()}/>
    <rect x="18" y="62" width="124" height="16" rx="6" fill="${LIN}" ${st(2)}/>
    <rect x="24" y="50" width="30" height="15" rx="7" fill="#fff" ${st(2)}/><rect x="56" y="50" width="30" height="15" rx="7" fill="#fff" ${st(2)}/>
    <path d="M62 62 H140 Q146 62 146 70 V82 Q146 86 140 86 H68 Q62 86 62 80Z" fill="url(#vtb)" ${st(2)}/>
    <path d="M62 62 H78 V86 H68 Q62 86 62 80Z" fill="${LIN}" ${st(1.6)}/></svg>`,
  'vt-armoire': () => `<svg viewBox="0 0 72 108">${shadow(36, 104, 32)}
    <path d="M10 98 l-2 6 M62 98 l2 6" stroke="${WAL2}" stroke-width="4" stroke-linecap="round"/>
    <path d="M4 12 H68 V6 H4Z" fill="${WAL2}" ${st(2)}/><rect x="6" y="12" width="60" height="88" rx="2" fill="${WAL}" ${st(2.4)}/>
    <rect x="11" y="17" width="23" height="56" rx="2" fill="${WAL3}" ${st(1.4)}/><rect x="38" y="17" width="23" height="56" rx="2" fill="${WAL3}" ${st(1.4)}/>
    <path d="M15 24 Q22 20 30 24 V66 H15Z M42 24 Q50 20 57 24 V66 H42Z" fill="none" stroke="${WAL2}" stroke-width="1.4"/>
    <rect x="31" y="40" width="3" height="9" rx="1.4" fill="${BRASS}" ${st(.8)}/><rect x="38" y="40" width="3" height="9" rx="1.4" fill="${BRASS}" ${st(.8)}/>
    <rect x="11" y="78" width="50" height="16" rx="2" fill="${WAL3}" ${st(1.4)}/>${pull(24, 85)}${pull(48, 85)}
  </svg>`,
  'vt-dresser': () => `<svg viewBox="0 0 84 74">${shadow(42, 70, 36)}
    <path d="M10 64 V70 M74 64 V70" stroke="${WAL2}" stroke-width="4" stroke-linecap="round"/>
    <rect x="4" y="18" width="76" height="6" rx="2" fill="${WAL2}" ${st(2)}/><rect x="7" y="24" width="70" height="42" rx="2" fill="${WAL}" ${st(2.4)}/>
    <rect x="11" y="27" width="30" height="10" rx="1.5" fill="${WAL3}" ${st(1.2)}/><rect x="43" y="27" width="30" height="10" rx="1.5" fill="${WAL3}" ${st(1.2)}/>
    <rect x="11" y="40" width="62" height="11" rx="1.5" fill="${WAL3}" ${st(1.2)}/><rect x="11" y="54" width="62" height="9" rx="1.5" fill="${WAL3}" ${st(1.2)}/>
    ${pull(26, 31, 7)}${pull(58, 31, 7)}${pull(42, 45, 9)}${pull(42, 58, 9)}
    <rect x="14" y="4" width="14" height="14" rx="1.5" fill="${WAL3}" ${st(1.6)}/><rect x="17" y="7" width="8" height="8" fill="${LIN2}"/><circle cx="21" cy="11" r="2.4" fill="#c58e64"/>
    <path d="M56 18 Q52 12 56 8 H66 Q70 12 66 18Z" fill="${LIN}" ${st(1.4)}/><path d="M61 8 V2 M61 6 q-5 -4 -7 -2 M61 5 q5 -4 7 -2" stroke="#7aa86a" stroke-width="1.6" fill="none" stroke-linecap="round"/><circle cx="61" cy="2" r="2.2" fill="#e9a3a3" ${st(1)}/></svg>`,
  'vt-vanity': () => `<svg viewBox="0 0 84 100">${shadow(42, 96, 36)}
    <path d="M18 18 H66 V8 L60 4 H24 L18 8Z" fill="${WAL2}" ${st(1.8)}/><rect x="26" y="10" width="32" height="36" rx="2" fill="${WAL}" ${st(2.2)}/>
    <rect x="30" y="14" width="24" height="28" rx="1.5" fill="#f2cdb5" ${st(1.2)}/><path d="M34 22 L40 16 M34 30 L46 18" stroke="#fff" stroke-width="2" stroke-linecap="round" opacity=".8"/>
    <rect x="8" y="34" width="16" height="14" rx="1.5" fill="${WAL}" ${st(1.6)}/><rect x="60" y="34" width="16" height="14" rx="1.5" fill="${WAL}" ${st(1.6)}/>${knob(16, 41, 1.5)}${knob(68, 41, 1.5)}
    <path d="M12 64 q-2 14 0 28 M72 64 q2 14 0 28" stroke="${WAL2}" stroke-width="4" fill="none" stroke-linecap="round"/>
    <rect x="4" y="48" width="76" height="6" rx="2" fill="${WAL2}" ${st(2)}/><rect x="7" y="54" width="70" height="12" rx="2" fill="${WAL}" ${st(2)}/>
    ${pull(26, 59, 8)}${pull(58, 59, 8)}
    <path d="M30 70 V94 M54 70 V94" stroke="${WAL2}" stroke-width="3" stroke-linecap="round"/><path d="M28 70 H56 Q56 64 52 64 H32 Q28 64 28 70Z" fill="${LIN}" ${st(1.6)}/>
    <path d="M32 64 V44 Q42 38 52 44 V64" fill="none" stroke="${WAL}" stroke-width="3.4"/><path d="M32 64 V44 Q42 38 52 44 V64" fill="none" ${st(1)}/>
    <path d="M42 42 V64" stroke="${WAL}" stroke-width="3"/></svg>`,
  'vt-rocker': () => `<svg viewBox="0 0 56 90">${shadow(28, 86, 22)}
    <path d="M4 80 Q28 90 52 76" fill="none" stroke="${WAL2}" stroke-width="4" stroke-linecap="round"/>
    <path d="M14 56 L10 82 M42 56 L46 78 M14 6 V56 M42 6 V56" stroke="${WAL}" stroke-width="4" stroke-linecap="round"/><path d="M14 6 V56 M42 6 V56" ${st(1)} opacity=".6"/>
    <path d="M12 8 Q28 0 44 8" stroke="${WAL2}" stroke-width="5" fill="none" stroke-linecap="round"/>
    ${[16, 24, 32, 40].map((y) => `<path d="M14 ${y} H42" stroke="${WAL3}" stroke-width="2.6"/>`).join('')}
    <path d="M8 54 H48 Q48 62 40 62 H16 Q8 62 8 54Z" fill="${WAL}" ${st(2)}/>
    <path d="M12 48 Q28 44 44 48 L42 56 H14Z" fill="#d7b393" ${st(1.6)}/><path d="M18 50 H38 M20 53 H36" stroke="#fff" stroke-width="1" opacity=".7"/>
    <path d="M6 40 H16 M40 40 H50" stroke="${WAL2}" stroke-width="3.4" stroke-linecap="round"/><path d="M8 40 V56 M48 40 V56" stroke="${WAL2}" stroke-width="2.6"/></svg>`,
  'vt-mirror': () => `<svg viewBox="0 0 40 108">${shadow(20, 104, 16)}
    <path d="M8 100 L4 106 M32 100 L36 106 M30 20 L38 104" stroke="${WAL2}" stroke-width="3" stroke-linecap="round"/>
    <rect x="5" y="4" width="28" height="96" rx="3" fill="${WAL}" ${st(2.4)}/>
    <rect x="10" y="9" width="18" height="86" rx="1.5" fill="#f1ece5" ${st(1.2)}/>
    <path d="M13 26 L22 14 M13 40 L26 22" stroke="#fff" stroke-width="2.4" stroke-linecap="round"/>
    <path d="M10 70 Q19 66 28 70" stroke="#e5d9cb" stroke-width="2" fill="none"/></svg>`,
  'vt-bear': () => `<svg viewBox="0 0 50 60">${shadow(25, 57, 18)}
    <circle cx="13" cy="10" r="6" fill="#b47a52" ${st(2)}/><circle cx="37" cy="10" r="6" fill="#b47a52" ${st(2)}/><circle cx="13" cy="10" r="3" fill="#e0b896"/><circle cx="37" cy="10" r="3" fill="#e0b896"/>
    <ellipse cx="11" cy="52" rx="8" ry="6" fill="#b47a52" ${st(2)}/><ellipse cx="39" cy="52" rx="8" ry="6" fill="#b47a52" ${st(2)}/>
    <ellipse cx="25" cy="42" rx="14" ry="14" fill="#b47a52" ${st(2.2)}/><ellipse cx="25" cy="44" rx="8" ry="8" fill="#e0b896"/>
    <path d="M10 34 Q4 40 7 46 M40 34 Q46 40 43 46" stroke="${OUT}" stroke-width="2.2" fill="#b47a52" stroke-linecap="round"/>
    <circle cx="25" cy="20" r="13" fill="#b47a52" ${st(2.2)}/>
    <ellipse cx="25" cy="25" rx="6" ry="4.6" fill="#e0b896" ${st(1.2)}/><ellipse cx="25" cy="23" rx="2.2" ry="1.6" fill="${OUT}"/>
    <circle cx="19.5" cy="18" r="1.6" fill="${OUT}"/><circle cx="30.5" cy="18" r="1.6" fill="${OUT}"/>
    <path d="M23 27 q2 2 4 0" stroke="${OUT}" stroke-width="1.2" fill="none"/><circle cx="16" cy="23" r="1.8" fill="#ff9fb0" opacity=".6"/><circle cx="34" cy="23" r="1.8" fill="#ff9fb0" opacity=".6"/>
    <path d="M18 33 l7 4 l7 -4 l-2 6 l-5 -2 l-5 2Z" fill="#c8a58a" ${st(1.1)}/><ellipse cx="11" cy="53" rx="3.4" ry="2.6" fill="#e0b896"/><ellipse cx="39" cy="53" rx="3.4" ry="2.6" fill="#e0b896"/></svg>`,
  'vt-books': () => `<svg viewBox="0 0 40 84">${shadow(20, 80, 15)}
    ${[[4, 70, 32, 9, 0], [7, 61, 28, 9, 3], [5, 52, 31, 9, -3], [8, 43, 26, 9, 2], [6, 34, 29, 9, -2], [9, 25, 25, 9, 4], [7, 16, 27, 9, -3]].map(([x, y, w, h, r], i) => `<g transform="rotate(${r} ${x + w / 2} ${y + h / 2})"><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="1.5" fill="${['#f4ead8', '#e8d8bc', '#f9f1e3', '#d8c0a0', '#efe3cc', '#e2cdb0', '#f6ecdc'][i]}" ${st(1.6)}/><path d="M${x + 3} ${y + 2.5} H${x + w - 3}" stroke="#fff" stroke-width="1" opacity=".8"/><path d="M${x + 3} ${y + h - 2.5} H${x + w - 3}" stroke="#c9b394" stroke-width="1"/></g>`).join('')}
    <path d="M14 10 Q18 4 26 8" stroke="#c58e64" stroke-width="2" fill="none" stroke-linecap="round"/></svg>`,
  'vt-lamp': () => `<svg viewBox="0 0 70 70">
    <rect x="4" y="8" width="8" height="14" rx="3" fill="#f1ece5" ${st(1.8)}/>
    <path d="M10 14 Q34 8 40 22" fill="none" stroke="#5c5550" stroke-width="2.4" stroke-linecap="round"/>
    <circle cx="44" cy="44" r="16" fill="#fff4d0" opacity=".8"/>
    <path d="M40 20 V24" ${st(2)}/><path d="M24 40 Q26 24 40 24 Q54 24 56 40Z" fill="#f4efe8" ${st(2.2)}/>
    <path d="M30 34 Q32 28 38 27" stroke="#fff" stroke-width="2" fill="none" stroke-linecap="round"/>
    <circle cx="40" cy="42" r="4.6" fill="#ffe7a3" ${st(1.4)}/>
    <path d="M14 22 V36 Q14 42 18 44" stroke="#fff" stroke-width="5" fill="none" stroke-linecap="round"/><path d="M14 22 V36 Q14 42 18 44" stroke="${OUT}" stroke-width="1" fill="none" opacity=".4"/></svg>`,
  'vt-rug': () => `<svg viewBox="0 0 120 50"><defs>${plaid('vtr', '#f2e8d8', '#b8987c', '#fff')}</defs>
    <rect x="10" y="6" width="100" height="38" rx="3" fill="url(#vtr)" ${st(2.2)}/>
    <rect x="15" y="10" width="90" height="30" rx="2" fill="none" stroke="#a77a5c" stroke-width="1.4" stroke-dasharray="3 3"/>
    ${Array.from({ length: 9 }, (_, i) => `<path d="M4 ${9 + i * 4} H10 M110 ${9 + i * 4} H116" stroke="#e5d6c0" stroke-width="2" stroke-linecap="round"/>`).join('')}</svg>`,
};
