// Room Designer prizes: home items and a wall/floor set unlocked by total Room Designer stars.
const OUT = '#6b4a3f';
const st = (w = 2) => `stroke="${OUT}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`;
export const DZ_ITEMS = [
  { id: 'dz-easel', name: "Designer's sketch easel", set: null, kind: 'floor', hearts: 0, w: 12, once: true, designer: 30, unlockText: 'Earn 30 Room Designer stars' },
  { id: 'dz-trophy', name: 'Golden design award lamp', set: null, kind: 'floor', hearts: 0, w: 10, once: true, designer: 60, unlockText: 'Earn 60 Room Designer stars' },
];
export const DZ_WALL = { id: 'dz-blueprint', name: 'Blueprint grid', hearts: 0, designer: 45, unlockText: 'Earn 45 Room Designer stars' };
export const DZ_FLOOR = { id: 'dz-herring', name: 'Designer herringbone', hearts: 0, designer: 45, unlockText: 'Earn 45 Room Designer stars' };
export const DZ_ART = {
  'dz-easel': () => `<svg viewBox="0 0 50 80"><ellipse cx="25" cy="77" rx="18" ry="3" fill="rgba(107,74,63,.16)"/><path d="M14 76 L22 10 M36 76 L28 10 M25 40 V78" ${st(2.6)}/>
    <rect x="8" y="14" width="34" height="28" rx="2" fill="#fff" ${st()}/><path d="M12 36 h8 v-8 h8 v-6 h10" stroke="#6fb8e8" stroke-width="1.6" fill="none"/><rect x="14" y="30" width="6" height="6" fill="#ffc9d9"/><path d="M30 18 l6 4" stroke="#ff8fb1" stroke-width="1.6"/>
    <rect x="10" y="42" width="30" height="4" rx="1" fill="#c98a5a" ${st(1.6)}/><path d="M33 40 l6 -10" stroke="#ffd86b" stroke-width="2.4" stroke-linecap="round"/></svg>`,
  'dz-trophy': () => `<svg viewBox="0 0 44 90"><ellipse cx="22" cy="87" rx="14" ry="3" fill="rgba(107,74,63,.16)"/><ellipse cx="22" cy="22" rx="20" ry="16" fill="#fff6c8" opacity=".5"/>
    <path d="M10 10 H34 Q34 32 22 34 Q10 32 10 10Z" fill="#f2c94c" ${st()}/><path d="M10 14 Q2 14 4 22 Q6 26 12 24 M34 14 Q42 14 40 22 Q38 26 32 24" fill="none" ${st(1.8)}/>
    <path d="M22 16 l2 4 4.4 .6 -3.2 3 .8 4.4 -4 -2.1 -4 2.1 .8 -4.4 -3.2 -3 4.4 -.6Z" fill="#fff8d6"/><path d="M22 34 V78" ${st(2.4)}/><rect x="12" y="78" width="20" height="7" rx="2" fill="#c98a5a" ${st(1.8)}/></svg>`,
};
