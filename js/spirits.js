// Spirit plushies: fuzzy stitched friends that sit on a display pedestal in the apartment.
import { MOVES } from './spiritmoves.js?v=202612062335';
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
  { id: 'petalbelle', name: 'Petalbelle', theme: 'Flower shop', hearts: 0, c1: '#fff0f6', c2: '#ff9fbd', eye: '#c2456e',
    top: () => `<g transform="translate(40 15)">${[0, 72, 144, 216, 288].map((a) => `<ellipse rx="4" ry="7" transform="rotate(${a}) translate(0 -6)" fill="#ffd6e5" ${st(1.3)}/>`).join('')}<circle r="3.6" fill="#ffd86b" ${st(1.2)}/></g>`,
    side: () => `<path d="M16 50 Q6 44 8 36 Q14 40 18 44Z M64 50 Q74 44 72 36 Q66 40 62 44Z" fill="#9fe0a8" ${st(1.4)}/>`,
    deco: () => `${twinkle(27, 62, 2, '#fff')}<circle cx="52" cy="64" r="2.6" fill="#fff" opacity=".8"/><circle cx="52" cy="64" r="1" fill="#ffd86b"/>` },
  { id: 'grumbo', name: 'Grumbo', theme: 'Little ogre', hearts: 80, c1: '#eef6cf', c2: '#9dbf5c', eye: '#5a6a2a', patch: '#f6e8c8',
    top: () => `<path d="M35 27 Q36 17 39 23 Q40 15 42 23 Q45 17 45 27Z" fill="#7a5a3a" ${st(1.4)}/>`,
    side: () => { const e = `<ellipse cx="13" cy="44" rx="7" ry="5" fill="#9dbf5c" ${st(1.6)}/><ellipse cx="12" cy="44" rx="3.4" ry="2.2" fill="#ffb3c4"/>`; return `${e}<g transform="translate(80 0) scale(-1 1)">${e}</g>`; },
    face: () => `<path d="M35.4 61.6 L36.4 58 L37.8 61.2Z M42.2 61.2 L43.6 58 L44.6 61.6Z" fill="#fffaf0" ${st(0.9)}/>`,
    deco: () => `<g transform="rotate(-25 56 36)"><rect x="50" y="33" width="12" height="5" rx="2.4" fill="#ffd9a8" ${st(1)}/><circle cx="54.5" cy="35.5" r=".6" fill="${OUT}"/><circle cx="57.5" cy="35.5" r=".6" fill="${OUT}"/></g>` },
];

let uid = 0;
// Fuzzy stitched plush with button eyes and a felt heart patch.
const FUZZ = Array.from({ length: 30 }, (_, i) => { const a = (i / 30) * Math.PI * 2; const r = i % 2 ? 1 : 1.06; return `${i ? 'L' : 'M'}${(40 + 25 * r * Math.cos(a)).toFixed(1)} ${(54 + 28 * r * Math.sin(a)).toFixed(1)}`; }).join(' ') + 'Z';
const blink = (x, y, r, c, dur, delay) => `<g opacity="0">${twinkle(x, y, r, c)}<animate attributeName="opacity" values="0;1;0" dur="${dur}s" begin="${delay}s" repeatCount="indefinite"/></g>`;
export function spiritSVG(sp, { still = false } = {}) {
  const id = 'sf' + (++uid);
  const glow = sp.glow || sp.c2;
  const anim = (a) => (still ? '' : a);
  const mv = still ? null : MOVES[sp.id];
  return `<svg viewBox="0 0 80 90" aria-hidden="true"><defs><radialGradient id="${id}" cx="40%" cy="35%" r="75%"><stop offset="0" stop-color="${sp.c1}"/><stop offset="1" stop-color="${sp.c2}"/></radialGradient><clipPath id="${id}c"><path d="${FUZZ}"/></clipPath>
    <radialGradient id="${id}g"><stop offset="0" stop-color="${glow}" stop-opacity=".5"/><stop offset=".6" stop-color="${glow}" stop-opacity=".18"/><stop offset="1" stop-color="${glow}" stop-opacity="0"/></radialGradient></defs>
    <circle cx="40" cy="52" r="38" fill="url(#${id}g)">${anim('<animate attributeName="r" values="34;40;34" dur="3.2s" repeatCount="indefinite"/>')}</circle>
    <ellipse cx="40" cy="85" rx="22" ry="3.4" fill="rgba(107,74,63,.16)"/>
    <g>${mv ? mv.body(mv.D) : ''}<g>${anim('<animateTransform attributeName="transform" type="translate" values="0 0;0 -1.6;0 0" dur="2.6s" repeatCount="indefinite"/>')}
    ${sp.side ? (mv && mv.side ? mv.side(mv.D, sp.side(id)) : sp.side(id)) : ''}
    <ellipse cx="29" cy="80" rx="7" ry="5" fill="${sp.c2}" ${st(1.8)}/><ellipse cx="51" cy="80" rx="7" ry="5" fill="${sp.c2}" ${st(1.8)}/>
    <path d="${FUZZ}" fill="url(#${id})"/><g clip-path="url(#${id}c)">${sp.deco ? sp.deco(id) : ''}<path d="M22 40 Q26 30 36 28" stroke="#fff" stroke-width="3.4" fill="none" stroke-linecap="round" opacity=".55"/></g><path d="${FUZZ}" fill="none" ${st(2)}/>
    <path d="M40 30 V40 M28 74 Q40 79 52 74" stroke="${OUT}" stroke-width="1.2" stroke-dasharray="2 2.4" fill="none" opacity=".6"/>
    ${sp.belly ? sp.belly(id) : `<ellipse cx="40" cy="70" rx="9" ry="6" fill="${sp.patch || '#fff'}" opacity="${sp.patch ? 1 : 0.75}" ${st(1)}/><path d="M37 69 a1.6 1.6 0 0 1 3 -1 a1.6 1.6 0 0 1 3 1 q0 2 -3 3.4 q-3 -1.4 -3 -3.4Z" fill="#ff8fb1"/>`}
    <ellipse cx="17" cy="58" rx="5" ry="7" fill="${sp.c2}" ${st(1.6)} transform="rotate(20 17 58)"/><ellipse cx="63" cy="58" rx="5" ry="7" fill="${sp.c2}" ${st(1.6)} transform="rotate(-20 63 58)"/>
    <circle cx="31" cy="50" r="6" fill="#2a1f1c"/><circle cx="49" cy="50" r="6" fill="#2a1f1c"/><circle cx="33" cy="47.6" r="2.2" fill="#fff"/><circle cx="51" cy="47.6" r="2.2" fill="#fff"/><circle cx="29" cy="52.6" r="1" fill="#fff"/><circle cx="47" cy="52.6" r="1" fill="#fff"/>
    ${sp.eyes ? sp.eyes(id) : ''}
    <path d="M37 58 Q40 61 43 58" stroke="${OUT}" stroke-width="1.4" fill="none" stroke-linecap="round"/>
    <ellipse cx="22" cy="57" rx="4" ry="2.4" fill="#ff8fb1" opacity=".6"/><ellipse cx="58" cy="57" rx="4" ry="2.4" fill="#ff8fb1" opacity=".6"/>
    ${sp.face ? sp.face(id, still) : ''}${sp.top(id, still)}</g></g>${mv ? mv.fx(mv.D) : ''}
    ${sp.fx ? sp.fx(id, still) : `${blink(12, 30, 3, '#fff', 2.4, 0)}${blink(68, 40, 2.4, '#fff', 2.4, 1.2)}${blink(64, 16, 2, '#ffe08f', 3, 0.6)}`}</svg>`;
}

// ---------- special redesigns ----------
const hexes = (c, w) => { let d = ''; for (let r = 0; r < 9; r++) for (let q = 0; q < 8; q++) { const x = 10 + q * 9 + (r % 2) * 4.5; const y = 24 + r * 7.8; d += `M${x} ${y - 5} l4.3 2.5 v5 l-4.3 2.5 l-4.3 -2.5 v-5Z`; } return `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}"/>`; };

// ---------- Marigold (sugar-skull plush) ----------
const mari = (x, y, r, c1 = '#f59a2a', c2 = '#ffc44d') => {
  let o = '';
  for (let i = 0; i < 10; i++) { const a = i * 36 * Math.PI / 180; const px = (x + Math.cos(a) * r * 0.62).toFixed(1); const py = (y + Math.sin(a) * r * 0.62).toFixed(1); o += `<ellipse cx="${px}" cy="${py}" rx="${(r * 0.42).toFixed(1)}" ry="${(r * 0.3).toFixed(1)}" fill="${c1}" ${st(0.8)} transform="rotate(${i * 36} ${px} ${py})"/>`; }
  for (let i = 0; i < 7; i++) { const a = (i * 51 + 20) * Math.PI / 180; o += `<circle cx="${(x + Math.cos(a) * r * 0.3).toFixed(1)}" cy="${(y + Math.sin(a) * r * 0.3).toFixed(1)}" r="${(r * 0.26).toFixed(1)}" fill="${c2}" ${st(0.6)}/>`; }
  return o + `<circle cx="${x}" cy="${y}" r="${(r * 0.18).toFixed(1)}" fill="#e0701a"/>`;
};
export { mari as marigoldFlower };
const ring = (cx, c) => Array.from({ length: 8 }, (_, i) => { const a = i * 45 * Math.PI / 180; return `<circle cx="${(cx + Math.cos(a) * 8.8).toFixed(1)}" cy="${(50 + Math.sin(a) * 8.8).toFixed(1)}" r="1.4" fill="${c}" ${st(0.6)}/>`; }).join('');
const beads = (cs) => Array.from({ length: 9 }, (_, i) => { const t = i / 8; return `<circle cx="${(24 + t * 32).toFixed(1)}" cy="${(66 + Math.sin(t * Math.PI) * 7).toFixed(1)}" r="2.2" fill="${cs[i % cs.length]}" ${st(0.7)}/>`; }).join('');
const MARIGOLD = { id: 'marigold', name: 'Marigold', theme: 'Sugar skull', hearts: 90, c1: '#fffaf0', c2: '#f1e2cf', eye: '#e0701a', glow: '#ffb347', patch: '#fff',
  face: () => `${ring(31, '#f59a2a')}${ring(49, '#f59a2a')}<path d="M38.6 54.6 L40 52.6 L41.4 54.6 Q40 55.6 38.6 54.6Z" fill="${OUT}"/><path d="M35 60.5 Q40 63 45 60.5" stroke="${OUT}" stroke-width="1.2" fill="none"/><path d="M36.6 60 v2.4 M38.8 60.8 v2.4 M41.2 60.8 v2.4 M43.4 60 v2.4" stroke="${OUT}" stroke-width="1"/><circle cx="40" cy="33" r="1.6" fill="#e06b99"/><path d="M33 36 q7 4 14 0" stroke="#f59a2a" stroke-width="1.6" fill="none" stroke-dasharray="1.5 2.2"/>`,
  top: () => `${mari(25, 27, 7)}${mari(40, 22, 8.5)}${mari(55, 27, 7)}<path d="M30 31 q-4 -2 -6 2 M50 31 q4 -2 6 2" stroke="#7cc47a" stroke-width="2.2" fill="none"/>`,
  belly: () => beads(['#f59a2a', '#fff', '#e06b99']),
  fx: (id, still) => (still ? '' : [[10, 40, 0], [68, 30, 1.4], [64, 66, 0.7], [14, 70, 2.1]].map(([x, y, b]) => `<g opacity="0"><ellipse cx="${x}" cy="${y}" rx="2.4" ry="1.6" fill="#f59a2a" ${st(0.6)}/><animate attributeName="opacity" values="0;1;1;0" dur="3.6s" begin="${b}s" repeatCount="indefinite"/><animateTransform attributeName="transform" type="translate" values="0 -4;0 6" dur="3.6s" begin="${b}s" repeatCount="indefinite"/></g>`).join('')) + `${blink(12, 28, 2.6, '#ffe08f', 2.4, 0)}${blink(68, 48, 2.2, '#fff', 2.8, 1)}` };
SPIRITS.push(MARIGOLD);
// A little ambulance spirit with a flashing siren hat and plush wheels.
SPIRITS.push({ id: 'weewoo', name: 'Weewoo', theme: 'Little ambulance', hearts: 80, c1: '#ffffff', c2: '#ffc6d6', eye: '#4f7fc0', glow: '#ff9fbf', patch: '#fff',
  top: () => `<rect x="28" y="16" width="24" height="10" rx="5" fill="#fff" ${st(1.6)}/><path class="amb-l" d="M32.5 16 H37 V26 H32.5 Q28 26 28 21 Q28 16 32.5 16Z" fill="#ff7f8f"/><path class="amb-r" d="M43 16 H47.5 Q52 16 52 21 Q52 26 47.5 26 H43Z" fill="#8cc4f2"/><rect x="28" y="16" width="24" height="10" rx="5" fill="none" ${st(1.6)}/><path d="M40 23.5 C34.5 19.5 37 15.5 40 18.2 C43 15.5 45.5 19.5 40 23.5Z" fill="#ff8fb1"/>`,
  side: () => `<circle cx="19" cy="78" r="6" fill="#fff" ${st(1.6)}/><circle cx="19" cy="78" r="2.6" fill="#ffb3c7"/><circle cx="61" cy="78" r="6" fill="#fff" ${st(1.6)}/><circle cx="61" cy="78" r="2.6" fill="#ffb3c7"/>`,
  deco: () => `<path d="M17 64 Q40 72 63 64" stroke="#ffb3c7" stroke-width="4.5" fill="none" stroke-linecap="round"/>` });

export const SPECIAL = {
  honeydrop: { id: 'honeydrop', name: 'Honeydrop', theme: 'Honeycomb', hearts: 70, c1: '#ffeaa0', c2: '#f0a420', eye: '#a8743a', glow: '#ffc93c', patch: '#fff6d6',
    deco: () => `${hexes('#ffd76a', 2.2)}${hexes('#e0901a', 0.7)}`,
    top: (id, still) => `<path d="M17 38 Q17 25 40 25 Q63 25 63 38 Q62 45 59 41 Q58 37 55 38 Q53 39 52 36 Q49 34 46 37 Q44 39 43 42 Q41 46 39 42 Q37 37 34 36 Q31 35 29 38 Q26 41 24 39 Q22 37 21 42 Q19 46 17 38Z" fill="#ffb81f" ${st(1.6)}/><path d="M25 31 Q33 27 44 27.5" stroke="#fff3b8" stroke-width="2.4" fill="none" stroke-linecap="round"/>
      <g>${still ? '' : '<animateTransform attributeName="transform" type="translate" values="0 0;0 4;0 4.4;0 0" keyTimes="0;.7;.8;1" dur="2.6s" repeatCount="indefinite"/>'}<path d="M41 43 q2 3 0 4.4 q-2 -1.4 0 -4.4Z" fill="#ffb81f" ${st(0.9)}/></g>
      <path d="M40 9 Q46 17 46 21 A6 6 0 0 1 34 21 Q34 17 40 9Z" fill="#ffc83a" ${st(1.6)}/><ellipse cx="37.8" cy="19.6" rx="1.4" ry="2.2" fill="#fff" opacity=".8"/>`,
    fx: (id, still) => `<g>${still ? '' : '<animateMotion dur="5s" repeatCount="indefinite" path="M0 0 C16 -10 34 -6 30 10 C26 26 -6 22 -10 8 C-12 -2 -6 4 0 0Z"/>'}<g transform="translate(14 22)"><ellipse cx="-1.4" cy="-3" rx="2.6" ry="1.8" fill="#fff" opacity=".85" ${st(0.8)}/><ellipse cx="1.8" cy="-3" rx="2.6" ry="1.8" fill="#fff" opacity=".85" ${st(0.8)}/><ellipse cx="0" cy="0" rx="4" ry="3" fill="#ffd23c" ${st(1)}/><path d="M-1 -2.6 V2.6 M1.4 -2.6 V2.6" stroke="${OUT}" stroke-width="1.2"/><circle cx="-2.6" cy="-.6" r=".6" fill="${OUT}"/></g></g>${blink(66, 30, 2.6, '#fff', 2.2, 0.4)}${blink(12, 60, 2, '#ffe08f', 2.8, 1.4)}` },
  bubblepop: { id: 'bubblepop', name: 'Bubblepop', theme: 'Bubble gum', hearts: 80, c1: '#ffe6f3', c2: '#ff84c4', eye: '#d0407e', glow: '#ff9fd6', patch: '#fff0f8',
    deco: () => [[24, 34, '#8fd3ff'], [56, 32, '#ffe08f'], [20, 50, '#9fe0a8'], [60, 54, '#b9a3ff'], [26, 72, '#ffe08f'], [56, 72, '#8fd3ff'], [46, 36, '#fff']].map(([x, y, c], i) => `<rect x="${x}" y="${y}" width="5" height="2" rx="1" fill="${c}" transform="rotate(${i % 2 ? 35 : -35} ${x} ${y})"/>`).join(''),
    top: () => `<path d="M40 25 Q30 14 26 20 Q26 28 40 26 Q54 28 54 20 Q50 14 40 25Z" fill="#ff5fa8" ${st(1.6)}/><circle cx="40" cy="25" r="3.4" fill="#ff84c4" ${st(1.4)}/><circle cx="56" cy="12" r="4" fill="#ffe6f3" opacity=".8" stroke="#ff84c4" stroke-width="1"/><circle cx="62" cy="20" r="2.2" fill="#ffe6f3" opacity=".8" stroke="#ff84c4" stroke-width=".8"/>`,
    face: (id, still) => `<defs><radialGradient id="${id}b" cx="35%" cy="30%" r="70%"><stop offset="0" stop-color="#fff"/><stop offset=".35" stop-color="#ffc2e2"/><stop offset="1" stop-color="#ff7fbf"/></radialGradient></defs>
      <circle cx="40" cy="61" r="7" fill="url(#${id}b)" ${st(1.4)}>${still ? '' : '<animate attributeName="r" values="3;8.5;9;3;3" keyTimes="0;.55;.62;.66;1" dur="3.6s" repeatCount="indefinite"/>'}</circle><ellipse cx="37.6" cy="58.6" rx="1.6" ry="1.1" fill="#fff" opacity=".9">${still ? '' : '<animate attributeName="opacity" values=".3;.9;.9;0;.3" keyTimes="0;.55;.62;.66;1" dur="3.6s" repeatCount="indefinite"/>'}</ellipse>`,
    fx: () => `${blink(12, 28, 3, '#fff', 2.2, 0)}${blink(68, 44, 2.4, '#ffe08f', 2.6, 1)}${blink(16, 70, 2, '#fff', 3, 1.6)}` },
  moonmilk: { id: 'moonmilk', name: 'Moonmilk', theme: 'Galaxy', hearts: 90, c1: '#d9ccff', c2: '#4b3a9e', eye: '#5f4fa6', glow: '#a48cff', patch: '#fffaf2',
    deco: (id) => `<path d="M8 66 Q30 46 72 40 L72 50 Q34 56 8 76Z" fill="#fff" opacity=".22"/><path d="M8 70 Q32 52 72 45" stroke="#fff" stroke-width="1.2" fill="none" opacity=".5" stroke-dasharray="1 3"/>
      ${[[22, 36, 1], [30, 64, .8], [52, 34, 1.1], [58, 62, .9], [46, 76, .8], [20, 56, .7], [62, 48, .7]].map(([x, y, r], i) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#fff"><animate attributeName="opacity" values="1;.2;1" dur="${2 + i * 0.4}s" repeatCount="indefinite"/></circle>`).join('')}
      <path d="M50 30 L55 35 L60 33" stroke="#fff" stroke-width=".7" opacity=".7" fill="none"/><circle cx="50" cy="30" r=".9" fill="#fff"/><circle cx="55" cy="35" r=".9" fill="#fff"/><circle cx="60" cy="33" r=".9" fill="#fff"/>`,
    belly: () => `<ellipse cx="40" cy="70" rx="9" ry="6" fill="#fffaf2" ${st(1)}/>${starP(40, 70, 3.6)}`,
    top: (id, still) => `<g>${still ? '' : '<animateTransform attributeName="transform" type="rotate" values="-6 46 16;6 46 16;-6 46 16" dur="4s" repeatCount="indefinite"/>'}<path d="M44 2 A13 13 0 0 0 44 28 A7.5 13 0 0 1 44 2Z" fill="#ffe08f" ${st(1.6)}/><path d="M38 21 q-1 4 1 6 q2 -2 1 -6" fill="#fffaf2" ${st(1)}/><circle cx="40" cy="12" r="1" fill="#e0b83a"/><circle cx="41" cy="17" r=".8" fill="#e0b83a"/></g>`,
    fx: (id, still) => `<g>${still ? '' : '<animateMotion dur="6s" repeatCount="indefinite" path="M0 0 C20 -6 40 6 30 18 C20 30 -10 20 -6 8 C-4 2 -2 2 0 0Z"/>'}${starP(16, 20, 4)}</g>${blink(66, 26, 2.8, '#fff', 2, 0)}${blink(12, 54, 2.2, '#fff', 2.6, 0.8)}${blink(70, 62, 2, '#ffe08f', 3, 1.5)}` },
};
// Swap the specials into the collection. Bubblepop takes Tidepearl's place.
export const SPIRIT_RENAMES = { tidepearl: 'bubblepop' };
for (const [i, x] of SPIRITS.entries()) {
  const nid = SPIRIT_RENAMES[x.id] || x.id;
  if (SPECIAL[nid]) SPIRITS[i] = SPECIAL[nid];
}

export function pedestalSVG(inner = '') {
  return `<svg viewBox="0 0 80 130" aria-hidden="true"><ellipse cx="40" cy="126" rx="28" ry="3.6" fill="rgba(107,74,63,.16)"/>
    <ellipse cx="40" cy="60" rx="32" ry="10" fill="#ffe8f1" opacity=".55"/>
    <path d="M22 84 H58 L54 120 H26Z" fill="#fff6ea" ${st(2.2)}/><path d="M28 90 V114 M40 90 V116 M52 90 V114" stroke="#f1dfc2" stroke-width="3"/>
    <rect x="14" y="118" width="52" height="8" rx="3" fill="#f4c752" ${st(2)}/>
    <ellipse cx="40" cy="84" rx="24" ry="6" fill="#f4c752" ${st(2)}/><ellipse cx="40" cy="82" rx="20" ry="4.4" fill="#fff6ea" ${st(1.4)}/>
    ${inner ? `<g transform="translate(10 20) scale(.75)">${inner.replace(/^<svg[^>]*>/, '').replace(/<\/svg>$/, '')}</g>` : `<text x="40" y="70" text-anchor="middle" font-size="9" font-weight="700" fill="#b9a090" font-family="sans-serif" opacity="0"> </text><ellipse cx="40" cy="62" rx="16" ry="18" fill="none" stroke="#e7c9d6" stroke-width="2" stroke-dasharray="4 4"/>${twinkle(40, 62, 5, '#f6d8e6')}`}</svg>`;
}


// ---------- the display pedestal (furniture) ----------
// The apartment sets get() so the pedestal always shows the spirit picked in the save.
export const SPIRIT_VIEW = { get: () => null };
export const PEDESTAL = { id: 'spirit-pedestal', name: 'Spirit display pedestal', set: null, group: 'spirits', kind: 'floor', hearts: 30, w: 20, once: true };
export const PEDESTAL_ART = {
  'spirit-pedestal': () => { const sp = SPIRITS.find((x) => x.id === SPIRIT_VIEW.get()); return pedestalSVG(sp ? spiritSVG(sp) : ''); },
};

// ---------- collector info: rarity, personality and a little story ----------
export const RARITY = { common: { label: 'Sweet', c: '#7cc4a0' }, rare: { label: 'Rare', c: '#6fb8e8' }, legend: { label: 'Legendary', c: '#e0a03a' } };
export const LORE = {
  berrybell: ['common', 'Cheerful', 'Born in the first strawberry of summer. Rings a tiny bell whenever someone smiles.'],
  mintsprout: ['common', 'Gentle', 'Grows a new leaf every time you water a flower. Loves rainy afternoons.'],
  honeydrop: ['rare', 'Sweet-tempered', 'Lives in a honeycomb with a bee best friend. Drips a little honey when happy.'],
  moochi: ['rare', 'Snuggly', 'A cosy cow spirit who naps on warm laundry and dreams of milkshakes.'],
  snowpuff: ['rare', 'Bubbly', 'Appears with the first snowflake and keeps everyone\'s scarves toasty.'],
  bubblepop: ['rare', 'Playful', 'Blows bubble gum bubbles all day. Nobody has ever seen one pop on its nose.'],
  grumbo: ['rare', 'Grumpy-cute', 'Says he is scary. Actually loves picture books and wears a bandage for fun.'],
  moonmilk: ['legend', 'Dreamy', 'Sipped a glass of milk from the moon. Now a whole galaxy swirls inside.'],
  duskwing: ['legend', 'Mysterious', 'Flutters out at twilight from Katrina\'s window. Collects lost hair bows.'],
  puffscale: ['legend', 'Brave', 'A pocket-sized dragon who guards your bookshop and only breathes sparkles.'],
  marigold: ['legend', 'Glowing', 'Wears a crown of marigolds that never wilt. Lights the way home for anyone who is missing someone.'],
  weewoo: ['rare', 'Helpful', 'Rides along with the Wee-Woo Cow. Its siren hat flashes pink and blue whenever someone needs a hug.'],
  petalbelle: ['legend', 'Blooming', 'Sprouted from the very first flower sold in the Flower Shop. Leaves a petal on the counter for every happy customer.'],
  hexie: ['legend', 'Mischievous', 'A tiny demon with a heart-tipped tail. Its pranks always end with a hug.'],
};

// ---------- how each spirit is found, and what it brings with it ----------
// Sweet spirits are adopted with hearts. Rare and Legendary spirits come to you for free once you reach their goal.
const n = (v) => v || 0;
export const SPIRIT_GOALS = {
  honeydrop: { goal: 'Sell 500 books', prog: (s) => [n(s.totals.sales), 500] },
  moochi: { goal: 'Serve 300 cows', prog: (s) => [n(s.totals.cows), 300] },
  snowpuff: { goal: 'Pat cows 200 times', prog: (s) => [n(s.totals.pats), 200] },
  bubblepop: { goal: 'Help Curious Cows 15 times', prog: (s) => [n(s.totals.recs), 15] },
  grumbo: { goal: 'Make 20 perfect book picks', prog: (s) => [n(s.totals.perfect), 20] },
  moonmilk: { goal: 'Reach day 10 in Coffee Rush', prog: (s) => [Math.max(0, n(s.games && s.games.cafe && s.games.cafe.day) - 1), 9] },
  duskwing: { goal: 'Earn 10 stickers', prog: (s) => [Object.keys(s.stickers || {}).length, 10] },
  puffscale: { goal: 'Sell 2,000 books', prog: (s) => [n(s.totals.sales), 2000] },
  marigold: { goal: 'Meet the Marigold Cow', prog: (s) => [s.cowsMet && s.cowsMet.marigold ? 1 : 0, 1] },
  weewoo: { goal: 'Meet the Wee-Woo Cow', prog: (s) => [s.cowsMet && s.cowsMet.weewoo ? 1 : 0, 1] },
  petalbelle: { goal: 'Earn the Bloom tycoon sticker (sell 2,000 flowers)', prog: (s) => [n(s.fshop && s.fshop.sold), 2000] },
  hexie: { goal: 'Serve 1,000 cows', prog: (s) => [n(s.totals.cows), 1000] },
};
export const spiritReady = (s, id) => { const g = SPIRIT_GOALS[id]; if (!g) return true; const [a, b] = g.prog(s); return a >= b; };

// Every spirit brings a plushie of itself. Legendary spirits also bring their own wallpaper.
export const PLUSHIES = SPIRITS.map((sp) => ({ id: 'plush-' + sp.id, name: `${sp.name} plushie`, set: 'plushies', kind: 'floor', secret: true, plush: sp.id, w: 8 }));
export const SETS_PL = [{ id: 'plushies', name: 'Spirit plushies', secret: true }];
export const PLUSH_ART = Object.fromEntries(SPIRITS.map((sp) => ['plush-' + sp.id, () => spiritSVG(SPIRITS.find((x) => x.id === sp.id), { still: true }).replace('viewBox="0 0 80 90"', 'viewBox="-4 4 88 92"')]));
export const SPIRIT_WALLS = { moonmilk: 'sp-moonmilk', duskwing: 'sp-duskwing', puffscale: 'sp-puffscale', marigold: 'sp-marigold', hexie: 'sp-hexie' };

// Give a spirit's gifts (safe to call again: it only adds what is missing).
export function giveSpiritGifts(s, id) {
  const got = [];
  const pid = 'plush-' + id;
  if (!s.apartment.owned[pid]) { s.apartment.owned[pid] = 1; got.push(`a ${(SPIRITS.find((x) => x.id === id) || {}).name} plushie`); }
  if (!s.secrets) s.secrets = {};
  if (!s.secrets.plushies) s.secrets.plushies = Date.now();
  const w = SPIRIT_WALLS[id];
  if (w && !s.apartment.ownedWalls.includes(w)) { s.apartment.ownedWalls.push(w); got.push('a wallpaper'); }
  return got;
}
