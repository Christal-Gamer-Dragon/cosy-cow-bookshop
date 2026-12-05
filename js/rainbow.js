// Rainbow set: a secret furniture set you can't buy. It unlocks through a hidden achievement.
const OUT = '#6b4a3f';
const st = (w = 2.4) => `stroke="${OUT}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`;
const shadow = (cx, cy, rx) => `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="3.5" fill="rgba(107,74,63,.16)"/>`;
const RB = ['#ff8fa3', '#ffb36b', '#ffe07a', '#9fdc8a', '#7cc8f0', '#b49af0'];
const twinkle = (x, y, r = 2, c = '#fff') => `<path d="M${x} ${y - r} Q${x} ${y} ${x + r} ${y} Q${x} ${y} ${x} ${y + r} Q${x} ${y} ${x - r} ${y} Q${x} ${y} ${x} ${y - r}Z" fill="${c}"/>`;
// Rainbow arch: bands from outside in, centred at (cx, cy) with outer radius r and band width w.
const arch = (cx, cy, r, w, sw = 1.4) => RB.map((c, i) => { const rr = r - i * w - w / 2; return `<path d="M${cx - rr} ${cy} A${rr} ${rr} 0 0 1 ${cx + rr} ${cy}" stroke="${c}" stroke-width="${w}" fill="none"/>`; }).join('')
  + `<path d="M${cx - r} ${cy} A${r} ${r} 0 0 1 ${cx + r} ${cy} M${cx - r + RB.length * w} ${cy} A${r - RB.length * w} ${r - RB.length * w} 0 0 1 ${cx + r - RB.length * w} ${cy}" fill="none" ${st(sw)}/>`;
const cloud = (x, y, s = 1, c = '#fff') => `<path d="M${x - 14 * s} ${y + 6 * s} Q${x - 20 * s} ${y + 6 * s} ${x - 18 * s} ${y} Q${x - 18 * s} ${y - 7 * s} ${x - 10 * s} ${y - 6 * s} Q${x - 7 * s} ${y - 14 * s} ${x + 1 * s} ${y - 11 * s} Q${x + 8 * s} ${y - 15 * s} ${x + 12 * s} ${y - 6 * s} Q${x + 20 * s} ${y - 6 * s} ${x + 19 * s} ${y + 1 * s} Q${x + 20 * s} ${y + 6 * s} ${x + 13 * s} ${y + 6 * s}Z" fill="${c}" ${st(1.8)}/>`;

export const RAINBOW = [
  { id: 'rb-bed', name: 'Rainbow arch bed', set: 'rainbow', kind: 'floor', secret: true, w: 34 },
  { id: 'window-rainbow', name: 'Rainbow window', set: 'rainbow', kind: 'wall', secret: true, w: 22, y0: 36, y1: 60 },
  { id: 'rb-arch', name: 'Rainbow wall hanging', set: 'rainbow', kind: 'wall', secret: true, w: 16 },
  { id: 'rb-shelf', name: 'Rainbow bookshelf', set: 'rainbow', kind: 'floor', secret: true, w: 16 },
  { id: 'rb-beanbag', name: 'Cloud beanbag', set: 'rainbow', kind: 'floor', secret: true, w: 15 },
  { id: 'rb-lamp', name: 'Cloud and rainbow lamp', set: 'rainbow', kind: 'floor', secret: true, w: 10 },
  { id: 'rb-tulips', name: 'Rainbow tulip vase', set: 'rainbow', kind: 'floor', secret: true, w: 9 },
  { id: 'rb-rug', name: 'Rainbow stripe rug', set: 'rainbow', kind: 'rug', secret: true, w: 30 },
];
export const SETS_RB = [{ id: 'rainbow', name: 'Secret Rainbow set', secret: true }];

export const RB_ART = {
  'rb-bed': () => `<svg viewBox="0 0 140 110">${shadow(70, 104, 60)}
    ${arch(70, 62, 56, 4.4, 2)}
    <rect x="16" y="56" width="10" height="46" rx="4" fill="#fff" ${st()}/><rect x="114" y="56" width="10" height="46" rx="4" fill="#fff" ${st()}/>
    <rect x="18" y="66" width="104" height="22" rx="8" fill="#fffaf2" ${st()}/>
    <path d="M18 76 Q70 70 122 76 V92 Q70 98 18 92Z" fill="#ffd6e5" ${st(2)}/>
    ${RB.map((c, i) => `<rect x="${44 + i * 10}" y="73" width="10" height="21" fill="${c}" opacity=".85"/>`).join('')}<path d="M44 74 Q70 71 104 74" stroke="${OUT}" stroke-width="1.4" fill="none"/>
    <rect x="24" y="60" width="18" height="12" rx="6" fill="#fff" ${st(1.8)}/><rect x="98" y="60" width="18" height="12" rx="6" fill="#fff" ${st(1.8)}/>
    ${cloud(22, 22, 0.7)}${cloud(118, 24, 0.7)}${twinkle(70, 18, 3, '#ffe07a')}${twinkle(48, 30, 2, '#fff')}${twinkle(92, 30, 2, '#fff')}</svg>`,
  'window-rainbow': () => `<svg viewBox="0 0 80 90"><path d="M8 86 V40 A32 32 0 0 1 72 40 V86Z" fill="#fff" ${st()}/>
    <path d="M14 82 V40 A26 26 0 0 1 66 40 V82Z" fill="#cdeeff"/>${arch(40, 66, 24, 3.4, 0)}${cloud(24, 64, 0.5)}${cloud(58, 66, 0.55)}
    <path d="M14 82 V40 A26 26 0 0 1 66 40 V82Z" fill="none" ${st(1.8)}/><path d="M40 14 V82 M14 52 H66" stroke="#fff" stroke-width="3"/><path d="M40 14 V82 M14 52 H66" stroke="${OUT}" stroke-width="1" opacity=".4"/>
    <rect x="4" y="82" width="72" height="7" rx="3" fill="#ffd6e5" ${st(1.8)}/>${twinkle(30, 30, 2.4, '#fff')}</svg>`,
  'rb-arch': () => `<svg viewBox="0 0 64 44">${arch(32, 38, 28, 3.8)}<path d="M2 38 H62" ${st(0)}/>${cloud(8, 36, 0.42)}${cloud(56, 36, 0.42)}<path d="M32 2 V6" ${st(1.4)}/></svg>`,
  'rb-shelf': () => `<svg viewBox="0 0 64 100">${shadow(32, 96, 28)}<path d="M6 94 V20 A26 18 0 0 1 58 20 V94Z" fill="#fffaf2" ${st()}/>
    <path d="M6 20 A26 18 0 0 1 58 20" fill="none" stroke="${RB[0]}" stroke-width="5"/><path d="M10 21 A22 14 0 0 1 54 21" fill="none" stroke="${RB[2]}" stroke-width="3"/>
    ${[36, 60, 84].map((y, r) => `<path d="M8 ${y} H56" ${st(2)}/>${[0, 1, 2, 3, 4].map((k) => `<rect x="${11 + k * 9}" y="${y - 14 + (k % 2) * 2}" width="7" height="${14 - (k % 2) * 2}" rx="1.5" fill="${RB[(k + r * 2) % 6]}" ${st(1.2)}/>`).join('')}`).join('')}
    <path d="M6 20 A26 18 0 0 1 58 20 V94 H6Z" fill="none" ${st()}/>${twinkle(32, 12, 2.4, '#ffe07a')}</svg>`,
  'rb-beanbag': () => `<svg viewBox="0 0 70 56">${shadow(35, 52, 30)}<path d="M6 46 Q2 30 14 24 Q14 10 30 12 Q38 2 50 10 Q66 12 64 28 Q70 42 60 48 Q35 54 10 48Z" fill="#fff" ${st()}/>
    <path d="M16 40 Q35 30 54 40" fill="none" stroke="#e7eefc" stroke-width="5"/>${RB.map((c, i) => `<circle cx="${17 + i * 7.2}" cy="${44 - Math.sin(i / 5 * Math.PI) * 3}" r="2.4" fill="${c}"/>`).join('')}
    <circle cx="28" cy="28" r="1.6" fill="${OUT}"/><circle cx="42" cy="28" r="1.6" fill="${OUT}"/><path d="M32 32 Q35 34 38 32" stroke="${OUT}" stroke-width="1.4" fill="none"/><ellipse cx="24" cy="32" rx="3" ry="1.8" fill="#ff8fb1" opacity=".5"/><ellipse cx="46" cy="32" rx="3" ry="1.8" fill="#ff8fb1" opacity=".5"/></svg>`,
  'rb-lamp': () => `<svg viewBox="0 0 44 100">${shadow(22, 96, 14)}<ellipse cx="22" cy="30" rx="20" ry="16" fill="#fff6c8" opacity=".45"/>${arch(22, 30, 16, 2.4, 1.2)}${cloud(22, 32, 0.75)}
    <path d="M22 38 V90" ${st(2.4)}/><ellipse cx="22" cy="91" rx="12" ry="4" fill="${RB[5]}" ${st(2)}/>${twinkle(8, 12, 2, '#ffe07a')}</svg>`,
  'rb-tulips': () => `<svg viewBox="0 0 40 70">${shadow(20, 66, 12)}${[[8, 16, RB[0]], [15, 9, RB[2]], [22, 6, RB[4]], [29, 11, RB[5]], [34, 18, RB[1]]].map(([x, y, c]) => `<path d="M${x} ${y + 6} Q${(x + 20) / 2} ${(y + 44) / 2} 20 44" stroke="#7cc47a" stroke-width="2" fill="none"/><path d="M${x - 4} ${y} Q${x - 4} ${y + 9} ${x} ${y + 9} Q${x + 4} ${y + 9} ${x + 4} ${y} L${x + 2} ${y + 3} L${x} ${y - 1} L${x - 2} ${y + 3}Z" fill="${c}" ${st(1.2)}/>`).join('')}
    <path d="M10 42 H30 L27 64 H13Z" fill="#fff" ${st(2)}/>${RB.map((c, i) => `<rect x="${12 + i * 2.8}" y="48" width="2.8" height="8" fill="${c}"/>`).join('')}<path d="M12 48 H29 V56 H12Z" fill="none" ${st(1)}/></svg>`,
  'rb-rug': () => `<svg viewBox="0 0 120 50"><ellipse cx="60" cy="25" rx="57" ry="22" fill="#fff" ${st(2.4)}/>
    ${RB.map((c, i) => `<ellipse cx="60" cy="25" rx="${52 - i * 8}" ry="${19 - i * 2.9}" fill="${c}"/>`).join('')}<ellipse cx="60" cy="25" rx="8" ry="3.4" fill="#fff"/>
    ${twinkle(22, 14, 2.4)}${twinkle(98, 34, 2.4)}</svg>`,
};
