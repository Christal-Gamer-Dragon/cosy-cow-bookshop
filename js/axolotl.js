// Axolotl pets and the "mini room in a TV" decoration. Original art, drawn in code.
const OUT = '#6b4a3f';
const st = (w = 2) => `stroke="${OUT}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`;

// Frilly gill: three soft fronds fanning out from (x, y). dir is -1 (left) or 1 (right).
const gills = (x, y, dir, c, c2) => [-26, 0, 26].map((a, i) => {
  const ang = (dir < 0 ? 180 : 0) + a * dir * -1;
  const r = Math.PI / 180 * ang; const len = i === 1 ? 19 : 16;
  const ex = x + Math.cos(r) * len, ey = y + Math.sin(r) * len;
  const nx = -Math.sin(r) * 5, ny = Math.cos(r) * 5;
  return `<path d="M${x} ${y} Q${(x + ex) / 2 + nx} ${(y + ey) / 2 + ny} ${ex} ${ey} Q${ex + Math.cos(r) * 3} ${ey + Math.sin(r) * 3} ${ex - nx * .3} ${ey - ny * .3} Q${(x + ex) / 2 - nx} ${(y + ey) / 2 - ny} ${x} ${y}Z" fill="${c}" ${st(1.4)}/>`
    + `<path d="M${x + Math.cos(r) * 4} ${y + Math.sin(r) * 4} L${ex - Math.cos(r) * 2} ${ey - Math.sin(r) * 2}" stroke="${c2}" stroke-width="1.6" stroke-linecap="round" opacity=".8"/>`;
}).join('');

export const AXOLOTLS = [
  { id: 'axo-pink', name: 'Pink axolotl', body: '#ffc9dc', belly: '#ffe6ef', gill: '#ff7fae', gill2: '#ffd1e2', spots: null },
  { id: 'axo-lilac', name: 'Lilac axolotl', body: '#dccdf6', belly: '#f2ecff', gill: '#ff8fc0', gill2: '#ffe0ee', spots: '#c3aef0', acc: 'headset' },
  { id: 'axo-gold', name: 'Golden axolotl', body: '#ffe2a8', belly: '#fff4d8', gill: '#ff9e7a', gill2: '#ffd6c4', spots: '#f6c56f', acc: 'bow' },
];

export function axolotlSVG(a, { mood = 'happy' } = {}) {
  const eyes = mood === 'sleep'
    ? `<path d="M27 40 q4 3 8 0 M45 40 q4 3 8 0" stroke="${OUT}" stroke-width="2" fill="none"/>`
    : `<circle cx="30" cy="39" r="4" fill="#2a1f1c"/><circle cx="50" cy="39" r="4" fill="#2a1f1c"/><circle cx="31.4" cy="37.4" r="1.5" fill="#fff"/><circle cx="51.4" cy="37.4" r="1.5" fill="#fff"/>`;
  const spots = a.spots ? [[22, 30], [57, 28], [34, 64], [50, 70], [60, 58]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="2" fill="${a.spots}"/>`).join('') : '';
  const acc = a.acc === 'headset'
    ? `<path d="M18 36 Q18 14 40 14 Q62 14 62 36" stroke="#7a7fd6" stroke-width="3.4" fill="none"/><rect x="13" y="32" width="8" height="12" rx="4" fill="#9fa4ec" ${st(1.4)}/><rect x="59" y="32" width="8" height="12" rx="4" fill="#9fa4ec" ${st(1.4)}/><path d="M17 44 Q20 52 30 52" stroke="${OUT}" stroke-width="1.4" fill="none"/><circle cx="31" cy="52" r="2" fill="#7a7fd6" ${st(1)}/>`
    : a.acc === 'bow' ? `<path d="M40 20 L31 15 L32 25Z M40 20 L49 15 L48 25Z" fill="#ff8fb1" ${st(1.4)}/><circle cx="40" cy="20" r="2.6" fill="#ff8fb1" ${st(1.2)}/>` : '';
  return `<svg viewBox="0 0 80 86"><ellipse cx="40" cy="82.5" rx="20" ry="3" fill="rgba(90,61,51,.16)"/>
    <path d="M52 70 Q70 74 74 62 Q76 54 70 56 Q66 66 54 62Z" fill="${a.body}" ${st(1.8)}/><path d="M60 66 Q68 66 71 58" stroke="${a.belly}" stroke-width="2" fill="none"/>
    <ellipse cx="40" cy="64" rx="18" ry="15" fill="${a.body}" ${st(2)}/><ellipse cx="40" cy="67" rx="11" ry="9" fill="${a.belly}"/>
    <ellipse cx="27" cy="77" rx="6" ry="4" fill="${a.body}" ${st(1.6)}/><ellipse cx="53" cy="77" rx="6" ry="4" fill="${a.body}" ${st(1.6)}/>
    <ellipse cx="25" cy="64" rx="4" ry="6" fill="${a.body}" ${st(1.4)} transform="rotate(25 25 64)"/><ellipse cx="55" cy="64" rx="4" ry="6" fill="${a.body}" ${st(1.4)} transform="rotate(-25 55 64)"/>
    ${gills(19, 36, -1, a.gill, a.gill2)}${gills(61, 36, 1, a.gill, a.gill2)}
    <ellipse cx="40" cy="38" rx="23" ry="18" fill="${a.body}" ${st(2)}/>${spots}
    <path d="M26 28 Q34 23 44 24" stroke="#fff" stroke-width="2.6" fill="none" stroke-linecap="round" opacity=".6"/>
    ${eyes}<path d="M34 46 Q40 51 46 46" stroke="${OUT}" stroke-width="1.8" fill="none" stroke-linecap="round"/>
    <ellipse cx="24" cy="45" rx="4" ry="2.4" fill="#ff8fb1" opacity=".6"/><ellipse cx="56" cy="45" rx="4" ry="2.4" fill="#ff8fb1" opacity=".6"/>${acc}</svg>`;
}

// ---------- mini room in a TV ----------
const miniAxo = (x, y, s) => `<g transform="translate(${x} ${y}) scale(${s})">${axolotlSVG(AXOLOTLS[0]).replace(/^<svg[^>]*>/, '').replace(/<\/svg>$/, '')}</g>`;
const room = (withAxo) => `
  <rect x="14" y="14" width="92" height="66" fill="#f6e6c8"/><rect x="14" y="62" width="92" height="18" fill="#e9c99a"/><path d="M14 62 H106" stroke="${OUT}" stroke-width="1.2" opacity=".4"/>
  <rect x="22" y="20" width="24" height="18" rx="2" fill="#fff" ${st(1.2)}/><path d="M26 25 h16 M26 29 h12 M26 33 h14" stroke="#ff8fb1" stroke-width="1.6"/>
  ${[[56, 22, '#ffb3c7'], [64, 22, '#9fd8c4'], [72, 22, '#ffe07a']].map(([x, y, c]) => `<rect x="${x}" y="${y}" width="6" height="8" rx="1" fill="${c}" ${st(.8)}/>`).join('')}<path d="M54 30 H82" stroke="${OUT}" stroke-width="1.4"/>
  <rect x="58" y="42" width="34" height="4" rx="1.5" fill="#fff" ${st(1.4)}/><path d="M62 46 V62 M88 46 V62" ${st(1.6)}/>
  <rect x="66" y="28" width="20" height="13" rx="2" fill="#5b6bb8" ${st(1.4)}/><rect x="68" y="30" width="16" height="9" rx="1" fill="#9fd8f5"/><path d="M71 36 l3 -3 l3 2 l4 -4" stroke="#fff" stroke-width="1.2" fill="none"/><path d="M76 41 V42" ${st(1.4)}/>
  <rect x="62" y="38.5" width="10" height="3" rx="1" fill="#fff" ${st(.8)}/>
  <path d="M30 70 Q28 50 40 48 Q52 50 50 70Z" fill="#ffd95a" ${st(1.6)}/><rect x="28" y="60" width="24" height="6" rx="3" fill="#ffc83a" ${st(1.4)}/><path d="M34 66 L32 76 M46 66 L48 76 M40 66 V76" ${st(1.4)}/>
  <path d="M92 76 L94 64 Q98 60 102 64 L104 76Z" fill="#ff8f6b" ${st(1.3)}/><path d="M95 66 h6" stroke="#fff" stroke-width="1.2"/><circle cx="98" cy="70" r="2" fill="#ffe07a"/>
  ${withAxo ? miniAxo(28, 34, 0.32) : ''}`;
const tv = (frame, inner, extras, withAxo) => `<svg viewBox="0 0 120 104">
  <ellipse cx="60" cy="101" rx="48" ry="3" fill="rgba(107,74,63,.16)"/>
  ${extras.antenna ? `<path d="M48 8 L38 -2 M72 8 L84 -4" ${st(2)}/><circle cx="38" cy="-2" r="2.4" fill="${frame}" ${st(1.2)}/><circle cx="84" cy="-4" r="2.4" fill="${frame}" ${st(1.2)}/>` : ''}
  <rect x="4" y="6" width="${extras.knobs ? 112 : 112}" height="86" rx="16" fill="${frame}" ${st(2.4)}/>
  <rect x="12" y="12" width="${extras.knobs ? 80 : 96}" height="72" rx="10" fill="${inner}" ${st(1.8)}/>
  <clipPath id="tvc${extras.id}"><rect x="13" y="13" width="${extras.knobs ? 78 : 94}" height="70" rx="9"/></clipPath>
  <g clip-path="url(#tvc${extras.id})">${extras.knobs ? `<g transform="translate(13 0) scale(.82 1)">${room(withAxo)}</g>` : room(withAxo)}</g>
  <path d="M18 18 Q40 14 56 16" stroke="#fff" stroke-width="2.4" fill="none" opacity=".5" stroke-linecap="round"/>
  ${extras.knobs ? `<circle cx="104" cy="30" r="6" fill="#fff" ${st(1.6)}/><path d="M104 26 V30" ${st(1.4)}/><circle cx="104" cy="50" r="6" fill="#fff" ${st(1.6)}/><path d="M101 50 H107" ${st(1.4)}/><path d="M98 66 h12 M98 70 h12 M98 74 h12" stroke="${OUT}" stroke-width="1.4" opacity=".5"/>` : ''}
  <rect x="20" y="92" width="10" height="7" rx="2" fill="${frame}" ${st(1.6)}/><rect x="90" y="92" width="10" height="7" rx="2" fill="${frame}" ${st(1.6)}/></svg>`;

export const TV_OPTIONS = {
  a: () => tv('#fff6e6', '#f6e6c8', { id: 'a' }, false),
  b: () => tv('#fff6e6', '#f6e6c8', { id: 'b', knobs: true, antenna: true }, true),
  c: () => tv('#ffd1e1', '#f6e6c8', { id: 'c', antenna: true }, true),
};
