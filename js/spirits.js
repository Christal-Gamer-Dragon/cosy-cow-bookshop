// Spirit plushies: little gem-jelly friends that sit on a display pedestal in the apartment.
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
];

let uid = 0;
export function spiritSVG(sp, { bob = false } = {}) {
  const id = 'sp' + (++uid);
  return `<svg viewBox="0 0 80 90" aria-hidden="true"><defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${sp.c1}"/><stop offset="1" stop-color="${sp.c2}"/></linearGradient>
    <radialGradient id="${id}e" cx="50%" cy="75%" r="70%"><stop offset="0" stop-color="#fff"/><stop offset=".4" stop-color="${sp.eye}"/><stop offset="1" stop-color="#2a1f1c"/></radialGradient></defs>
    <ellipse cx="40" cy="84" rx="22" ry="3.4" fill="rgba(107,74,63,.16)"/>
    ${sp.side ? sp.side() : ''}
    <ellipse cx="31" cy="80" rx="6" ry="4" fill="${sp.c2}" ${st(1.8)}/><ellipse cx="49" cy="80" rx="6" ry="4" fill="${sp.c2}" ${st(1.8)}/>
    <path d="M16 70 Q12 34 40 22 Q68 34 64 70 Q64 81 40 81 Q16 81 16 70Z" fill="url(#${id})" ${st(2.4)}/>
    <path d="M22 40 L30 30 L36 44Z M50 30 L60 40 L52 46Z M24 66 L32 58 L36 72Z" fill="#fff" opacity=".28"/>
    <path d="M22 44 Q24 34 32 29" stroke="#fff" stroke-width="3" fill="none" stroke-linecap="round" opacity=".75"/>
    <path d="M17 56 Q10 52 11 46 Q15 50 18 50Z M63 56 Q70 52 69 46 Q65 50 62 50Z" fill="${sp.c2}" ${st(1.6)}/>
    ${sp.top()}${sp.deco()}
    <ellipse cx="31" cy="49" rx="6" ry="7" fill="url(#${id}e)" ${st(1.4)}/><ellipse cx="49" cy="49" rx="6" ry="7" fill="url(#${id}e)" ${st(1.4)}/>
    <path d="M29.6 44.8 a1.6 1.6 0 0 1 2.8 0 a1.6 1.6 0 0 1 2.8 0 q0 2 -2.8 3.6 q-2.8 -1.6 -2.8 -3.6Z" fill="#fff"/><path d="M47.6 44.8 a1.6 1.6 0 0 1 2.8 0 a1.6 1.6 0 0 1 2.8 0 q0 2 -2.8 3.6 q-2.8 -1.6 -2.8 -3.6Z" fill="#fff"/>
    <circle cx="29" cy="53" r="1.1" fill="#fff"/><circle cx="47" cy="53" r="1.1" fill="#fff"/>
    <path d="M37 57 Q38.5 59.4 40 57.4 Q41.5 59.4 43 57" stroke="${OUT}" stroke-width="1.4" fill="none" stroke-linecap="round"/>
    <ellipse cx="23" cy="56" rx="4" ry="2.4" fill="#ff8fb1" opacity=".55"/><ellipse cx="57" cy="56" rx="4" ry="2.4" fill="#ff8fb1" opacity=".55"/>
    ${twinkle(12, 24, 3)}${twinkle(68, 36, 2.4)}${twinkle(66, 14, 1.8, '#ffe08f')}</svg>`;
}

export function pedestalSVG(inner = '') {
  return `<svg viewBox="0 0 80 130" aria-hidden="true"><ellipse cx="40" cy="126" rx="28" ry="3.6" fill="rgba(107,74,63,.16)"/>
    <ellipse cx="40" cy="60" rx="32" ry="10" fill="#ffe8f1" opacity=".55"/>
    <path d="M22 84 H58 L54 120 H26Z" fill="#fff6ea" ${st(2.2)}/><path d="M28 90 V114 M40 90 V116 M52 90 V114" stroke="#f1dfc2" stroke-width="3"/>
    <rect x="14" y="118" width="52" height="8" rx="3" fill="#f4c752" ${st(2)}/>
    <ellipse cx="40" cy="84" rx="24" ry="6" fill="#f4c752" ${st(2)}/><ellipse cx="40" cy="82" rx="20" ry="4.4" fill="#fff6ea" ${st(1.4)}/>
    ${inner ? `<g transform="translate(14 27) scale(.65)">${inner.replace(/^<svg[^>]*>/, '').replace(/<\/svg>$/, '')}</g>` : `<text x="40" y="70" text-anchor="middle" font-size="9" font-weight="700" fill="#b9a090" font-family="sans-serif">empty</text>`}</svg>`;
}

// ---------- style directions (preview) ----------
const eyesHeart = (id, eye, y = 49) => `<defs><radialGradient id="${id}e" cx="50%" cy="75%" r="70%"><stop offset="0" stop-color="#fff"/><stop offset=".4" stop-color="${eye}"/><stop offset="1" stop-color="#2a1f1c"/></radialGradient></defs>
  <ellipse cx="31" cy="${y}" rx="6.4" ry="7.4" fill="url(#${id}e)" ${st(1.4)}/><ellipse cx="49" cy="${y}" rx="6.4" ry="7.4" fill="url(#${id}e)" ${st(1.4)}/>
  <path d="M29.6 ${y - 4.2} a1.6 1.6 0 0 1 2.8 0 a1.6 1.6 0 0 1 2.8 0 q0 2 -2.8 3.6 q-2.8 -1.6 -2.8 -3.6Z M47.6 ${y - 4.2} a1.6 1.6 0 0 1 2.8 0 a1.6 1.6 0 0 1 2.8 0 q0 2 -2.8 3.6 q-2.8 -1.6 -2.8 -3.6Z" fill="#fff"/>
  <circle cx="29" cy="${y + 4}" r="1.1" fill="#fff"/><circle cx="47" cy="${y + 4}" r="1.1" fill="#fff"/>
  <path d="M37 ${y + 8} Q38.5 ${y + 10.4} 40 ${y + 8.4} Q41.5 ${y + 10.4} 43 ${y + 8}" stroke="${OUT}" stroke-width="1.4" fill="none" stroke-linecap="round"/>
  <ellipse cx="22" cy="${y + 7}" rx="4" ry="2.4" fill="#ff8fb1" opacity=".55"/><ellipse cx="58" cy="${y + 7}" rx="4" ry="2.4" fill="#ff8fb1" opacity=".55"/>`;

export const STYLES = {
  crystal: { name: 'A. Crystal buddies', blurb: 'Chunky sparkly gem bodies with crystal points on top.', svg: (sp) => {
    const id = 'sc' + (++uid);
    return `<svg viewBox="0 0 80 90"><defs><linearGradient id="${id}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${sp.c1}"/><stop offset="1" stop-color="${sp.c2}"/></linearGradient></defs>
      <ellipse cx="40" cy="85" rx="22" ry="3.4" fill="rgba(107,74,63,.16)"/>
      <rect x="24" y="76" width="11" height="8" rx="3" fill="${sp.c2}" ${st(1.8)}/><rect x="45" y="76" width="11" height="8" rx="3" fill="${sp.c2}" ${st(1.8)}/>
      <path d="M17 50 L9 46 L12 58 Z M63 50 L71 44 L68 58Z" fill="${sp.c2}" ${st(1.6)}/>
      <path d="M17 78 L15 40 L22 32 L26 18 L33 28 L40 12 L47 28 L54 18 L58 32 L65 40 L63 78 Q40 84 17 78Z" fill="url(#${id})" ${st(2.4)}/>
      <path d="M22 32 L33 28 L30 40Z M47 28 L58 32 L50 40Z M33 28 L40 12 L47 28 L40 34Z M15 40 L22 32 L24 50Z M65 40 L58 32 L56 50Z M20 70 L28 62 L34 78Z M46 78 L54 64 L62 72Z" fill="#fff" opacity=".32"/>
      <path d="M40 34 L40 12 M26 18 L30 40 M54 18 L50 40" stroke="#fff" stroke-width="1.2" opacity=".6"/>
      ${eyesHeart(id, sp.eye, 52)}${twinkle(10, 24, 3)}${twinkle(70, 30, 2.4)}${twinkle(66, 10, 2, '#ffe08f')}${sp.crystalTop ? sp.crystalTop() : ''}</svg>`;
  } },
  gummy: { name: 'B. Gummy cubes', blurb: 'Squishy glossy jelly cubes with little ears and stubby paws.', svg: (sp) => {
    const id = 'sg' + (++uid);
    return `<svg viewBox="0 0 80 90"><defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${sp.c1}"/><stop offset="1" stop-color="${sp.c2}"/></linearGradient></defs>
      <ellipse cx="40" cy="85" rx="24" ry="3.4" fill="rgba(107,74,63,.16)"/>
      <path d="M18 34 Q14 20 24 22 Q28 26 26 32Z M62 34 Q66 20 56 22 Q52 26 54 32Z" fill="${sp.c2}" ${st(1.8)}/>
      <path d="M14 46 Q14 28 32 27 H48 Q66 28 66 46 V68 Q66 83 48 83 H32 Q14 83 14 68Z" fill="url(#${id})" ${st(2.4)}/>
      <path d="M20 42 Q20 33 30 32" stroke="#fff" stroke-width="4" fill="none" stroke-linecap="round" opacity=".85"/><circle cx="20" cy="49" r="2" fill="#fff" opacity=".8"/>
      <path d="M58 70 Q60 62 58 56" stroke="#fff" stroke-width="2.4" fill="none" stroke-linecap="round" opacity=".45"/>
      <ellipse cx="27" cy="83" rx="7" ry="3.4" fill="${sp.c2}" ${st(1.6)}/><ellipse cx="53" cy="83" rx="7" ry="3.4" fill="${sp.c2}" ${st(1.6)}/>
      <path d="M14 58 Q7 58 8 50 Q12 52 14 52Z M66 58 Q73 58 72 50 Q68 52 66 52Z" fill="${sp.c2}" ${st(1.6)}/>
      ${eyesHeart(id, sp.eye, 52)}${sp.top()}${twinkle(8, 30, 3)}${twinkle(72, 40, 2.4)}</svg>`;
  } },
  plush: { name: 'C. Fuzzy plushies', blurb: 'Soft stitched plush toys with fuzzy edges and felt patches.', svg: (sp) => {
    const id = 'sf' + (++uid);
    const fuzz = Array.from({ length: 30 }, (_, i) => { const a = (i / 30) * Math.PI * 2; const r = i % 2 ? 1 : 1.06; return `${i ? 'L' : 'M'}${(40 + 25 * r * Math.cos(a)).toFixed(1)} ${(54 + 28 * r * Math.sin(a)).toFixed(1)}`; }).join(' ') + 'Z';
    return `<svg viewBox="0 0 80 90"><defs><radialGradient id="${id}" cx="40%" cy="35%" r="75%"><stop offset="0" stop-color="${sp.c1}"/><stop offset="1" stop-color="${sp.c2}"/></radialGradient></defs>
      <ellipse cx="40" cy="85" rx="22" ry="3.4" fill="rgba(107,74,63,.16)"/>
      <ellipse cx="29" cy="80" rx="7" ry="5" fill="${sp.c2}" ${st(1.8)}/><ellipse cx="51" cy="80" rx="7" ry="5" fill="${sp.c2}" ${st(1.8)}/>
      <path d="${fuzz}" fill="url(#${id})" ${st(2)}/>
      <path d="M40 30 V40 M28 70 Q40 76 52 70" stroke="${OUT}" stroke-width="1.2" stroke-dasharray="2 2.4" fill="none" opacity=".6"/>
      <ellipse cx="40" cy="70" rx="9" ry="6" fill="#fff" opacity=".7" ${st(1)}/><path d="M37 69 a1.6 1.6 0 0 1 3 -1 a1.6 1.6 0 0 1 3 1 q0 2 -3 3.4 q-3 -1.4 -3 -3.4Z" fill="#ff8fb1"/>
      <ellipse cx="17" cy="56" rx="5" ry="7" fill="${sp.c2}" ${st(1.6)} transform="rotate(20 17 56)"/><ellipse cx="63" cy="56" rx="5" ry="7" fill="${sp.c2}" ${st(1.6)} transform="rotate(-20 63 56)"/>
      <circle cx="31" cy="50" r="6" fill="#2a1f1c"/><circle cx="49" cy="50" r="6" fill="#2a1f1c"/><circle cx="33" cy="47.6" r="2.2" fill="#fff"/><circle cx="51" cy="47.6" r="2.2" fill="#fff"/><circle cx="29" cy="52.6" r="1" fill="#fff"/><circle cx="47" cy="52.6" r="1" fill="#fff"/>
      <path d="M37 58 Q40 61 43 58" stroke="${OUT}" stroke-width="1.4" fill="none" stroke-linecap="round"/>
      <ellipse cx="22" cy="57" rx="4" ry="2.4" fill="#ff8fb1" opacity=".6"/><ellipse cx="58" cy="57" rx="4" ry="2.4" fill="#ff8fb1" opacity=".6"/>
      ${sp.plushTop ? sp.plushTop() : sp.top().replace(/translate\(0 0\)/, '')}</svg>`;
  } },
};
// Crystal-style toppers sit higher on the pointy head.
SPIRITS.find((s) => s.id === 'berrybell').crystalTop = () => `<path d="M33 14 L37 6 L40 11 L43 6 L47 14 Q40 17 33 14Z" fill="#6cc46c" ${st(1.6)}/>`;
SPIRITS.find((s) => s.id === 'moonmilk').crystalTop = () => `<path d="M58 4 A9 9 0 0 0 58 22 A5 9 0 0 1 58 4Z" fill="#ffe08f" ${st(1.4)}/>`;
SPIRITS.find((s) => s.id === 'moochi').crystalTop = () => `<path d="M24 22 Q14 16 18 8 Q22 16 27 18Z M56 22 Q66 16 62 8 Q58 16 53 18Z" fill="#fff3c4" ${st(1.4)}/><path d="M22 60 Q28 54 34 60 Q32 66 24 66Z" fill="#3a3436" opacity=".85"/>`;
