// Golden Midas set: a secret furniture set. Each pat of the Golden Cow has a 20% chance to unlock it (plus 10 hearts).
const OUT = '#6b4a3f';
const st = (w = 2.4) => `stroke="${OUT}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`;
const shadow = (cx, cy, rx) => `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="3.5" fill="rgba(107,74,63,.16)"/>`;
const twinkle = (x, y, r = 2, c = '#fff') => `<path d="M${x} ${y - r} Q${x} ${y} ${x + r} ${y} Q${x} ${y} ${x} ${y + r} Q${x} ${y} ${x - r} ${y} Q${x} ${y} ${x} ${y - r}Z" fill="${c}"/>`;
const G1 = '#f7c948';
const G2 = '#d9962a';
const G3 = '#fff1a6';
// A gold gradient per drawing, so every piece shines the same way.
const gold = (id) => `<defs><linearGradient id="${id}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${G3}"/><stop offset=".45" stop-color="${G1}"/><stop offset="1" stop-color="${G2}"/></linearGradient></defs>`;

export const GOLDEN = [
  { id: 'gd-bed', name: 'Golden canopy bed', set: 'golden', kind: 'floor', secret: true, w: 34 },
  { id: 'gd-mirror', name: 'Golden sunburst mirror', set: 'golden', kind: 'wall', secret: true, w: 14 },
  { id: 'gd-throne', name: 'Golden velvet armchair', set: 'golden', kind: 'floor', secret: true, w: 15 },
  { id: 'gd-shelf', name: 'Golden bookcase', set: 'golden', kind: 'floor', secret: true, w: 16 },
  { id: 'gd-lamp', name: 'Golden pear lamp', set: 'golden', kind: 'floor', secret: true, w: 9 },
  { id: 'gd-vase', name: 'Golden rose vase', set: 'golden', kind: 'floor', secret: true, w: 8 },
  { id: 'gd-rug', name: 'Gold-trim rug', set: 'golden', kind: 'rug', secret: true, w: 30 },
];
export const SETS_GD = [{ id: 'golden', name: 'Secret Golden Midas set', secret: true }];

export const GD_ART = {
  'gd-bed': () => `<svg viewBox="0 0 140 110">${gold('gdb')}${shadow(70, 104, 60)}
    <path d="M16 100 V18 Q70 2 124 18 V100" fill="none" stroke="url(#gdb)" stroke-width="6"/><path d="M16 100 V18 Q70 2 124 18 V100" fill="none" ${st(1.4)}/>
    <path d="M20 20 Q36 50 26 70 M120 20 Q104 50 114 70" fill="#fff5f8" stroke="#ffc2d4" stroke-width="5" opacity=".9"/>
    <path d="M18 18 Q70 4 122 18 L118 26 Q70 14 22 26Z" fill="url(#gdb)" ${st(1.6)}/>
    <rect x="18" y="64" width="104" height="24" rx="8" fill="#fffaf2" ${st()}/>
    <path d="M18 74 Q70 68 122 74 V92 Q70 98 18 92Z" fill="#c23b5b" ${st(2)}/><path d="M18 78 Q70 72 122 78" stroke="${G1}" stroke-width="2.4" fill="none"/>
    <rect x="26" y="58" width="20" height="12" rx="6" fill="#fff" ${st(1.8)}/><rect x="94" y="58" width="20" height="12" rx="6" fill="#fff" ${st(1.8)}/>
    <rect x="14" y="88" width="10" height="14" rx="3" fill="url(#gdb)" ${st(1.6)}/><rect x="116" y="88" width="10" height="14" rx="3" fill="url(#gdb)" ${st(1.6)}/>
    <circle cx="70" cy="9" r="5" fill="url(#gdb)" ${st(1.4)}/>${twinkle(70, 9, 2.4, '#fff')}${twinkle(40, 40, 2.4, G3)}${twinkle(100, 36, 2, '#fff')}</svg>`,
  'gd-mirror': () => `<svg viewBox="0 0 64 64">${gold('gdm')}
    ${Array.from({ length: 16 }, (_, i) => { const a = (i * Math.PI) / 8; const r1 = 18; const r2 = i % 2 ? 28 : 31; return `<path d="M${(32 + Math.cos(a - 0.12) * r1).toFixed(1)} ${(32 + Math.sin(a - 0.12) * r1).toFixed(1)} L${(32 + Math.cos(a) * r2).toFixed(1)} ${(32 + Math.sin(a) * r2).toFixed(1)} L${(32 + Math.cos(a + 0.12) * r1).toFixed(1)} ${(32 + Math.sin(a + 0.12) * r1).toFixed(1)}Z" fill="url(#gdm)" ${st(1.1)}/>`; }).join('')}
    <circle cx="32" cy="32" r="19" fill="url(#gdm)" ${st(1.8)}/><circle cx="32" cy="32" r="14" fill="#e6f4ff" ${st(1.4)}/>
    <path d="M24 28 Q27 22 33 21" stroke="#fff" stroke-width="2.6" fill="none" stroke-linecap="round"/>${twinkle(39, 38, 2, '#fff')}</svg>`,
  'gd-throne': () => `<svg viewBox="0 0 60 70">${gold('gdt')}${shadow(30, 66, 24)}
    <path d="M10 40 Q6 6 30 4 Q54 6 50 40Z" fill="url(#gdt)" ${st()}/><path d="M15 38 Q13 13 30 11 Q47 13 45 38Z" fill="#c23b5b" ${st(1.6)}/>
    ${[[30, 18], [22, 26], [38, 26], [30, 32]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="1.4" fill="${G1}"/>`).join('')}
    <rect x="8" y="38" width="44" height="14" rx="6" fill="#c23b5b" ${st()}/>
    <path d="M4 34 Q4 30 9 30 Q13 30 13 36 V54 H5Z M56 34 Q56 30 51 30 Q47 30 47 36 V54 H55Z" fill="url(#gdt)" ${st(1.8)}/>
    <path d="M10 52 L8 64 M50 52 L52 64" ${st(3)}/><path d="M10 52 L8 64 M50 52 L52 64" stroke="${G1}" stroke-width="1.6" stroke-linecap="round"/>
    <circle cx="30" cy="5" r="3" fill="url(#gdt)" ${st(1.2)}/>${twinkle(44, 16, 2, '#fff')}</svg>`,
  'gd-shelf': () => `<svg viewBox="0 0 64 100">${gold('gds')}${shadow(32, 96, 28)}<rect x="6" y="14" width="52" height="80" rx="4" fill="url(#gds)" ${st()}/>
    <path d="M4 16 Q32 0 60 16Z" fill="url(#gds)" ${st(1.8)}/><circle cx="32" cy="8" r="2.6" fill="#c23b5b" ${st(1)}/>
    <rect x="11" y="20" width="42" height="70" fill="#7a2f3f" ${st(1.4)}/>
    ${[40, 62, 86].map((y, r) => `<path d="M11 ${y} H53" stroke="${G1}" stroke-width="3"/><path d="M11 ${y} H53" ${st(1)}/>${[0, 1, 2, 3, 4].map((k) => `<rect x="${14 + k * 7.6}" y="${y - 16 + (k % 2) * 2}" width="6" height="${16 - (k % 2) * 2}" rx="1.2" fill="${['#f7c948', '#fff1a6', '#c23b5b', '#d9962a', '#fffaf2'][(k + r) % 5]}" ${st(1)}/>`).join('')}`).join('')}
    ${twinkle(50, 26, 2.2, '#fff')}</svg>`,
  'gd-lamp': () => `<svg viewBox="0 0 40 100">${gold('gdl')}${shadow(20, 96, 14)}<circle cx="20" cy="22" r="18" fill="#ffe8a0" opacity=".35"/>
    <path d="M8 34 L12 10 H28 L32 34Z" fill="#fff1d6" ${st(2)}/><path d="M8 34 H32" stroke="${G1}" stroke-width="3"/>
    <rect x="17.5" y="34" width="5" height="48" rx="2" fill="url(#gdl)" ${st(1.2)}/>
    <path d="M14 56 Q20 50 26 56 Q26 66 20 68 Q14 66 14 56Z" fill="url(#gdl)" ${st(1.4)}/>
    <ellipse cx="20" cy="88" rx="13" ry="5" fill="url(#gdl)" ${st(1.8)}/>${twinkle(30, 14, 2, '#fff')}</svg>`,
  'gd-vase': () => `<svg viewBox="0 0 40 70">${gold('gdv')}${shadow(20, 66, 12)}
    <path d="M20 26 V10 M20 22 Q12 14 10 6 M20 20 Q28 12 30 4" stroke="#6cbf5c" stroke-width="2" fill="none"/>
    ${[[20, 8], [10, 6], [30, 4]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="5" fill="#c23b5b" ${st(1.2)}/><path d="M${x - 2} ${y} q2 -3 4 0" stroke="#ff8fa3" stroke-width="1.2" fill="none"/>`).join('')}
    <path d="M13 26 H27 L25 32 Q34 40 30 54 Q26 64 20 64 Q14 64 10 54 Q6 40 15 32Z" fill="url(#gdv)" ${st(1.8)}/>
    <path d="M14 42 Q20 46 26 42" stroke="#fff" stroke-width="1.6" fill="none" opacity=".7"/>${twinkle(28, 38, 2, '#fff')}</svg>`,
  'gd-rug': () => `<svg viewBox="0 0 120 40">${gold('gdr')}<ellipse cx="60" cy="20" rx="58" ry="18" fill="url(#gdr)" ${st(2)}/>
    <ellipse cx="60" cy="20" rx="50" ry="14" fill="#c23b5b" ${st(1.4)}/><ellipse cx="60" cy="20" rx="38" ry="9" fill="none" stroke="${G1}" stroke-width="2" stroke-dasharray="4 3"/>
    <path d="M60 13 L63 20 L60 27 L57 20Z" fill="${G1}" ${st(1)}/>${twinkle(30, 18, 2, G3)}${twinkle(90, 22, 2, G3)}</svg>`,
};
