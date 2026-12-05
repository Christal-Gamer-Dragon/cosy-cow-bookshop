// Spirit plushies: fuzzy stitched friends that sit on a display pedestal in the apartment.
const OUT = '#6b4a3f';
const st = (w = 2) => `stroke="${OUT}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`;
const twinkle = (x, y, r, c = '#fff') => `<path d="M${x} ${y - r} Q${x} ${y} ${x + r} ${y} Q${x} ${y} ${x} ${y + r} Q${x} ${y} ${x - r} ${y} Q${x} ${y} ${x} ${y - r}Z" fill="${c}"/>`;
const starP = (x, y, r) => `<path d="${Array.from({ length: 10 }, (_, i) => { const a = (Math.PI / 5) * i - Math.PI / 2; const rr = i % 2 ? r * 0.45 : r; return `${i ? 'L' : 'M'}${(x + rr * Math.cos(a)).toFixed(1)} ${(y + rr * Math.sin(a)).toFixed(1)}`; }).join(' ')}Z" fill="#ffe08f" ${st(1)}/>`;

export const SPIRITS = [
  { id: 'berrybell', name: 'Berrybell', theme: 'Strawberry', hearts: 60, c1: '#ffd6e5', c2: '#ff7fa8', eye: '#e0325a',
    top: () => `<path d="M30 20 L34 10 L40 17 L46 10 L50 20 Q40 24 30 20Z" fill="#6cc46c" ${st(1.8)}/>`,
    deco: () => [[26, 50], [54, 50], [32, 64], [48, 64], [40, 58]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="1.4" ry="2" fill="#fff3b0" opacity=".9"/>`).join('') },
  { id: 'moonmilk', name: 'Moonmilk', theme: 'Galaxy', hearts: 80, c1: '#efe6ff', c2: '#9d88d8', eye: '#5f4fa6',
    top: () => `<path d="M47 5 A11 11 0 0 0 47 27 A6 11 0 0 1 47 5Z" fill="#ffe08f" ${st(1.6)}/>${starP(30, 14, 4)}`,
    deco: () => `${twinkle(26, 58, 2.4)}${twinkle(52, 62, 2)}${twinkle(34, 68, 1.6)}<circle cx="48" cy="52" r="1.4" fill="#fff"/>` },
  { id: 'duskwing', name: 'Duskwing', theme: 'Katrina', hearts: 90, c1: '#e6d6f5', c2: '#6b3f8f', eye: '#ff8fb5',
    top: () => `<path d="M29 24 Q34 14 40 20 Q46 14 51 24 Q46 22 40 26 Q34 22 29 24Z" fill="#2f2236" ${st(1.4)}/><circle cx="40" cy="22" r="3" fill="#ff8fb5" ${st(1.2)}/>`,
    side: () => `<path d="M14 46 Q2 36 4 26 Q10 32 12 28 Q14 36 18 34Z M66 46 Q78 36 76 26 Q70 32 68 28 Q66 36 62 34Z" fill="#2f2236" ${st(1.4)}/>`,
    deco: () => `<path d="M30 64 q10 6 20 0" stroke="#fff" stroke-width="1.4" fill="none" stroke-dasharray="2 3" opacity=".7"/>` },
  { id: 'mintsprout', name: 'Mintsprout', theme: 'Garden', hearts: 60, c1: '#e2fae8', c2: '#6fcf97', eye: '#2f8a5a',
    top: () => `<path d="M40 22 V12" ${st(2)}/><path d="M40 14 Q30 4 24 12 Q32 18 40 14Z" fill="#9fe0a8" ${st(1.6)}/><path d="M40 13 Q50 2 57 10 Q48 17 40 13Z" fill="#7cc36a" ${st(1.6)}/>`,
    deco: () => `<circle cx="28" cy="62" r="3" fill="#fff" opacity=".7"/><circle cx="28" cy="62" r="1.2" fill="#ffe08f"/><circle cx="53" cy="58" r="2.6" fill="#fff" opacity=".7"/><circle cx="53" cy="58" r="1" fill="#ffe08f"/>` },
  { id: 'honeydrop', name: 'Honeydrop', theme: 'Bakery', hearts: 70, c1: '#fff4cf', c2: '#f4b63c', eye: '#a8743a',
    top: () => `<path d="M24 26 Q40 14 56 26 Q54 34 50 30 Q48 38 44 31 Q40 37 36 31 Q32 38 30 30 Q26 34 24 26Z" fill="#ffd86b" ${st(1.6)}/>`,
    deco: () => `<path d="M30 62 h20 M32 68 h16" stroke="#fff" stroke-width="2" stroke-linecap="round" opacity=".55"/>` },
  { id: 'tidepearl', name: 'Tidepearl', theme: 'Sea', hearts: 80, c1: '#dff7fb', c2: '#5cc6d6', eye: '#2d7f9a',
    top: () => `<path d="M30 22 Q32 10 40 8 Q48 10 50 22Z" fill="#ffd6e2" ${st(1.6)}/><path d="M35 21 L37 11 M40 21 V9 M45 21 L43 11" stroke="${OUT}" stroke-width="1"/><circle cx="56" cy="18" r="3" fill="#fff" ${st(1.2)}/>`,
    side: () => `<path d="M60 70 Q74 70 76 58 Q70 62 66 60 Q70 66 62 66Z" fill="#5cc6d6" ${st(1.4)}/>`,
    deco: () => `<circle cx="28" cy="58" r="2.4" fill="none" stroke="#fff" stroke-width="1.2" opacity=".8"/><circle cx="34" cy="66" r="1.6" fill="none" stroke="#fff" stroke-width="1.2" opacity=".8"/>` },
  { id: 'moochi', name: 'Moochi', theme: 'Cosy cow', hearts: 70, c1: '#fffaf2', c2: '#f1dcc8', eye: '#6b4430',
    top: () => `<path d="M26 24 Q18 16 22 10 Q26 18 30 20Z M54 24 Q62 16 58 10 Q54 18 50 20Z" fill="#fff3c4" ${st(1.4)}/><path d="M16 34 Q8 30 10 24 Q16 26 20 30Z M64 34 Q72 30 70 24 Q64 26 60 30Z" fill="#ffd6e2" ${st(1.4)}/>`,
    deco: () => `<path d="M22 52 Q28 46 34 52 Q32 60 24 58Z M52 62 Q60 58 62 66 Q56 72 50 68Z" fill="#3a3436" opacity=".85"/><circle cx="40" cy="70" r="3" fill="#ffd86b" ${st(1.2)}/>` },
  { id: 'snowpuff', name: 'Snowpuff', theme: 'Holiday', hearts: 70, c1: '#f2f8ff', c2: '#9cc4ee', eye: '#3f6fa8',
    top: () => `<path d="M40 8 V24 M33 12 L47 20 M47 12 L33 20" stroke="#fff" stroke-width="3" stroke-linecap="round"/><path d="M40 8 V24 M33 12 L47 20 M47 12 L33 20" stroke="${OUT}" stroke-width="1" stroke-linecap="round" opacity=".5"/>`,
    deco: () => `<path d="M22 58 Q40 64 58 58 L58 63 Q40 70 22 63Z" fill="#ff8f9f" ${st(1.4)}/><path d="M50 62 L54 74 L48 73Z" fill="#ff8f9f" ${st(1.2)}/>` },
  { id: 'puffscale', name: 'Puffscale', theme: 'Little dragon', hearts: 90, c1: '#e4f8d8', c2: '#62bf7c', eye: '#2f7a4a', patch: '#fff3c4',
    top: () => `<path d="M35 27 L37.5 18 L40 24 L42.5 18 L45 27Z" fill="#9fe0a8" ${st(1.4)}/><path d="M27 31 Q22 21 27 17 Q29 25 33 28Z M53 31 Q58 21 53 17 Q51 25 47 28Z" fill="#fff3c4" ${st(1.4)}/>`,
    side: () => { const w = `<path d="M18 44 Q6 40 5 28 Q10 33 13 30 Q14 36 18 35 Q17 39 21 40Z" fill="#9fe0a8" ${st(1.5)}/>`; return `${w}<g transform="translate(80 0) scale(-1 1)">${w}</g><path d="M58 74 Q72 78 73 66 L78 62 L70 61 Q69 70 58 69Z" fill="#62bf7c" ${st(1.5)}/>`; },
    deco: () => `<path d="M33 66 h14 M32 71 h16" stroke="#e6d39a" stroke-width="1" opacity=".9"/>` },
  { id: 'hexie', name: 'Hexie', theme: 'Little demon', hearts: 90, c1: '#ffd9e2', c2: '#e65a78', eye: '#9a1f3c', patch: '#ffe3ea',
    top: () => `<path d="M28 32 Q19 24 23 12 Q27 22 34 27Z M52 32 Q61 24 57 12 Q53 22 46 27Z" fill="#5a2a3a" ${st(1.4)}/>`,
    side: () => { const w = `<path d="M18 48 Q4 47 3 33 Q8 38 11 34 Q12 40 16 38 Q16 43 21 43Z" fill="#5a2a3a" ${st(1.4)}/>`; return `${w}<g transform="translate(80 0) scale(-1 1)">${w}</g><path d="M58 76 Q72 80 71 66" fill="none" stroke="${OUT}" stroke-width="4.6" stroke-linecap="round"/><path d="M58 76 Q72 80 71 66" fill="none" stroke="#e65a78" stroke-width="2.2" stroke-linecap="round"/><path d="M71 67 Q66 62 68 59 Q70 57 71 60 Q72 57 74 59 Q76 62 71 67Z" fill="#e65a78" ${st(1.2)}/>`; },
    face: () => `<path d="M41.2 58.8 L42.2 61.4 L43.2 58.6Z" fill="#fff" ${st(0.8)}/>`,
    deco: () => `${twinkle(27, 66, 2, '#fff')}${twinkle(53, 64, 1.6, '#fff')}` },
  { id: 'grumbo', name: 'Grumbo', theme: 'Little ogre', hearts: 80, c1: '#eef6cf', c2: '#9dbf5c', eye: '#5a6a2a', patch: '#f6e8c8',
    top: () => `<path d="M35 27 Q36 17 39 23 Q40 15 42 23 Q45 17 45 27Z" fill="#7a5a3a" ${st(1.4)}/>`,
    side: () => { const e = `<ellipse cx="13" cy="44" rx="7" ry="5" fill="#9dbf5c" ${st(1.6)}/><ellipse cx="12" cy="44" rx="3.4" ry="2.2" fill="#ffb3c4"/>`; return `${e}<g transform="translate(80 0) scale(-1 1)">${e}</g>`; },
    face: () => `<path d="M35.4 61.6 L36.4 58 L37.8 61.2Z M42.2 61.2 L43.6 58 L44.6 61.6Z" fill="#fffaf0" ${st(0.9)}/>`,
    deco: () => `<g transform="rotate(-25 56 36)"><rect x="50" y="33" width="12" height="5" rx="2.4" fill="#ffd9a8" ${st(1)}/><circle cx="54.5" cy="35.5" r=".6" fill="${OUT}"/><circle cx="57.5" cy="35.5" r=".6" fill="${OUT}"/></g>` },
];

let uid = 0;
// Fuzzy stitched plush with button eyes and a felt heart patch.
const FUZZ = Array.from({ length: 30 }, (_, i) => { const a = (i / 30) * Math.PI * 2; const r = i % 2 ? 1 : 1.06; return `${i ? 'L' : 'M'}${(40 + 25 * r * Math.cos(a)).toFixed(1)} ${(54 + 28 * r * Math.sin(a)).toFixed(1)}`; }).join(' ') + 'Z';
export function spiritSVG(sp) {
  const id = 'sf' + (++uid);
  return `<svg viewBox="0 0 80 90" aria-hidden="true"><defs><radialGradient id="${id}" cx="40%" cy="35%" r="75%"><stop offset="0" stop-color="${sp.c1}"/><stop offset="1" stop-color="${sp.c2}"/></radialGradient><clipPath id="${id}c"><path d="${FUZZ}"/></clipPath></defs>
    <ellipse cx="40" cy="85" rx="22" ry="3.4" fill="rgba(107,74,63,.16)"/>
    ${sp.side ? sp.side() : ''}
    <ellipse cx="29" cy="80" rx="7" ry="5" fill="${sp.c2}" ${st(1.8)}/><ellipse cx="51" cy="80" rx="7" ry="5" fill="${sp.c2}" ${st(1.8)}/>
    <path d="${FUZZ}" fill="url(#${id})"/><g clip-path="url(#${id}c)">${sp.deco ? sp.deco() : ''}</g><path d="${FUZZ}" fill="none" ${st(2)}/>
    <path d="M40 30 V40 M28 74 Q40 79 52 74" stroke="${OUT}" stroke-width="1.2" stroke-dasharray="2 2.4" fill="none" opacity=".6"/>
    <ellipse cx="40" cy="70" rx="9" ry="6" fill="${sp.patch || '#fff'}" opacity="${sp.patch ? 1 : 0.75}" ${st(1)}/><path d="M37 69 a1.6 1.6 0 0 1 3 -1 a1.6 1.6 0 0 1 3 1 q0 2 -3 3.4 q-3 -1.4 -3 -3.4Z" fill="#ff8fb1"/>
    <ellipse cx="17" cy="58" rx="5" ry="7" fill="${sp.c2}" ${st(1.6)} transform="rotate(20 17 58)"/><ellipse cx="63" cy="58" rx="5" ry="7" fill="${sp.c2}" ${st(1.6)} transform="rotate(-20 63 58)"/>
    <circle cx="31" cy="50" r="6" fill="#2a1f1c"/><circle cx="49" cy="50" r="6" fill="#2a1f1c"/><circle cx="33" cy="47.6" r="2.2" fill="#fff"/><circle cx="51" cy="47.6" r="2.2" fill="#fff"/><circle cx="29" cy="52.6" r="1" fill="#fff"/><circle cx="47" cy="52.6" r="1" fill="#fff"/>
    <path d="M37 58 Q40 61 43 58" stroke="${OUT}" stroke-width="1.4" fill="none" stroke-linecap="round"/>
    <ellipse cx="22" cy="57" rx="4" ry="2.4" fill="#ff8fb1" opacity=".6"/><ellipse cx="58" cy="57" rx="4" ry="2.4" fill="#ff8fb1" opacity=".6"/>
    ${sp.face ? sp.face() : ''}${sp.top()}</svg>`;
}

export function pedestalSVG(inner = '') {
  return `<svg viewBox="0 0 80 130" aria-hidden="true"><ellipse cx="40" cy="126" rx="28" ry="3.6" fill="rgba(107,74,63,.16)"/>
    <ellipse cx="40" cy="60" rx="32" ry="10" fill="#ffe8f1" opacity=".55"/>
    <path d="M22 84 H58 L54 120 H26Z" fill="#fff6ea" ${st(2.2)}/><path d="M28 90 V114 M40 90 V116 M52 90 V114" stroke="#f1dfc2" stroke-width="3"/>
    <rect x="14" y="118" width="52" height="8" rx="3" fill="#f4c752" ${st(2)}/>
    <ellipse cx="40" cy="84" rx="24" ry="6" fill="#f4c752" ${st(2)}/><ellipse cx="40" cy="82" rx="20" ry="4.4" fill="#fff6ea" ${st(1.4)}/>
    ${inner ? `<g transform="translate(10 20) scale(.75)">${inner.replace(/^<svg[^>]*>/, '').replace(/<\/svg>$/, '')}</g>` : `<text x="40" y="70" text-anchor="middle" font-size="9" font-weight="700" fill="#b9a090" font-family="sans-serif">empty</text>`}</svg>`;
}


// ---------- the display pedestal (furniture) ----------
// The apartment sets get() so the pedestal always shows the spirit picked in the save.
export const SPIRIT_VIEW = { get: () => null };
export const PEDESTAL = { id: 'spirit-pedestal', name: 'Spirit display pedestal', set: null, group: 'spirits', kind: 'floor', hearts: 30, w: 14 };
export const PEDESTAL_ART = {
  'spirit-pedestal': () => { const sp = SPIRITS.find((x) => x.id === SPIRIT_VIEW.get()); return pedestalSVG(sp ? spiritSVG(sp) : ''); },
};
