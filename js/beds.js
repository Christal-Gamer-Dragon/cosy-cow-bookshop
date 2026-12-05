// A matching bed for every furniture set.
const OUT = '#6b4a3f';
const st = (w = 2.4) => `stroke="${OUT}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`;
const shadow = `<ellipse cx="80" cy="94" rx="70" ry="4" fill="rgba(107,74,63,.16)"/>`;
const starPath = (x, y, r, k = 0.45) => `${Array.from({ length: 10 }, (_, i) => { const a = (Math.PI / 5) * i - Math.PI / 2; const rr = i % 2 ? r * k : r; return `${i ? 'L' : 'M'}${(x + rr * Math.cos(a)).toFixed(1)} ${(y + rr * Math.sin(a)).toFixed(1)}`; }).join(' ')}Z`;
const star = (x, y, r, c = '#f4c752', w = 1.2) => `<path d="${starPath(x, y, r)}" fill="${c}" ${st(w)}/>`;
const heart = (x, y, s, c) => `<path d="M${x} ${y + s * 0.9} C${x - s * 1.4} ${y} ${x - s * 0.7} ${y - s} ${x} ${y - s * 0.3} C${x + s * 0.7} ${y - s} ${x + s * 1.4} ${y} ${x} ${y + s * 0.9}Z" fill="${c}"/>`;
const pat = (id, body) => `<pattern id="${id}" width="10" height="10" patternUnits="userSpaceOnUse">${body}</pattern>`;
const ging = (id, c, bg = '#fff') => pat(id, `<rect width="10" height="10" fill="${bg}"/><rect width="5" height="10" fill="${c}" opacity=".45"/><rect width="10" height="5" fill="${c}" opacity=".45"/>`);

// Shared bed body: frame, mattress, pillow and a folded blanket.
function bed({ head = '', foot = '', frame = '#e8c79a', legs = OUT, blanket = '#ffd6e2', fold = '#fff', pillow = '#fff', defs = '', deco = '', mattress = '#fffaf2' }) {
  return `<svg viewBox="0 0 160 100"><defs>${defs}</defs>${shadow}${head}
    <path d="M22 82 V92 M138 82 V92" stroke="${legs}" stroke-width="5" stroke-linecap="round"/>
    <rect x="14" y="68" width="132" height="16" rx="5" fill="${frame}" ${st()}/>
    <rect x="18" y="54" width="124" height="16" rx="7" fill="${mattress}" ${st(2)}/>
    <rect x="22" y="42" width="32" height="15" rx="7.5" fill="${pillow}" ${st(2)}/>
    <path d="M58 52 H140 Q146 52 146 60 V72 Q146 76 140 76 H64 Q58 76 58 70Z" fill="${blanket}" ${st(2)}/>
    <path d="M58 52 H72 V76 H64 Q58 76 58 70Z" fill="${fold}" ${st(1.6)}/>${deco}${foot}</svg>`;
}

export const BEDS = [
  { id: 'banana-bed', name: 'Banana boat bed', set: 'banana', kind: 'floor', hearts: 80, w: 34 },
  { id: 'apple-bed', name: 'Apple orchard bed', set: 'orchard', kind: 'floor', hearts: 85, w: 34 },
  { id: 'peach-bed', name: 'Peachy dream bed', set: 'peach', kind: 'floor', hearts: 85, w: 34 },
  { id: 'blueberry-bed', name: 'Blueberry muffin bed', set: 'blueberry', kind: 'floor', hearts: 85, w: 34 },
  { id: 'katrina-bed', name: 'Bat-wing canopy bed', set: 'katrina', kind: 'floor', hearts: 95, w: 34 },
  { id: 'katrina-bed-blue', name: 'Bat-wing canopy bed (midnight)', set: 'katrina', kind: 'floor', hearts: 95, w: 34 },
  { id: 'cow-bed', name: 'Cow-spot barn bed', set: 'cosycow', kind: 'floor', hearts: 85, w: 34 },
  { id: 'book-bed', name: 'Bookshelf headboard bed', set: 'bookish', kind: 'floor', hearts: 90, w: 34 },
  { id: 'star-bed', name: 'Crescent moon canopy bed', set: 'stargazer', kind: 'floor', hearts: 95, w: 34 },
  { id: 'sleigh-bed', name: 'Holiday sleigh bed', set: null, kind: 'floor', hearts: 85, w: 34 },
];

const katrina = (v, vd, dark, lace) => bed({
  frame: dark, legs: dark, blanket: `url(#kv${v})`, fold: lace, pillow: lace, mattress: '#f3ecf7',
  defs: `<linearGradient id="kv${v}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${v}"/><stop offset="1" stop-color="${vd}"/></linearGradient>`,
  head: `<path d="M8 22 Q-2 14 2 4 Q8 12 14 12 Q14 4 20 2 Q20 12 26 18Z M48 22 Q58 14 54 4 Q48 12 42 12 Q42 4 36 2 Q36 12 30 18Z" fill="${dark}" ${st(1.6)}/>
    <path d="M6 86 V34 Q6 14 28 8 Q50 14 50 34 V86Z" fill="${dark}" ${st()}/><path d="M13 54 V36 Q13 22 28 17 Q43 22 43 36 V54Z" fill="url(#kv${v})" ${st(1.4)}/>
    ${heart(28, 30, 5, '#ff8fb5')}<circle cx="19" cy="42" r="1.4" fill="#fff"/><circle cx="37" cy="40" r="1.4" fill="#fff"/><circle cx="28" cy="48" r="1.4" fill="#fff"/>`,
  deco: `<path d="M58 76 ${Array.from({ length: 11 }, (_, i) => `q4 5 8 0`).join(' ')}" fill="${lace}" ${st(1.2)}/>${[80, 100, 120].map((x) => `<circle cx="${x}" cy="63" r="1.6" fill="#fff" opacity=".85"/>`).join('')}`,
  foot: `<path d="M136 86 V48 Q144 38 152 48 V86Z" fill="${dark}" ${st()}/><path d="M140 36 Q130 28 136 22 Q140 30 146 28 Q150 34 144 38Z" fill="${dark}" ${st(1.4)}/>`,
});

export const BED_ART = {
  'banana-bed': () => bed({
    frame: '#ffd95e', legs: '#a8743a', blanket: 'url(#bnb)', fold: '#fff7d0', pillow: '#fff3b0',
    defs: pat('bnb', `<rect width="10" height="10" fill="#fff1a8"/><circle cx="5" cy="5" r="2" fill="#ffd34e"/>`),
    head: `<path d="M8 86 Q0 40 10 12 Q16 4 22 10 L14 20 Q8 50 20 86Z" fill="#ffd95e" ${st()}/><path d="M10 12 L6 6 L12 4Z" fill="#8a5a2b" ${st(1.4)}/>
      <path d="M14 86 Q10 50 24 24 Q34 30 32 50 Q30 70 34 86Z" fill="#fff3c4" ${st(1.8)}/>`,
    foot: `<path d="M134 86 Q130 60 140 44 Q150 40 154 48 L150 50 Q142 64 146 86Z" fill="#ffd95e" ${st()}/><path d="M152 46 L158 42 L157 50Z" fill="#8a5a2b" ${st(1.2)}/>`,
  }),
  'apple-bed': () => bed({
    frame: '#c98b56', legs: '#8a5a2b', blanket: 'url(#apg)', fold: '#fff', pillow: '#fff',
    defs: ging('apg', '#ff6b6b'),
    head: `<path d="M20 10 Q26 2 32 6" stroke="${OUT}" stroke-width="3" fill="none" stroke-linecap="round"/><path d="M26 6 Q36 -2 42 6 Q34 10 26 6Z" fill="#7cc36a" ${st(1.6)}/>
      <path d="M20 14 Q2 6 2 34 Q2 62 20 62 Q38 62 38 34 Q38 6 20 14Z" fill="#ff6b6b" ${st()}/><path d="M8 28 Q10 20 16 18" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".6"/><rect x="14" y="60" width="12" height="26" fill="#c98b56" ${st(2)}/>`,
    foot: `<path d="M144 40 Q132 36 132 54 Q132 70 144 70 Q156 70 156 54 Q156 36 144 40Z" fill="#a8d86e" ${st()}/><path d="M144 40 V34" ${st(2.4)}/><rect x="139" y="68" width="10" height="18" fill="#c98b56" ${st(1.8)}/>`,
    deco: `${heart(104, 64, 4, '#ff6b6b')}`,
  }),
  'peach-bed': () => bed({
    frame: '#f7b58f', legs: '#a8743a', blanket: '#ffcfb3', fold: '#fff4ec', pillow: '#ffe6d6',
    head: `<path d="M20 86 V58" ${st(3)}/><path d="M20 10 Q2 8 2 36 Q4 62 20 62 Q36 62 38 36 Q38 8 20 10Z" fill="#ffb08a" ${st()}/>
      <path d="M20 12 Q12 34 20 60" stroke="#f08a6a" stroke-width="2.4" fill="none"/><path d="M22 10 Q30 0 40 4 Q32 12 22 10Z" fill="#7cc36a" ${st(1.6)}/><rect x="8" y="60" width="24" height="26" rx="4" fill="#f7b58f" ${st(2)}/>`,
    deco: `<circle cx="96" cy="64" r="5" fill="#ffb08a" ${st(1.2)}/><circle cx="118" cy="64" r="5" fill="#ffb08a" ${st(1.2)}/>`,
    foot: `<rect x="136" y="50" width="16" height="36" rx="8" fill="#f7b58f" ${st()}/>`,
  }),
  'blueberry-bed': () => bed({
    frame: '#e9c48c', legs: '#8a5a2b', blanket: '#8f9cf0', fold: '#e6eaff', pillow: '#fff3d6',
    head: `<rect x="8" y="50" width="26" height="36" rx="3" fill="#e9c48c" ${st()}/><path d="M8 58 H34 M8 68 H34 M8 78 H34" stroke="#c99a5c" stroke-width="2"/>
      <circle cx="21" cy="32" r="20" fill="#7a86e8" ${st()}/><path d="M15 14 L18 18 L21 13 L24 18 L27 14" fill="none" ${st(1.8)}/><ellipse cx="13" cy="26" rx="5" ry="3" fill="#fff" opacity=".5"/>`,
    deco: `<circle cx="96" cy="62" r="4" fill="#5d68c9" ${st(1)}/><circle cx="112" cy="66" r="4" fill="#5d68c9" ${st(1)}/><circle cx="128" cy="60" r="4" fill="#5d68c9" ${st(1)}/>`,
    foot: `<rect x="136" y="50" width="16" height="36" rx="3" fill="#e9c48c" ${st()}/><path d="M136 60 H152 M136 70 H152" stroke="#c99a5c" stroke-width="2"/>`,
  }),
  'katrina-bed': () => katrina('#6b3f8f', '#4a2a66', '#2f2236', '#f3ecf7'),
  'katrina-bed-blue': () => katrina('#2f4a8f', '#1f2d5c', '#1b1f2e', '#e8eef9'),
  'cow-bed': () => bed({
    frame: '#c9574a', legs: '#7a3a30', blanket: '#fff', fold: '#ffd6e2', pillow: '#fff3c4',
    head: `<path d="M8 86 V26 L22 12 L36 26 V86Z" fill="#c9574a" ${st()}/><path d="M12 30 L32 50 M32 30 L12 50" stroke="#fff" stroke-width="3"/><rect x="12" y="30" width="20" height="20" fill="none" stroke="#fff" stroke-width="3"/>
      <path d="M12 22 Q4 14 8 8 Q12 16 16 18Z M32 22 Q40 14 36 8 Q32 16 28 18Z" fill="#fff3c4" ${st(1.6)}/><circle cx="22" cy="62" r="4" fill="#f4c752" ${st(1.4)}/>`,
    deco: `<path d="M80 54 Q92 52 94 60 Q90 70 80 66 Q74 60 80 54Z M110 62 Q122 58 126 66 Q122 74 112 72Z M132 54 Q140 54 141 60 Q136 64 130 60Z" fill="#3a3436"/>`,
    foot: `<rect x="136" y="48" width="16" height="38" rx="3" fill="#c9574a" ${st()}/><path d="M138 50 L150 84 M150 50 L138 84" stroke="#fff" stroke-width="2.4"/>`,
  }),
  'book-bed': () => bed({
    frame: '#b98455', legs: '#7a4f2e', blanket: 'url(#bkq)', fold: '#fff7e8', pillow: '#fff',
    defs: pat('bkq', `<rect width="10" height="10" fill="#cfe7d3"/><path d="M0 0 L10 10 M10 0 L0 10" stroke="#9cc9a5" stroke-width="1"/>`),
    head: `<rect x="2" y="8" width="44" height="78" rx="4" fill="#b98455" ${st()}/><path d="M6 30 H42 M6 52 H42" stroke="${OUT}" stroke-width="2"/>
      ${[[8, '#ff8fb1', 14], [14, '#8fb7ff', 16], [20, '#f4c752', 12], [26, '#9cd3a8', 15], [32, '#c9a6ec', 13]].map(([x, c, h]) => `<rect x="${x}" y="${30 - h}" width="5" height="${h}" rx="1" fill="${c}" ${st(1)}/>`).join('')}
      ${[[8, '#c9a6ec', 15], [14, '#ffb08a', 13], [20, '#8fb7ff', 16], [30, '#ff8fb1', 12]].map(([x, c, h]) => `<rect x="${x}" y="${52 - h}" width="5" height="${h}" rx="1" fill="${c}" ${st(1)}/>`).join('')}<path d="M26 52 L34 40 L37 42 L30 52Z" fill="#f4c752" ${st(1)}/>`,
    foot: `<rect x="136" y="50" width="16" height="36" rx="3" fill="#b98455" ${st()}/><rect x="138" y="40" width="12" height="10" rx="1.5" fill="#ff8fb1" ${st(1.4)}/>`,
    deco: `<rect x="92" y="56" width="18" height="6" rx="1.4" fill="#8fb7ff" ${st(1.2)}/>`,
  }),
  'star-bed': () => bed({
    frame: '#fff4e2', legs: '#d9a43a', blanket: '#8f7bd6', fold: '#fff4e2', pillow: '#e7defa', mattress: '#fffaf2',
    head: `<path d="M146 86 V30" stroke="#d9a43a" stroke-width="3"/><path d="M44 8 Q100 2 146 30" fill="none" stroke="#f4c752" stroke-width="3"/>
      
      <path d="M44 6 A30 30 0 0 0 44 66 A14 30 0 0 1 44 6Z" fill="#ffe8a3" ${st()}/><path d="M24 22 A22 22 0 0 0 24 50" stroke="#fff" stroke-width="3" fill="none" stroke-linecap="round" opacity=".7"/>${star(32, 36, 3, '#fff', 0.8)}<path d="M22 86 V64" stroke="#d9a43a" stroke-width="4"/>
      ${star(80, 6, 4)}${star(108, 13, 3.4)}${star(52, 6, 3)}`,
    deco: `${[[86, 62, 2.4], [104, 68, 2], [122, 60, 2.6], [136, 70, 1.8]].map(([x, y, r]) => star(x, y, r * 1.4, '#ffe08f', 0.6)).join('')}`,
    foot: `<rect x="136" y="48" width="16" height="38" rx="8" fill="#fff4e2" ${st()}/>${star(144, 44, 6)}`,
  }),
  'sleigh-bed': () => bed({
    frame: '#d9454a', legs: '#f4c752', blanket: 'url(#slp)', fold: '#fff', pillow: '#fff',
    defs: pat('slp', `<rect width="10" height="10" fill="#3f8f5c"/><path d="M5 2 V8 M2 5 H8" stroke="#fff" stroke-width="1.2" opacity=".7"/>`),
    head: `<path d="M8 86 V30 Q8 4 30 10 Q40 14 32 22 Q22 18 22 34 V86Z" fill="#d9454a" ${st()}/><path d="M14 30 Q14 16 26 16" stroke="#f4c752" stroke-width="2.6" fill="none"/>`,
    foot: `<path d="M134 86 V56 Q134 42 148 44 Q158 48 152 56 Q144 54 146 62 V86Z" fill="#d9454a" ${st()}/><path d="M10 92 H150 Q158 92 158 84" stroke="#f4c752" stroke-width="3.4" fill="none" stroke-linecap="round"/>`,
    deco: `<circle cx="146" cy="68" r="4" fill="#f4c752" ${st(1.2)}/>`,
  }),
};
