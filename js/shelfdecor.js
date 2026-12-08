// Little things that sit in the corner cubby of the bookcase. Each is drawn into a 100 x 60 box.
import { heart } from './cowstyles.js?v=202612081839';

const OUT = '#6b4a3f';

const mug = (x, y, c, h = '#ff5c8a') => `<g transform="translate(${x} ${y})">
  <path d="M-9 -12 H9 V2 Q9 8 0 8 Q-9 8 -9 2Z" fill="${c}" stroke="${OUT}" stroke-width="2.2" stroke-linejoin="round"/>
  <path d="M9 -8 Q15 -8 15 -3 Q15 2 9 1" stroke="${OUT}" stroke-width="2.2" fill="none"/>
  ${heart(0, -3, 9, h)}</g>`;
const togo = (x, y, c) => `<g transform="translate(${x} ${y})">
  <path d="M-6 -24 H6 L4.5 0 H-4.5Z" fill="${c}" stroke="${OUT}" stroke-width="1.8" stroke-linejoin="round"/>
  <rect x="-7.5" y="-27" width="15" height="4" rx="1.5" fill="#fff" stroke="${OUT}" stroke-width="1.6"/><rect x="-5" y="-30" width="10" height="3.5" rx="1.5" fill="#fff" stroke="${OUT}" stroke-width="1.4"/>
  <path d="M-5.6 -17 H5.6 L5 -8 H-5Z" fill="#c9a27a" stroke="${OUT}" stroke-width="1.4"/>${heart(0, -12.5, 6, '#ff5c8a')}</g>`;
const steam = (x, y) => `<path d="M${x - 3} ${y} q-3 -5 0 -9 q3 -4 0 -8 M${x + 3} ${y} q-3 -5 0 -9" stroke="#fff" stroke-width="2" fill="none" stroke-linecap="round" opacity=".8"/>`;

export const SHELF_DECOR = {
  espressoPink: {
    name: 'Pink retro espresso machine',
    svg: () => `<svg viewBox="0 0 100 60">
      <rect x="18" y="10" width="44" height="46" rx="9" fill="#ffb3c7" stroke="${OUT}" stroke-width="2.5"/>
      <path d="M18 22 H62" stroke="${OUT}" stroke-width="2"/><rect x="24" y="4" width="32" height="8" rx="4" fill="#ffd6e2" stroke="${OUT}" stroke-width="2.2"/>
      <circle cx="30" cy="16" r="2.4" fill="#fff" stroke="${OUT}" stroke-width="1.4"/><circle cx="50" cy="16" r="2.4" fill="#fff" stroke="${OUT}" stroke-width="1.4"/>
      <circle cx="40" cy="31" r="7" fill="#fff" stroke="${OUT}" stroke-width="2"/><path d="M40 31 L44 28" stroke="${OUT}" stroke-width="1.6" stroke-linecap="round"/>
      <rect x="28" y="38" width="24" height="5" rx="2" fill="#c9c3cf" stroke="${OUT}" stroke-width="1.8"/><path d="M52 40 H60" stroke="${OUT}" stroke-width="3" stroke-linecap="round"/>
      <rect x="24" y="52" width="32" height="5" rx="2" fill="#e8e2ea" stroke="${OUT}" stroke-width="1.8"/>
      ${mug(40, 50, '#fff')}
      ${mug(78, 50, '#fff')}${steam(78, 36)}
      </svg>`,
  },
  espressoMint: {
    name: 'Mint cow-print espresso machine',
    svg: () => `<svg viewBox="0 0 100 60">
      <rect x="10" y="10" width="54" height="40" rx="7" fill="#bfe8d8" stroke="${OUT}" stroke-width="2.5"/>
      <rect x="8" y="5" width="58" height="8" rx="3" fill="#9fd8c4" stroke="${OUT}" stroke-width="2.2"/>
      <ellipse cx="18" cy="22" rx="5" ry="4" fill="#fff"/><ellipse cx="57" cy="40" rx="4" ry="5" fill="#fff"/>
      <circle cx="55" cy="18.5" r="4.8" fill="#fff" stroke="${OUT}" stroke-width="1.8"/><path d="M55 18.5 L57.3 16.2" stroke="#ff5c8a" stroke-width="1.6" stroke-linecap="round"/>
      <rect x="25" y="16" width="20" height="8" rx="2" fill="#8a7a8f" stroke="${OUT}" stroke-width="1.8"/>
      <path d="M28 24 H42 L40 29 H30Z" fill="#c9c3cf" stroke="${OUT}" stroke-width="1.8" stroke-linejoin="round"/>
      <path d="M42 26.5 H58" stroke="${OUT}" stroke-width="3.6" stroke-linecap="round"/><path d="M42 26.5 H58" stroke="#5a4a5f" stroke-width="1.6" stroke-linecap="round"/>
      <path d="M14 26 V36 Q14 39 17 39" stroke="${OUT}" stroke-width="2.2" fill="none" stroke-linecap="round"/>
      <path d="M33 30 v3 M37 30 v3" stroke="#8a5a3a" stroke-width="1.6" stroke-linecap="round"/>
      <path d="M29 34 H41 L39.5 46 H30.5Z" fill="#fff" stroke="${OUT}" stroke-width="1.8" stroke-linejoin="round"/>${heart(35, 40, 6, '#ff5c8a')}
      <rect x="18" y="46" width="38" height="5" rx="2" fill="#e8f6f0" stroke="${OUT}" stroke-width="1.8"/>
      <path d="M22 48.5 H52" stroke="${OUT}" stroke-width="1" stroke-dasharray="2 2" opacity=".5"/>
      <rect x="14" y="50" width="6" height="6" rx="1.5" fill="#9fd8c4" stroke="${OUT}" stroke-width="1.6"/><rect x="54" y="50" width="6" height="6" rx="1.5" fill="#9fd8c4" stroke="${OUT}" stroke-width="1.6"/>
      ${togo(76, 57, '#ffd6e2')}${togo(89, 57, '#fff')}
      </svg>`,
  },
  espressoButter: {
    name: 'Butter-yellow mini espresso with heart dial',
    svg: () => `<svg viewBox="0 0 100 60">
      <rect x="22" y="14" width="36" height="42" rx="6" fill="#ffe89a" stroke="${OUT}" stroke-width="2.5"/>
      <rect x="18" y="8" width="44" height="9" rx="4" fill="#ffd25e" stroke="${OUT}" stroke-width="2.2"/>
      <circle cx="40" cy="26" r="7" fill="#fff" stroke="${OUT}" stroke-width="2"/>${heart(40, 26, 8, '#ff5c8a')}
      <path d="M58 26 H66 V34" stroke="${OUT}" stroke-width="2.4" fill="none" stroke-linecap="round"/>
      <rect x="29" y="35" width="22" height="5" rx="2" fill="#a9a2b0" stroke="${OUT}" stroke-width="1.8"/>
      ${mug(40, 52, "#fff")}
      <rect x="72" y="46" width="9" height="9" rx="1.5" fill="#fff" stroke="${OUT}" stroke-width="1.6"/><rect x="83" y="46" width="9" height="9" rx="1.5" fill="#fff" stroke="${OUT}" stroke-width="1.6"/><rect x="77" y="37" width="9" height="9" rx="1.5" fill="#fff" stroke="${OUT}" stroke-width="1.6"/>
      </svg>`,
  },
  tulips: {
    name: 'Milk bottle tulips',
    svg: () => `<svg viewBox="0 0 100 60">
      <path d="M44 32 C40 24 36 20 34 12 M50 32 V8 M56 32 C60 24 64 20 66 12" stroke="#6cbf5c" stroke-width="3" fill="none" stroke-linecap="round"/>
      <path d="M29 12 Q29 2 34 6 Q39 2 39 12 Q34 17 29 12Z" fill="#ff8fb1" stroke="${OUT}" stroke-width="2" stroke-linejoin="round"/>
      <path d="M45 8 Q45 -2 50 2 Q55 -2 55 8 Q50 13 45 8Z" fill="#ffd86b" stroke="${OUT}" stroke-width="2" stroke-linejoin="round"/>
      <path d="M61 12 Q61 2 66 6 Q71 2 71 12 Q66 17 61 12Z" fill="#c9b6f2" stroke="${OUT}" stroke-width="2" stroke-linejoin="round"/>
      <path d="M43 26 H57 V30 Q63 34 63 42 V55 Q63 58 60 58 H40 Q37 58 37 55 V42 Q37 34 43 30Z" fill="#fdfcff" stroke="${OUT}" stroke-width="2.4" stroke-linejoin="round"/>
      <rect x="42" y="24" width="16" height="5" rx="2" fill="#ff8fb1" stroke="${OUT}" stroke-width="2"/>
      <ellipse cx="45" cy="46" rx="4" ry="3" fill="#2b2b2b" opacity=".75"/><ellipse cx="56" cy="51" rx="3" ry="2.5" fill="#2b2b2b" opacity=".75"/>
      </svg>`,
  },
  plush: {
    name: 'Sleepy cow plush',
    svg: () => `<svg viewBox="0 0 100 60">
      <ellipse cx="50" cy="52" rx="34" ry="7" fill="#ffc9d9" stroke="${OUT}" stroke-width="2.2"/>
      <path d="M22 50 Q22 30 50 30 Q78 30 78 50Z" fill="#fff" stroke="${OUT}" stroke-width="2.4"/>
      <ellipse cx="62" cy="38" rx="7" ry="5" fill="#f7a8c4"/>
      <ellipse cx="34" cy="38" rx="15" ry="12" fill="#fff" stroke="${OUT}" stroke-width="2.4"/>
      <ellipse cx="22" cy="31" rx="6" ry="3.5" fill="#fff" stroke="${OUT}" stroke-width="2" transform="rotate(-25 22 31)"/>
      <path d="M28 27 Q27 21 31 20 Q32 24 32 27Z M40 27 Q41 21 37 20 Q36 24 36 27Z" fill="#fff4d6" stroke="${OUT}" stroke-width="1.6"/>
      <path d="M27 37 Q29 39 31 37 M37 37 Q39 39 41 37" stroke="${OUT}" stroke-width="1.8" fill="none" stroke-linecap="round"/>
      <ellipse cx="34" cy="44" rx="7" ry="4.5" fill="#ffc9d9" stroke="${OUT}" stroke-width="1.8"/>
      <text x="60" y="20" font-family="Cherry Bomb One, sans-serif" font-size="11" font-weight="800" fill="${OUT}">z</text>
      <text x="69" y="12" font-family="Cherry Bomb One, sans-serif" font-size="8" font-weight="800" fill="${OUT}">z</text>
      </svg>`,
  },
  tea: {
    name: 'Books and a cup of tea',
    svg: () => `<svg viewBox="0 0 100 60">
      <rect x="14" y="48" width="44" height="9" rx="2" fill="#9fd8c4" stroke="${OUT}" stroke-width="2.2"/>
      <rect x="18" y="39" width="38" height="9" rx="2" fill="#ffd86b" stroke="${OUT}" stroke-width="2.2"/>
      <rect x="15" y="30" width="40" height="9" rx="2" fill="#ff8fb1" stroke="${OUT}" stroke-width="2.2"/>
      <path d="M20 52 H52 M23 43 H50 M20 34 H49" stroke="#fff" stroke-width="1.5" opacity=".7"/>
      <path d="M64 40 H86 Q86 56 75 56 Q64 56 64 40Z" fill="#fff" stroke="${OUT}" stroke-width="2.3" stroke-linejoin="round"/>
      <path d="M86 43 Q93 43 92 48 Q91 52 85 51" stroke="${OUT}" stroke-width="2.2" fill="none"/>
      ${heart(75, 47, 7, '#ff8fb1')}
      <ellipse cx="75" cy="57" rx="14" ry="2.5" fill="#ffc9d9" stroke="${OUT}" stroke-width="1.8"/>
      <path d="M71 34 Q68 28 72 24 M79 34 Q76 28 80 22" stroke="#d9c7bd" stroke-width="2" fill="none" stroke-linecap="round"/>
      ${heart(80, 16, 7, '#ffb3c7')}
      </svg>`,
  },
  strawberry: {
    name: 'Strawberry plant',
    svg: () => `<svg viewBox="0 0 100 60">
      <path d="M50 34 C44 24 36 22 30 18 M50 34 C56 24 64 22 70 18 M50 34 V14" stroke="#6cbf5c" stroke-width="3" fill="none" stroke-linecap="round"/>
      <ellipse cx="30" cy="16" rx="8" ry="5" fill="#8fd16f" stroke="${OUT}" stroke-width="2" transform="rotate(-20 30 16)"/>
      <ellipse cx="70" cy="16" rx="8" ry="5" fill="#8fd16f" stroke="${OUT}" stroke-width="2" transform="rotate(20 70 16)"/>
      <ellipse cx="50" cy="11" rx="5" ry="7" fill="#8fd16f" stroke="${OUT}" stroke-width="2"/>
      <g transform="translate(38 19)"><path d="M0 0 C-6 0 -6 8 0 12 C6 8 6 0 0 0Z" fill="#ff5c7a" stroke="${OUT}" stroke-width="1.8"/><path d="M-3 0 L0 -3 L3 0Z" fill="#6cc46c"/></g>
      <g transform="translate(63 17)"><path d="M0 0 C-6 0 -6 8 0 12 C6 8 6 0 0 0Z" fill="#ff5c7a" stroke="${OUT}" stroke-width="1.8"/><path d="M-3 0 L0 -3 L3 0Z" fill="#6cc46c"/></g>
      <defs><pattern id="sdg" width="6" height="6" patternUnits="userSpaceOnUse"><rect width="6" height="6" fill="#fff"/><rect width="3" height="6" fill="#ff8fb1" opacity=".5"/><rect width="6" height="3" fill="#ff8fb1" opacity=".5"/></pattern></defs>
      <path d="M34 38 H66 L62 58 H38Z" fill="url(#sdg)" stroke="${OUT}" stroke-width="2.4" stroke-linejoin="round"/>
      <rect x="31" y="35" width="38" height="7" rx="3" fill="#ff8fb1" stroke="${OUT}" stroke-width="2.2"/>
      </svg>`,
  },
  lamp: {
    name: 'Heart night-light',
    svg: () => `<svg viewBox="0 0 100 60">
      <circle cx="50" cy="28" r="24" fill="#fff3b0" opacity=".45"/>
      <rect x="47" y="38" width="6" height="14" fill="#f4e6c8" stroke="${OUT}" stroke-width="2"/>
      <ellipse cx="50" cy="55" rx="15" ry="4" fill="#ffd86b" stroke="${OUT}" stroke-width="2.2"/>
      ${heart(50, 26, 32, '#ffc9d9', OUT)}
      <path d="M41 20 Q44 16 48 18" stroke="#fff" stroke-width="2.4" fill="none" stroke-linecap="round"/>
      </svg>`,
  },
};
