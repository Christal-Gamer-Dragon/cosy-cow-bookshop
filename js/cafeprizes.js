// Coffee Rush milestone prizes: café furniture for the apartment, earned on café days 10, 20, 30, 40 and 50.
// They can't be bought. The set shows up in the furniture shop once the first piece is earned.
const OUT = '#6b4a3f';
const st = (w = 2.4) => `stroke="${OUT}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`;
const shadow = (cx, cy, rx) => `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="3.5" fill="rgba(107,74,63,.16)"/>`;
const twinkle = (x, y, r = 2, c = '#fff') => `<path d="M${x} ${y - r} Q${x} ${y} ${x + r} ${y} Q${x} ${y} ${x} ${y + r} Q${x} ${y} ${x - r} ${y} Q${x} ${y} ${x} ${y - r}Z" fill="${c}"/>`;
const heartP = (x, y, s, c) => `<path d="M${x} ${y + s * 0.35} C${x - s * 0.9} ${y - s * 0.25} ${x - s * 0.45} ${y - s * 0.85} ${x} ${y - s * 0.35} C${x + s * 0.45} ${y - s * 0.85} ${x + s * 0.9} ${y - s * 0.25} ${x} ${y + s * 0.35}Z" fill="${c}"/>`;
const mug = (x, y, s, body = '#fff', fill = '#c98a5a') => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-8 -6 H8 L6.5 7 Q0 9 -6.5 7Z" fill="${body}" ${st(1.6 / s)}/><path d="M-7 -5 H7" stroke="${fill}" stroke-width="${2.4 / s}"/><path d="M7.6 -3 Q12 -3 11.5 1 Q11 4 6.8 3.6" fill="none" ${st(1.6 / s)}/></g>`;

export const CAFE_DECOR = [
  { id: 'cafe-board', name: 'Café chalkboard sign', set: 'cafe', kind: 'floor', secret: true, cafeDay: 10, w: 12 },
  { id: 'cafe-honeylamp', name: 'Honey jar lamp', set: 'cafe', kind: 'floor', secret: true, cafeDay: 20, w: 9 },
  { id: 'cafe-cart', name: 'Flower coffee cart', set: 'cafe', kind: 'floor', secret: true, cafeDay: 30, w: 26 },
  { id: 'cafe-cakestand', name: 'Party cake stand', set: 'cafe', kind: 'floor', secret: true, cafeDay: 40, w: 10 },
  { id: 'cafe-golden', name: 'Golden espresso machine', set: 'cafe', kind: 'floor', secret: true, cafeDay: 50, w: 14 },
];
export const SETS_CAFE = [{ id: 'cafe', name: 'Barista café set', secret: true }];

// Café day milestones. Finishing that day gives a title, a cup, a café furniture piece and hearts.
export const CAFE_MILESTONES = [
  { day: 10, title: 'Bronze barista', cup: 'honey', decor: 'cafe-board', hearts: 20 },
  { day: 20, title: 'Silver barista', cup: 'lavender', decor: 'cafe-honeylamp', hearts: 30 },
  { day: 25, title: 'Bakery display case', shop: 'bakery', hearts: 15 },
  { day: 30, title: 'Gold barista', cup: 'party', decor: 'cafe-cart', hearts: 40 },
  { day: 40, title: 'Star barista', cup: 'galaxy', decor: 'cafe-cakestand', hearts: 50 },
  { day: 50, title: 'Master barista', cup: 'gold', decor: 'cafe-golden', hearts: 80 },
];

export const CAFE_ART = {
  'cafe-board': () => `<svg viewBox="0 0 60 84">${shadow(30, 80, 24)}
    <path d="M10 80 L20 8 M50 80 L40 8" ${st(3)}/>
    <path d="M14 70 L21 12 H39 L46 70Z" fill="#c98a5a" ${st()}/>
    <path d="M18 64 L23.5 17 H36.5 L42 64Z" fill="#3a4a44" ${st(1.6)}/>
    <text x="30" y="27" text-anchor="middle" font-size="6.4" font-weight="800" fill="#fff" font-family="sans-serif">CAFÉ</text>
    ${mug(30, 40, 0.9, '#fff', '#c98a5a')}${heartP(30, 31, 5, '#ff8fb1')}
    <path d="M22 52 H38 M23 57 H33" stroke="#fff" stroke-width="1.4" stroke-linecap="round" opacity=".8"/>
    <path d="M36 57 h3" stroke="#ffe07a" stroke-width="1.4" stroke-linecap="round"/>
    <path d="M17 78 H43" ${st(2)}/></svg>`,
  'cafe-honeylamp': () => `<svg viewBox="0 0 44 84">${shadow(22, 80, 16)}
    <circle cx="22" cy="36" r="20" fill="#ffd66b" opacity=".28"/>
    <path d="M10 40 Q10 24 22 24 Q34 24 34 40 V70 Q34 78 22 78 Q10 78 10 70Z" fill="#ffd25a" ${st()}/>
    <path d="M14 44 Q22 40 30 44" stroke="#f0a92a" stroke-width="2" fill="none"/>
    ${[[16, 54], [24, 52], [20, 62], [28, 61], [16, 70]].map(([x, y]) => `<path d="M${x} ${y - 3} L${x + 2.6} ${y - 1.5} V${y + 1.5} L${x} ${y + 3} L${x - 2.6} ${y + 1.5} V${y - 1.5}Z" fill="#ffe89a" stroke="#e8a43a" stroke-width="1"/>`).join('')}
    <rect x="11" y="18" width="22" height="8" rx="3" fill="#fff3d6" ${st(2)}/><path d="M11 22 H33" stroke="#ff8fb1" stroke-width="2"/>
    <path d="M22 18 V8 M22 8 Q30 6 32 12" ${st(1.8)} fill="none"/>
    <path d="M28 18 Q28 30 26 34 Q24 30 25 26" fill="#f0a92a" ${st(1.2)}/>
    ${twinkle(8, 14, 2.2, '#ffe07a')}${twinkle(37, 30, 1.8, '#fff')}</svg>`,
  'cafe-cart': () => `<svg viewBox="0 0 140 110">${shadow(70, 104, 60)}
    <path d="M22 30 L70 10 L118 30Z" fill="#fff" ${st()}/>
    ${[0, 1, 2, 3, 4, 5].map((i) => `<path d="M${22 + i * 16} 30 L70 10 L${38 + i * 16} 30Z" fill="${i % 2 ? '#ff8fb1' : '#fff'}"/>`).join('')}<path d="M22 30 L70 10 L118 30Z" fill="none" ${st(2)}/>
    <path d="M22 30 Q30 37 38 30 Q46 37 54 30 Q62 37 70 30 Q78 37 86 30 Q94 37 102 30 Q110 37 118 30" fill="#ff8fb1" ${st(1.8)}/>
    <path d="M30 34 V58 M110 34 V58" ${st(2.6)}/>
    <rect x="18" y="56" width="104" height="34" rx="6" fill="#9fd8c4" ${st()}/>
    <rect x="18" y="56" width="104" height="8" rx="3" fill="#d9a06a" ${st(2)}/>
    <rect x="56" y="68" width="28" height="16" rx="3" fill="#fffaf2" ${st(1.6)}/><text x="70" y="79.5" text-anchor="middle" font-size="7" font-weight="800" fill="${OUT}" font-family="sans-serif">COFFEE</text>
    ${mug(40, 49, 0.8, '#ffd6e2')}${mug(100, 49, 0.8, '#fff3b0')}
    <path d="M60 56 V44 H72 V40 H80 V56" fill="#c7cfd6" ${st(1.8)}/><circle cx="76" cy="48" r="2" fill="#ff8fb1"/>
    ${[[26, 74, '#ff8fa3'], [34, 80, '#ffe07a'], [106, 74, '#b49af0'], [114, 80, '#ff8fa3']].map(([x, y, c]) => `<circle cx="${x}" cy="${y}" r="4" fill="${c}" ${st(1.2)}/><circle cx="${x}" cy="${y}" r="1.4" fill="#fff3b0"/>`).join('')}
    <circle cx="36" cy="96" r="9" fill="#fff" ${st()}/><circle cx="36" cy="96" r="3" fill="#ff8fb1"/>
    <circle cx="104" cy="96" r="9" fill="#fff" ${st()}/><circle cx="104" cy="96" r="3" fill="#ff8fb1"/>
    <path d="M122 62 Q132 60 132 50" ${st(2.4)} fill="none"/></svg>`,
  'cafe-cakestand': () => `<svg viewBox="0 0 50 84">${shadow(25, 80, 18)}
    <path d="M25 50 V76 M14 78 H36" ${st(2.6)}/>
    <ellipse cx="25" cy="50" rx="20" ry="4" fill="#fff" ${st(2)}/>
    <path d="M10 48 V30 Q10 26 14 26 H36 Q40 26 40 30 V48Z" fill="#ffd6e2" ${st()}/>
    <path d="M10 36 Q14 40 18 36 Q22 40 26 36 Q30 40 34 36 Q38 40 40 36" stroke="#fff" stroke-width="3" fill="none"/>
    <path d="M10 26 Q10 20 25 20 Q40 20 40 26" fill="#fff" ${st(2)}/>
    ${[[16, 30, '#7cc8f0', 30], [22, 44, '#ffe07a', -20], [30, 31, '#9fdc8a', 60], [34, 43, '#b49af0', 10], [18, 41, '#ff8fa3', -40]].map(([x, y, c, r]) => `<rect x="${x}" y="${y}" width="4" height="1.6" rx=".8" fill="${c}" transform="rotate(${r} ${x} ${y})"/>`).join('')}
    <path d="M25 20 V11" ${st(1.8)}/><path d="M25 11 Q22 7 25 3 Q28 7 25 11Z" fill="#ffb36b" ${st(1.2)}/>
    <path d="M18 21 V15 M32 21 V15" stroke="#9fd8c4" stroke-width="2.4" stroke-linecap="round"/>
    ${twinkle(8, 12, 2.2, '#ffe07a')}${twinkle(43, 16, 2, '#ff8fb1')}</svg>`,
  'cafe-golden': () => `<svg viewBox="0 0 64 84"><defs><linearGradient id="cgold" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff1a6"/><stop offset=".45" stop-color="#f7c948"/><stop offset="1" stop-color="#d9962a"/></linearGradient></defs>
    ${shadow(32, 80, 26)}<circle cx="32" cy="40" r="30" fill="#ffd66b" opacity=".2"/>
    <rect x="8" y="16" width="48" height="60" rx="8" fill="url(#cgold)" ${st()}/>
    <rect x="12" y="10" width="40" height="8" rx="3" fill="#f7c948" ${st(2)}/>
    <circle cx="22" cy="28" r="5" fill="#fffaf2" ${st(1.6)}/><path d="M22 28 L24.5 25.5" ${st(1.2)}/>
    <circle cx="42" cy="28" r="5" fill="#fffaf2" ${st(1.6)}/><path d="M42 28 L39.5 25.5" ${st(1.2)}/>
    <rect x="18" y="38" width="28" height="7" rx="3" fill="#6b4a3f"/><path d="M26 45 V51 M38 45 V51" ${st(2.2)}/>
    <rect x="12" y="62" width="40" height="5" rx="2" fill="#d9962a" ${st(1.6)}/>
    ${mug(32, 57, 0.75, '#fff', '#6b3f2a')}
    <path d="M14 20 L18 70" stroke="#fff" stroke-width="2.4" opacity=".55" stroke-linecap="round"/>
    ${twinkle(56, 12, 3, '#fff3a6')}${twinkle(6, 34, 2.4, '#fff')}${twinkle(52, 50, 2, '#fff')}
    <path d="M28 6 Q26 2 29 -1 M36 6 Q34 2 37 -1" stroke="#fff" stroke-width="1.8" fill="none" stroke-linecap="round" opacity=".9"/></svg>`,
};
