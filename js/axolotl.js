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

// ---------- mini room in a TV (a chunky collectible diorama box) ----------
const miniAxo = (x, y, s) => `<g transform="translate(${x} ${y}) scale(${s})">${axolotlSVG(AXOLOTLS[0]).replace(/^<svg[^>]*>/, '').replace(/<\/svg>$/, '')}</g>`;
function diorama({ id, box = '#fff4e2', box2 = '#efdcc0', wall = '#f8d977', side = '#efc65e', floor = '#e6b583', axo = false, lights = false }) {
  const peg = Array.from({ length: 24 }, (_, i) => `<circle cx="${43 + (i % 8) * 3}" cy="${33 + Math.floor(i / 8) * 3.2}" r=".55" fill="#c9a77a"/>`).join('');
  return `<svg viewBox="0 0 140 112">
  <ellipse cx="70" cy="108" rx="60" ry="3.4" fill="rgba(107,74,63,.18)"/>
  <rect x="4" y="4" width="132" height="100" rx="18" fill="${box2}" ${st(2.4)}/>
  <rect x="4" y="2" width="132" height="96" rx="18" fill="${box}" ${st(2.4)}/>
  <path d="M14 10 Q40 6 70 7" stroke="#fff" stroke-width="3" fill="none" stroke-linecap="round" opacity=".8"/>
  <clipPath id="dio${id}"><rect x="18" y="15" width="104" height="72" rx="8"/></clipPath>
  <g clip-path="url(#dio${id})">
    <path d="M18 15 H122 L104 27 H36Z" fill="${side}"/>
    <path d="M18 15 L36 27 V68 L18 87Z" fill="${side}"/><path d="M122 15 L104 27 V68 L122 87Z" fill="${side}" opacity=".85"/>
    <rect x="36" y="27" width="68" height="41" fill="${wall}"/>
    <path d="M18 87 L36 68 H104 L122 87Z" fill="${floor}"/>
    <path d="M30 74 H110 M24 80 H116" stroke="#c98f5d" stroke-width=".8" opacity=".6"/>
    <path d="M36 27 V68 H104 V27" fill="none" stroke="${OUT}" stroke-width=".8" opacity=".35"/>
    ${lights ? [24, 34, 46, 58, 70, 82, 94, 106, 116].map((x, i) => `<circle cx="${x}" cy="${18 + Math.sin(i * 1.3) * 2 + (i % 2) * 2}" r="1.8" fill="${['#ff8fb1', '#ffe07a', '#9fdc8a', '#7cc8f0'][i % 4]}" ${st(.6)}/>`).join('') + `<path d="M20 18 Q40 24 60 19 Q82 24 120 18" stroke="${OUT}" stroke-width=".6" fill="none"/>` : ''}
    <rect x="41" y="31" width="26" height="12" rx="1" fill="#fbe9c8" ${st(.8)}/>${peg}
    <path d="M47 34 v3 M47 37 q-2 0 -2 2 M47 37 q2 0 2 2" stroke="#7cc8f0" stroke-width="1.2" fill="none"/><rect x="53" y="33.6" width="4" height="5" rx="1" fill="#ff8fb1" ${st(.5)}/><circle cx="62" cy="36" r="2.2" fill="none" stroke="#b49af0" stroke-width="1.2"/>
    <rect x="72" y="30" width="22" height="2" fill="#c98f5d" ${st(.6)}/>${['#ff8fb1', '#9fd8c4', '#7cc8f0', '#ffe07a'].map((c, i) => `<rect x="${74 + i * 4}" y="${25 + (i % 2)}" width="3" height="${5 - (i % 2)}" fill="${c}" ${st(.5)}/>`).join('')}
    <circle cx="98" cy="36" r="4" fill="#fff" ${st(.8)}/><path d="M98 33.6 V36 H100" stroke="${OUT}" stroke-width=".7" fill="none"/>
    <path d="M70 58 H106 L110 62 H74Z" fill="#fff" ${st(1.2)}/><path d="M76 62 V80 M106 62 V78" ${st(1.6)}/>
    <rect x="78" y="42" width="22" height="14" rx="1.5" fill="#4d4a6b" ${st(1.2)}/><rect x="80" y="44" width="18" height="10" rx="1" fill="#9fd8f5"/><path d="M82 51 l4 -3 l3 2 l5 -4" stroke="#fff" stroke-width="1" fill="none"/><path d="M89 56 V58" ${st(1.2)}/>
    <path d="M80 60 H94 L95 61.5 H81Z" fill="#f3f0ff" ${st(.7)}/><ellipse cx="99" cy="60.6" rx="1.8" ry="1.1" fill="#fff" ${st(.6)}/>
    <rect x="103" y="54" width="3" height="4" rx=".8" fill="#ff8f6b" ${st(.5)}/>
    <path d="M46 70 Q44 48 54 46 Q64 48 62 70Z" fill="#ffd23c" ${st(1.4)}/><rect x="49" y="44" width="10" height="6" rx="3" fill="#ffd23c" ${st(1.2)}/><path d="M50 54 Q54 52 58 54 V64 Q54 66 50 64Z" fill="#ffe680" opacity=".9"/>
    <path d="M43 70 Q54 66 66 70 L64 75 H45Z" fill="#ffc21f" ${st(1.2)}/><rect x="42" y="62" width="4" height="9" rx="2" fill="#ffc21f" ${st(.9)}/><rect x="62" y="62" width="4" height="9" rx="2" fill="#ffc21f" ${st(.9)}/>
    <path d="M54 75 V81 M46 84 L54 81 L62 84 M54 81 V85" ${st(1.3)}/><circle cx="46" cy="84.5" r="1.3" fill="${OUT}"/><circle cx="62" cy="84.5" r="1.3" fill="${OUT}"/><circle cx="54" cy="85.5" r="1.3" fill="${OUT}"/>
    ${axo ? miniAxo(41, 37, 0.33) : ''}
    <path d="M24 86 L26 72 Q30 69 34 72 L36 86Z" fill="#ff9a5a" ${st(1.1)}/><path d="M26 72 L34 72" stroke="#fff" stroke-width="1" /><circle cx="30" cy="79" r="2.4" fill="#ffe07a" ${st(.6)}/><path d="M25.5 75 l1 -1 l1 1 l1 -1 l1 1 l1 -1 l1 1 l1 -1 l1 1 l1 -1 l1 1" stroke="#fff" stroke-width=".6" fill="none"/>
    <ellipse cx="92" cy="83" rx="10" ry="2.6" fill="#b49af0" opacity=".55"/>
  </g>
  <rect x="18" y="15" width="104" height="72" rx="8" fill="none" ${st(2)}/>
  <path d="M19 84 Q70 90 121 84" stroke="#fff" stroke-width="1.6" fill="none" opacity=".5"/>
  </svg>`;
}

export const TV_OPTIONS = {
  a: () => diorama({ id: 'a' }),
  b: () => diorama({ id: 'b', axo: true }),
  c: () => diorama({ id: 'c', box: '#ffe1ec', box2: '#f6c2d6', wall: '#ffe9a8', side: '#f5d27a', axo: true, lights: true }),
};

export const TV_ROOM = { id: 'tv-room', name: 'Mini gamer room in a TV', set: null, kind: 'floor', hearts: 60, w: 20 };
export const TV_ART = { 'tv-room': TV_OPTIONS.c };
