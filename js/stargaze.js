// Stargazer furniture: a soft lavender, cream and gold galaxy set.
const OUT = '#6b4a3f';
const st = (w = 2.4) => `stroke="${OUT}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`;
const shadow = (cx, cy, rx) => `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="3.5" fill="rgba(107,74,63,.16)"/>`;
const LAV = '#b9a6ec', LAV2 = '#8f7bd6', DEEP = '#5f4fa6', CREAM = '#fff4e2', CREAM2 = '#f1dfc2', GOLD = '#f4c752', GOLD2 = '#d9a43a';
const starPath = (x, y, r, k = 0.45, pts = 5) => `${Array.from({ length: pts * 2 }, (_, i) => { const a = (Math.PI / pts) * i - Math.PI / 2; const rr = i % 2 ? r * k : r; return `${i ? 'L' : 'M'}${(x + rr * Math.cos(a)).toFixed(1)} ${(y + rr * Math.sin(a)).toFixed(1)}`; }).join(' ')}Z`;
const star = (x, y, r, c = GOLD, w = 1.1) => `<path d="${starPath(x, y, r)}" fill="${c}" ${st(w)}/>`;
const twinkle = (x, y, r = 2, c = '#fff') => `<path d="M${x} ${y - r} Q${x} ${y} ${x + r} ${y} Q${x} ${y} ${x} ${y + r} Q${x} ${y} ${x - r} ${y} Q${x} ${y} ${x} ${y - r}Z" fill="${c}"/>`;
const sparkles = (pts, c = '#fff') => pts.map(([x, y, r]) => twinkle(x, y, r || 2, c)).join('');
const constel = (pts) => `<path d="M${pts.map((p) => p.join(' ')).join(' L')}" stroke="#fff" stroke-width="1" fill="none" opacity=".8"/>${pts.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="1.6" fill="#fff"/>`).join('')}`;

export const STARGAZE = [
  { id: 'sg-chalkboard', name: 'Stargazing chalkboard', set: 'stargazer', kind: 'wall', hearts: 45, w: 24 },
  { id: 'sg-clock', name: 'Star wall clock', set: 'stargazer', kind: 'wall', hearts: 35, w: 12 },
  { id: 'sg-telescope', name: 'Brass telescope', set: 'stargazer', kind: 'floor', hearts: 55, w: 15 },
  { id: 'sg-meteorite', name: 'Meteorite keepsake', set: 'stargazer', kind: 'floor', hearts: 30, w: 10 },
  { id: 'sg-armillary', name: 'Little armillary sphere', set: 'stargazer', kind: 'floor', hearts: 60, w: 12 },
  { id: 'sg-chair', name: 'Stargazing chair', set: 'stargazer', kind: 'floor', hearts: 40, w: 11 },
  { id: 'sg-desk', name: 'Star chart desk', set: 'stargazer', kind: 'floor', hearts: 75, w: 22 },
  { id: 'sg-table', name: 'Star coffee table', set: 'stargazer', kind: 'floor', hearts: 40, w: 14 },
  { id: 'sg-chest', name: 'Treasure display chest', set: 'stargazer', kind: 'floor', hearts: 50, w: 17 },
  { id: 'sg-lamp', name: 'Puffy star floor lamp', set: 'stargazer', kind: 'floor', hearts: 45, w: 12 },
  { id: 'sg-cabinet', name: 'Starry collection cabinet', set: 'stargazer', kind: 'floor', hearts: 80, w: 15 },
  { id: 'sg-rug', name: 'Planet stargazing rug', set: 'stargazer', kind: 'rug', hearts: 40, w: 26 },
];

export const SG = {
  'sg-chalkboard': () => `<svg viewBox="0 0 110 70">
    <ellipse cx="55" cy="36" rx="52" ry="12" fill="none" stroke="${GOLD}" stroke-width="5"/><ellipse cx="55" cy="36" rx="52" ry="12" fill="none" ${st(1.6)}/>
    <ellipse cx="55" cy="35" rx="38" ry="30" fill="${LAV2}" ${st(2.6)}/><ellipse cx="55" cy="35" rx="32" ry="24" fill="${DEEP}" opacity=".35"/>
    ${constel([[34, 30], [44, 22], [56, 28], [66, 18], [76, 30]])}${constel([[42, 46], [54, 42], [62, 50]])}
    <path d="M17 40 Q55 54 93 40" fill="none" stroke="${GOLD}" stroke-width="5"/><path d="M17 40 Q55 54 93 40" fill="none" ${st(1.6)}/>
    ${sparkles([[30, 46, 2.5], [80, 44, 2], [70, 38, 1.6]])}<rect x="48" y="58" width="14" height="4" rx="2" fill="${CREAM}" ${st(1.4)}/></svg>`,
  'sg-clock': () => `<svg viewBox="0 0 60 64"><path d="${starPath(30, 34, 28, 0.62)}" fill="${GOLD}" ${st(2.6)}/>
    <path d="${starPath(30, 34, 21, 0.62)}" fill="#ffe08f" opacity=".7"/><circle cx="30" cy="34" r="11" fill="${CREAM}" ${st(1.8)}/>
    <path d="M30 34 V26 M30 34 L36 37" stroke="${DEEP}" stroke-width="2.2" stroke-linecap="round"/><circle cx="30" cy="34" r="1.8" fill="${DEEP}"/>
    ${[0, 90, 180, 270].map((a) => { const r = (a * Math.PI) / 180; return `<circle cx="${(30 + 8.5 * Math.sin(r)).toFixed(1)}" cy="${(34 - 8.5 * Math.cos(r)).toFixed(1)}" r="1" fill="${LAV2}"/>`; }).join('')}
    <path d="M30 6 V1" ${st(1.6)}/><circle cx="30" cy="2" r="2" fill="${LAV}" ${st(1.2)}/>${sparkles([[12, 14, 2.5], [50, 52, 2]], '#fff8d0')}</svg>`,
  'sg-telescope': () => `<svg viewBox="0 0 70 96">${shadow(34, 92, 22)}
    <path d="M34 50 L16 90 M34 50 L52 90 M34 50 L34 88" stroke="${CREAM2}" stroke-width="5" stroke-linecap="round"/><path d="M34 50 L16 90 M34 50 L52 90 M34 50 L34 88" fill="none" ${st(1.4)} opacity=".6"/>
    <path d="M22 78 Q34 74 46 78" fill="none" stroke="${GOLD}" stroke-width="2"/>
    <circle cx="34" cy="50" r="4.5" fill="${GOLD}" ${st(1.6)}/>
    <g transform="rotate(-28 34 44)"><rect x="8" y="38" width="48" height="12" rx="5" fill="${CREAM}" ${st(2.2)}/><rect x="52" y="35" width="12" height="18" rx="3" fill="${GOLD}" ${st(2)}/><rect x="2" y="40" width="8" height="8" rx="2" fill="${GOLD}" ${st(1.8)}/>
    <path d="M22 38 V50 M38 38 V50" stroke="${GOLD}" stroke-width="2.4"/><circle cx="30" cy="44" r="2.6" fill="${LAV}"/></g>
    ${sparkles([[62, 10, 3], [52, 4, 1.8]], '#c9b8f5')}</svg>`,
  'sg-meteorite': () => `<svg viewBox="0 0 60 64">${shadow(30, 60, 18)}
    <path d="M18 46 L14 58 M42 46 L46 58" stroke="${GOLD2}" stroke-width="3" stroke-linecap="round"/><rect x="10" y="52" width="40" height="6" rx="2.5" fill="${CREAM}" ${st(1.8)}/>
    <path d="M14 30 Q12 14 26 10 Q40 6 46 18 Q52 30 44 40 Q32 48 20 42 Q14 38 14 30Z" fill="#6f6a7d" ${st(2.4)}/>
    <path d="M20 22 Q26 16 34 18" stroke="#8f8aa0" stroke-width="3" fill="none" stroke-linecap="round"/>
    <circle cx="36" cy="30" r="3" fill="#57536a"/><circle cx="24" cy="34" r="2.2" fill="#57536a"/><circle cx="40" cy="20" r="1.6" fill="#57536a"/>
    ${sparkles([[30, 26, 2.2, ], [42, 36, 1.6]], '#d8ccff')}<path d="M20 46 Q30 50 40 46" stroke="${GOLD}" stroke-width="3" fill="none"/></svg>`,
  'sg-armillary': () => `<svg viewBox="0 0 60 90">${shadow(30, 86, 16)}
    <path d="M30 66 V80" stroke="${GOLD2}" stroke-width="3.4"/><path d="M18 84 Q30 76 42 84Z" fill="${GOLD}" ${st(1.8)}/>
    <circle cx="30" cy="38" r="26" fill="none" stroke="${GOLD}" stroke-width="3.4"/><circle cx="30" cy="38" r="26" fill="none" ${st(1.2)}/>
    <ellipse cx="30" cy="38" rx="26" ry="9" fill="none" stroke="${GOLD}" stroke-width="2.6" transform="rotate(-20 30 38)"/>
    <ellipse cx="30" cy="38" rx="9" ry="26" fill="none" stroke="${GOLD2}" stroke-width="2"/>
    <circle cx="30" cy="38" r="10" fill="${LAV2}" ${st(2)}/><path d="M22 34 Q30 30 38 34" stroke="${LAV}" stroke-width="2.4" fill="none"/>
    <circle cx="8" cy="30" r="4" fill="#ffb3d9" ${st(1.4)}/><circle cx="52" cy="46" r="4.6" fill="${LAV}" ${st(1.4)}/><circle cx="44" cy="17" r="3" fill="#fff" ${st(1.2)}/>
    ${star(30, 8, 5)}</svg>`,
  'sg-chair': () => `<svg viewBox="0 0 56 90">${shadow(28, 86, 18)}
    <path d="M12 52 L10 84 M44 52 L46 84 M16 60 L18 82 M40 60 L38 82" stroke="${CREAM2}" stroke-width="4" stroke-linecap="round"/><path d="M12 52 L10 84 M44 52 L46 84" fill="none" ${st(1.2)}/>
    <path d="M12 10 Q28 0 44 10 V50 H12Z" fill="${CREAM}" ${st(2.4)}/>
    <rect x="16" y="14" width="24" height="30" rx="8" fill="${DEEP}" ${st(1.6)}/>${sparkles([[22, 22, 2], [33, 30, 2.4], [24, 38, 1.6]], '#ffe08f')}${star(33, 20, 2.6, GOLD, 0.6)}
    <path d="M6 54 Q28 44 50 54 Q50 62 28 62 Q6 62 6 54Z" fill="${LAV2}" ${st(2.2)}/>${sparkles([[18, 54, 1.6], [36, 52, 2]], '#ffe08f')}
    <circle cx="12" cy="10" r="3" fill="${GOLD}" ${st(1.2)}/><circle cx="44" cy="10" r="3" fill="${GOLD}" ${st(1.2)}/></svg>`,
  'sg-desk': () => `<svg viewBox="0 0 110 86">${shadow(55, 82, 46)}
    <path d="M14 56 V80 M96 56 V80 M30 56 V78 M80 56 V78" stroke="${CREAM2}" stroke-width="5" stroke-linecap="round"/><path d="M14 56 V80 M96 56 V80" ${st(1.2)}/>
    <path d="M20 70 H90" stroke="${GOLD}" stroke-width="2.4"/>
    <rect x="6" y="50" width="98" height="8" rx="3" fill="${CREAM}" ${st(2.2)}/>
    <g transform="rotate(-6 55 30)"><rect x="18" y="6" width="74" height="44" rx="4" fill="${CREAM}" ${st(2.4)}/><rect x="23" y="11" width="64" height="34" rx="2" fill="${LAV2}"/>
    <circle cx="55" cy="28" r="13" fill="none" stroke="#fff" stroke-width=".8" opacity=".7"/>${constel([[30, 20], [40, 16], [48, 24], [60, 18], [72, 26], [80, 18]])}${sparkles([[36, 38, 2], [70, 38, 2.4], [56, 30, 1.6]], '#ffe08f')}</g>
    <path d="M86 42 L98 30" stroke="${GOLD2}" stroke-width="3" stroke-linecap="round"/><rect x="66" y="44" width="16" height="6" rx="1.5" fill="#ffb3d9" ${st(1.2)}/><rect x="10" y="40" width="8" height="10" rx="2" fill="${GOLD}" ${st(1.4)}/></svg>`,
  'sg-table': () => `<svg viewBox="0 0 70 64">${shadow(35, 60, 22)}
    <path d="M35 34 V54" stroke="${CREAM2}" stroke-width="8"/><path d="M31 34 V54 M39 34 V54" ${st(1.2)}/>
    <path d="M20 58 Q35 50 50 58Z" fill="${CREAM}" ${st(1.8)}/>
    <path d="${starPath(35, 24, 30, 0.55)}" transform="matrix(1 0 0 .5 0 12)" fill="${GOLD}" ${st(2.4)}/>
    <path d="${starPath(35, 24, 23, 0.55)}" transform="matrix(1 0 0 .5 0 12)" fill="${LAV2}"/>
    ${sparkles([[28, 22, 1.8], [42, 26, 1.4]], '#fff')}</svg>`,
  'sg-chest': () => `<svg viewBox="0 0 90 60">${shadow(45, 56, 36)}
    <path d="M14 46 L10 56 M76 46 L80 56" stroke="${GOLD2}" stroke-width="3" stroke-linecap="round"/>
    <rect x="8" y="22" width="74" height="26" rx="4" fill="${CREAM}" ${st(2.4)}/>
    <path d="M6 22 L14 10 H76 L84 22Z" fill="#e7defa" ${st(2.2)}/><path d="M16 12 L12 20 H78 L74 12Z" fill="${DEEP}" opacity=".25"/>
    <path d="M24 18 l4 -5 l4 5 l-4 2Z" fill="${LAV}" ${st(1)}/><circle cx="46" cy="17" r="3" fill="#ffb3d9" ${st(1)}/><path d="M60 19 l3 -6 l3 6Z" fill="#8fd3ff" ${st(1)}/>
    <rect x="38" y="30" width="14" height="10" rx="3" fill="${GOLD}" ${st(1.6)}/><circle cx="45" cy="35" r="1.6" fill="${OUT}"/>
    ${star(20, 35, 3.6, LAV)}${star(70, 35, 3.6, LAV)}</svg>`,
  'sg-lamp': () => `<svg viewBox="0 0 60 96">${shadow(30, 92, 16)}
    <circle cx="30" cy="28" r="27" fill="#ffe08f" opacity=".3"/>
    <path d="M30 48 V88" stroke="${CREAM2}" stroke-width="4"/><path d="M28 48 V88 M32 48 V88" ${st(1)}/><ellipse cx="30" cy="89" rx="12" ry="4" fill="${CREAM}" ${st(1.8)}/>
    <path d="${starPath(30, 30, 24, 0.62)}" fill="${GOLD}" ${st(2.6)}/><path d="${starPath(28, 27, 14, 0.62)}" fill="#ffe7a3"/>
    <circle cx="23" cy="30" r="1.8" fill="${OUT}"/><circle cx="37" cy="30" r="1.8" fill="${OUT}"/><path d="M27 35 Q30 38 33 35" stroke="${OUT}" stroke-width="1.6" fill="none" stroke-linecap="round"/>
    <circle cx="19" cy="35" r="2.4" fill="#ff9fc0" opacity=".7"/><circle cx="41" cy="35" r="2.4" fill="#ff9fc0" opacity=".7"/></svg>`,
  'sg-cabinet': () => `<svg viewBox="0 0 64 110">${shadow(32, 106, 26)}
    <path d="M10 98 V104 M54 98 V104" stroke="${GOLD2}" stroke-width="3" stroke-linecap="round"/>
    <path d="M6 18 Q32 2 58 18 V100 H6Z" fill="${CREAM}" ${st(2.4)}/>
    <path d="M12 22 Q32 10 52 22 V94 H12Z" fill="#e7defa" ${st(1.6)}/><path d="M32 14 V94" ${st(1.4)}/>
    <path d="M12 46 H52 M12 70 H52" stroke="${CREAM2}" stroke-width="3"/>
    <circle cx="22" cy="38" r="5" fill="${LAV2}" ${st(1.2)}/><ellipse cx="22" cy="38" rx="8" ry="2.4" fill="none" stroke="${GOLD}" stroke-width="1.4"/>
    <path d="M40 42 l3 -8 l3 8Z" fill="#8fd3ff" ${st(1)}/>${star(22, 62, 5)}<rect x="37" y="58" width="10" height="9" rx="2" fill="#ffb3d9" ${st(1)}/>
    <path d="M18 88 Q22 80 26 88Z" fill="#6f6a7d" ${st(1)}/><circle cx="42" cy="86" r="4" fill="${LAV}" ${st(1)}/>
    <circle cx="29" cy="58" r="1.6" fill="${GOLD}"/><circle cx="35" cy="58" r="1.6" fill="${GOLD}"/>${star(32, 8, 4)}
    ${sparkles([[16, 28, 1.6], [48, 78, 1.8]])}</svg>`,
  'sg-rug': () => `<svg viewBox="0 0 120 50"><ellipse cx="60" cy="25" rx="57" ry="22" fill="${LAV2}" ${st(2.4)}/><ellipse cx="60" cy="25" rx="50" ry="17" fill="${DEEP}" opacity=".55"/>
    <ellipse cx="60" cy="25" rx="57" ry="22" fill="none" stroke="${CREAM}" stroke-width="2" stroke-dasharray="1 5" transform="scale(.94) translate(3.8 1.6)"/>
    <circle cx="56" cy="24" r="10" fill="#ffb3d9" ${st(1.6)}/><ellipse cx="56" cy="24" rx="17" ry="4.4" fill="none" stroke="${GOLD}" stroke-width="2.4" transform="rotate(-10 56 24)"/>
    ${sparkles([[22, 20, 2.4], [32, 32, 1.8], [86, 16, 2.2], [96, 30, 2.6], [76, 34, 1.6], [40, 12, 1.4]], '#ffe08f')}<circle cx="86" cy="28" r="4" fill="${LAV}" ${st(1.2)}/></svg>`,
};

export const SETS_SG = [{ id: 'stargazer', name: 'Stargazer set' }];
