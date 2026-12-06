// Rare and Legendary cows: tiers, the prize each one gives when you pat her, and her keepsake decoration.
const OUT = '#6b4a3f';
const st = (w = 2.2) => `stroke="${OUT}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`;
const shadow = (cx, cy, rx) => `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="3" fill="rgba(107,74,63,.16)"/>`;
const twinkle = (x, y, r = 2, c = '#fff') => `<path d="M${x} ${y - r} Q${x} ${y} ${x + r} ${y} Q${x} ${y} ${x} ${y + r} Q${x} ${y} ${x - r} ${y} Q${x} ${y} ${x} ${y - r}Z" fill="${c}"/>`;

// Rare cows visit about once every 40 customers each; Legendary ones about once every 100 to 170.
// patHearts: extra hearts every time you pat one (on top of the normal pat heart).
// keepsake: chance a pat gives her keepsake decoration, once you have her prize.
export const TIERS = {
  rare: { label: 'Rare', patHearts: 1, keepsake: 0.3, color: '#8f7ad8' },
  legendary: { label: 'Legendary', patHearts: 3, keepsake: 1, color: '#d9962a' },
  ultra: { label: 'Ultra Rare', patHearts: 5, keepsake: 0, color: '#e06b99' },
};

// The first pat of each special cow gives her own wallpaper or floor.
export const RARE_PRIZES = {
  highland: { kind: 'wall', id: 'rc-tartan', name: 'Highland tartan wallpaper' },
  cloud: { kind: 'wall', id: 'rc-clouds', name: 'Cloud nine wallpaper' },
  bee: { kind: 'floor', id: 'rc-honeycomb', name: 'Honeycomb tiles floor' },
  marigold: { kind: 'wall', id: 'rc-marigold', name: 'Marigold garden wallpaper' },
  golden: { kind: 'floor', id: 'rc-goldleaf', name: 'Gold leaf parquet floor' },
};

export const KEEPSAKES = [
  { id: 'kp-highland', name: 'Highland tartan pouf', set: 'keepsakes', kind: 'floor', secret: true, keepsake: 'highland', w: 11 },
  { id: 'kp-cloud', name: 'Cloud night-light', set: 'keepsakes', kind: 'wall', secret: true, keepsake: 'cloud', w: 13 },
  { id: 'kp-bee', name: 'Honey pot lamp', set: 'keepsakes', kind: 'floor', secret: true, keepsake: 'bee', w: 9 },
  { id: 'kp-marigold', name: 'Marigold music box', set: 'keepsakes', kind: 'floor', secret: true, keepsake: 'marigold', w: 9 },
  { id: 'kp-golden', name: 'Golden cow statue', set: 'keepsakes', kind: 'floor', secret: true, keepsake: 'golden', w: 12 },
];
export const SETS_KP = [{ id: 'keepsakes', name: 'Rare cow keepsakes', secret: true }];

export const KP_ART = {
  'kp-highland': () => `<svg viewBox="0 0 60 50">${shadow(30, 46, 24)}
    <defs><pattern id="kpt" width="10" height="10" patternUnits="userSpaceOnUse"><rect width="10" height="10" fill="#b7465a"/><rect width="10" height="3" y="3.5" fill="#2f6b4f" opacity=".7"/><rect width="3" height="10" x="3.5" fill="#2f6b4f" opacity=".7"/><path d="M0 5 H10 M5 0 V10" stroke="#ffd36e" stroke-width=".6"/></pattern></defs>
    <path d="M6 22 Q6 12 30 12 Q54 12 54 22 V38 Q54 46 30 46 Q6 46 6 38Z" fill="url(#kpt)" ${st()}/>
    <ellipse cx="30" cy="20" rx="23" ry="7" fill="#c95a6c" ${st(1.8)}/><circle cx="30" cy="20" r="2.4" fill="#ffd36e" ${st(1.2)}/>
    <path d="M12 44 l-2 4 M20 46 l-1 4 M40 46 l1 4 M48 44 l2 4" ${st(1.6)}/></svg>`,
  'kp-cloud': () => `<svg viewBox="0 0 64 46">
    <path d="M10 22 Q12 10 22 10 Q26 4 34 6 Q42 2 48 10 Q58 12 56 24 Q60 34 50 36 H14 Q4 34 10 22Z" fill="#f4f9ff" ${st()}/>
    <path d="M20 30 Q32 20 44 30" stroke="#ff8fb1" stroke-width="2.6" fill="none"/><path d="M22 32 Q32 24 42 32" stroke="#ffd36e" stroke-width="2.6" fill="none"/><path d="M24 34 Q32 28 40 34" stroke="#9fd8c4" stroke-width="2.6" fill="none"/>
    <circle cx="24" cy="20" r="1.6" fill="${OUT}"/><circle cx="40" cy="20" r="1.6" fill="${OUT}"/><path d="M29 23 Q32 26 35 23" ${st(1.4)} fill="none"/>
    <circle cx="20" cy="24" r="2.2" fill="#ffc2d4"/><circle cx="44" cy="24" r="2.2" fill="#ffc2d4"/>${twinkle(8, 8, 2.4, '#ffd36e')}${twinkle(58, 6, 2, '#b9a3ec')}</svg>`,
  'kp-bee': () => `<svg viewBox="0 0 40 70">${shadow(20, 66, 14)}
    <path d="M6 24 L20 8 L34 24Z" fill="#fff1c4" ${st()}/><path d="M12 24 L20 15 L28 24" stroke="#f7c948" stroke-width="2" fill="none"/>
    <rect x="18.5" y="24" width="3" height="14" fill="${OUT}"/>
    <path d="M8 44 Q8 36 20 36 Q32 36 32 44 V58 Q32 66 20 66 Q8 66 8 58Z" fill="#f7b928" ${st()}/>
    <path d="M8 46 Q14 50 18 46 Q20 52 24 46 Q28 50 32 46" fill="#ffd36e" ${st(1.4)}/><rect x="9" y="36" width="22" height="5" rx="2" fill="#d98b2a" ${st(1.6)}/>
    <ellipse cx="20" cy="56" rx="6" ry="4.5" fill="#ffe27a" ${st(1.4)}/><path d="M17 53 V59 M20 52 V60 M23 53 V59" stroke="${OUT}" stroke-width="1.4"/>
    <ellipse cx="17" cy="51" rx="3" ry="2" fill="#e6f4ff" ${st(1)}/><ellipse cx="23" cy="51" rx="3" ry="2" fill="#e6f4ff" ${st(1)}/></svg>`,
  'kp-marigold': () => `<svg viewBox="0 0 44 54">${shadow(22, 50, 18)}
    <rect x="6" y="28" width="32" height="20" rx="3" fill="#c97b3a" ${st()}/><path d="M6 34 H38" stroke="${OUT}" stroke-width="1.6"/>
    <path d="M4 28 L8 20 H36 L40 28Z" fill="#e39b52" ${st()}/><circle cx="22" cy="41" r="3" fill="#ffd36e" ${st(1.2)}/>
    <rect x="40" y="36" width="4" height="3" rx="1" fill="#ffd36e" ${st(1)}/>
    ${[[14, 14], [22, 10], [30, 14]].map(([x, y]) => `<g>${Array.from({ length: 8 }, (_, i) => { const a = (i * Math.PI) / 4; return `<circle cx="${(x + Math.cos(a) * 3.4).toFixed(1)}" cy="${(y + Math.sin(a) * 3.4).toFixed(1)}" r="2.4" fill="#f39c33"/>`; }).join('')}<circle cx="${x}" cy="${y}" r="2.6" fill="#e9741f" ${st(1)}/></g>`).join('')}
    <path d="M34 4 q2 -2 3 1 v6" ${st(1.4)} fill="none"/><circle cx="36" cy="11" r="1.6" fill="${OUT}"/></svg>`,
  'kp-golden': () => `<svg viewBox="0 0 56 70"><defs><linearGradient id="kpg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff1a6"/><stop offset=".45" stop-color="#f7c948"/><stop offset="1" stop-color="#d9962a"/></linearGradient></defs>${shadow(28, 66, 22)}
    <rect x="8" y="50" width="40" height="14" rx="3" fill="#f6efe6" ${st()}/><rect x="6" y="46" width="44" height="6" rx="2" fill="#fffaf2" ${st(1.8)}/>
    <ellipse cx="28" cy="36" rx="14" ry="10" fill="url(#kpg)" ${st()}/>
    <path d="M18 44 v4 M24 45 v3 M32 45 v3 M38 44 v4" ${st(2.4)}/>
    <circle cx="28" cy="22" r="10" fill="url(#kpg)" ${st()}/><path d="M18 16 q-6 -2 -6 -6 q5 0 8 3 M38 16 q6 -2 6 -6 q-5 0 -8 3" fill="url(#kpg)" ${st(1.6)}/>
    <ellipse cx="28" cy="27" rx="6" ry="4" fill="#ffe27a" ${st(1.4)}/><circle cx="24" cy="20" r="1.4" fill="${OUT}"/><circle cx="32" cy="20" r="1.4" fill="${OUT}"/>
    <path d="M20 13 L23 6 L26 11 L28 4 L30 11 L33 6 L36 13Z" fill="#ffd36e" ${st(1.4)}/>${twinkle(10, 30, 2.6, '#fff')}${twinkle(46, 26, 2.2, '#fff1a6')}${twinkle(40, 8, 2, '#fff')}</svg>`,
};

const NAMES = { highland: 'Highland Cow', cloud: 'Cloud Cow', bee: 'Bumble Cow', marigold: 'Marigold Cow', golden: 'Golden Cow' };
// Label and hint for a locked prize wallpaper, floor or keepsake.
export const prizeLock = (cowId) => `Pat the ${NAMES[cowId] || 'rare cow'}`;
export const prizeHint = (cowId) => `This is a prize from the ${NAMES[cowId] || 'rare cow'}. Pat her when she visits the bookshop to win it!`;
